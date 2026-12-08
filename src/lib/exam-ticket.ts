import "server-only";
import { jwtVerify, SignJWT } from "jose";

/**
 * Prüfungsschein: Beim Start einer Prüfung aus Moodle wählt der Server die Fragen und signiert
 * Fragenliste, Person und Startzeit. Bei der Abgabe prüft er den Schein und bewertet selbst –
 * die Note, die an Moodle geht, kommt also nie ungeprüft aus dem Browser.
 */
export type ExamTicket = {
  sub: string; // Moodle-Nutzer
  iss: string; // Plattform
  kurs: string;
  keys: string[]; // Fragen in Anzeigereihenfolge
  startedAt: number; // ms
  timeLimitSec: number;
};

const AUDIENCE = "saarcode-pruefung";
/** Kulanz für Netzwerk und langsame Geräte nach Ablauf der Zeit. */
export const GRACE_SEC = 60;

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET fehlt oder ist kürzer als 32 Zeichen");
  return new TextEncoder().encode(s);
}

export async function signExamTicket(t: ExamTicket): Promise<string> {
  return new SignJWT({ ...t })
    .setProtectedHeader({ alg: "HS256" })
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(Math.floor(t.startedAt / 1000) + t.timeLimitSec + GRACE_SEC + 600)
    .sign(secret());
}

export async function readExamTicket(token: string): Promise<ExamTicket | null> {
  try {
    const { payload } = await jwtVerify(token, secret(), { algorithms: ["HS256"], audience: AUDIENCE });
    return payload as unknown as ExamTicket;
  } catch {
    return null;
  }
}
