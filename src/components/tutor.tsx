"use client";

import { useEffect, useRef, useState } from "react";
import { Markdown } from "@/components/markdown";

type ChatMessage = { role: "user" | "assistant"; content: string };

const SUGGESTIONS = [
  "Erklär mir das Kapitel in drei Sätzen.",
  "Gib mir eine kleine Übungsaufgabe dazu.",
  "Was ist der häufigste Anfängerfehler hier?",
];

function storageKey(kurs: string, kapitel: string) {
  return `saarcode.tutor.${kurs}.${kapitel}`;
}

/**
 * KI-Tutor zum aktuellen Kapitel: schwebender Knopf unten rechts, öffnet ein Chatfenster.
 * Der Verlauf bleibt pro Kapitel im Tab erhalten (sessionStorage) und wird nicht gespeichert.
 */
export function Tutor({ kurs, kapitel, chapterTitle }: { kurs: string; kapitel: string; chapterTitle: string }) {
  const [open, setOpen] = useState(false);
  const [enabled, setEnabled] = useState<boolean | undefined>(undefined);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Verlauf des Kapitels laden (nach dem ersten Rendern, damit Server und Browser gleich starten).
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(storageKey(kurs, kapitel));
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMessages(saved ? (JSON.parse(saved) as ChatMessage[]) : []);
    } catch {
      setMessages([]);
    }
    return () => abortRef.current?.abort();
  }, [kurs, kapitel]);

  useEffect(() => {
    if (busy) return;
    try {
      sessionStorage.setItem(storageKey(kurs, kapitel), JSON.stringify(messages));
    } catch {
      /* Speicher voll oder gesperrt: dann eben ohne */
    }
  }, [messages, busy, kurs, kapitel]);

  useEffect(() => {
    if (!open || enabled !== undefined) return;
    fetch("/api/tutor", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { enabled: boolean }) => setEnabled(d.enabled))
      .catch(() => setEnabled(false));
  }, [open, enabled]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  async function ask(question: string) {
    const text = question.trim();
    if (!text || busy) return;
    setError(null);
    setInput("");
    const history: ChatMessage[] = [...messages, { role: "user", content: text }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setBusy(true);

    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ kurs, kapitel, messages: history }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? "Der KI-Tutor antwortet gerade nicht.");
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let answer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        answer += decoder.decode(value, { stream: true });
        setMessages([...history, { role: "assistant", content: answer }]);
      }
      if (!answer.trim()) throw new Error("Der KI-Tutor hat keine Antwort geschickt.");
    } catch (e) {
      if (controller.signal.aborted) return;
      setMessages(messages); // Frage zurücknehmen, damit sie erneut gestellt werden kann
      setInput(text);
      setError(e instanceof Error ? e.message : "Unbekannter Fehler.");
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }

  function reset() {
    abortRef.current?.abort();
    setMessages([]);
    setError(null);
    inputRef.current?.focus();
  }

  return (
    <>
      <button
        type="button"
        className="tutor-fab"
        aria-expanded={open}
        aria-controls="tutor-panel"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="tutor-fab__icon" aria-hidden="true">?</span>
        {open ? "Tutor schließen" : "KI-Tutor fragen"}
      </button>

      {open && (
        <section id="tutor-panel" className="tutor-panel" aria-label="KI-Tutor">
          <header className="tutor-panel__head">
            <div>
              <strong>KI-Tutor</strong>
              <span className="tutor-panel__context">zu: {chapterTitle}</span>
            </div>
            <div className="tutor-panel__actions">
              {messages.length > 0 && (
                <button type="button" className="link-button" onClick={reset}>
                  Neu starten
                </button>
              )}
              <button type="button" className="tutor-panel__close" aria-label="Schließen" onClick={() => setOpen(false)}>
                ×
              </button>
            </div>
          </header>

          <div className="tutor-panel__list" ref={listRef} aria-live="polite">
            {messages.length === 0 && (
              <div className="tutor-empty">
                <p>
                  Frag mich alles zu diesem Kapitel. Bei Aufgaben gebe ich dir Hinweise statt fertiger Lösungen, damit
                  du selbst draufkommst.
                </p>
                <div className="tutor-suggestions">
                  {SUGGESTIONS.map((s) => (
                    <button key={s} type="button" className="tutor-chip" disabled={busy || enabled === false} onClick={() => ask(s)}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((m, i) =>
              m.role === "user" ? (
                <div key={i} className="tutor-msg tutor-msg--user">
                  {m.content}
                </div>
              ) : (
                <div key={i} className="tutor-msg tutor-msg--bot">
                  {m.content ? <Markdown>{m.content}</Markdown> : <span className="tutor-typing" aria-label="Tutor schreibt">…</span>}
                </div>
              ),
            )}
          </div>

          {enabled === false && (
            <p className="tutor-alert">Der KI-Tutor ist auf diesem Server noch nicht eingerichtet.</p>
          )}
          {error && (
            <p className="tutor-alert" role="alert">
              {error}
            </p>
          )}

          <form
            className="tutor-form"
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
          >
            <textarea
              ref={inputRef}
              value={input}
              rows={2}
              maxLength={2000}
              placeholder="Deine Frage …"
              aria-label="Deine Frage an den KI-Tutor"
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  ask(input);
                }
              }}
            />
            <button type="submit" className="button button-primary" disabled={busy || !input.trim() || enabled === false}>
              {busy ? "…" : "Fragen"}
            </button>
          </form>
          <p className="tutor-note">
            KI-Antworten können falsch sein. Prüf wichtige Aussagen im Kapitel oder probier den Code selbst aus.
          </p>
        </section>
      )}
    </>
  );
}
