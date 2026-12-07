"use client";

import type { ConsoleLine } from "./use-runner";

export function Preview({
  srcDoc,
  height,
  lines,
  showConsole,
  storage,
  onClearStorage,
}: {
  srcDoc: string;
  height: number;
  lines: ConsoleLine[];
  showConsole: boolean;
  storage: Record<string, string>;
  onClearStorage: () => void;
}) {
  const keys = Object.keys(storage);
  return (
    <div className="preview">
      <div className="preview-label">Vorschau</div>
      <iframe
        className="preview-frame"
        title="Vorschau deines Codes"
        sandbox="allow-scripts allow-modals allow-forms"
        srcDoc={srcDoc}
        style={{ height }}
      />
      {showConsole && (
        <div className="console" aria-live="polite">
          <div className="preview-label">Konsole</div>
          {lines.length === 0 ? (
            <p className="console-empty">Noch keine Ausgabe. Ausgaben von <code>console.log(…)</code> erscheinen hier.</p>
          ) : (
            <ol className="console-lines">
              {lines.map((l, i) => (
                <li key={i} className={`console-line is-${l.level}`}>
                  {l.text}
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
      {keys.length > 0 && (
        <div className="console storage">
          <div className="preview-label">
            localStorage <button type="button" className="link-button" onClick={onClearStorage}>leeren</button>
          </div>
          <ul className="console-lines">
            {keys.map((k) => (
              <li key={k} className="console-line">
                <strong>{k}</strong>: {storage[k]}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
