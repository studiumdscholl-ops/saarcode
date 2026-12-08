"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import {
  getServerSnapshot as exServer,
  getSnapshot as exSnapshot,
  subscribe as exSubscribe,
} from "@/lib/exercise-store";
import {
  allExerciseKeys,
  computeBadges,
  computeXp,
  levelOf,
  MASTERY_LABEL,
  objectiveMastery,
  XP_RULES,
  type ChapterObjectives,
  type CourseObjectives,
  type LearningState,
  type ObjectiveMastery,
} from "@/lib/mastery";
import { useCompletedChapters, useCourseQuizState } from "@/components/quiz/use-quiz-state";
import { SyncStatusNote } from "@/components/lernstand-sync-client";

function useLearningState(courseId: string): LearningState {
  const chapters = useCompletedChapters(courseId);
  const quiz = useCourseQuizState(courseId);
  const exercises = useSyncExternalStore(exSubscribe, exSnapshot, exServer);
  return useMemo(() => ({ chapters, quiz, exercises }), [chapters, quiz, exercises]);
}

function useLernstand(map: CourseObjectives) {
  const state = useLearningState(map.courseId);
  return useMemo(() => {
    const exerciseKeys = allExerciseKeys(map);
    const mastery = objectiveMastery(map, state);
    const xp = computeXp(state, mastery, exerciseKeys);
    return {
      state,
      mastery,
      xp,
      level: levelOf(xp.total),
      badges: computeBadges(map, state, mastery, exerciseKeys),
    };
  }, [map, state]);
}

function MasteryChip({ m }: { m: ObjectiveMastery }) {
  return <span className={`mastery-chip mastery-${m.level}`}>{MASTERY_LABEL[m.level]}</span>;
}

function MasteryBar({ m }: { m: ObjectiveMastery }) {
  const percent = Math.round(m.score * 100);
  return (
    <div
      className={`mastery-bar mastery-${m.level}`}
      role="meter"
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`Lernziel ${m.index}: ${percent} %`}
    >
      <div style={{ width: `${percent}%` }} />
    </div>
  );
}

/** Kompakt in der Seitenleiste der Kursübersicht. */
export function LevelSummary({ map }: { map: CourseObjectives }) {
  const { level, mastery } = useLernstand(map);
  const secure = mastery.filter((m) => m.level === "sicher").length;
  return (
    <div className="level-summary">
      <div className="level-line">
        <span className="level-number" aria-hidden="true">
          {level.level}
        </span>
        <div>
          <strong>
            Level {level.level}: {level.name}
          </strong>
          <div className="muted">{level.xp} XP</div>
        </div>
      </div>
      <p className="muted level-objectives">
        {secure} von {mastery.length} Lernzielen sicher
      </p>
      <Link href={`/kurse/${map.courseId}/lernstand`} className="link-arrow">
        Mein Lernstand →
      </Link>
    </div>
  );
}

/** Lernziele eines Kapitels mit Stand, ersetzt die reine Liste im Kapitelkopf. */
export function ChapterObjectiveList({ courseId, chapter }: { courseId: string; chapter: ChapterObjectives }) {
  const map = useMemo(() => ({ courseId, chapters: [chapter] }), [courseId, chapter]);
  const { mastery } = useLernstand(map);
  return (
    <ul className="objective-list">
      {mastery.map((m) => (
        <li key={m.index}>
          <span>{m.text}</span>
          {m.total > 0 && <MasteryChip m={m} />}
        </li>
      ))}
    </ul>
  );
}

function nextSteps(mastery: ObjectiveMastery[], completed: Record<string, string>) {
  // 1. Lernziele mit zuletzt falsch beantworteten Fragen, 2. begonnene, 3. offene aus abgeschlossenen Kapiteln.
  const rank = (m: ObjectiveMastery) =>
    m.shaky > 0 ? 0 : m.level === "begonnen" ? 1 : m.level === "offen" && m.chapterId in completed ? 2 : 3;
  return mastery
    .filter((m) => m.total > 0 && m.level !== "sicher" && m.level !== "gefestigt" && rank(m) < 3)
    .sort((a, b) => rank(a) - rank(b) || a.score - b.score || a.chapterNumber - b.chapterNumber)
    .slice(0, 3);
}

export function Lernstand({ map }: { map: CourseObjectives }) {
  const { state, mastery, xp, level, badges } = useLernstand(map);
  const counts = { offen: 0, begonnen: 0, gefestigt: 0, sicher: 0 };
  mastery.forEach((m) => counts[m.level]++);
  const steps = nextSteps(mastery, state.chapters);
  const base = `/kurse/${map.courseId}`;

  return (
    <div className="lernstand">
      <section className="card level-card" aria-labelledby="level-title">
        <div className="card-body">
          <div className="level-head">
            <span className="level-number level-number-lg" aria-hidden="true">
              {level.level}
            </span>
            <div>
              <h2 id="level-title">
                Level {level.level}: {level.name}
              </h2>
              <p className="muted">
                {level.xp} XP
                {level.nextXp !== undefined && <> · noch {level.nextXp - level.xp} XP bis Level {level.level + 1}</>}
              </p>
            </div>
          </div>
          <div className="progress-track" aria-hidden="true">
            <div className="progress-fill" style={{ width: `${Math.round(level.toNext * 100)}%` }} />
          </div>
          <p className="muted sync-line">
            <SyncStatusNote />
          </p>
          <dl className="xp-breakdown">
            <div><dt>Lernziele sicher</dt><dd>{xp.objectives}</dd></div>
            <div><dt>Fragen gefestigt</dt><dd>{xp.questions}</dd></div>
            <div><dt>Übungen gelöst</dt><dd>{xp.exercises}</dd></div>
            <div><dt>Kapitel</dt><dd>{xp.chapters}</dd></div>
            <div><dt>Prüfung</dt><dd>{xp.exam}</dd></div>
          </dl>
        </div>
      </section>

      <section aria-labelledby="kann-title">
        <h2 id="kann-title" className="section-title">
          Was du wirklich kannst
        </h2>
        <div className="mastery-summary">
          {(["sicher", "gefestigt", "begonnen", "offen"] as const).map((l) => (
            <div key={l} className={`mastery-count mastery-${l}`}>
              <strong>{counts[l]}</strong>
              <span>{MASTERY_LABEL[l]}</span>
            </div>
          ))}
        </div>
        <p className="muted">
          von {mastery.length} Lernzielen. „Sicher“ heißt: die Fragen dazu an mindestens zwei verschiedenen Tagen
          richtig beantwortet oder die Übung dazu gelöst.
        </p>
      </section>

      {steps.length > 0 && (
        <section className="rainbow-box next-steps" aria-labelledby="next-title">
          <h2 id="next-title">Als Nächstes üben</h2>
          <ul>
            {steps.map((m) => (
              <li key={`${m.chapterId}-${m.index}`}>
                <span>
                  <strong>Kapitel {m.chapterNumber}:</strong> {m.text}
                  {m.shaky > 0 && (
                    <span className="muted"> ({m.shaky} {m.shaky === 1 ? "Frage" : "Fragen"} zuletzt falsch)</span>
                  )}
                </span>
                <Link href={`${base}/${m.chapterId}/quiz`} className="button button-ghost">
                  Üben
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="ziele-title">
        <h2 id="ziele-title" className="section-title">
          Lernziele pro Kapitel
        </h2>
        <div className="objective-chapters">
          {map.chapters.map((ch) => {
            const ms = mastery.filter((m) => m.chapterId === ch.id);
            return (
              <details key={ch.id} className="objective-chapter" open={ms.some((m) => m.level !== "offen")}>
                <summary>
                  <span className="chapter-number">Kapitel {ch.number}</span> {ch.title}
                  <span className="objective-dots" aria-hidden="true">
                    {ms.map((m) => (
                      <span key={m.index} className={`dot mastery-${m.level}`} />
                    ))}
                  </span>
                </summary>
                <ul>
                  {ms.map((m) => (
                    <li key={m.index}>
                      <div className="objective-text">
                        <span>{m.text}</span>
                        <span className="muted">
                          {m.attempted} von {m.total} Prüfpunkten bearbeitet
                        </span>
                      </div>
                      <MasteryBar m={m} />
                      <MasteryChip m={m} />
                    </li>
                  ))}
                </ul>
                <p className="objective-links">
                  <Link href={`${base}/${ch.id}`}>Kapitel lesen</Link> · <Link href={`${base}/${ch.id}/quiz`}>Kapitel-Quiz</Link>
                </p>
              </details>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="badges-title">
        <h2 id="badges-title" className="section-title">
          Abzeichen
        </h2>
        <ul className="badge-grid">
          {badges.map((b) => (
            <li key={b.id} className={`badge-card ${b.earned ? "is-earned" : ""}`}>
              <span className="badge-icon" aria-hidden="true">
                {b.icon}
              </span>
              <strong>{b.title}</strong>
              <span className="muted">{b.earned ? "Erreicht" : b.how}</span>
            </li>
          ))}
        </ul>
      </section>

      <details className="how-calculated">
        <summary>Wie wird das berechnet?</summary>
        <ul>
          <li>
            Jede Quizfrage und jede Übung ist einem Lernziel ihres Kapitels zugeordnet (in den Inhaltsdateien,
            reviewbar).
          </li>
          <li>
            Fragen wandern im Leitner-System durch fünf Boxen. Eine Box höher geht es nur, wenn die Frage
            wieder fällig ist. Zweimal hintereinander dasselbe Quiz zählt also nicht doppelt.
          </li>
          <li>
            Stand eines Lernziels = Durchschnitt seiner Prüfpunkte (Box 1: 10 %, Box 2: 40 %, Box 3: 70 %, Box 4:
            90 %, Box 5 oder gelöste Übung: 100 %). Ab 40 % „Gefestigt“, ab 70 % „Sicher“.
          </li>
          <li>
            XP: {XP_RULES.objectiveSecure} je sicheres Lernziel, {XP_RULES.perBox} je erreichte Box einer Frage,{" "}
            {XP_RULES.exercise} je Übung, {XP_RULES.chapter} je Kapitel, bis {XP_RULES.examMax} für die beste
            bestandene Prüfung. Bloßes Wiederholen bringt keine XP.
          </li>
        </ul>
        <p className="muted">
          <SyncStatusNote /> <Link href="/datenschutz">Mehr zum Datenschutz</Link>
        </p>
      </details>
    </div>
  );
}
