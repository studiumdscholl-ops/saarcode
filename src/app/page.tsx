import Link from "next/link";
import { getChapters, getCourses } from "@/lib/content";
import { CourseProgress } from "@/components/progress";

const MODES = [
  { label: "Lernen", text: "Kapitel lesen, Beispiele ausprobieren, Lernziele abhaken.", color: "#f7a824" },
  { label: "Wiederholen", text: "Karteikasten-Prinzip: Fragen kommen wieder, bis sie sitzen.", color: "#ed5d67" },
  { label: "Prüfung", text: "Gemischte Fragen auf Zeit, mit Auswertung pro Kapitel.", color: "#109ee1" },
];

function CourseArt({ variant, big }: { variant: number; big?: string }) {
  const code = variant % 2 === 1;
  return (
    <div className={`art art-${variant} ${code ? "art-code" : ""}`} aria-hidden="true">
      {big ? (
        <span className="art-big">{big}</span>
      ) : (
        <div className="art-window">
          <div className="art-lines">
            <i />
            <i />
            <i />
            <i />
          </div>
        </div>
      )}
    </div>
  );
}

export default function Home() {
  const courses = getCourses();
  const first = courses.find((c) => getChapters(c.id).length > 0);

  return (
    <>
      <h1 className="rainbow-title">Willkommen in der WebWerkstatt!</h1>

      <div className="tile-grid">
        {courses.map((course) => {
          const available = getChapters(course.id).length > 0;
          return (
            <Link
              key={course.id}
              href={`/kurse/${course.id}`}
              className={`tile ${available ? "" : "is-disabled"}`}
              aria-disabled={!available || undefined}
            >
              <CourseArt variant={course.order} />
              <span className="pill">{course.title}</span>
            </Link>
          );
        })}
        {first && (
          <>
            <Link href={`/kurse/${first.id}/wiederholen`} className="tile">
              <CourseArt variant={3} big="↻" />
              <span className="pill">Wiederholen</span>
            </Link>
            <Link href={`/kurse/${first.id}/pruefung`} className="tile">
              <CourseArt variant={4} big="✓" />
              <span className="pill">Prüfungsvorbereitung</span>
            </Link>
          </>
        )}
      </div>

      <section className="home-panel" aria-labelledby="intro-title">
        <div className="rainbow-box intro">
          <h2 id="intro-title">So lernst du in der WebWerkstatt</h2>
          <p>
            Lerne, wie Websites und Web-Apps entstehen: <strong>selbst programmiert</strong> und{" "}
            <strong>mit KI-Tools gebaut</strong>. Jedes Kapitel verbindet beide Wege. Dein Fortschritt
            wird in diesem Browser gespeichert.
          </p>
          <ul className="mode-list">
            {MODES.map((m) => (
              <li key={m.label}>
                <span className="mode-icon" style={{ background: m.color }} aria-hidden="true">
                  {m.label[0]}
                </span>
                <div>
                  <h3>{m.label}</h3>
                  <p>{m.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <hr className="home-divider" />

        <h2>Meine Kurse</h2>
        <div className="course-rows">
          {courses.map((course) => {
            const chapters = getChapters(course.id);
            const available = chapters.length > 0;
            return (
              <div key={course.id} className="course-row">
                <Link
                  href={`/kurse/${course.id}`}
                  className={`cta-tile ${available ? "" : "is-disabled"}`}
                  aria-disabled={!available || undefined}
                >
                  <span className="cta-icon" aria-hidden="true">
                    {course.order === 1 ? "</>" : "{ }"}
                  </span>
                  {available ? "Kurs öffnen" : "In Vorbereitung"}
                </Link>
                <div>
                  <h3>
                    <Link href={`/kurse/${course.id}`}>{course.title}</Link>
                  </h3>
                  <p className="muted">{course.subtitle}</p>
                  {available && (
                    <CourseProgress courseId={course.id} chapterIds={chapters.map((c) => c.id)} />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
