"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { getGradeInfo, getServerStatus, getStatus, subscribe, syncExerciseGrade, type GradeInfo } from "@/lib/exercise-grade";

/**
 * Hinweis „Zählt in Moodle“ mit dem Stand der Übungsnote. Erscheint nur, wenn Saarcode aus einer
 * bewerteten Moodle-Aktivität gestartet wurde; meldet beim Öffnen einmal den aktuellen Stand.
 */
export function MoodleGradeStatus({ here }: { here: string }) {
  const [grades, setGrades] = useState<GradeInfo | undefined>(undefined);
  const status = useSyncExternalStore(subscribe, getStatus, getServerStatus);

  useEffect(() => {
    getGradeInfo().then((g) => {
      setGrades(g);
      if (g) syncExerciseGrade();
    });
  }, []);

  // Nur zeigen, wo die Note hingehört: im bewerteten Kurs bzw. Kapitel (here = „kurs“ oder „kurs/kapitel“).
  if (!grades || !(`${here}/`.startsWith(`${grades.scope}/`) || grades.scope.startsWith(`${here}/`))) return null;
  const pct = (p: number | null) => `${Math.round((p ?? 0) * 100)} %`;
  return (
    <p className={`moodle-grade ${status.state === "error" ? "is-error" : status.state === "sent" ? "is-success" : ""}`} role="status">
      <strong>Zählt in Moodle:</strong>{" "}
      {grades.scope.includes("/") ? "Deine gelösten Übungen in diesem Kapitel" : "Deine gelösten Übungen im ganzen Kurs"} gehen
      als Note ins Moodle-Bewertungsbuch{grades.policy === "best" ? ", und die Note sinkt nie" : ""}.{" "}
      {status.state === "sending" && "Wird übertragen …"}
      {status.state === "sent" && `✓ Übertragen: ${status.solved} von ${status.total} gelöst (${status.percent} %).`}
      {status.state === "kept" && `Stand ${status.solved} von ${status.total}; in Moodle bleibt dein besserer Stand mit ${pct(status.previous)}.`}
      {status.state === "error" && `Übertragung fehlgeschlagen: ${status.message}`}
    </p>
  );
}
