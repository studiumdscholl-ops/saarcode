"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CodeFiles } from "@/lib/interactive";
import { buildDocument, type RunMessage } from "./build-doc";

export interface ConsoleLine {
  level: "log" | "warn" | "error" | "info";
  text: string;
}

const newToken = () => Math.random().toString(36).slice(2);

/**
 * Runs code in a sandboxed iframe and collects console output.
 * The in-memory localStorage of the sandbox lives here, so it survives re-runs.
 */
export function useRunner() {
  const [srcDoc, setSrcDoc] = useState("");
  const [lines, setLines] = useState<ConsoleLine[]>([]);
  const [storage, setStorage] = useState<Record<string, string>>({});
  const token = useRef("");
  const storageRef = useRef<Record<string, string>>({});

  useEffect(() => {
    function onMessage(e: MessageEvent) {
      const msg = e.data as RunMessage;
      if (!msg || msg.token !== token.current) return;
      if (msg.type === "console") setLines((l) => [...l.slice(-49), { level: msg.level, text: msg.text }]);
      if (msg.type === "storage") {
        storageRef.current = msg.data;
        setStorage(msg.data);
      }
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const run = useCallback((files: CodeFiles) => {
    token.current = newToken();
    setLines([]);
    setSrcDoc(buildDocument(files, { token: token.current, storage: storageRef.current }));
  }, []);

  const clearStorage = useCallback(() => {
    storageRef.current = {};
    setStorage({});
  }, []);

  return { srcDoc, lines, storage, run, clearStorage };
}

/** Runs exercise checks once in a hidden iframe and resolves with the results. */
export function runChecks(files: CodeFiles, tests: string[], timeoutMs = 4000) {
  return new Promise<{ ok: boolean; error?: string }[]>((resolve) => {
    const token = newToken();
    const frame = document.createElement("iframe");
    frame.setAttribute("sandbox", "allow-scripts allow-forms");
    frame.setAttribute("aria-hidden", "true");
    frame.tabIndex = -1;
    frame.style.cssText = "position:absolute;width:800px;height:600px;left:-10000px;top:0;border:0;";
    const done = (results: { ok: boolean; error?: string }[]) => {
      window.removeEventListener("message", onMessage);
      clearTimeout(timer);
      frame.remove();
      resolve(results);
    };
    function onMessage(e: MessageEvent) {
      const msg = e.data as RunMessage;
      if (msg?.token === token && msg.type === "checks") done(msg.results);
    }
    const timer = setTimeout(
      () => done(tests.map(() => ({ ok: false, error: "Zeitüberschreitung: Läuft dein Code in einer Endlosschleife?" }))),
      timeoutMs,
    );
    window.addEventListener("message", onMessage);
    frame.srcdoc = buildDocument(files, { token, storage: {}, checks: tests });
    document.body.appendChild(frame);
  });
}
