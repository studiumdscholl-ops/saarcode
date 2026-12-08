import { cookies } from "next/headers";
import { gradePolicy } from "@/lib/lti/grade-policy";
import { readSession, SESSION_COOKIE } from "@/lib/session";

/** Aktuelle Session für die Anzeige im Kopf (null = Demo-Zugang ohne Moodle). */
export async function GET() {
  const jar = await cookies();
  const session = await readSession(jar.get(SESSION_COOKIE)?.value);
  if (!session) return Response.json({ user: null }, { headers: { "cache-control": "no-store" } });
  const { name, role, course, lineitem, gradeScope } = session;
  // grades: Diese Moodle-Aktivität nimmt Noten an (gelöste Übungen gehen ins Bewertungsbuch).
  const grades = lineitem && gradeScope ? { policy: gradePolicy(), scope: gradeScope } : null;
  return Response.json({ user: { name, role, course: course?.title ?? null, grades } }, { headers: { "cache-control": "no-store" } });
}

/** Abmelden: Session-Cookie löschen. */
export async function DELETE() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
  return new Response(null, { status: 204 });
}
