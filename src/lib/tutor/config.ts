import "server-only";

/**
 * Einstellungen des KI-Tutors. Alles kommt aus Umgebungsvariablen (.env bzw. Vercel),
 * damit Modell und Limits ohne Code-Änderung angepasst werden können.
 */
function num(name: string, fallback: number): number {
  const v = Number(process.env[name]);
  return Number.isFinite(v) && v > 0 ? v : fallback;
}

export const tutorConfig = {
  /** Claude-Modell, z. B. claude-opus-5-5, claude-sonnet-5-5 oder claude-haiku-5-5. */
  model: process.env.TUTOR_MODEL?.trim() || "claude-opus-5-5",
  /** Obergrenze pro Antwort (inkl. Denken des Modells) – begrenzt die Kosten pro Frage. */
  maxTokens: num("TUTOR_MAX_TOKENS", 4000),
  /** Fragen pro Person in einem gleitenden Zeitfenster. */
  perUserLimit: num("TUTOR_LIMIT_PER_HOUR", 20),
  perUserWindowMs: 60 * 60 * 1000,
  /** Fragen aller Personen zusammen pro Kalendertag (UTC). */
  dailyLimit: num("TUTOR_LIMIT_PER_DAY", 500),
  /** Länge einer einzelnen Nachricht und des Verlaufs, den der Browser mitschicken darf. */
  maxMessageChars: 2000,
  maxHistoryMessages: 12,
};

export function tutorEnabled(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY?.trim());
}

/** Modelle, die serverseitige Ausweichmodelle bei Ablehnungen unterstützen. */
export function supportsServerFallback(model: string): boolean {
  return ["claude-opus-5-5", "claude-sonnet-5-5", "claude-opus-5", "claude-fable-5-2", "claude-fable-5-1"].includes(model);
}
