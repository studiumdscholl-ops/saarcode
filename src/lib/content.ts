import "server-only";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

/**
 * Content loader. All learning content lives in /content as files
 * (see content/README.md). Courses are data: adding a course means adding a folder.
 */

const COURSES_DIR = path.join(process.cwd(), "content", "courses");

export type ChapterStatus = "draft" | "review" | "approved";

export interface Course {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  order: number;
  chapters: string[];
}

export interface ChapterMeta {
  id: string;
  courseId: string;
  number: number;
  title: string;
  summary: string;
  duration: number;
  status: ChapterStatus;
  objectives: string[];
}

export interface Chapter extends ChapterMeta {
  body: string;
}

function readJson<T>(file: string): T {
  return JSON.parse(fs.readFileSync(file, "utf8")) as T;
}

export function getCourses(): Course[] {
  return fs
    .readdirSync(COURSES_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => readJson<Course>(path.join(COURSES_DIR, d.name, "course.json")))
    .sort((a, b) => a.order - b.order);
}

export function getCourse(courseId: string): Course | undefined {
  return getCourses().find((c) => c.id === courseId);
}

function chapterFile(courseId: string, chapterId: string) {
  return path.join(COURSES_DIR, courseId, "chapters", `${chapterId}.md`);
}

export function getChapter(courseId: string, chapterId: string): Chapter | undefined {
  const course = getCourse(courseId);
  const index = course?.chapters.indexOf(chapterId) ?? -1;
  if (!course || index === -1) return undefined;

  const { data, content } = matter(fs.readFileSync(chapterFile(courseId, chapterId), "utf8"));
  return {
    id: chapterId,
    courseId,
    number: index + 1,
    title: String(data.title ?? chapterId),
    summary: String(data.summary ?? ""),
    duration: Number(data.duration ?? 0),
    status: (data.status ?? "draft") as ChapterStatus,
    objectives: Array.isArray(data.objectives) ? data.objectives.map(String) : [],
    body: content,
  };
}

export function getChapters(courseId: string): ChapterMeta[] {
  const course = getCourse(courseId);
  if (!course) return [];
  return course.chapters.map((id) => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { body, ...meta } = getChapter(courseId, id)!;
    return meta;
  });
}
