"use client";

import { useEffect, useSyncExternalStore } from "react";
import * as progressStore from "@/lib/progress-store";
import * as quizStore from "@/lib/quiz-store";
import * as exerciseStore from "@/lib/exercise-store";
import { mergeState, sameState, type SyncedState } from "@/lib/lernstand-sync";

/**
 * Gleicht den Lernstand im Browser mit der Datenbank ab, wenn jemand über Moodle angemeldet ist
 * und die Datenbank eingerichtet ist. Sonst passiert nichts und alles bleibt lokal.
 * Ablauf: beim Laden Server-Stand holen und mit dem lokalen zusammenführen, danach jede
 * Änderung (gebündelt nach 2 Sekunden) senden.
 */

export type SyncStatus = "lokal" | "verbinde" | "gespeichert" | "speichere" | "fehler";

let status: SyncStatus = "lokal";
const listeners = new Set<() => void>();
function setStatus(s: SyncStatus) {
  status = s;
  listeners.forEach((l) => l());
}
export function useSyncStatus() {
  return useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => status,
    () => "lokal" as SyncStatus,
  );
}

function collect(): SyncedState {
  const progress = progressStore.getSnapshot();
  const quiz = quizStore.getSnapshot();
  const exercises = exerciseStore.getSnapshot();
  const courses = new Set([...Object.keys(progress), ...Object.keys(quiz)]);
  for (const key of Object.keys(exercises)) courses.add(key.split("/")[0]);
  const out: SyncedState = {};
  for (const c of courses) {
    const solved = Object.entries(exercises).filter(([k, v]) => k.startsWith(`${c}/`) && v.solvedAt);
    out[c] = {
      chapters: progress[c] ?? {},
      cards: quiz[c]?.cards ?? {},
      exercises: Object.fromEntries(solved.map(([k, v]) => [k, v.solvedAt!])),
      exams: quiz[c]?.exams ?? [],
    };
  }
  return out;
}

function apply(state: SyncedState) {
  const progress = { ...progressStore.getSnapshot() };
  const quiz = { ...quizStore.getSnapshot() };
  const exercises = { ...exerciseStore.getSnapshot() };
  for (const [c, s] of Object.entries(state)) {
    progress[c] = s.chapters;
    quiz[c] = { cards: s.cards, exams: s.exams };
    for (const [k, solvedAt] of Object.entries(s.exercises)) exercises[k] = { ...exercises[k], solvedAt };
  }
  progressStore.replaceAll(progress);
  quizStore.replaceAll(quiz);
  exerciseStore.replaceAll(exercises);
}

async function call(method: "GET" | "PUT", state?: SyncedState) {
  const res = await fetch("/api/lernstand", {
    method,
    cache: "no-store",
    keepalive: method === "PUT",
    headers: state ? { "content-type": "application/json" } : undefined,
    body: state ? JSON.stringify({ state }) : undefined,
  });
  if (res.status === 401 || res.status === 503) return null; // kein Moodle-Login oder keine DB: lokal bleiben
  if (!res.ok) throw new Error(String(res.status));
  return ((await res.json()) as { state: SyncedState }).state;
}

export function LernstandSync() {
  useEffect(() => {
    let active = true;
    let timer: number | undefined;
    let lastSent: SyncedState = {};
    const unsubs: (() => void)[] = [];

    async function push() {
      const local = collect();
      if (sameState(local, lastSent)) return;
      setStatus("speichere");
      try {
        const merged = await call("PUT", local);
        if (!active) return;
        if (!merged) return setStatus("lokal"); // z. B. abgemeldet
        const next = mergeState(local, merged);
        if (!sameState(next, local)) apply(next);
        lastSent = collect();
        setStatus("gespeichert");
      } catch {
        setStatus("fehler");
      }
    }

    (async () => {
      setStatus("verbinde");
      try {
        const remote = await call("GET");
        if (!active) return;
        if (!remote) return setStatus("lokal");
        const local = collect();
        const merged = mergeState(remote, local);
        if (!sameState(merged, local)) apply(merged);
        lastSent = remote;
        setStatus("gespeichert");
        const schedule = () => {
          window.clearTimeout(timer);
          timer = window.setTimeout(push, 2000);
        };
        unsubs.push(progressStore.subscribe(schedule), quizStore.subscribe(schedule), exerciseStore.subscribe(schedule));
        // Erste Übertragung: lokalen Stand, der noch nicht auf dem Server ist, nachreichen.
        push();
      } catch {
        if (active) setStatus("fehler");
      }
    })();

    const onHide = () => document.visibilityState === "hidden" && status !== "lokal" && push();
    document.addEventListener("visibilitychange", onHide);
    return () => {
      active = false;
      window.clearTimeout(timer);
      unsubs.forEach((u) => u());
      document.removeEventListener("visibilitychange", onHide);
    };
  }, []);
  return null;
}

const STATUS_TEXT: Record<SyncStatus, string> = {
  lokal: "Dein Lernstand liegt nur in diesem Browser.",
  verbinde: "Lernstand wird abgeglichen …",
  speichere: "Wird gespeichert …",
  gespeichert: "Gespeichert für dein Moodle-Konto, auch auf anderen Geräten verfügbar.",
  fehler: "Speichern auf dem Server gerade nicht möglich. Im Browser ist alles gesichert.",
};

export function SyncStatusNote() {
  const s = useSyncStatus();
  return <span className={`sync-status sync-${s}`}>{STATUS_TEXT[s]}</span>;
}
