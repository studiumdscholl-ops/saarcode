import "server-only";
import { getChapter, getCourse } from "@/lib/content";
import { parseChapterBody } from "@/lib/interactive";
import { getChapterQuiz } from "@/lib/quiz";
import type { CourseObjectives } from "@/lib/mastery";

/**
 * Builds the learning-objective map of a course: for every objective in a chapter's frontmatter,
 * which quiz questions (`objective` in *.quiz.json) and exercises (`lernziel` in ```uebung)
 * check it. The browser computes mastery from this map and the stored learning state.
 */
export function getCourseObjectives(courseId: string): CourseObjectives {
  const course = getCourse(courseId);
  if (!course) return { courseId, chapters: [] };

  const chapters = course.chapters.map((chapterId) => {
    const chapter = getChapter(courseId, chapterId)!;
    const quiz = getChapterQuiz(courseId, chapterId);
    const segments = parseChapterBody(`${courseId}/${chapterId}.md`, chapterId, chapter.title, chapter.body);
    const objectives = chapter.objectives.map((text) => ({
      text,
      questionKeys: [] as string[],
      exerciseKeys: [] as string[],
    }));
    for (const q of quiz?.questions ?? []) {
      if (q.objective) objectives[q.objective - 1].questionKeys.push(q.key);
    }
    for (const s of segments) {
      if (s.kind !== "uebung" || !s.objective) continue;
      const target = objectives[s.objective - 1];
      if (!target)
        throw new Error(
          `Kapitel ${courseId}/${chapterId}.md, Übung "${s.id}": Lernziel ${s.objective} gibt es nicht (Kapitel hat ${objectives.length}).`,
        );
      // Same key as the exercise store uses (see chapter-body.tsx).
      target.exerciseKeys.push(`${courseId}/${chapterId}/${s.id}`);
    }
    return { id: chapterId, number: chapter.number, title: chapter.title, objectives };
  });
  return { courseId, chapters };
}
