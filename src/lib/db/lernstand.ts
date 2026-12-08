import "server-only";
import { rest } from "@/lib/db/supabase";
import { mergeState, type SyncedCourse, type SyncedState } from "@/lib/lernstand-sync";

/**
 * Lernstand pro Person und Kurs in Supabase. Eine Person ist eine Moodle-Kennung
 * (Plattform + Nutzer-ID aus dem LTI-Launch); Name oder E-Mail werden nicht gespeichert.
 */

type LearnerRow = { id: string };
type StateRow = SyncedCourse & { course_id: string };

export async function learnerId(platform: string, platformUserId: string): Promise<string> {
  const rows = await rest<LearnerRow[]>("learners?on_conflict=platform,platform_user_id&select=id", {
    method: "POST",
    body: { platform, platform_user_id: platformUserId, last_seen_at: new Date().toISOString() },
    prefer: "resolution=merge-duplicates,return=representation",
  });
  return rows[0].id;
}

export async function loadState(learner: string): Promise<SyncedState> {
  const rows = await rest<StateRow[]>(
    `learning_states?learner_id=eq.${encodeURIComponent(learner)}&select=course_id,chapters,cards,exercises,exams`,
  );
  return Object.fromEntries(
    rows.map(({ course_id, chapters, cards, exercises, exams }) => [course_id, { chapters, cards, exercises, exams }]),
  );
}

/** Führt den gesendeten Stand mit dem gespeicherten zusammen und speichert das Ergebnis. */
export async function saveState(learner: string, incoming: SyncedState): Promise<SyncedState> {
  const merged = mergeState(await loadState(learner), incoming);
  const rows = Object.entries(merged)
    .filter(([course]) => course in incoming)
    .map(([course_id, s]) => ({ learner_id: learner, course_id, ...s, updated_at: new Date().toISOString() }));
  if (rows.length > 0) {
    await rest("learning_states?on_conflict=learner_id,course_id", {
      method: "POST",
      body: rows,
      prefer: "resolution=merge-duplicates,return=minimal",
    });
  }
  return merged;
}

/** Löscht die Person samt Lernstand (Tabellen hängen per ON DELETE CASCADE daran). */
export async function deleteLearner(platform: string, platformUserId: string) {
  await rest(
    `learners?platform=eq.${encodeURIComponent(platform)}&platform_user_id=eq.${encodeURIComponent(platformUserId)}`,
    { method: "DELETE", prefer: "return=minimal" },
  );
}
