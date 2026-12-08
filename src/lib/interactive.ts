import "server-only";
import matter from "gray-matter";
import { parseQuestion, type RawQuestion } from "@/lib/quiz";
import type { Question } from "@/lib/quiz-types";

/**
 * Interactive blocks inside chapter Markdown (format: content/README.md).
 *
 *   ```live     editable code with live preview (HTML/CSS/JS)
 *   ```uebung   exercise: task, starter code, automatic checks, hints, solution
 *   ```frage    one quiz question (same JSON format as *.quiz.json) right in the text
 *
 * The chapter body is split into Markdown text and these blocks on the server.
 * Mistakes in a block fail the build with a message naming chapter and block.
 */

export type CodeFiles = { html: string; css: string; js: string };
export type FileName = keyof CodeFiles;

export interface LiveBlock {
  kind: "live";
  title?: string;
  height: number;
  files: CodeFiles;
  /** Which tabs the editor shows (the files the author filled). */
  tabs: FileName[];
}

export interface ExerciseCheck {
  text: string;
  test: string;
}

export interface ExerciseBlock {
  kind: "uebung";
  id: string;
  title: string;
  /** Learning objective this exercise practises (1-based, field `lernziel`). */
  objective?: number;
  task: string;
  hints: string[];
  checks: ExerciseCheck[];
  height: number;
  files: CodeFiles;
  solution: CodeFiles;
  tabs: FileName[];
}

export interface QuestionBlock {
  kind: "frage";
  question: Question;
}

export type Segment = { kind: "markdown"; text: string } | LiveBlock | ExerciseBlock | QuestionBlock;

const FENCE = /^(`{3,})(live|uebung|frage)[ \t]*\n([\s\S]*?)\n\1[ \t]*$/gm;
const FILE_NAMES: FileName[] = ["html", "css", "js"];

class BlockError extends Error {}

/** Splits "=== html ===" … "=== loesung js ===" sections. Without markers the whole text is HTML. */
function parseSections(where: string, body: string) {
  const sections: Record<string, string> = {};
  const re = /^===[ \t]*([a-zäöü ]+?)[ \t]*===[ \t]*$/gm;
  const marks = [...body.matchAll(re)];
  if (marks.length === 0) {
    sections.html = body.trim();
    return sections;
  }
  if (body.slice(0, marks[0].index).trim())
    throw new BlockError(`${where}: Text vor dem ersten "=== html/css/js ===" ist nicht erlaubt.`);
  marks.forEach((m, i) => {
    const name = m[1].trim().replace(/\s+/g, " ");
    const ok = /^(loesung )?(html|css|js)$/.test(name);
    if (!ok) throw new BlockError(`${where}: unbekannter Abschnitt "=== ${name} ===" (erlaubt: html, css, js, loesung html, …).`);
    const end = i + 1 < marks.length ? marks[i + 1].index : body.length;
    sections[name] = body.slice(m.index + m[0].length, end).replace(/^\n/, "").replace(/\s+$/, "");
  });
  return sections;
}

function files(sections: Record<string, string>, prefix = ""): CodeFiles {
  return {
    html: sections[`${prefix}html`] ?? "",
    css: sections[`${prefix}css`] ?? "",
    js: sections[`${prefix}js`] ?? "",
  };
}

function frontmatter(where: string, raw: string) {
  try {
    // Options object disables gray-matter's cache, which would hide parse errors on a second call.
    return matter(raw.startsWith("---") ? raw : `---\n---\n${raw}`, {});
  } catch (e) {
    throw new BlockError(`${where}: Kopfbereich (YAML) fehlerhaft: ${(e as Error).message}`);
  }
}

function asHeight(v: unknown) {
  const n = Number(v);
  return Number.isFinite(n) && n >= 80 && n <= 900 ? n : 240;
}

function parseLive(where: string, raw: string): LiveBlock {
  const { data, content } = frontmatter(where, raw);
  const sections = parseSections(where, content);
  return {
    kind: "live",
    title: typeof data.title === "string" ? data.title : undefined,
    height: asHeight(data.height),
    files: files(sections),
    tabs: FILE_NAMES.filter((f) => f in sections),
  };
}

function parseExercise(where: string, raw: string, seen: Set<string>): ExerciseBlock {
  const { data, content } = frontmatter(where, raw);
  if (typeof data.id !== "string" || !/^[a-z0-9-]+$/.test(data.id))
    throw new BlockError(`${where}: Übung braucht eine "id" (Kleinbuchstaben, Ziffern, Bindestrich).`);
  if (seen.has(data.id)) throw new BlockError(`${where}: Übungs-ID "${data.id}" kommt doppelt vor.`);
  seen.add(data.id);
  const at = `${where} (Übung "${data.id}")`;
  if (typeof data.title !== "string") throw new BlockError(`${at}: Feld "title" fehlt.`);
  if (typeof data.aufgabe !== "string") throw new BlockError(`${at}: Feld "aufgabe" fehlt.`);
  if (data.lernziel !== undefined && !(Number.isInteger(data.lernziel) && data.lernziel >= 1))
    throw new BlockError(`${at}: "lernziel" muss die Nummer eines Lernziels sein (1, 2, 3 …).`);
  const checks = Array.isArray(data.pruefungen) ? data.pruefungen : [];
  if (checks.length === 0) throw new BlockError(`${at}: mindestens eine Prüfung unter "pruefungen" nötig.`);
  const parsedChecks = checks.map((c: { text?: unknown; test?: unknown }, i: number) => {
    if (typeof c?.text !== "string" || typeof c?.test !== "string")
      throw new BlockError(`${at}: Prüfung ${i + 1} braucht "text" und "test".`);
    try {
      new Function(`return (async () => {${c.test}\n})`);
    } catch (e) {
      throw new BlockError(`${at}: Prüfung ${i + 1} ist kein gültiges JavaScript: ${(e as Error).message}`);
    }
    return { text: c.text, test: c.test };
  });
  const sections = parseSections(at, content);
  const solution = files(sections, "loesung ");
  const tabs = FILE_NAMES.filter((f) => f in sections || `loesung ${f}` in sections);
  return {
    kind: "uebung",
    id: data.id,
    title: data.title,
    ...(data.lernziel !== undefined ? { objective: data.lernziel as number } : {}),
    task: data.aufgabe,
    hints: Array.isArray(data.hinweise) ? data.hinweise.map(String) : [],
    checks: parsedChecks,
    height: asHeight(data.height),
    files: files(sections),
    solution,
    tabs: tabs.length ? tabs : ["html"],
  };
}

function parseInlineQuestion(where: string, raw: string, chapterId: string, chapterTitle: string): QuestionBlock {
  let json: RawQuestion;
  try {
    json = JSON.parse(raw);
  } catch (e) {
    throw new BlockError(`${where}: Frage ist kein gültiges JSON (${(e as Error).message}).`);
  }
  json.id = `inline-${String(json.id ?? "")}`;
  return { kind: "frage", question: parseQuestion(where, chapterId, chapterTitle, json) };
}

export function parseChapterBody(file: string, chapterId: string, chapterTitle: string, body: string): Segment[] {
  const segments: Segment[] = [];
  const seen = new Set<string>();
  let last = 0;
  let n = 0;
  for (const m of body.matchAll(FENCE)) {
    n++;
    const where = `Kapitel ${file}, Block ${n} (${m[2]})`;
    if (m.index > last) segments.push({ kind: "markdown", text: body.slice(last, m.index) });
    if (m[2] === "live") segments.push(parseLive(where, m[3]));
    else if (m[2] === "uebung") segments.push(parseExercise(where, m[3], seen));
    else segments.push(parseInlineQuestion(where, m[3], chapterId, chapterTitle));
    last = m.index + m[0].length;
  }
  if (last < body.length) segments.push({ kind: "markdown", text: body.slice(last) });
  return segments;
}
