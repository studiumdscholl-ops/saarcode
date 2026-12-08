import { cookies } from "next/headers";
import { readSession, SESSION_COOKIE } from "@/lib/session";
import { supabaseConfig } from "@/lib/db/supabase";
import { deleteLearner, learnerId, loadState, saveState } from "@/lib/db/lernstand";
import { parseSyncedState } from "@/lib/lernstand-sync";

/**
 * Lernstand der angemeldeten Moodle-Person in der Datenbank (M5).
 * GET: gespeicherten Stand holen · PUT: eigenen Stand senden, Antwort ist der zusammengeführte
 * Stand · DELETE: alles löschen. Ohne Moodle-Anmeldung 401, ohne Datenbank 503: der Browser
 * speichert dann wie bisher nur lokal.
 */

const NO_STORE = { "cache-control": "no-store" };
const MAX_BODY = 512 * 1024;

const fail = (status: number, error: string) => Response.json({ error }, { status, headers: NO_STORE });

async function who() {
  const session = await readSession((await cookies()).get(SESSION_COOKIE)?.value).catch(() => null);
  return session ? { platform: session.iss, user: session.sub } : null;
}

async function guarded(fn: (p: { platform: string; user: string }) => Promise<Response>) {
  if (!supabaseConfig()) return fail(503, "Keine Datenbank eingerichtet.");
  const person = await who();
  if (!person) return fail(401, "Nur mit Anmeldung über Moodle.");
  try {
    return await fn(person);
  } catch (e) {
    console.error("[lernstand]", (e as Error).message);
    return fail(502, "Der Lernstand konnte gerade nicht gespeichert werden.");
  }
}

export function GET() {
  return guarded(async (p) => {
    const state = await loadState(await learnerId(p.platform, p.user));
    return Response.json({ state }, { headers: NO_STORE });
  });
}

export function PUT(request: Request) {
  return guarded(async (p) => {
    const raw = await request.text();
    if (raw.length > MAX_BODY) return fail(413, "Zu viele Daten.");
    let body: unknown;
    try {
      body = JSON.parse(raw);
    } catch {
      return fail(400, "Ungültige Anfrage.");
    }
    const incoming = parseSyncedState((body as { state?: unknown })?.state);
    if (!incoming) return fail(400, "Ungültiger Lernstand.");
    const state = await saveState(await learnerId(p.platform, p.user), incoming);
    return Response.json({ state }, { headers: NO_STORE });
  });
}

export function DELETE() {
  return guarded(async (p) => {
    await deleteLearner(p.platform, p.user);
    return new Response(null, { status: 204, headers: NO_STORE });
  });
}
