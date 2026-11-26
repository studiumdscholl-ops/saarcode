import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCourse, getCourses } from "@/lib/content";
import { getCourseQuestions } from "@/lib/quiz";
import { ModeTabs } from "@/components/mode-tabs";
import { ExamMode } from "@/components/quiz/exam";

export function generateStaticParams() {
  return getCourses().map((c) => ({ kurs: c.id }));
}

export async function generateMetadata({ params }: PageProps<"/kurse/[kurs]/pruefung">): Promise<Metadata> {
  const { kurs } = await params;
  return { title: `Prüfungsvorbereitung · ${getCourse(kurs)?.title}` };
}

export default async function ExamPage({ params }: PageProps<"/kurse/[kurs]/pruefung">) {
  const { kurs } = await params;
  const course = getCourse(kurs);
  if (!course) notFound();
  const questions = getCourseQuestions(course.id);

  return (
    <>
      <nav className="breadcrumb" aria-label="Brotkrumen">
        <Link href="/">Meine Kurse</Link> / <Link href={`/kurse/${course.id}`}>{course.title}</Link> /{" "}
        <span>Prüfungsvorbereitung</span>
      </nav>
      <header className="course-header">
        <h1>{course.title}</h1>
      </header>
      <ModeTabs courseId={course.id} active="pruefung" />
      <div className="quiz-page">
        {questions.length === 0 ? (
          <p className="muted">Für diesen Kurs gibt es noch keine Quizfragen.</p>
        ) : (
          <ExamMode courseId={course.id} questions={questions} />
        )}
      </div>
    </>
  );
}
