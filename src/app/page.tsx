import Link from "next/link";
import { getChapters, getCourses } from "@/lib/content";
import { CourseProgress } from "@/components/progress";

export default function Home() {
  const courses = getCourses();

  return (
    <>
      <section className="intro">
        <h1>Willkommen in der WebWerkstatt</h1>
        <p>
          Lerne, wie Websites und Web-Apps entstehen: <strong>selbst programmiert</strong> und{" "}
          <strong>mit KI-Tools gebaut</strong>. Jedes Kapitel verbindet beide Wege.
        </p>
      </section>

      <h2 className="section-title">Meine Kurse</h2>
      <div className="course-grid">
        {courses.map((course) => {
          const chapters = getChapters(course.id);
          const available = chapters.length > 0;
          return (
            <article key={course.id} className="card course-card">
              <div className="course-card-banner" aria-hidden="true">
                <span>{course.order === 1 ? "{ }" : "</>"}</span>
              </div>
              <div className="card-body">
                <h3>
                  {available ? (
                    <Link href={`/kurse/${course.id}`}>{course.title}</Link>
                  ) : (
                    course.title
                  )}
                </h3>
                <p className="muted">{course.subtitle}</p>
                {available ? (
                  <CourseProgress courseId={course.id} chapterIds={chapters.map((c) => c.id)} />
                ) : (
                  <span className="badge">In Vorbereitung</span>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
