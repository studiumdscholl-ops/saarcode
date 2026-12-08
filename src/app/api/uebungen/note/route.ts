import { cookies } from "next/headers";
import { exerciseKeys } from "@/lib/exercises";
import { AgsError, getCurrentResult, postScore } from "@/lib/lti/ags";
import { getPlatform } from "@/lib/lti/config";
import { gradePolicy } from "@/lib/lti/grade-policy";
import { readSession, SESSION_COOKIE } from "@/lib/session";

/**
 * Gelöste Live-Code-Übungen als Note an Moodle melden (LTI AGS).
 * Der Browser schickt die Liste seiner gelösten Übungen; der Server zählt nur Übungen,
 * die es im Kapitel bzw. Kurs der Moodle-Aktivität wirklich gibt, und meldet den Anteil in Prozent.
 * Mit LTI_GRADE_POLICY=best (Standard) sinkt die Note nie.
 *
 * Grenze: Die Übungen werden im Browser geprüft. Wer will, kann eine gelöste Übung vortäuschen.
 * Für eine Übungsnote ist das vertretbar (siehe docs/MOODLE.md).
 */
const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(request: Request) {
  const platform = getPlatform();
  if (!platform) return fail("Saarcode ist nicht mit Moodle verbunden.", 500);
  const session = await readSession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!session) return fail("Nicht über Moodle angemeldet.", 401);
  if (!session.lineitem || !session.gradeScope) return fail("Diese Moodle-Aktivität nimmt keine Noten an.", 409);

  const body = (await request.json().catch(() => ({}))) as { solved?: unknown };
  if (!Array.isArray(body.solved) || body.solved.length > 500 || !body.solved.every((k) => typeof k === "string")) {
    return fail("Liste der gelösten Übungen fehlt oder ist ungültig.", 400);
  }
  const [kurs, kapitel] = session.gradeScope.split("/");
  const all = exerciseKeys(kurs, kapitel);
  if (all.length === 0) return fail("Hier gibt es keine Übungen.", 409);
  const solvedSet = new Set(body.solved as string[]);
  const solved = all.filter((k) => solvedSet.has(k)).length;
  const total = all.length;
  const percent = Math.round((solved / total) * 100);

  try {
    let previous: number | null = null;
    if (gradePolicy() === "best" && session.canReadResults) {
      previous = await getCurrentResult(platform, session.lineitem, session.sub).catch(() => null);
      if (previous !== null && previous >= solved / total) {
        return Response.json({ status: "kept", solved, total, percent, previous });
      }
    }
    await postScore(platform, session.lineitem, {
      userId: session.sub,
      scoreGiven: solved,
      scoreMaximum: total,
      comment: `Saarcode: ${solved} von ${total} Übungen gelöst (${percent} %).`,
    });
    return Response.json({ status: "sent", solved, total, percent, previous });
  } catch (e) {
    console.error("[ags]", e);
    return fail(e instanceof AgsError ? e.message : "Unbekannter Fehler bei der Übertragung.", 502);
  }
}
