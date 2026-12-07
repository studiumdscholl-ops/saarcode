"use client";

import { useId, useRef } from "react";
import type { CodeFiles, FileName } from "@/lib/interactive";

const LABEL: Record<FileName, string> = { html: "HTML", css: "CSS", js: "JavaScript" };

/**
 * Deliberately small editor without a library: a textarea per file with tabs.
 * Tab indents (two spaces), Esc then Tab leaves the field, Ctrl/Cmd+Enter runs.
 */
export function CodeEditor({
  files,
  tabs,
  active,
  onActive,
  onChange,
  onRun,
  rows,
}: {
  files: CodeFiles;
  tabs: FileName[];
  active: FileName;
  onActive: (f: FileName) => void;
  onChange: (f: FileName, value: string) => void;
  onRun?: () => void;
  rows: number;
}) {
  const id = useId();
  const escaped = useRef(false);

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    const el = e.currentTarget;
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      onRun?.();
      return;
    }
    if (e.key === "Escape") {
      escaped.current = true;
      return;
    }
    if (e.key === "Tab" && !escaped.current && !e.shiftKey) {
      e.preventDefault();
      const { selectionStart: s, selectionEnd: end, value } = el;
      const next = value.slice(0, s) + "  " + value.slice(end);
      onChange(active, next);
      requestAnimationFrame(() => el.setSelectionRange(s + 2, s + 2));
      return;
    }
    if (e.key === "Enter" && !e.shiftKey) {
      // Keep the indentation of the current line.
      const { selectionStart: s, selectionEnd: end, value } = el;
      const lineStart = value.lastIndexOf("\n", s - 1) + 1;
      const indent = /^[ \t]*/.exec(value.slice(lineStart, s))?.[0] ?? "";
      if (indent) {
        e.preventDefault();
        onChange(active, value.slice(0, s) + "\n" + indent + value.slice(end));
        const pos = s + 1 + indent.length;
        requestAnimationFrame(() => el.setSelectionRange(pos, pos));
      }
    }
    escaped.current = false;
  }

  return (
    <div className="code-editor">
      <div className="code-tabs" role="tablist" aria-label="Dateien">
        {tabs.map((f) => (
          <button
            key={f}
            type="button"
            role="tab"
            id={`${id}-${f}`}
            aria-selected={f === active}
            aria-controls={`${id}-panel`}
            className={`code-tab ${f === active ? "is-active" : ""}`}
            onClick={() => onActive(f)}
          >
            {LABEL[f]}
          </button>
        ))}
      </div>
      <textarea
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-${active}`}
        className="code-input"
        value={files[active]}
        rows={rows}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        wrap="off"
        onChange={(e) => onChange(active, e.target.value)}
        onKeyDown={onKeyDown}
      />
    </div>
  );
}
