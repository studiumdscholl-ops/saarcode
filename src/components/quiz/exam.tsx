"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { emptyAnswer, grade, isAnswered, type Answer, type Question } from "@/lib/quiz-types";
import { recordAnswers, recordExam } from "@/lib/quiz-store";
import { QuestionView } from "./question-view";
import { optionOrders, shuffle } from "./shuffle";
import { useCourseQuizState } from "./use-quiz-state";

const SECONDS_PER_QUESTION = 60;
/** Share of correct answers needed to pass, as in most htw saar exams. */
const PASS_RATIO = 0.5;
const SIZES = [10, 20, 40] as const;

interface Exam {
  questions: Question[];
  answers: Answer[];
  orders: Record<string, number[]>;
  current: number;
  startedAt: number;
  timeLimitSec: number;
  finishedAt?: number;
  timedOut?: boolean;
}

/** Picks n questions spread evenly over the chapters (round robin over shuffled chapter lists). */
function pickQuestions(all: Question[], n: number) {
  const byChapter = new Map<string, Question[]>();
  for (const q of all) byChapter.set(q.chapterId, [...(byChapter.get(q.chapterId) ?? []), q]);
  const lists = shuffle([...byChapter.values()].map((l) => shuffle(l)));
  const picked: Question[] = [];
  while (picked.length < n && lists.some((l) => l.length > 0)) {
    for (const l of lists) if (l.length && picked.length < n) picked.push(l.shift()!);
  }
  return shuffle(picked);
}

const formatTime = (sec: number) =>
  `${Math.floor(sec / 60)}:${String(Math.max(0, Math.floor(sec % 60))).padStart(2, "0")}`;

export function ExamMode({ courseId, questions }: { courseId: string; questions: Question[] }) {
  const [exam, setExam] = useState<Exam | null>(null);
  const [size, setSize] = useState<number>(Math.min(SIZES[0], questions.length));

  function start() {
    const picked = pickQuestions(questions, size);
    setExam({
      questions: picked,
      answers: picked.map(emptyAnswer),
      orders: optionOrders(picked.map((q) => ({ key: q.key, options: "options" in q ? q.options : [] }))),
      current: 0,
      startedAt: Date.now(),
      timeLimitSec: picked.length * SECONDS_PER_QUESTION,
    });
  }

  if (!exam) return <ExamSetup {...{ courseId, questions, size, setSize, start }} />;
  if (exam.finishedAt) return <ExamResultView exam={exam} courseId={courseId} onRestart={() => setExam(null)} />;
  return <ExamRunning exam={exam} setExam={setExam} courseId={courseId} />;
}

function ExamSetup({
  courseId,
  questions,
  size,
  setSize,
  start,
}: {
  courseId: string;
  questions: Question[];
  size: number;
  setSize: (n: number) => void;
  start: () => void;
}) {
  const { exams } = useCourseQuizState(courseId);
  const sizes = [...SIZES.filter((s) => s < questions.length), questions.length];

  return (
    <div className="card quiz-start">
      <div className="card-body">
        <h2>Prüfungsvorbereitung</h2>
        <p className="muted">
          Ein gemischter Test aus allen Kapiteln, wie in einer echten Prüfung: mit Zeitlimit und ohne Rückmeldung
          zwischendurch. Die Auswertung mit Lösungen bekommst du am Ende.
        </p>
        <fieldset className="exam-sizes">
          <legend>Anzahl der Fragen</legend>
          {sizes.map((n) => (
            <label key={n} className={`chip ${size === n ? "is-active" : ""}`}>
              <input type="radio" name="exam-size" checked={size === n} onChange={() => setSize(n)} />
              {n === questions.length ? `Alle (${n})` : n}
            </label>
          ))}
        </fieldset>
        <p>
          Zeitlimit: <strong>{(size * SECONDS_PER_QUESTION) / 60} Minuten</strong> · Bestanden ab{" "}
          <strong>{PASS_RATIO * 100} %</strong>
        </p>
        <div className="quiz-actions">
          <button type="button" className="button button-primary" onClick={start}>
            Prüfung starten
          </button>
        </div>

        {exams.length > 0 && (
          <section className="exam-history">
            <h3>Deine letzten Versuche</h3>
            <ul>
              {exams.slice(0, 5).map((e) => {
                const pct = Math.round((e.correct / e.total) * 100);
                return (
                  <li key={e.date}>
                    <span>{new Date(e.date).toLocaleString("de-DE", { dateStyle: "short", timeStyle: "short" })}</span>
                    <span>
                      {e.correct}/{e.total} richtig
                    </span>
                    <span className={pct >= PASS_RATIO * 100 ? "text-success" : "text-danger"}>{pct} %</span>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

function ExamRunning({
  exam,
  setExam,
  courseId,
}: {
  exam: Exam;
  setExam: (e: Exam) => void;
  courseId: string;
}) {
  const [now, setNow] = useState(() => exam.startedAt);
  const [confirming, setConfirming] = useState(false);
  const examRef = useRef(exam);
  useEffect(() => {
    examRef.current = exam;
  });

  const remaining = exam.timeLimitSec - (now - exam.startedAt) / 1000;
  const open = exam.questions.filter((q, i) => !isAnswered(q, exam.answers[i])).length;

  function finish(timedOut = false) {
    const e = examRef.current;
    const finishedAt = Date.now();
    const results = e.questions.map((q, i) => ({ key: q.key, correct: grade(q, e.answers[i]) }));
    recordAnswers(courseId, results);
    recordExam(courseId, {
      date: new Date(finishedAt).toISOString(),
      correct: results.filter((r) => r.correct).length,
      total: results.length,
      durationSec: Math.round((finishedAt - e.startedAt) / 1000),
      timeLimitSec: e.timeLimitSec,
    });
    setExam({ ...e, finishedAt, timedOut });
    window.scrollTo({ top: 0 });
  }
  const finishRef = useRef(finish);
  useEffect(() => {
    finishRef.current = finish;
  });

  useEffect(() => {
    const id = window.setInterval(() => {
      const t = Date.now();
      setNow(t);
      const e = examRef.current;
      if (t - e.startedAt >= e.timeLimitSec * 1000) {
        window.clearInterval(id);
        finishRef.current(true);
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const q = exam.questions[exam.current];
  const go = (i: number) => {
    setConfirming(false);
    setExam({ ...exam, current: i });
  };

  return (
    <div className="exam">
      <div className="exam-bar card">
        <span>
          Frage {exam.current + 1} von {exam.questions.length}
        </span>
        <span className={`exam-timer ${remaining < 60 ? "is-low" : ""}`} aria-live="off">
          ⏱ {formatTime(remaining)}
        </span>
      </div>

      <nav className="exam-dots" aria-label="Fragenübersicht">
        {exam.questions.map((qq, i) => (
          <button
            key={qq.key}
            type="button"
            className={`exam-dot ${i === exam.current ? "is-current" : ""} ${isAnswered(qq, exam.answers[i]) ? "is-answered" : ""}`}
            onClick={() => go(i)}
            aria-label={`Frage ${i + 1}${isAnswered(qq, exam.answers[i]) ? ", beantwortet" : ""}`}
            aria-current={i === exam.current}
          >
            {i + 1}
          </button>
        ))}
      </nav>

      <div className="card quiz-card">
        <div className="card-body">
          <QuestionView
            key={q.key}
            question={q}
            answer={exam.answers[exam.current]}
            order={exam.orders[q.key]}
            onChange={(a) => {
              const answers = [...exam.answers];
              answers[exam.current] = a;
              setExam({ ...exam, answers });
            }}
            heading={q.chapterTitle}
          />
          <div className="quiz-actions exam-nav">
            <button
              type="button"
              className="button button-ghost"
              disabled={exam.current === 0}
              onClick={() => go(exam.current - 1)}
            >
              ← Zurück
            </button>
            {exam.current + 1 < exam.questions.length ? (
              <button type="button" className="button button-primary" onClick={() => go(exam.current + 1)}>
                Weiter →
              </button>
            ) : (
              <button type="button" className="button button-primary" onClick={() => setConfirming(true)}>
                Abgeben
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="exam-submit">
        {confirming ? (
          <div className="confirm" role="alert">
            <span>
              {open > 0
                ? `Noch ${open} ${open === 1 ? "Frage" : "Fragen"} unbeantwortet. Trotzdem abgeben?`
                : "Alle Fragen beantwortet. Jetzt abgeben?"}
            </span>
            <button type="button" className="button button-primary" onClick={() => finish()}>
              Ja, abgeben
            </button>
            <button type="button" className="button button-ghost" onClick={() => setConfirming(false)}>
              Weiter bearbeiten
            </button>
          </div>
        ) : (
          <button type="button" className="link-button" onClick={() => setConfirming(true)}>
            Prüfung vorzeitig abgeben
          </button>
        )}
      </div>
    </div>
  );
}

function ExamResultView({ exam, courseId, onRestart }: { exam: Exam; courseId: string; onRestart: () => void }) {
  const results = exam.questions.map((q, i) => grade(q, exam.answers[i]));
  const right = results.filter(Boolean).length;
  const pct = Math.round((right / results.length) * 100);
  const passed = right / results.length >= PASS_RATIO;
  const duration = Math.min((exam.finishedAt! - exam.startedAt) / 1000, exam.timeLimitSec);

  const chapters = new Map<string, { title: string; right: number; total: number }>();
  exam.questions.forEach((q, i) => {
    const c = chapters.get(q.chapterId) ?? { title: q.chapterTitle, right: 0, total: 0 };
    chapters.set(q.chapterId, { ...c, right: c.right + (results[i] ? 1 : 0), total: c.total + 1 });
  });
  const courseHref = (chapterId: string) => `/kurse/${courseId}/${chapterId}`;

  return (
    <div className="exam-result">
      <div className={`card result-hero ${passed ? "is-passed" : "is-failed"}`}>
        <div className="card-body">
          {exam.timedOut && <p className="quiz-note">Die Zeit ist abgelaufen, die Prüfung wurde automatisch abgegeben.</p>}
          <p className="result-percent">{pct} %</p>
          <p className="result-verdict">{passed ? "Bestanden" : "Noch nicht bestanden"}</p>
          <p className="muted">
            {right} von {results.length} Fragen richtig · Zeit {formatTime(duration)} von{" "}
            {formatTime(exam.timeLimitSec)}
          </p>
          <div className="quiz-actions">
            <button type="button" className="button button-primary" onClick={onRestart}>
              Neue Prüfung
            </button>
          </div>
        </div>
      </div>

      <h2 className="section-title">Nach Kapiteln</h2>
      <ul className="chapter-scores card">
        {[...chapters.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([id, c]) => {
          const p = Math.round((c.right / c.total) * 100);
          return (
            <li key={id}>
              <Link href={courseHref(id)}>{c.title}</Link>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${p}%` }} />
              </div>
              <span>
                {c.right}/{c.total}
              </span>
            </li>
          );
        })}
      </ul>

      <h2 className="section-title">Deine Antworten</h2>
      <ol className="exam-review">
        {exam.questions.map((q, i) => (
          <li key={q.key} className={`card ${results[i] ? "is-correct" : "is-wrong"}`}>
            <div className="card-body">
              <QuestionView
                question={q}
                answer={exam.answers[i]}
                order={exam.orders[q.key]}
                onChange={() => {}}
                reveal
                heading={
                  <>
                    Frage {i + 1} · {q.chapterTitle} ·{" "}
                    <strong className={results[i] ? "text-success" : "text-danger"}>
                      {results[i] ? "richtig" : isAnswered(q, exam.answers[i]) ? "falsch" : "nicht beantwortet"}
                    </strong>
                  </>
                }
              />
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
