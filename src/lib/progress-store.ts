/**
 * Learning progress, stored in the browser (localStorage) until accounts arrive (M4).
 * Everything goes through this module so the storage can later be swapped for the database.
 *
 * Shape: { [courseId]: { [chapterId]: completedAt ISO string } }
 */

export type Progress = Record<string, Record<string, string>>;

const STORAGE_KEY = "webwerkstatt.progress.v1";
const EMPTY: Progress = {};

const listeners = new Set<() => void>();
let cache: Progress | null = null;

function read(): Progress {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    cache = raw ? (JSON.parse(raw) as Progress) : {};
  } catch {
    cache = {};
  }
  return cache;
}

function write(next: Progress) {
  cache = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage unavailable (private mode etc.): keep progress for this visit only.
  }
  listeners.forEach((l) => l());
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      cache = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export const getSnapshot = read;
export const getServerSnapshot = () => EMPTY;

export function setChapterDone(courseId: string, chapterId: string, done: boolean) {
  const current = read();
  const course = { ...(current[courseId] ?? {}) };
  if (done) course[chapterId] = new Date().toISOString();
  else delete course[chapterId];
  write({ ...current, [courseId]: course });
}

export function resetCourse(courseId: string) {
  const next = { ...read() };
  delete next[courseId];
  write(next);
}

/** Replaces the whole state (used by the database sync, see lernstand-sync-client.tsx). */
export function replaceAll(next: Progress) {
  write(next);
}
