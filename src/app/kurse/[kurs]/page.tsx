import type { Metadata } from "next";
import Link from "next/link";
import { MoodleGradeStatus } from "@/components/moodle-grade-status";
import { notFound } from "next/navigation";
import { getChapters, getCourse, getCourses } from "@/lib/content";
import { ChapterCheck, ContinueLink, CourseProgress } from "@/components/progress";
import { ModeTabs } from "@/components/mode-tabs";
import { LevelSummary } from "@/components/lernstand";
import { getCourseObjectives } from "@/lib/objectives";

export function generateStaticParams() {
  return getCourses().map((c) => ({ kurs: c.id }));
}

export async function generateMetadata({ params }: PageProps<"/kurse/[kurs]">): Promise<Metadata> {
  const { kurs } = await params;
  return { title: getCourse(kurs)?.title };
}

export default async function CoursePage({ params }: PageProps<"/kurse/[kurs]">) {
  const { kurs } = await params;
  const course = getCourse(kurs);
  if (!course) notFound();
  const chapters = getChapters(course.id);
  const ids = chapters.map((c) => c.id);

  return (
    <>
      <nav className="breadcrumb" aria-label="Brotkrumen">
        <Link href="/">Startseite</Link> / <Link href="/kurse">Kurse</Link> / <span>{course.title}</span>
      </nav>

      <header className="course-header">
        <h1>{course.title}</h1>
        <p className="lead">{course.description}</p>
      </header>

      <ModeTabs courseId={course.id} active="lernen" />
      <MoodleGradeStatus here={course.id} />

      <div className="course-layout">
        <section aria-labelledby="chapters-title">
          <h2 id="chapters-title" className="section-title">
            Kapitel
          </h2>
          {chapters.length === 0 ? (
            <p className="muted">Die Kapitel dieses Kurses sind in Vorbereitung.</p>
          ) : (
            <ol className="chapter-list">
              {chapters.map((ch) => (
                <li key={ch.id} className="chapter-item">
                  <ChapterCheck courseId={course.id} chapterId={ch.id} />
                  <div className="chapter-item-text">
                    <Link href={`/kurse/${course.id}/${ch.id}`} className="chapter-link">
                      <span className="chapter-number">Kapitel {ch.number}</span>
                      {ch.title}
                    </Link>
                    <p className="muted">{ch.summary}</p>
                  </div>
                  <span className="chapter-duration">{ch.duration} Min.</span>
                </li>
              ))}
            </ol>
          )}
        </section>

        <aside className="card sidebar-card">
          <div className="card-body">
            <h2 className="sidebar-title">Dein Fortschritt</h2>
            <CourseProgress courseId={course.id} chapterIds={ids} showReset />
            <ContinueLink
              courseId={course.id}
              chapterIds={ids}
              chapterTitles={chapters.map((c) => c.title)}
            />
            <LevelSummary map={getCourseObjectives(course.id)} />
          </div>
        </aside>
      </div>
    </>
  );
}
