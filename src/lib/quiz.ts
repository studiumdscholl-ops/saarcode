import "server-only";
import fs from "node:fs";
import path from "node:path";
import { common, createLowlight } from "lowlight";
import { getChapter, getCourse, type ChapterStatus } from "@/lib/content";
import type { GapPart, Question, QuizOption } from "@/lib/quiz-types";

/**
 * Quiz loader. Each chapter may have `<chapterId>.quiz.json` next to its Markdown file
 * (format: content/README.md). Invalid files fail the build with a readable message,
 * so reviewers notice mistakes before anything goes online.
 */

const COURSES_DIR = path.join(process.cwd(), "content", "courses");
const lowlight = createLowlight(common);

export interface RawQuestion {
  id?: unknown;
  type?: unknown;
  question?: unknown;
  explanation?: unknown;
  options?: unknown;
  text?: unknown;
  code?: unknown;
  language?: unknown;
  objective?: unknown;
}

export interface ChapterQuiz {
  chapterId: string;
  status: ChapterStatus;
  questions: Question[];
}

class QuizError extends Error {}

function fail(file: string, id: unknown, msg: string): never {
  throw new QuizError(`Quizdatei ${file}${id ? `, Frage "${id}"` : ""}: ${msg}`);
}

function parseOptions(file: string, q: RawQuestion): QuizOption[] {
  if (!Array.isArray(q.options) || q.options.length < 2) fail(file, q.id, "braucht mindestens 2 Optionen.");
  const options = q.options.map((o: { text?: unknown; correct?: unknown }) => {
    if (typeof o?.text !== "string" || !o.text.trim()) fail(file, q.id, "jede Option braucht einen Text.");
    return { text: o.text, correct: o.correct === true };
  });
  const correct = options.filter((o) => o.correct).length;
  if (correct === 0) fail(file, q.id, 'keine Option ist mit "correct": true markiert.');
  if (q.type !== "multiple" && correct > 1)
    fail(file, q.id, `Typ "${q.type}" erlaubt nur eine richtige Option (oder Typ "multiple" verwenden).`);
  return options;
}

/** Splits "a {{x|y}} b" into ["a ", { answers: ["x", "y"] }, " b"]. */
function parseGapText(file: string, q: RawQuestion): GapPart[] {
  if (typeof q.text !== "string") fail(file, q.id, 'Lückentext braucht ein Feld "text".');
  const parts: GapPart[] = [];
  const re = /\{\{(.+?)\}\}/g;
  let last = 0;
  for (const m of q.text.matchAll(re)) {
    if (m.index > last) parts.push(q.text.slice(last, m.index));
    const answers = m[1].split("|").map((s) => s.trim()).filter(Boolean);
    if (answers.length === 0) fail(file, q.id, "leere Lücke {{}}.");
    parts.push({ answers });
    last = m.index + m[0].length;
  }
  if (last < q.text.length) parts.push(q.text.slice(last));
  if (!parts.some((p) => typeof p !== "string")) fail(file, q.id, "keine Lücke {{…}} im Text.");
  return parts;
}

type HastNode = { type: string; value?: string; properties?: { className?: string[] }; children?: HastNode[] };

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function hastToHtml(node: HastNode): string {
  if (node.type === "text") return escapeHtml(node.value ?? "");
  const inner = (node.children ?? []).map(hastToHtml).join("");
  if (node.type === "element") {
    const cls = node.properties?.className?.join(" ");
    return cls ? `<span class="${escapeHtml(cls)}">${inner}</span>` : inner;
  }
  return inner;
}

const LANGUAGE_ALIASES: Record<string, string> = { html: "xml", js: "javascript" };

function highlight(code: string, language: string) {
  const lang = LANGUAGE_ALIASES[language] ?? language;
  if (!lowlight.registered(lang)) return escapeHtml(code);
  return hastToHtml(lowlight.highlight(lang, code) as HastNode);
}

export function parseQuestion(file: string, chapterId: string, chapterTitle: string, q: RawQuestion): Question {
  if (typeof q.id !== "string" || !q.id.trim()) fail(file, undefined, 'eine Frage hat keine "id".');
  if (typeof q.question !== "string" || !q.question.trim()) fail(file, q.id, 'Feld "question" fehlt.');
  if (q.objective !== undefined && !(Number.isInteger(q.objective) && (q.objective as number) >= 1))
    fail(file, q.id, '"objective" muss die Nummer eines Lernziels sein (1, 2, 3 …).');
  const base = {
    key: `${chapterId}/${q.id}`,
    chapterId,
    chapterTitle,
    ...(q.objective !== undefined ? { objective: q.objective as number } : {}),
    question: q.question,
    explanation: typeof q.explanation === "string" ? q.explanation : "",
  };

  switch (q.type) {
    case "single":
    case "multiple":
      return { ...base, type: q.type, options: parseOptions(file, q) };
    case "code": {
      if (typeof q.code !== "string" || !q.code.trim()) fail(file, q.id, 'Typ "code" braucht ein Feld "code".');
      const language = typeof q.language === "string" ? q.language : "text";
      return { ...base, type: "code", options: parseOptions(file, q), codeHtml: highlight(q.code, language), language };
    }
    case "gap":
      return { ...base, type: "gap", parts: parseGapText(file, q) };
    default:
      fail(file, q.id, `unbekannter Typ "${String(q.type)}" (erlaubt: single, multiple, gap, code).`);
  }
}

export function getChapterQuiz(courseId: string, chapterId: string): ChapterQuiz | undefined {
  const file = path.join(COURSES_DIR, courseId, "chapters", `${chapterId}.quiz.json`);
  if (!fs.existsSync(file)) return undefined;
  const chapter = getChapter(courseId, chapterId);
  if (!chapter) return undefined;

  const rel = path.relative(process.cwd(), file);
  let raw: { status?: unknown; questions?: unknown };
  try {
    raw = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (e) {
    throw new QuizError(`Quizdatei ${rel}: kein gültiges JSON (${(e as Error).message}).`);
  }
  if (!Array.isArray(raw.questions)) fail(rel, undefined, 'Feld "questions" fehlt.');

  const questions = raw.questions.map((q: RawQuestion) => parseQuestion(rel, chapterId, chapter.title, q));
  const seen = new Set<string>();
  for (const q of questions) {
    if (q.objective !== undefined && q.objective > chapter.objectives.length)
      fail(rel, q.key.split("/")[1], `Lernziel ${q.objective} gibt es nicht (Kapitel hat ${chapter.objectives.length}).`);
    if (seen.has(q.key)) fail(rel, q.key.split("/")[1], "die ID kommt doppelt vor.");
    seen.add(q.key);
  }
  const status = (["draft", "review", "approved"].includes(raw.status as string) ? raw.status : "draft") as ChapterStatus;
  return { chapterId, status, questions };
}

/** All questions of a course, in chapter order. */
export function getCourseQuestions(courseId: string): Question[] {
  const course = getCourse(courseId);
  if (!course) return [];
  return course.chapters.flatMap((id) => getChapterQuiz(courseId, id)?.questions ?? []);
}
