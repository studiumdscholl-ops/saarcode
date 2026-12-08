"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import {
  getServerSnapshot,
  getSnapshot,
  resetCourse,
  setChapterDone,
  subscribe,
} from "@/lib/progress-store";

export function useProgress() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

function useCourseDone(courseId: string, chapterIds: string[]) {
  const progress = useProgress()[courseId] ?? {};
  return chapterIds.filter((id) => id in progress);
}

export function CourseProgress({
  courseId,
  chapterIds,
  showReset = false,
}: {
  courseId: string;
  chapterIds: string[];
  showReset?: boolean;
}) {
  const done = useCourseDone(courseId, chapterIds).length;
  const total = chapterIds.length;
  const percent = total ? Math.round((done / total) * 100) : 0;

  return (
    <div className="progress">
      <div className="progress-label">
        <span>
          {done} von {total} Kapiteln abgeschlossen
        </span>
        <span className="progress-percent">{percent} %</span>
      </div>
      <div
        className="progress-track"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Kursfortschritt"
      >
        <div className="progress-fill" style={{ width: `${percent}%` }} />
      </div>
      {showReset && done > 0 && (
        <button type="button" className="link-button" onClick={() => resetCourse(courseId)}>
          Fortschritt zurücksetzen
        </button>
      )}
    </div>
  );
}

export function ChapterCheck({ courseId, chapterId }: { courseId: string; chapterId: string }) {
  const done = chapterId in (useProgress()[courseId] ?? {});
  return (
    <span className={`chapter-check ${done ? "is-done" : ""}`} aria-label={done ? "Abgeschlossen" : "Offen"}>
      {done ? "✓" : ""}
    </span>
  );
}

export function CompleteButton({ courseId, chapterId }: { courseId: string; chapterId: string }) {
  const done = chapterId in (useProgress()[courseId] ?? {});
  return (
    <button
      type="button"
      className={`button ${done ? "button-secondary" : "button-primary"}`}
      onClick={() => setChapterDone(courseId, chapterId, !done)}
      aria-pressed={done}
    >
      {done ? "✓ Abgeschlossen (rückgängig)" : "Kapitel abschließen"}
    </button>
  );
}

export function ContinueLink({
  courseId,
  chapterIds,
  chapterTitles,
}: {
  courseId: string;
  chapterIds: string[];
  chapterTitles: string[];
}) {
  const done = new Set(useCourseDone(courseId, chapterIds));
  const nextIndex = chapterIds.findIndex((id) => !done.has(id));
  if (chapterIds.length === 0) return null;
  if (nextIndex === -1) {
    return <p className="continue-done">Alle Kapitel abgeschlossen. Stark!</p>;
  }
  const label = done.size === 0 ? "Kurs starten" : "Weiterlernen";
  return (
    <Link className="button button-primary" href={`/kurse/${courseId}/${chapterIds[nextIndex]}`}>
      {label}: {chapterTitles[nextIndex]}
    </Link>
  );
}
