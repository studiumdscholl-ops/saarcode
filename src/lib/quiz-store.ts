/**
 * Quiz progress, stored in the browser (localStorage) until accounts arrive (M4).
 * Like progress-store.ts, everything goes through this module so it can later move to the database.
 *
 * Spaced repetition (Leitner system): every question sits in a box 1–5.
 * Correct → one box up, wrong → back to box 1. Higher boxes come back later.
 * A box only goes up when the question is due: answering the same question correctly twice
 * in a row (e.g. repeating a chapter quiz) is counted, but does not move it up. That way a
 * high box really means "remembered over days" (spacing effect), see src/lib/mastery.ts.
 *
 * Shape: { [courseId]: { cards: { [questionKey]: Card }, exams: ExamResult[] } }
 */

export interface Card {
  box: number;
  /** ISO date when the question is due again. */
  due: string;
  correct: number;
  wrong: number;
  /** Highest box ever reached (for XP, which should not drop after a mistake). */
  best?: number;
}

export interface ExamResult {
  date: string;
  correct: number;
  total: number;
  durationSec: number;
  timeLimitSec: number;
}

export interface CourseQuizState {
  cards: Record<string, Card>;
  exams: ExamResult[];
}

export type QuizState = Record<string, CourseQuizState>;

const STORAGE_KEY = "webwerkstatt.quiz.v1";
const EMPTY: QuizState = {};
export const EMPTY_COURSE: CourseQuizState = { cards: {}, exams: [] };
export const MAX_BOX = 5;
/** Days until a question in box n is due again (index = box). */
const INTERVAL_DAYS = [0, 0, 1, 3, 7, 14];
const MAX_EXAMS_KEPT = 20;

const listeners = new Set<() => void>();
let cache: QuizState | null = null;

function read(): QuizState {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    cache = raw ? (JSON.parse(raw) as QuizState) : {};
  } catch {
    cache = {};
  }
  return cache;
}

function write(next: QuizState) {
  cache = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage unavailable (private mode etc.): keep state for this visit only.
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

function course(state: QuizState, courseId: string): CourseQuizState {
  return state[courseId] ?? EMPTY_COURSE;
}

/** Due if never seen or the due date has passed. */
export function isDue(card: Card | undefined, now: number) {
  return !card || new Date(card.due).getTime() <= now;
}

function addDays(date: Date, days: number) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

/** Records answers to several questions at once (one write, one re-render). */
export function recordAnswers(courseId: string, results: { key: string; correct: boolean }[]) {
  const state = read();
  const c = course(state, courseId);
  const cards = { ...c.cards };
  const now = new Date();
  for (const { key, correct } of results) {
    const old = cards[key];
    const prev = old ?? { box: 1, due: now.toISOString(), correct: 0, wrong: 0 };
    const due = isDue(old, now.getTime());
    const box = !correct ? 1 : due ? Math.min(prev.box + 1, MAX_BOX) : prev.box;
    cards[key] = {
      box,
      best: Math.max(prev.best ?? prev.box, box),
      // Not due and correct: keep the existing schedule.
      due: correct && !due ? prev.due : addDays(now, INTERVAL_DAYS[box]).toISOString(),
      correct: prev.correct + (correct ? 1 : 0),
      wrong: prev.wrong + (correct ? 0 : 1),
    };
  }
  write({ ...state, [courseId]: { ...c, cards } });
}

export function recordExam(courseId: string, result: ExamResult) {
  const state = read();
  const c = course(state, courseId);
  write({ ...state, [courseId]: { ...c, exams: [result, ...c.exams].slice(0, MAX_EXAMS_KEPT) } });
}

export function resetQuiz(courseId: string) {
  const next = { ...read() };
  delete next[courseId];
  write(next);
}

/** Replaces the whole state (used by the database sync, see lernstand-sync-client.tsx). */
export function replaceAll(next: QuizState) {
  write(next);
}
