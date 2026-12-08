/**
 * Mastery, XP, level and badges, computed from the stored learning state.
 * Pure functions without storage access: they work the same for localStorage today
 * and for database rows later (see docs/LERNSTAND.md).
 *
 * Idea: progress should show what someone really *can*, not how often they clicked.
 * - A question counts as "sicher" only from Leitner box 3 on. Boxes only go up when a
 *   question is due (quiz-store.ts), so box 3 means: answered correctly on at least two
 *   different days. Cramming the same quiz twice in a row does not count.
 * - A solved exercise counts as full evidence for its objective.
 * - XP come from that same evidence, so they cannot be farmed by repeating quizzes.
 */
import type { Card, CourseQuizState } from "@/lib/quiz-store";

export interface ObjectiveDef {
  text: string;
  questionKeys: string[];
  exerciseKeys: string[];
}
export interface ChapterObjectives {
  id: string;
  number: number;
  title: string;
  objectives: ObjectiveDef[];
}
export interface CourseObjectives {
  courseId: string;
  chapters: ChapterObjectives[];
}

export type MasteryLevel = "offen" | "begonnen" | "gefestigt" | "sicher";

export const MASTERY_LABEL: Record<MasteryLevel, string> = {
  offen: "Noch nicht geübt",
  begonnen: "Begonnen",
  gefestigt: "Gefestigt",
  sicher: "Sicher",
};

export interface ObjectiveMastery {
  chapterId: string;
  chapterNumber: number;
  chapterTitle: string;
  /** 1-based, as in the content files. */
  index: number;
  text: string;
  /** 0..1 */
  score: number;
  level: MasteryLevel;
  /** How many of the checks (questions + exercises) were attempted at all. */
  attempted: number;
  total: number;
  /** Questions answered wrong last time (box 1 with a wrong answer). */
  shaky: number;
}

/** Evidence per question by Leitner box (index = box). Box 1 after a wrong answer is weak evidence. */
const BOX_SCORE = [0, 0.1, 0.4, 0.7, 0.9, 1];

export function cardScore(card: Card | undefined) {
  return card ? BOX_SCORE[card.box] ?? 0 : 0;
}

function levelFor(score: number, attempted: number): MasteryLevel {
  if (attempted === 0) return "offen";
  if (score >= 0.7) return "sicher";
  if (score >= 0.4) return "gefestigt";
  return "begonnen";
}

export interface LearningState {
  /** chapterId → completedAt */
  chapters: Record<string, string>;
  quiz: CourseQuizState;
  /** exercise key → solvedAt (only solved ones matter) */
  exercises: Record<string, { solvedAt?: string }>;
}

export function objectiveMastery(map: CourseObjectives, state: LearningState): ObjectiveMastery[] {
  return map.chapters.flatMap((ch) =>
    ch.objectives.map((o, i) => {
      const cards = o.questionKeys.map((k) => state.quiz.cards[k]);
      const solved = o.exerciseKeys.map((k) => Boolean(state.exercises[k]?.solvedAt));
      const total = cards.length + solved.length;
      const sum = cards.reduce((s, c) => s + cardScore(c), 0) + solved.filter(Boolean).length;
      const attempted =
        cards.filter(Boolean).length + o.exerciseKeys.filter((k) => state.exercises[k]).length;
      const score = total ? sum / total : 0;
      return {
        chapterId: ch.id,
        chapterNumber: ch.number,
        chapterTitle: ch.title,
        index: i + 1,
        text: o.text,
        score,
        level: levelFor(score, attempted),
        attempted,
        total,
        shaky: cards.filter((c) => c && c.box === 1 && c.wrong > 0).length,
      };
    }),
  );
}

/* ---------- XP and level ---------- */

export const XP_RULES = {
  chapter: 20,
  exercise: 30,
  /** Per box a question has ever climbed above box 1 (uses the best box, so XP never drop). */
  perBox: 5,
  objectiveSecure: 100,
  examPassedPercent: 50,
  examMax: 60,
} as const;

export interface XpBreakdown {
  chapters: number;
  exercises: number;
  questions: number;
  objectives: number;
  exam: number;
  total: number;
}

export function bestExamPercent(quiz: CourseQuizState) {
  return quiz.exams.reduce((best, e) => Math.max(best, e.total ? Math.round((e.correct / e.total) * 100) : 0), 0);
}

export function computeXp(state: LearningState, mastery: ObjectiveMastery[], exerciseKeys: string[]): XpBreakdown {
  const chapters = Object.keys(state.chapters).length * XP_RULES.chapter;
  const exercises =
    exerciseKeys.filter((k) => state.exercises[k]?.solvedAt).length * XP_RULES.exercise;
  const questions = Object.values(state.quiz.cards).reduce(
    (s, c) => s + (Math.max(c.best ?? c.box, c.box) - 1) * XP_RULES.perBox,
    0,
  );
  const objectives = mastery.filter((m) => m.level === "sicher").length * XP_RULES.objectiveSecure;
  const best = bestExamPercent(state.quiz);
  // Only exams with at least the pass mark earn XP; better results earn more (up to examMax).
  const exam = best >= XP_RULES.examPassedPercent ? Math.round((best / 100) * XP_RULES.examMax) : 0;
  return { chapters, exercises, questions, objectives, exam, total: chapters + exercises + questions + objectives + exam };
}

export const LEVELS = [
  { xp: 0, name: "Hello World" },
  { xp: 100, name: "Tag-Setzer:in" },
  { xp: 300, name: "Stil-Gestalter:in" },
  { xp: 600, name: "Skript-Schreiber:in" },
  { xp: 1000, name: "DOM-Bastler:in" },
  { xp: 1600, name: "Daten-Jongleur:in" },
  { xp: 2400, name: "API-Kenner:in" },
  { xp: 3400, name: "Full-Stack-Lehrling" },
  { xp: 4800, name: "Deployer:in" },
  { xp: 6500, name: "Saarcode-Profi" },
] as const;

export function levelOf(xp: number) {
  let i = 0;
  while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1].xp) i++;
  const next = LEVELS[i + 1];
  const from = LEVELS[i].xp;
  return {
    level: i + 1,
    name: LEVELS[i].name,
    xp,
    nextXp: next?.xp,
    /** 0..1 progress towards the next level (1 at max level). */
    toNext: next ? (xp - from) / (next.xp - from) : 1,
  };
}

/* ---------- Badges ---------- */

export interface Badge {
  id: string;
  icon: string;
  title: string;
  /** What you need to do, shown for locked badges too. */
  how: string;
  earned: boolean;
}

export function computeBadges(
  map: CourseObjectives,
  state: LearningState,
  mastery: ObjectiveMastery[],
  exerciseKeys: string[],
): Badge[] {
  const cards = Object.values(state.quiz.cards);
  const solved = exerciseKeys.filter((k) => state.exercises[k]?.solvedAt).length;
  const secure = mastery.filter((m) => m.level === "sicher");
  const chapterSecure = (id: string) => {
    const ms = mastery.filter((m) => m.chapterId === id);
    return ms.length > 0 && ms.every((m) => m.level === "sicher");
  };
  const basics = map.chapters.slice(0, 5).map((c) => c.id);
  const doneCount = Object.keys(state.chapters).length;

  return [
    { id: "erster-schritt", icon: "👣", title: "Erster Schritt", how: "Schließe dein erstes Kapitel ab.", earned: doneCount >= 1 },
    { id: "erstes-lernziel", icon: "🎯", title: "Erstes Lernziel sicher", how: "Bringe ein Lernziel auf „Sicher“.", earned: secure.length >= 1 },
    { id: "kapitel-sicher", icon: "🧩", title: "Kapitel gemeistert", how: "Alle Lernziele eines Kapitels auf „Sicher“.", earned: map.chapters.some((c) => chapterSecure(c.id)) },
    { id: "aus-fehlern", icon: "🔁", title: "Aus Fehlern gelernt", how: "Eine Frage, die du falsch hattest, an zwei weiteren Tagen richtig beantworten.", earned: cards.some((c) => c.wrong > 0 && c.box >= 3) },
    { id: "langzeit", icon: "🧠", title: "Langzeitgedächtnis", how: "Eine Frage bis in Box 5 bringen (über mehrere Wochen richtig).", earned: cards.some((c) => c.box >= 5) },
    { id: "tueftler", icon: "🛠️", title: "Tüftler:in", how: "Löse 5 Übungen mit automatischer Prüfung.", earned: solved >= 5 },
    { id: "fundament", icon: "🏗️", title: "Solides Fundament", how: "Alle Lernziele der Kapitel 1 bis 5 mindestens „Gefestigt“.", earned: basics.length > 0 && mastery.filter((m) => basics.includes(m.chapterId)).every((m) => m.level === "gefestigt" || m.level === "sicher") },
    { id: "pruefungsreif", icon: "📝", title: "Prüfungsreif", how: "Mindestens 80 % in der Prüfungsvorbereitung.", earned: bestExamPercent(state.quiz) >= 80 },
    { id: "lernbuch", icon: "📘", title: "Lernbuch durchgearbeitet", how: "Schließe alle Kapitel ab.", earned: map.chapters.length > 0 && map.chapters.every((c) => c.id in state.chapters) },
  ];
}

export function allExerciseKeys(map: CourseObjectives) {
  return map.chapters.flatMap((c) => c.objectives.flatMap((o) => o.exerciseKeys));
}
