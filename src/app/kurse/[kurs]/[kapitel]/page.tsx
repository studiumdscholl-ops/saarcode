import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getChapter, getCourse, getCourses } from "@/lib/content";
import { ChapterBody } from "@/components/chapter-body";
import { parseChapterBody } from "@/lib/interactive";
import { CompleteButton } from "@/components/progress";
import { getChapterQuiz } from "@/lib/quiz";
import { Tutor } from "@/components/tutor";
import { MoodleGradeStatus } from "@/components/moodle-grade-status";
import { ChapterObjectiveList } from "@/components/lernstand";
import { getCourseObjectives } from "@/lib/objectives";

export function generateStaticParams() {
  return getCourses().flatMap((c) => c.chapters.map((kapitel) => ({ kurs: c.id, kapitel })));
}

export async function generateMetadata({
  params,
}: PageProps<"/kurse/[kurs]/[kapitel]">): Promise<Metadata> {
  const { kurs, kapitel } = await params;
  return { title: getChapter(kurs, kapitel)?.title };
}

const STATUS_LABEL = { draft: "Entwurf", review: "Im Review", approved: "Geprüft" } as const;

export default async function ChapterPage({ params }: PageProps<"/kurse/[kurs]/[kapitel]">) {
  const { kurs, kapitel } = await params;
  const course = getCourse(kurs);
  const chapter = getChapter(kurs, kapitel);
  if (!course || !chapter) notFound();

  const index = chapter.number - 1;
  const prevId = course.chapters[index - 1];
  const nextId = course.chapters[index + 1];
  const prev = prevId ? getChapter(kurs, prevId) : undefined;
  const next = nextId ? getChapter(kurs, nextId) : undefined;
  const quiz = getChapterQuiz(kurs, kapitel);
  const objectives = getCourseObjectives(kurs).chapters.find((c) => c.id === kapitel)!;

  return (
    <article className="chapter">
      <nav className="breadcrumb" aria-label="Brotkrumen">
        <Link href="/">Startseite</Link> / <Link href={`/kurse/${course.id}`}>{course.title}</Link>{" "}
        / <span>Kapitel {chapter.number}</span>
      </nav>

      <header className="chapter-header">
        <p className="chapter-number">
          Kapitel {chapter.number} von {course.chapters.length} · {chapter.duration} Min.
          <span className={`badge badge-${chapter.status}`}>{STATUS_LABEL[chapter.status]}</span>
        </p>
        <h1>{chapter.title}</h1>
        <p className="lead">{chapter.summary}</p>
      </header>

      {chapter.objectives.length > 0 && (
        <section className="objectives" aria-labelledby="objectives-title">
          <h2 id="objectives-title">Lernziele</h2>
          <ChapterObjectiveList courseId={course.id} chapter={objectives} />
        </section>
      )}

      <MoodleGradeStatus here={`${kurs}/${kapitel}`} />

      <ChapterBody
        segments={parseChapterBody(`${kurs}/${kapitel}.md`, chapter.id, chapter.title, chapter.body)}
        storePrefix={`${kurs}/${kapitel}`}
      />

      <footer className="chapter-footer">
        {quiz && (
          <aside className="quiz-teaser">
            <div>
              <strong>Teste dein Wissen</strong>
              <p className="muted">{quiz.questions.length} Fragen zu diesem Kapitel, mit sofortiger Rückmeldung.</p>
            </div>
            <Link className="button button-ghost" href={`/kurse/${course.id}/${chapter.id}/quiz`}>
              Quiz starten
            </Link>
          </aside>
        )}
        <CompleteButton courseId={course.id} chapterId={chapter.id} />
        <div className="chapter-pager">
          {prev ? (
            <Link href={`/kurse/${course.id}/${prev.id}`} className="pager-link">
              ← {prev.title}
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link href={`/kurse/${course.id}/${next.id}`} className="pager-link pager-next">
              {next.title} →
            </Link>
          ) : (
            <Link href={`/kurse/${course.id}`} className="pager-link pager-next">
              Zur Kursübersicht →
            </Link>
          )}
        </div>
      </footer>

      <Tutor kurs={course.id} kapitel={chapter.id} chapterTitle={`Kapitel ${chapter.number}: ${chapter.title}`} />
    </article>
  );
}
