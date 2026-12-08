/**
 * Exercise progress in the browser (localStorage), like progress-store.ts.
 * Shape: { [courseId/chapterId/exerciseId]: { solvedAt?: ISO string, code?: {html,css,js} } }
 */
import type { CodeFiles } from "@/lib/interactive";

export interface ExerciseState {
  solvedAt?: string;
  code?: CodeFiles;
}
export type ExerciseStore = Record<string, ExerciseState>;

const STORAGE_KEY = "webwerkstatt.exercises.v1";
const EMPTY: ExerciseStore = {};
const listeners = new Set<() => void>();
let cache: ExerciseStore | null = null;

function read(): ExerciseStore {
  if (cache) return cache;
  try {
    cache = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}") as ExerciseStore;
  } catch {
    cache = {};
  }
  return cache;
}

function write(next: ExerciseStore) {
  cache = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage unavailable: keep it for this visit only.
  }
  listeners.forEach((l) => l());
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
export const getSnapshot = () => read();
export const getServerSnapshot = () => EMPTY;

export function updateExercise(key: string, patch: Partial<ExerciseState> | null) {
  const current = read();
  const next = { ...current };
  if (patch === null) delete next[key];
  else next[key] = { ...current[key], ...patch };
  write(next);
}

/** Replaces the whole state (used by the database sync, see lernstand-sync-client.tsx). */
export function replaceAll(next: ExerciseStore) {
  write(next);
}
