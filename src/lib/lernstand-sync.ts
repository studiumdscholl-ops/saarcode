/**
 * Lernstand, der zwischen Browser und Datenbank abgeglichen wird (M5).
 * Reine Funktionen ohne Speicherzugriff, genutzt von Server (API) und Browser.
 *
 * Abgleich ohne Konflikte: beide Seiten schicken immer ihren ganzen Stand, gemerged wird
 * nach festen Regeln. So schadet es nicht, wenn eine Übertragung verloren geht oder zwei
 * Geräte gleichzeitig senden: die nächste Übertragung holt alles nach.
 */
import type { Card, ExamResult } from "@/lib/quiz-store";

export interface SyncedCourse {
  /** chapterId → completedAt */
  chapters: Record<string, string>;
  /** questionKey → Leitner-Karte */
  cards: Record<string, Card>;
  /** Übungsschlüssel (kurs/kapitel/übung) → solvedAt. Der Code der Übung bleibt im Browser. */
  exercises: Record<string, string>;
  exams: ExamResult[];
}
export type SyncedState = Record<string, SyncedCourse>;

export const EMPTY_SYNCED: SyncedCourse = { chapters: {}, cards: {}, exercises: {}, exams: [] };
const MAX_EXAMS = 20;

const earlier = (a: string | undefined, b: string | undefined) => (!a ? b : !b ? a : a < b ? a : b);
const answers = (c: Card) => c.correct + c.wrong;

function mergeCourse(a: SyncedCourse, b: SyncedCourse): SyncedCourse {
  const chapters: Record<string, string> = { ...a.chapters };
  for (const [k, v] of Object.entries(b.chapters)) chapters[k] = earlier(chapters[k], v)!;

  // Die Karte mit mehr Antworten ist die neuere (Zähler steigen nur). Bei Gleichstand die mit späterem Fälligkeitsdatum.
  const cards: Record<string, Card> = { ...a.cards };
  for (const [k, v] of Object.entries(b.cards)) {
    const mine = cards[k];
    if (!mine || answers(v) > answers(mine) || (answers(v) === answers(mine) && v.due > mine.due)) cards[k] = v;
    const best = Math.max(mine?.best ?? mine?.box ?? 0, v.best ?? v.box);
    cards[k] = { ...cards[k], best };
  }

  const exercises: Record<string, string> = { ...a.exercises };
  for (const [k, v] of Object.entries(b.exercises)) exercises[k] = earlier(exercises[k], v)!;

  const seen = new Set<string>();
  const exams = [...a.exams, ...b.exams]
    .filter((e) => (seen.has(e.date) ? false : (seen.add(e.date), true)))
    .sort((x, y) => (x.date < y.date ? 1 : -1))
    .slice(0, MAX_EXAMS);

  return { chapters, cards, exercises, exams };
}

export function mergeState(a: SyncedState, b: SyncedState): SyncedState {
  const out: SyncedState = { ...a };
  for (const [course, v] of Object.entries(b)) out[course] = mergeCourse(out[course] ?? EMPTY_SYNCED, v);
  return out;
}

export function sameState(a: SyncedState, b: SyncedState) {
  return JSON.stringify(a) === JSON.stringify(b);
}

/* ---------- Prüfung von Daten aus dem Netz (Server) ---------- */

const ID = /^[a-z0-9-]{1,80}$/;
const KEY = /^[a-z0-9-]{1,80}(\/[a-z0-9-]{1,80}){1,2}$/;
const isIso = (v: unknown): v is string => typeof v === "string" && v.length <= 40 && !Number.isNaN(Date.parse(v));
const isInt = (v: unknown, min: number, max: number): v is number =>
  Number.isInteger(v) && (v as number) >= min && (v as number) <= max;
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Gibt den bereinigten Stand zurück oder null, wenn die Form nicht stimmt. Unbekannte Felder fallen weg. */
export function parseSyncedState(input: unknown): SyncedState | null {
  if (!isObj(input) || Object.keys(input).length > 20) return null;
  const out: SyncedState = {};
  for (const [course, raw] of Object.entries(input)) {
    if (!ID.test(course) || !isObj(raw)) return null;
    const { chapters = {}, cards = {}, exercises = {}, exams = [] } = raw;
    if (!isObj(chapters) || !isObj(cards) || !isObj(exercises) || !Array.isArray(exams)) return null;
    if (Object.keys(chapters).length > 200 || Object.keys(cards).length > 5000 || Object.keys(exercises).length > 1000) return null;
    const c: SyncedCourse = { chapters: {}, cards: {}, exercises: {}, exams: [] };
    for (const [k, v] of Object.entries(chapters)) {
      if (!ID.test(k) || !isIso(v)) return null;
      c.chapters[k] = v;
    }
    for (const [k, v] of Object.entries(cards)) {
      if (!KEY.test(k) || !isObj(v)) return null;
      const { box, due, correct, wrong, best } = v;
      if (!isInt(box, 1, 5) || !isIso(due) || !isInt(correct, 0, 1e6) || !isInt(wrong, 0, 1e6)) return null;
      if (best !== undefined && !isInt(best, 1, 5)) return null;
      c.cards[k] = { box, due, correct, wrong, ...(best !== undefined ? { best } : {}) };
    }
    for (const [k, v] of Object.entries(exercises)) {
      if (!KEY.test(k) || !isIso(v)) return null;
      c.exercises[k] = v;
    }
    for (const e of exams.slice(0, MAX_EXAMS)) {
      if (!isObj(e)) return null;
      const { date, correct, total, durationSec, timeLimitSec } = e;
      if (!isIso(date) || !isInt(total, 1, 1000) || !isInt(correct, 0, total as number)) return null;
      if (!isInt(durationSec, 0, 1e6) || !isInt(timeLimitSec, 0, 1e6)) return null;
      c.exams.push({ date, correct, total, durationSec, timeLimitSec });
    }
    out[course] = c;
  }
  return out;
}
