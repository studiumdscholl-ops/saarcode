import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCourse, getCourses } from "@/lib/content";
import { getCourseQuestions } from "@/lib/quiz";
import { ModeTabs } from "@/components/mode-tabs";
import { Practice } from "@/components/quiz/practice";

export function generateStaticParams() {
  return getCourses().map((c) => ({ kurs: c.id }));
}

export async function generateMetadata({ params }: PageProps<"/kurse/[kurs]/wiederholen">): Promise<Metadata> {
  const { kurs } = await params;
  return { title: `Wiederholen · ${getCourse(kurs)?.title}` };
}

export default async function ReviewPage({ params }: PageProps<"/kurse/[kurs]/wiederholen">) {
  const { kurs } = await params;
  const course = getCourse(kurs);
  if (!course) notFound();
  const questions = getCourseQuestions(course.id);

  return (
    <>
      <nav className="breadcrumb" aria-label="Brotkrumen">
        <Link href="/">Meine Kurse</Link> / <Link href={`/kurse/${course.id}`}>{course.title}</Link> /{" "}
        <span>Wiederholen</span>
      </nav>
      <header className="course-header">
        <h1>{course.title}</h1>
      </header>
      <ModeTabs courseId={course.id} active="wiederholen" />
      <div className="quiz-page">
        {questions.length === 0 ? (
          <p className="muted">Für diesen Kurs gibt es noch keine Quizfragen.</p>
        ) : (
          <Practice
            courseId={course.id}
            questions={questions}
            scope="review"
            backHref={`/kurse/${course.id}`}
            backLabel="Zu den Kapiteln"
          />
        )}
      </div>
    </>
  );
}
