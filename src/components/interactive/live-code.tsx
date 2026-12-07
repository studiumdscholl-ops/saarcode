"use client";

import { useEffect, useRef, useState } from "react";
import type { CodeFiles, FileName } from "@/lib/interactive";
import { CodeEditor } from "./code-editor";
import { Preview } from "./preview";
import { useRunner } from "./use-runner";

const rowsFor = (files: CodeFiles) =>
  Math.min(22, Math.max(6, ...Object.values(files).map((s) => s.split("\n").length + 1)));

/** Editable example with live preview. Changes run automatically after a short pause. */
export function LiveCode({ title, height, files: initial, tabs }: {
  title?: string;
  height: number;
  files: CodeFiles;
  tabs: FileName[];
}) {
  const [files, setFiles] = useState(initial);
  const [active, setActive] = useState<FileName>(tabs[0] ?? "html");
  const { srcDoc, lines, storage, run, clearStorage } = useRunner();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const changed = files !== initial;

  useEffect(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => run(files), 450);
    return () => clearTimeout(timer.current);
  }, [files, run]);

  return (
    <figure className="interactive live-code">
      <figcaption className="interactive-head">
        <span className="pill">Live-Code</span>
        <strong>{title ?? "Probier es aus"}</strong>
        <span className="interactive-tools">
          <button type="button" className="link-button" onClick={() => run(files)}>
            Neu ausführen
          </button>
          {changed && (
            <button type="button" className="link-button" onClick={() => setFiles(initial)}>
              Zurücksetzen
            </button>
          )}
        </span>
      </figcaption>
      <div className="interactive-grid">
        <CodeEditor
          files={files}
          tabs={tabs}
          active={active}
          onActive={setActive}
          onChange={(f, v) => setFiles((cur) => ({ ...cur, [f]: v }))}
          onRun={() => run(files)}
          rows={rowsFor(initial)}
        />
        <Preview
          srcDoc={srcDoc}
          height={height}
          lines={lines}
          showConsole={tabs.includes("js") || /<script/i.test(files.html)}
          storage={storage}
          onClearStorage={clearStorage}
        />
      </div>
      <p className="interactive-note">Ändere den Code, die Vorschau aktualisiert sich von selbst. Strg/Cmd + Enter führt sofort aus.</p>
    </figure>
  );
}
