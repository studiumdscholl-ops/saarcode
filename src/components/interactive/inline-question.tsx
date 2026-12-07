"use client";

import { useState } from "react";
import { emptyAnswer, grade, isAnswered, type Question } from "@/lib/quiz-types";
import { QuestionView } from "@/components/quiz/question-view";

/** A single quiz question inside the chapter text ("Kurz gecheckt"). */
export function InlineQuestion({ question }: { question: Question }) {
  const [answer, setAnswer] = useState(() => emptyAnswer(question));
  const [revealed, setRevealed] = useState(false);
  const correct = revealed && grade(question, answer);

  return (
    <section className="interactive inline-question" aria-label="Kurz gecheckt">
      <header className="interactive-head">
        <span className="pill">Kurz gecheckt</span>
      </header>
      <QuestionView question={question} answer={answer} onChange={setAnswer} reveal={revealed} />
      <div className="exercise-actions">
        {!revealed ? (
          <button
            type="button"
            className="button button-primary"
            disabled={!isAnswered(question, answer)}
            onClick={() => setRevealed(true)}
          >
            Antwort prüfen
          </button>
        ) : (
          <>
            <span className={`feedback ${correct ? "is-correct" : "is-wrong"}`}>
              {correct ? "Richtig!" : "Noch nicht ganz, lies die Erklärung."}
            </span>
            <button
              type="button"
              className="link-button"
              onClick={() => {
                setAnswer(emptyAnswer(question));
                setRevealed(false);
              }}
            >
              Nochmal
            </button>
          </>
        )}
      </div>
    </section>
  );
}
