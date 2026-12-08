import type { Metadata } from "next";
import Link from "next/link";
import { getChapters, getCourses } from "@/lib/content";
import { CourseOverview, type OverviewCourse } from "@/components/course-overview";

export const metadata: Metadata = { title: "Meine Kurse" };

/** All courses at a glance, like "Meine Kurse" in Moodle. Courses are data: a new folder shows up here. */
export default function CoursesPage() {
  const courses: OverviewCourse[] = getCourses().map((course) => {
    const chapters = getChapters(course.id);
    return {
      id: course.id,
      title: course.title,
      subtitle: course.subtitle,
      order: course.order,
      chapterIds: chapters.map((c) => c.id),
      chapterTitles: chapters.map((c) => c.title),
      minutes: chapters.reduce((sum, c) => sum + c.duration, 0),
    };
  });

  return (
    <>
      <nav className="breadcrumb" aria-label="Brotkrumen">
        <Link href="/">Startseite</Link> / <span>Kurse</span>
      </nav>
      <h1 className="rainbow-title">Meine Kurse</h1>
      <CourseOverview courses={courses} />
    </>
  );
}
