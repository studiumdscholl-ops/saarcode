import "server-only";

/**
 * Welche Prüfung zählt im Moodle-Bewertungsbuch?
 *   best   – Saarcode liest die bisherige Note und überschreibt sie nur mit einem besseren Ergebnis (Standard)
 *   latest – jede abgegebene Prüfung ersetzt die Note
 * Einstellbar über LTI_GRADE_POLICY in der .env.
 */
export type GradePolicy = "best" | "latest";

export function gradePolicy(): GradePolicy {
  return process.env.LTI_GRADE_POLICY?.trim() === "latest" ? "latest" : "best";
}
