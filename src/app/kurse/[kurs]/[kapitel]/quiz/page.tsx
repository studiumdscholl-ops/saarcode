import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getChapter, getCourse, getCourses } from "@/lib/content";
import { getChapterQuiz } from "@/lib/quiz";
import { Practice } from "@/components/quiz/practice";

export function generateStaticParams() {
  return getCourses().flatMap((c) =>
    c.chapters.filter((k) => getChapterQuiz(c.id, k)).map((kapitel) => ({ kurs: c.id, kapitel })),
  );
}

export async function generateMetadata({
  params,
}: PageProps<"/kurse/[kurs]/[kapitel]/quiz">): Promise<Metadata> {
  const { kurs, kapitel } = await params;
  return { title: `Quiz · ${getChapter(kurs, kapitel)?.title}` };
}

export default async function ChapterQuizPage({ params }: PageProps<"/kurse/[kurs]/[kapitel]/quiz">) {
  const { kurs, kapitel } = await params;
  const course = getCourse(kurs);
  const chapter = getChapter(kurs, kapitel);
  const quiz = getChapterQuiz(kurs, kapitel);
  if (!course || !chapter || !quiz) notFound();

  return (
    <div className="chapter">
      <nav className="breadcrumb" aria-label="Brotkrumen">
        <Link href="/">Meine Kurse</Link> / <Link href={`/kurse/${course.id}`}>{course.title}</Link> /{" "}
        <Link href={`/kurse/${course.id}/${chapter.id}`}>Kapitel {chapter.number}</Link> / <span>Quiz</span>
      </nav>
      <header className="chapter-header">
        <p className="chapter-number">Kapitel {chapter.number} · Quiz</p>
        <h1>{chapter.title}</h1>
      </header>
      <Practice
        courseId={course.id}
        questions={quiz.questions}
        scope="chapter"
        backHref={`/kurse/${course.id}/${chapter.id}`}
        backLabel="Zurück zum Kapitel"
      />
    </div>
  );
}
