import Anthropic from "@anthropic-ai/sdk";
import { cookies, headers } from "next/headers";
import { getChapter, getCourse } from "@/lib/content";
import { readSession, SESSION_COOKIE } from "@/lib/session";
import { cookieSecurity } from "@/lib/lti/config";
import { supportsServerFallback, tutorConfig, tutorEnabled } from "@/lib/tutor/config";
import { buildSystemPrompt } from "@/lib/tutor/prompt";
import { checkAndCount } from "@/lib/tutor/rate-limit";

/**
 * KI-Tutor: beantwortet Fragen zum aktuellen Kapitel.
 * Der Browser schickt nur Kurs, Kapitel und den bisherigen Chatverlauf. Den Kapiteltext
 * lädt der Server selbst. Der API-Key bleibt auf dem Server (ANTHROPIC_API_KEY).
 * Antwort: reiner Text als Stream (Markdown), damit die Antwort beim Schreiben erscheint.
 */

const DEMO_COOKIE = "saarcode_tutor_id";

type ChatMessage = { role: "user" | "assistant"; content: string };

function fail(message: string, status: number, extra?: Record<string, string>) {
  return Response.json({ error: message }, { status, headers: { "cache-control": "no-store", ...extra } });
}

function parseBody(body: unknown): { kurs: string; kapitel: string; messages: ChatMessage[] } | string {
  if (!body || typeof body !== "object") return "Ungültige Anfrage.";
  const { kurs, kapitel, messages } = body as Record<string, unknown>;
  if (typeof kurs !== "string" || typeof kapitel !== "string") return "Kurs oder Kapitel fehlt.";
  if (!Array.isArray(messages) || messages.length === 0) return "Keine Frage gefunden.";

  // Nur die letzten Nachrichten mitnehmen; der Verlauf muss mit einer Frage beginnen.
  let recent = messages.slice(-tutorConfig.maxHistoryMessages);
  while (recent.length && (recent[0] as ChatMessage)?.role !== "user") recent = recent.slice(1);

  const clean: ChatMessage[] = [];
  for (const [i, m] of recent.entries()) {
    if (!m || typeof m !== "object") return "Ungültige Nachricht.";
    const { role, content } = m as Record<string, unknown>;
    const expected = i % 2 === 0 ? "user" : "assistant";
    if (role !== expected || typeof content !== "string") return "Ungültiger Chatverlauf.";
    const text = content.trim();
    if (!text) return "Leere Nachricht.";
    if (text.length > tutorConfig.maxMessageChars * (role === "assistant" ? 4 : 1)) {
      return `Bitte stelle deine Frage etwas kürzer (höchstens ${tutorConfig.maxMessageChars} Zeichen).`;
    }
    clean.push({ role: expected, content: text });
  }
  if (clean.at(-1)?.role !== "user") return "Die letzte Nachricht muss eine Frage sein.";
  return { kurs, kapitel, messages: clean };
}

export async function POST(request: Request) {
  if (!tutorEnabled()) {
    return fail("Der KI-Tutor ist noch nicht eingerichtet (ANTHROPIC_API_KEY fehlt).", 503);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail("Ungültige Anfrage.", 400);
  }
  const parsed = parseBody(body);
  if (typeof parsed === "string") return fail(parsed, 400);

  const course = getCourse(parsed.kurs);
  const chapter = course ? getChapter(parsed.kurs, parsed.kapitel) : undefined;
  if (!course || !chapter) return fail("Dieses Kapitel gibt es nicht.", 404);

  // Wer fragt? Moodle-Nutzer über die Session, sonst eine zufällige Demo-ID im Cookie.
  const jar = await cookies();
  const session = await readSession(jar.get(SESSION_COOKIE)?.value).catch(() => null);
  let userKey: string;
  let newDemoId: string | undefined;
  if (session) {
    userKey = `moodle:${session.iss}:${session.sub}`;
  } else {
    const existing = jar.get(DEMO_COOKIE)?.value;
    const id = existing && /^[0-9a-f-]{36}$/.test(existing) ? existing : (newDemoId = crypto.randomUUID());
    userKey = `demo:${id}`;
  }
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "unbekannt";

  const limit = checkAndCount([
    { key: userKey, limit: tutorConfig.perUserLimit },
    // Gegen das Umgehen per gelöschtem Cookie: großzügiges Limit pro IP (Hochschulnetz teilen sich viele).
    { key: `ip:${ip}`, limit: tutorConfig.perUserLimit * 10 },
  ]);
  if (!limit.ok) {
    const minutes = Math.max(1, Math.ceil(limit.retryAfterSec / 60));
    const message =
      limit.reason === "daily"
        ? "Der KI-Tutor hat für heute sein Kontingent erreicht. Morgen geht es weiter."
        : `Du hast gerade viele Fragen gestellt. Bitte versuche es in etwa ${minutes} Minuten wieder.`;
    return fail(message, 429, { "retry-after": String(limit.retryAfterSec) });
  }
  if (newDemoId) {
    jar.set(DEMO_COOKIE, newDemoId, { httpOnly: true, path: "/", maxAge: 60 * 60 * 24 * 180, ...cookieSecurity() });
  }

  const client = new Anthropic();
  const model = tutorConfig.model;
  const fallback = supportsServerFallback(model);
  const stream = client.beta.messages.stream({
    model,
    max_tokens: tutorConfig.maxTokens,
    // Kurze Erklärungen brauchen wenig Nachdenken: spart Zeit und Kosten.
    output_config: { effort: "low" },
    // System-Prompt + Kapitel sind pro Kapitel gleich und werden zwischengespeichert.
    cache_control: { type: "ephemeral" },
    system: buildSystemPrompt(course, chapter),
    messages: parsed.messages,
    // Lehnt das Modell eine Anfrage fälschlich ab, springt serverseitig ein anderes Modell ein.
    ...(fallback ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const } : {}),
  });

  const encoder = new TextEncoder();
  const body$ = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (text: string) => controller.enqueue(encoder.encode(text));
      try {
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") send(event.delta.text);
        }
        const final = await stream.finalMessage();
        if (final.stop_reason === "refusal") {
          send("\n\nDazu kann ich leider nichts sagen. Stell mir gern eine Frage zum Kapitel.");
        } else if (final.stop_reason === "max_tokens") {
          send("\n\n_(Antwort gekürzt. Frag gern nach, wenn du mehr wissen willst.)_");
        }
      } catch (error) {
        console.error("[tutor]", error instanceof Anthropic.APIError ? `${error.status} ${error.message}` : error);
        const text =
          error instanceof Anthropic.RateLimitError || (error instanceof Anthropic.APIError && error.status === 529)
            ? "Der KI-Tutor ist gerade überlastet. Bitte versuche es gleich noch einmal."
            : error instanceof Anthropic.AuthenticationError
              ? "Der KI-Tutor ist falsch eingerichtet (API-Key ungültig)."
              : "Da ist etwas schiefgelaufen. Bitte versuche es noch einmal.";
        send(`\n\n⚠️ ${text}`);
      } finally {
        controller.close();
      }
    },
    cancel() {
      stream.abort();
    },
  });

  return new Response(body$, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
      "x-tutor-remaining": String(limit.remaining),
    },
  });
}

/** Für die Oberfläche: Ist der Tutor eingerichtet? (ohne Details preiszugeben) */
export async function GET() {
  return Response.json({ enabled: tutorEnabled() }, { headers: { "cache-control": "no-store" } });
}
