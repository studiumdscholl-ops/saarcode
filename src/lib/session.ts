import "server-only";
import { jwtVerify, SignJWT } from "jose";

/**
 * Nutzer-Session nach einem LTI-Launch aus Moodle. Liegt als signiertes Cookie (HS256)
 * im Browser – keine Datenbank nötig. Enthält nur das Nötigste (Datensparsamkeit).
 */
export type SaarcodeSession = {
  sub: string; // Moodle-Nutzer-ID (pro Plattform eindeutig)
  iss: string; // Plattform (Moodle-URL)
  name: string;
  role: "lehrende" | "studierende";
  course?: { id: string; title?: string }; // Moodle-Kurs (LTI-Kontext)
  kurs?: string; // zugeordneter Saarcode-Kurs (Custom-Parameter „kurs“)
  /** Bewertungsspalte dieser Moodle-Aktivität (AGS). Nur gesetzt, wenn Saarcode Noten schreiben darf. */
  lineitem?: string;
  /** Darf Saarcode die bisherige Note lesen (AGS-Scope result.readonly)? Nötig für „bester Stand zählt“. */
  canReadResults?: boolean;
  /** Welche Übungen in die Note dieser Aktivität zählen: „<kurs>“ oder „<kurs>/<kapitel>“. */
  gradeScope?: string;
};

export const SESSION_COOKIE = "saarcode_session";
export const SESSION_MAX_AGE = 60 * 60 * 8; // 8 Stunden

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET fehlt oder ist kürzer als 32 Zeichen");
  return new TextEncoder().encode(s);
}

export async function signSession(session: SaarcodeSession): Promise<string> {
  return new SignJWT({ ...session })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(secret());
}

export async function readSession(token: string | undefined): Promise<SaarcodeSession | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret(), { algorithms: ["HS256"] });
    return payload as unknown as SaarcodeSession;
  } catch {
    return null;
  }
}

/** Kurzlebiger, signierter Zwischenspeicher für state/nonce zwischen Login-Initiierung und Launch. */
export async function signState(data: { state: string; nonce: string }): Promise<string> {
  return new SignJWT(data)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("10m")
    .sign(secret());
}

export async function readState(token: string | undefined) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret(), { algorithms: ["HS256"] });
    return payload as { state: string; nonce: string };
  } catch {
    return null;
  }
}
