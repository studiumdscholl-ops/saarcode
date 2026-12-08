/**
 * Quiz types and grading. Shared by the server loader and the client UI,
 * so this file must not import anything server-only.
 */

export type QuestionType = "single" | "multiple" | "gap" | "code";

export interface QuizOption {
  text: string;
  correct: boolean;
}

/** A gap text is a list of parts: plain text or a gap with its accepted answers. */
export type GapPart = string | { answers: string[] };

interface QuestionBase {
  /** Unique within a course: `<chapterId>/<question id>`. Progress is stored under this key. */
  key: string;
  chapterId: string;
  chapterTitle: string;
  /** Learning objective of the chapter this question checks (1-based, see chapter frontmatter). */
  objective?: number;
  question: string;
  explanation: string;
}

export interface ChoiceQuestion extends QuestionBase {
  type: "single" | "multiple" | "code";
  options: QuizOption[];
  /** Only for "code": the snippet, already syntax-highlighted and HTML-escaped on the server. */
  codeHtml?: string;
  language?: string;
}

export interface GapQuestion extends QuestionBase {
  type: "gap";
  parts: GapPart[];
}

export type Question = ChoiceQuestion | GapQuestion;

/** Choice questions: selected option indices (in file order). Gap questions: one string per gap. */
export type Answer = number[] | string[];

export function gapCount(q: GapQuestion) {
  return q.parts.filter((p) => typeof p !== "string").length;
}

export function emptyAnswer(q: Question): Answer {
  return q.type === "gap" ? Array<string>(gapCount(q)).fill("") : [];
}

export function isAnswered(q: Question, a: Answer) {
  if (q.type === "gap") return (a as string[]).some((s) => s.trim() !== "");
  return a.length > 0;
}

const normalize = (s: string) => s.trim().replace(/\s+/g, " ").toLowerCase();

export function isGapCorrect(accepted: string[], given: string) {
  return accepted.some((a) => normalize(a) === normalize(given));
}

export function grade(q: Question, a: Answer): boolean {
  if (q.type === "gap") {
    const gaps = q.parts.filter((p): p is { answers: string[] } => typeof p !== "string");
    return gaps.every((g, i) => isGapCorrect(g.answers, (a as string[])[i] ?? ""));
  }
  const chosen = new Set(a as number[]);
  return q.options.every((o, i) => o.correct === chosen.has(i));
}
