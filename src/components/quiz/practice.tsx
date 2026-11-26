"use client";

import Link from "next/link";
import { useState } from "react";
import { emptyAnswer, grade, isAnswered, type Answer, type Question } from "@/lib/quiz-types";
import { isDue, MAX_BOX, recordAnswers, resetQuiz } from "@/lib/quiz-store";
import { QuestionView } from "./question-view";
import { optionOrders, shuffle } from "./shuffle";
import { useCompletedChapters, useCourseQuizState, useNow } from "./use-quiz-state";

const SESSION_SIZE = 10;

interface Session {
  queue: string[];
  index: number;
  answer: Answer;
  revealed: boolean;
  /** First-attempt result per question; later attempts only repeat the question. */
  firstTry: Record<string, boolean>;
  orders: Record<string, number[]>;
}

/**
 * Practice mode with immediate feedback.
 * - scope "review": questions of completed chapters, due ones first (spaced repetition).
 * - scope "chapter": all questions of one chapter.
 * Wrong answers come back at the end of the session until they are answered correctly.
 */
export function Practice({
  courseId,
  questions,
  scope,
  backHref,
  backLabel,
}: {
  courseId: string;
  questions: Question[];
  scope: "review" | "chapter";
  backHref: string;
  backLabel: string;
}) {
  const { cards } = useCourseQuizState(courseId);
  const completed = useCompletedChapters(courseId);
  const now = useNow();
  const [includeAll, setIncludeAll] = useState(false);
  const [session, setSession] = useState<Session | null>(null);

  const byKey = new Map(questions.map((q) => [q.key, q]));
  const pool =
    scope === "chapter" || includeAll ? questions : questions.filter((q) => q.chapterId in completed);
  const due = pool.filter((q) => isDue(cards[q.key], now));
  const mastered = pool.filter((q) => (cards[q.key]?.box ?? 0) >= MAX_BOX).length;

  function start(onlyDue: boolean) {
    let picked: Question[];
    if (scope === "chapter") picked = shuffle(pool);
    else {
      // Lowest box first (weakest questions), random within a box.
      const source = onlyDue ? due : pool;
      picked = shuffle(source)
        .sort((a, b) => (cards[a.key]?.box ?? 0) - (cards[b.key]?.box ?? 0))
        .slice(0, SESSION_SIZE);
    }
    if (picked.length === 0) return;
    setSession({
      queue: picked.map((q) => q.key),
      index: 0,
      answer: emptyAnswer(picked[0]),
      revealed: false,
      firstTry: {},
      orders: optionOrders(picked.map((q) => ({ key: q.key, options: "options" in q ? q.options : [] }))),
    });
  }

  if (!session) {
    const noChapters = scope === "review" && !includeAll && Object.keys(completed).length === 0;
    return (
      <div className="card quiz-start">
        <div className="card-body">
          {noChapters ? (
            <>
              <h2>Noch nichts zu wiederholen</h2>
              <p>
                Im Modus Wiederholen übst du die Fragen zu Kapiteln, die du abgeschlossen hast. Schließe ein Kapitel
                ab oder übe direkt alle Fragen des Kurses.
              </p>
              <div className="quiz-actions">
                <Link className="button button-primary" href={backHref}>
                  {backLabel}
                </Link>
                <button type="button" className="button button-ghost" onClick={() => setIncludeAll(true)}>
                  Alle Kapitel einbeziehen
                </button>
              </div>
            </>
          ) : (
            <>
              <h2>{scope === "chapter" ? "Kapitel-Quiz" : "Wiederholen"}</h2>
              <p className="muted">
                {scope === "chapter"
                  ? "Teste dein Wissen zu diesem Kapitel. Du bekommst nach jeder Frage sofort eine Rückmeldung."
                  : `Bis zu ${SESSION_SIZE} Fragen pro Runde. Was du falsch beantwortest, kommt schneller wieder dran, was du sicher kannst, seltener.`}
              </p>
              <dl className="quiz-stats">
                <div>
                  <dt>Fragen</dt>
                  <dd>{pool.length}</dd>
                </div>
                <div>
                  <dt>Jetzt fällig</dt>
                  <dd>{due.length}</dd>
                </div>
                <div>
                  <dt>Sicher gekonnt</dt>
                  <dd>{mastered}</dd>
                </div>
              </dl>
              <div className="quiz-actions">
                {scope === "chapter" ? (
                  <button type="button" className="button button-primary" onClick={() => start(false)}>
                    Quiz starten
                  </button>
                ) : due.length > 0 ? (
                  <button type="button" className="button button-primary" onClick={() => start(true)}>
                    {Math.min(due.length, SESSION_SIZE)} fällige Fragen üben
                  </button>
                ) : (
                  <>
                    <p className="quiz-note">Alles erledigt, gerade ist nichts fällig.</p>
                    <button type="button" className="button button-primary" onClick={() => start(false)}>
                      Trotzdem üben
                    </button>
                  </>
                )}
                {scope === "review" && Object.keys(cards).length > 0 && (
                  <button type="button" className="link-button" onClick={() => resetQuiz(courseId)}>
                    Quiz-Fortschritt zurücksetzen
                  </button>
                )}
              </div>
              {scope === "review" && !includeAll && pool.length < questions.length && (
                <p className="muted">
                  Berücksichtigt: Fragen aus {Object.keys(completed).length} abgeschlossenen Kapiteln.{" "}
                  <button type="button" className="link-button" onClick={() => setIncludeAll(true)}>
                    Alle Kapitel einbeziehen
                  </button>
                </p>
              )}
            </>
          )}
        </div>
      </div>
    );
  }

  const { queue, index, answer, revealed, firstTry } = session;

  if (index >= queue.length) {
    const results = Object.values(firstTry);
    const right = results.filter(Boolean).length;
    return (
      <div className="card quiz-start">
        <div className="card-body">
          <h2>Runde geschafft</h2>
          <p className="quiz-score">
            {right} von {results.length} beim ersten Versuch richtig
          </p>
          <p className="muted">
            Falsch beantwortete Fragen hast du direkt noch einmal geübt. Sie kommen in den nächsten Runden wieder.
          </p>
          <div className="quiz-actions">
            <button type="button" className="button button-primary" onClick={() => setSession(null)}>
              Neue Runde
            </button>
            <Link className="button button-ghost" href={backHref}>
              {backLabel}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const q = byKey.get(queue[index])!;
  const isRepeat = queue.indexOf(q.key) < index;
  const correct = revealed && grade(q, answer);

  function check() {
    const ok = grade(q, answer);
    const s = session!;
    const first = !(q.key in s.firstTry);
    if (first) recordAnswers(courseId, [{ key: q.key, correct: ok }]);
    setSession({
      ...s,
      revealed: true,
      firstTry: first ? { ...s.firstTry, [q.key]: ok } : s.firstTry,
      // Wrong answers return at the end of this session.
      queue: ok ? s.queue : [...s.queue, q.key],
    });
  }

  function next() {
    const s = session!;
    const nextQ = byKey.get(s.queue[s.index + 1]);
    setSession({ ...s, index: s.index + 1, revealed: false, answer: nextQ ? emptyAnswer(nextQ) : [] });
  }

  return (
    <div className="card quiz-card">
      <div className="quiz-progress" aria-hidden="true">
        <div className="progress-fill" style={{ width: `${(index / queue.length) * 100}%` }} />
      </div>
      <div className="card-body">
        <QuestionView
          key={`${q.key}-${index}`}
          question={q}
          answer={answer}
          onChange={(a) => setSession({ ...session, answer: a })}
          order={session.orders[q.key]}
          reveal={revealed}
          heading={
            <>
              Frage {index + 1} von {queue.length} · {q.chapterTitle}
              {isRepeat && <span className="badge">Wiederholung</span>}
            </>
          }
        />
        {revealed && (
          <p className={`feedback ${correct ? "is-correct" : "is-wrong"}`} role="status">
            {correct ? "Richtig!" : "Leider nicht ganz. Die Frage kommt am Ende der Runde noch einmal."}
          </p>
        )}
        <div className="quiz-actions">
          {!revealed ? (
            <button
              type="button"
              className="button button-primary"
              disabled={!isAnswered(q, answer)}
              onClick={check}
            >
              Antwort prüfen
            </button>
          ) : (
            <button type="button" className="button button-primary" onClick={next} autoFocus>
              {index + 1 < queue.length ? "Weiter" : "Auswertung"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
