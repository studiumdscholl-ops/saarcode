const MODES = [
  { id: "lernen", label: "Lernen", available: true },
  { id: "wiederholen", label: "Wiederholen", available: false },
  { id: "pruefung", label: "Prüfungsvorbereitung", available: false },
] as const;

type ModeId = (typeof MODES)[number]["id"];

/** Learning modes. Only "Lernen" exists in the MVP; the others follow in milestone M2. */
export function ModeTabs({ active }: { active: ModeId }) {
  return (
    <div className="mode-tabs" role="tablist" aria-label="Lernmodus">
      {MODES.map((m) => (
        <span
          key={m.id}
          role="tab"
          aria-selected={m.id === active}
          aria-disabled={!m.available}
          className={`mode-tab ${m.id === active ? "is-active" : ""} ${m.available ? "" : "is-disabled"}`}
        >
          {m.label}
          {!m.available && <small> · bald</small>}
        </span>
      ))}
    </div>
  );
}
