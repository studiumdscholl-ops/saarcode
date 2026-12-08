import { cookies } from "next/headers";
import { PASS_RATIO } from "@/lib/exam";
import { GRACE_SEC, readExamTicket } from "@/lib/exam-ticket";
import { AgsError, getCurrentResult, postScore } from "@/lib/lti/ags";
import { getPlatform } from "@/lib/lti/config";
import { gradePolicy } from "@/lib/lti/grade-policy";
import { getCourseQuestions } from "@/lib/quiz";
import { grade, type Answer, type Question } from "@/lib/quiz-types";
import { readSession, SESSION_COOKIE } from "@/lib/session";

/**
 * Prüfung abgeben: Schein prüfen, serverseitig bewerten und die Note per LTI AGS
 * ins Moodle-Bewertungsbuch schreiben (je nach LTI_GRADE_POLICY bester oder letzter Versuch).
 */
const fail = (error: string, status: number) => Response.json({ error }, { status });

function validAnswer(q: Question, a: unknown): a is Answer {
  if (!Array.isArray(a) || a.length > 20) return false;
  return q.type === "gap"
    ? a.every((x) => typeof x === "string" && x.length <= 200)
    : a.every((x) => Number.isInteger(x) && x >= 0 && x < q.options.length);
}

export async function POST(request: Request) {
  const platform = getPlatform();
  if (!platform) return fail("Saarcode ist nicht mit Moodle verbunden.", 500);
  const session = await readSession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!session?.lineitem) return fail("Moodle-Sitzung abgelaufen. Bitte Saarcode erneut aus Moodle öffnen.", 401);

  const body = (await request.json().catch(() => ({}))) as { ticket?: unknown; answers?: unknown };
  const ticket = typeof body.ticket === "string" ? await readExamTicket(body.ticket) : null;
  if (!ticket) return fail("Prüfungsschein ungültig oder abgelaufen.", 400);
  if (ticket.sub !== session.sub || ticket.iss !== session.iss) return fail("Diese Prüfung gehört zu einer anderen Person.", 403);
  if (Date.now() > ticket.startedAt + (ticket.timeLimitSec + GRACE_SEC) * 1000) {
    return fail("Die Zeit war schon abgelaufen, die Prüfung zählt nicht.", 409);
  }

  const byKey = new Map(getCourseQuestions(ticket.kurs).map((q) => [q.key, q]));
  const answers = Array.isArray(body.answers) ? body.answers : [];
  if (answers.length !== ticket.keys.length) return fail("Antworten passen nicht zur Prüfung.", 400);
  let correct = 0;
  for (const [i, key] of ticket.keys.entries()) {
    const q = byKey.get(key);
    if (!q) return fail("Die Fragen wurden inzwischen geändert. Bitte neu starten.", 409);
    if (!validAnswer(q, answers[i])) return fail("Antworten haben ein ungültiges Format.", 400);
    if (grade(q, answers[i] as Answer)) correct++;
  }
  const total = ticket.keys.length;
  const percent = Math.round((correct / total) * 100);

  try {
    let previous: number | null = null;
    if (gradePolicy() === "best" && session.canReadResults) {
      previous = await getCurrentResult(platform, session.lineitem, session.sub).catch(() => null);
      if (previous !== null && previous >= correct / total) {
        return Response.json({ status: "kept", percent, previous });
      }
    }
    await postScore(platform, session.lineitem, {
      userId: session.sub,
      scoreGiven: percent,
      scoreMaximum: 100,
      comment: `Saarcode-Prüfung: ${correct} von ${total} Fragen richtig (${percent} %), ${
        correct / total >= PASS_RATIO ? "bestanden" : "nicht bestanden"
      }.`,
    });
    return Response.json({ status: "sent", percent, previous });
  } catch (e) {
    const msg = e instanceof AgsError ? e.message : "Unbekannter Fehler bei der Übertragung.";
    console.error("[ags]", e);
    return fail(msg, 502);
  }
}
