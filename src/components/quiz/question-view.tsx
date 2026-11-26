"use client";

import { useId } from "react";
import { isGapCorrect, type Answer, type Question } from "@/lib/quiz-types";
import { RichText } from "./rich-text";

const TYPE_HINT = {
  single: "Eine Antwort ist richtig.",
  code: "Lies den Code. Eine Antwort ist richtig.",
  multiple: "Mehrere Antworten können richtig sein.",
  gap: "Fülle die Lücken aus.",
} as const;

/**
 * Renders one question with its input. With `reveal`, inputs lock and the
 * correct solution plus the explanation are shown.
 */
export function QuestionView({
  question: q,
  answer,
  onChange,
  order,
  reveal = false,
  heading,
}: {
  question: Question;
  answer: Answer;
  onChange: (a: Answer) => void;
  /** Display order of the options (indices into q.options). */
  order?: number[];
  reveal?: boolean;
  heading?: React.ReactNode;
}) {
  const name = useId();

  return (
    <div className="question">
      {heading && <p className="question-meta">{heading}</p>}
      <h2 className="question-title">
        <RichText text={q.question} />
      </h2>
      <p className="question-hint">{TYPE_HINT[q.type]}</p>

      {q.type === "code" && q.codeHtml && (
        <pre className="question-code">
          <code dangerouslySetInnerHTML={{ __html: q.codeHtml }} />
        </pre>
      )}

      {q.type === "gap" ? (
        <GapInputs question={q} answer={answer as string[]} onChange={onChange} reveal={reveal} />
      ) : (
        <ul className="options" role={q.type === "multiple" ? "group" : "radiogroup"}>
          {(order ?? q.options.map((_, i) => i)).map((i) => {
            const option = q.options[i];
            const chosen = (answer as number[]).includes(i);
            const state = !reveal ? "" : option.correct ? "is-correct" : chosen ? "is-wrong" : "";
            return (
              <li key={i}>
                <label className={`option ${chosen ? "is-chosen" : ""} ${state}`}>
                  <input
                    type={q.type === "multiple" ? "checkbox" : "radio"}
                    name={name}
                    checked={chosen}
                    disabled={reveal}
                    onChange={() => {
                      const current = answer as number[];
                      if (q.type !== "multiple") onChange([i]);
                      else onChange(chosen ? current.filter((x) => x !== i) : [...current, i]);
                    }}
                  />
                  <span className="option-text">
                    <RichText text={option.text} />
                  </span>
                  {reveal && option.correct && <span className="option-mark">richtig</span>}
                  {reveal && chosen && !option.correct && <span className="option-mark">falsch</span>}
                </label>
              </li>
            );
          })}
        </ul>
      )}

      {reveal && q.explanation && (
        <div className="explanation">
          <strong>Erklärung: </strong>
          <RichText text={q.explanation} />
        </div>
      )}
    </div>
  );
}

function GapInputs({
  question: q,
  answer,
  onChange,
  reveal,
}: {
  question: Extract<Question, { type: "gap" }>;
  answer: string[];
  onChange: (a: Answer) => void;
  reveal: boolean;
}) {
  let gap = -1;
  return (
    <p className="gap-text">
      {q.parts.map((part, i) => {
        if (typeof part === "string") return <RichText key={i} text={part} />;
        const g = ++gap;
        const value = answer[g] ?? "";
        const ok = isGapCorrect(part.answers, value);
        return (
          <span key={i} className="gap">
            <input
              className={`gap-input ${reveal ? (ok ? "is-correct" : "is-wrong") : ""}`}
              value={value}
              disabled={reveal}
              aria-label={`Lücke ${g + 1}`}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              size={12}
              onChange={(e) => {
                const next = [...answer];
                next[g] = e.target.value;
                onChange(next);
              }}
            />
            {reveal && !ok && <span className="gap-solution">{part.answers[0]}</span>}
          </span>
        );
      })}
    </p>
  );
}
