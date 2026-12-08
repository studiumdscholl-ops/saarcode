/**
 * Regeln der Prüfungsvorbereitung. Gemeinsam für Browser (Demo-Zugang) und Server
 * (Prüfung aus Moodle mit Note), darum hier nichts Serverspezifisches importieren.
 */
import { shuffle } from "@/components/quiz/shuffle";
import type { Question } from "@/lib/quiz-types";

export const SECONDS_PER_QUESTION = 60;
/** Anteil richtiger Antworten zum Bestehen, wie in den meisten Prüfungen an der htw saar. */
export const PASS_RATIO = 0.5;
export const SIZES = [10, 20, 40] as const;

/** Erlaubte Prüfungslängen für einen Fragenpool (plus „Alle“). */
export function allowedSizes(total: number) {
  return [...SIZES.filter((s) => s < total), total];
}

/** Wählt n Fragen gleichmäßig über die Kapitel verteilt (Round Robin über gemischte Kapitellisten). */
export function pickQuestions<T extends Pick<Question, "chapterId">>(all: T[], n: number): T[] {
  const byChapter = new Map<string, T[]>();
  for (const q of all) byChapter.set(q.chapterId, [...(byChapter.get(q.chapterId) ?? []), q]);
  const lists = shuffle([...byChapter.values()].map((l) => shuffle(l)));
  const picked: T[] = [];
  while (picked.length < n && lists.some((l) => l.length > 0)) {
    for (const l of lists) if (l.length && picked.length < n) picked.push(l.shift()!);
  }
  return shuffle(picked);
}
