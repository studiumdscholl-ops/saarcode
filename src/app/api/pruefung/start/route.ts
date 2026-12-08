import { cookies } from "next/headers";
import { allowedSizes, pickQuestions, SECONDS_PER_QUESTION } from "@/lib/exam";
import { signExamTicket } from "@/lib/exam-ticket";
import { getCourseQuestions } from "@/lib/quiz";
import { readSession, SESSION_COOKIE } from "@/lib/session";

/**
 * Prüfung aus Moodle starten: Der Server wählt die Fragen und stellt einen signierten
 * Prüfungsschein aus. Nur für Moodle-Starts, deren Aktivität Noten annimmt (lineitem in der Session).
 */
export async function POST(request: Request) {
  const session = await readSession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!session) return Response.json({ error: "Nicht über Moodle angemeldet." }, { status: 401 });
  if (!session.lineitem) return Response.json({ error: "Diese Moodle-Aktivität nimmt keine Noten an." }, { status: 409 });

  const body = (await request.json().catch(() => ({}))) as { kurs?: unknown; size?: unknown };
  if (typeof body.kurs !== "string") return Response.json({ error: "Kurs fehlt." }, { status: 400 });
  if (session.kurs && session.kurs !== body.kurs) {
    return Response.json({ error: "Diese Moodle-Aktivität gehört zu einem anderen Kurs." }, { status: 403 });
  }
  const questions = getCourseQuestions(body.kurs);
  if (questions.length === 0) return Response.json({ error: "Unbekannter Kurs." }, { status: 404 });
  const size = Number(body.size);
  if (!allowedSizes(questions.length).includes(size)) return Response.json({ error: "Ungültige Anzahl Fragen." }, { status: 400 });

  const keys = pickQuestions(questions, size).map((q) => q.key);
  const startedAt = Date.now();
  const timeLimitSec = keys.length * SECONDS_PER_QUESTION;
  const ticket = await signExamTicket({ sub: session.sub, iss: session.iss, kurs: body.kurs, keys, startedAt, timeLimitSec });
  return Response.json({ ticket, keys, startedAt, timeLimitSec }, { headers: { "cache-control": "no-store" } });
}
