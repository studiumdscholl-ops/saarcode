import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCourse, getCourses } from "@/lib/content";
import { getCourseObjectives } from "@/lib/objectives";
import { ModeTabs } from "@/components/mode-tabs";
import { Lernstand } from "@/components/lernstand";

export function generateStaticParams() {
  return getCourses().map((c) => ({ kurs: c.id }));
}

export async function generateMetadata({ params }: PageProps<"/kurse/[kurs]/lernstand">): Promise<Metadata> {
  const { kurs } = await params;
  return { title: `Mein Lernstand · ${getCourse(kurs)?.title}` };
}

export default async function LernstandPage({ params }: PageProps<"/kurse/[kurs]/lernstand">) {
  const { kurs } = await params;
  const course = getCourse(kurs);
  if (!course) notFound();

  return (
    <>
      <nav className="breadcrumb" aria-label="Brotkrumen">
        <Link href="/">Startseite</Link> / <Link href={`/kurse/${course.id}`}>{course.title}</Link> /{" "}
        <span>Mein Lernstand</span>
      </nav>
      <header className="course-header">
        <h1>Mein Lernstand</h1>
        <p className="lead">Was du in {course.title} schon sicher kannst und was du als Nächstes üben solltest.</p>
      </header>
      <ModeTabs courseId={course.id} active="lernstand" />
      <Lernstand map={getCourseObjectives(course.id)} />
    </>
  );
}
