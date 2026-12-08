import "server-only";

/**
 * Wie wird die Übungsnote im Moodle-Bewertungsbuch aktualisiert?
 *   best   – Saarcode liest die bisherige Note und überschreibt sie nur mit einem besseren Stand (Standard).
 *            So sinkt die Note nicht, wenn jemand auf einem anderen Gerät (leerer Browser-Speicher) weitermacht.
 *   latest – jede Meldung ersetzt die Note
 * Einstellbar über LTI_GRADE_POLICY in der .env.
 */
export type GradePolicy = "best" | "latest";

export function gradePolicy(): GradePolicy {
  return process.env.LTI_GRADE_POLICY?.trim() === "latest" ? "latest" : "best";
}
