import "server-only";
import { getChapter, getCourse } from "@/lib/content";
import { parseChapterBody } from "@/lib/interactive";

/**
 * Alle Live-Code-Übungen (Blöcke `uebung`) eines Kurses oder eines Kapitels.
 * Schlüssel wie im Browser-Speicher: `<kurs>/<kapitel>/<übungs-id>` (siehe exercise-store.ts).
 */
export function exerciseKeys(kurs: string, kapitel?: string): string[] {
  const course = getCourse(kurs);
  if (!course) return [];
  const chapters = kapitel ? course.chapters.filter((c) => c === kapitel) : course.chapters;
  return chapters.flatMap((id) => {
    const ch = getChapter(kurs, id);
    if (!ch) return [];
    return parseChapterBody(`${kurs}/${id}.md`, ch.id, ch.title, ch.body)
      .filter((s) => s.kind === "uebung")
      .map((s) => `${kurs}/${id}/${(s as { id: string }).id}`);
  });
}

/**
 * Für welche Übungen zählt die Note einer Moodle-Aktivität?
 * Öffnet die Aktivität ein Kapitel (pfad=/kurse/<kurs>/<kapitel>), zählen dessen Übungen,
 * sonst alle Übungen des Kurses.
 */
export function gradeScopeFor(kurs: string | undefined, pfad: string | undefined): string | undefined {
  const m = pfad?.match(/^\/kurse\/([a-z0-9-]+)\/([a-z0-9-]+)\/?$/);
  if (m && exerciseKeys(m[1], m[2]).length > 0) return `${m[1]}/${m[2]}`;
  const k = m?.[1] ?? pfad?.match(/^\/kurse\/([a-z0-9-]+)/)?.[1] ?? kurs;
  return k && exerciseKeys(k).length > 0 ? k : undefined;
}
