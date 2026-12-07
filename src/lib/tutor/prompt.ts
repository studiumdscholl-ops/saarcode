import "server-only";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import type { Chapter, Course } from "@/lib/content";

const PROMPT_FILE = path.join(process.cwd(), "content", "tutor", "systemprompt.md");

/**
 * Baut den Systemprompt: Regeln aus content/tutor/systemprompt.md (reviewbar ohne Code)
 * plus der Kapiteltext als Kontext. Der Text ist pro Kapitel immer gleich und kann
 * deshalb von der API zwischengespeichert werden (Prompt-Caching).
 */
export function buildSystemPrompt(course: Course, chapter: Chapter): string {
  const { content } = matter(fs.readFileSync(PROMPT_FILE, "utf8"));
  const rules = content
    .replaceAll("{{kurs}}", course.title)
    .replaceAll("{{kapitel}}", `Kapitel ${chapter.number}: ${chapter.title}`)
    .trim();

  const objectives = chapter.objectives.map((o) => `- ${o}`).join("\n");
  return `${rules}

<kapitel nummer="${chapter.number}" titel="${chapter.title}">
Zusammenfassung: ${chapter.summary}
Lernziele:
${objectives}

${chapter.body.trim()}
</kapitel>`;
}
