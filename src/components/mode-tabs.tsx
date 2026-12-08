import Link from "next/link";

const MODES = [
  { id: "lernen", label: "Lernen", path: "" },
  { id: "wiederholen", label: "Wiederholen", path: "/wiederholen" },
  { id: "pruefung", label: "Prüfungsvorbereitung", path: "/pruefung" },
  { id: "lernstand", label: "Mein Lernstand", path: "/lernstand" },
] as const;

export type ModeId = (typeof MODES)[number]["id"];

/** The three learning modes of a course and the learning status, as navigation tabs. */
export function ModeTabs({ courseId, active }: { courseId: string; active: ModeId }) {
  return (
    <nav className="mode-tabs" aria-label="Lernmodus">
      {MODES.map((m) => (
        <Link
          key={m.id}
          href={`/kurse/${courseId}${m.path}`}
          aria-current={m.id === active ? "page" : undefined}
          className={`mode-tab ${m.id === active ? "is-active" : ""}`}
        >
          {m.label}
        </Link>
      ))}
    </nav>
  );
}
