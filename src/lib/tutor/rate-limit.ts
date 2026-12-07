import "server-only";
import { tutorConfig } from "./config";

/**
 * Einfacher Kostenschutz ohne Datenbank: Zähler im Speicher des Servers.
 * Auf Vercel hat jede laufende Instanz eigene Zähler, das Limit ist also nur ungefähr.
 * Ab M5 (Supabase) kann das durch einen Zähler in der Datenbank ersetzt werden.
 */
const hits = new Map<string, number[]>();
let day = "";
let dayCount = 0;

export type LimitResult =
  | { ok: true; remaining: number }
  | { ok: false; reason: "user" | "daily"; retryAfterSec: number };

type Bucket = { key: string; limit: number };

/**
 * Prüft alle Zähler (z. B. Person und IP-Adresse) und das Tageslimit.
 * Nur wenn alle frei sind, wird die Frage gezählt.
 */
export function checkAndCount(buckets: Bucket[], now = Date.now()): LimitResult {
  const today = new Date(now).toISOString().slice(0, 10);
  if (today !== day) {
    day = today;
    dayCount = 0;
  }
  if (dayCount >= tutorConfig.dailyLimit) {
    const midnight = Date.parse(`${today}T00:00:00Z`) + 24 * 60 * 60 * 1000;
    return { ok: false, reason: "daily", retryAfterSec: Math.ceil((midnight - now) / 1000) };
  }

  const windowStart = now - tutorConfig.perUserWindowMs;
  const recent = buckets.map((b) => (hits.get(b.key) ?? []).filter((t) => t > windowStart));
  for (let i = 0; i < buckets.length; i++) {
    hits.set(buckets[i].key, recent[i]);
    if (recent[i].length >= buckets[i].limit) {
      return { ok: false, reason: "user", retryAfterSec: Math.ceil((recent[i][0] + tutorConfig.perUserWindowMs - now) / 1000) };
    }
  }

  recent.forEach((times) => times.push(now));
  dayCount++;

  // Speicher klein halten: alte Einträge gelegentlich aufräumen.
  if (hits.size > 5000) {
    for (const [key, times] of hits) if (!times.some((t) => t > windowStart)) hits.delete(key);
  }
  return { ok: true, remaining: buckets[0].limit - recent[0].length };
}

/** Nur für Tests. */
export function resetLimits() {
  hits.clear();
  day = "";
  dayCount = 0;
}
