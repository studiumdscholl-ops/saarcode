"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { CodeFiles, ExerciseCheck, FileName } from "@/lib/interactive";
import { getServerSnapshot, getSnapshot, subscribe, updateExercise } from "@/lib/exercise-store";
import { syncExerciseGrade } from "@/lib/exercise-grade";
import { RichText } from "@/components/quiz/rich-text";
import { CodeEditor } from "./code-editor";
import { Preview } from "./preview";
import { runChecks, useRunner } from "./use-runner";

type Result = { ok: boolean; error?: string };

const rowsFor = (a: CodeFiles, b: CodeFiles) =>
  Math.min(22, Math.max(8, ...[...Object.values(a), ...Object.values(b)].map((s) => s.split("\n").length + 1)));

/**
 * Exercise: task, starter code, live preview and automatic checks.
 * Code and "solved" are remembered in the browser (exercise-store).
 */
export function Exercise({
  storeKey,
  title,
  task,
  hints,
  checks,
  height,
  files: starter,
  solution,
  tabs,
}: {
  storeKey: string;
  title: string;
  task: React.ReactNode;
  hints: string[];
  checks: ExerciseCheck[];
  height: number;
  files: CodeFiles;
  solution: CodeFiles;
  tabs: FileName[];
}) {
  const saved = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)[storeKey];
  // Learner edits win; otherwise the code saved in the browser; otherwise the starter code.
  const [edited, setFiles] = useState<CodeFiles | null>(null);
  const files = edited ?? saved?.code ?? starter;
  const [active, setActive] = useState<FileName>(tabs[0]);
  const [results, setResults] = useState<Result[] | null>(null);
  const [checking, setChecking] = useState(false);
  const [shownHints, setShownHints] = useState(0);
  const [confirmSolution, setConfirmSolution] = useState(false);
  const { srcDoc, lines, storage, run, clearStorage } = useRunner();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const hasSolution = Object.values(solution).some((s) => s.trim());

  useEffect(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      run(files);
      if (edited) updateExercise(storeKey, { code: edited });
    }, 450);
    return () => clearTimeout(timer.current);
  }, [files, edited, run, storeKey]);

  async function check() {
    setChecking(true);
    const r = await runChecks(files, checks.map((c) => c.test));
    setResults(r);
    setChecking(false);
    if (r.every((x) => x.ok)) {
      const firstTime = !saved?.solvedAt;
      updateExercise(storeKey, { solvedAt: new Date().toISOString(), code: files });
      if (firstTime) syncExerciseGrade(); // Note an Moodle, falls aus bewerteter Aktivität gestartet
    }
  }

  function reset() {
    setFiles(null);
    setResults(null);
    updateExercise(storeKey, { code: undefined });
  }

  const passed = results?.filter((r) => r.ok).length ?? 0;
  const allOk = results !== null && passed === checks.length;

  return (
    <section className={`interactive exercise ${saved?.solvedAt ? "is-solved" : ""}`} aria-label={`Übung: ${title}`}>
      <header className="interactive-head">
        <span className="pill">Übung</span>
        <strong>{title}</strong>
        {saved?.solvedAt && <span className="exercise-solved">✓ gelöst</span>}
      </header>
      <div className="exercise-task">{task}</div>

      <div className="interactive-grid">
        <CodeEditor
          files={files}
          tabs={tabs}
          active={active}
          onActive={setActive}
          onChange={(f, v) => {
            setFiles({ ...files, [f]: v });
            setResults(null);
          }}
          onRun={check}
          rows={rowsFor(starter, solution)}
        />
        <Preview
          srcDoc={srcDoc}
          height={height}
          lines={lines}
          showConsole={tabs.includes("js")}
          storage={storage}
          onClearStorage={clearStorage}
        />
      </div>

      <div className="exercise-actions">
        <button type="button" className="button button-primary" onClick={check} disabled={checking}>
          {checking ? "Prüfe …" : "Prüfen"}
        </button>
        {shownHints < hints.length && (
          <button type="button" className="button button-ghost" onClick={() => setShownHints((n) => n + 1)}>
            {shownHints === 0 ? "Hinweis" : "Noch ein Hinweis"} ({shownHints + 1}/{hints.length})
          </button>
        )}
        {hasSolution && !confirmSolution && (
          <button type="button" className="link-button" onClick={() => setConfirmSolution(true)}>
            Lösung zeigen
          </button>
        )}
        {confirmSolution && (
          <span className="confirm">
            <span>Dein Code wird ersetzt. Sicher?</span>
            <button
              type="button"
              className="link-button"
              onClick={() => {
                setFiles({
                  html: solution.html || files.html,
                  css: solution.css || files.css,
                  js: solution.js || files.js,
                });
                setConfirmSolution(false);
                setResults(null);
              }}
            >
              Ja, Lösung laden
            </button>
            <button type="button" className="link-button" onClick={() => setConfirmSolution(false)}>
              Abbrechen
            </button>
          </span>
        )}
        {files !== starter && (
          <button type="button" className="link-button" onClick={reset}>
            Startcode wiederherstellen
          </button>
        )}
      </div>

      {shownHints > 0 && (
        <ol className="exercise-hints">
          {hints.slice(0, shownHints).map((h, i) => (
            <li key={i}>
              <RichText text={h} />
            </li>
          ))}
        </ol>
      )}

      {results && (
        <div className={`exercise-results ${allOk ? "is-correct" : "is-wrong"}`} aria-live="polite">
          <p className="exercise-verdict">
            {allOk ? "Alles richtig, stark!" : `${passed} von ${checks.length} Prüfungen erfüllt.`}
          </p>
          <ul>
            {checks.map((c, i) => (
              <li key={i} className={results[i]?.ok ? "is-correct" : "is-wrong"}>
                <span className="check-mark" aria-hidden>{results[i]?.ok ? "✓" : "✗"}</span>
                <RichText text={c.text} />
                {!results[i]?.ok && results[i]?.error && <span className="check-error"> ({results[i].error})</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
