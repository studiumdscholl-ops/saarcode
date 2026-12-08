/**
 * Meldet gelöste Übungen an Moodle, wenn Saarcode aus einer bewerteten Moodle-Aktivität gestartet wurde.
 * Der Status liegt in einem kleinen Store, damit Kapitel- und Kursseite ihn anzeigen können.
 */
import { getSnapshot as getExercises } from "@/lib/exercise-store";

export type GradeInfo = { policy: "best" | "latest"; scope: string } | null;
export type GradeStatus =
  | { state: "idle" }
  | { state: "sending" }
  | { state: "sent" | "kept"; solved: number; total: number; percent: number; previous: number | null }
  | { state: "error"; message: string };

let info: Promise<GradeInfo> | null = null;
let status: GradeStatus = { state: "idle" };
let lastSent = ""; // gleichen Stand nicht doppelt melden (z. B. Kapitel- und Kursseite nacheinander)
const listeners = new Set<() => void>();

function setStatus(next: GradeStatus) {
  status = next;
  listeners.forEach((l) => l());
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
export const getStatus = () => status;
export const getServerStatus = (): GradeStatus => ({ state: "idle" });

/** Nimmt die aktuelle Moodle-Aktivität Noten an? (einmal pro Seitenaufruf abgefragt) */
export function getGradeInfo(): Promise<GradeInfo> {
  info ??= fetch("/api/session", { cache: "no-store" })
    .then((r) => r.json())
    .then((d: { user: { grades?: GradeInfo } | null }) => d.user?.grades ?? null)
    .catch(() => null);
  return info;
}

/** Schickt alle im Browser gelösten Übungen an den Server, der die Note an Moodle meldet. */
export async function syncExerciseGrade() {
  const grades = await getGradeInfo();
  if (!grades) return;
  const solved = Object.entries(getExercises())
    .filter(([key, s]) => s.solvedAt && key.startsWith(`${grades.scope}/`))
    .map(([key]) => key)
    .sort();
  const fingerprint = solved.join("|");
  if (fingerprint === lastSent && status.state !== "error") return;
  lastSent = fingerprint;
  setStatus({ state: "sending" });
  try {
    const res = await fetch("/api/uebungen/note", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ solved }),
    });
    const d = (await res.json()) as {
      status?: "sent" | "kept";
      solved?: number;
      total?: number;
      percent?: number;
      previous?: number | null;
      error?: string;
    };
    if (!res.ok || !d.status) {
      lastSent = "";
      return setStatus({ state: "error", message: d.error ?? `Fehler ${res.status}` });
    }
    setStatus({ state: d.status, solved: d.solved ?? 0, total: d.total ?? 0, percent: d.percent ?? 0, previous: d.previous ?? null });
  } catch {
    lastSent = "";
    setStatus({ state: "error", message: "Keine Verbindung zu Saarcode." });
  }
}
