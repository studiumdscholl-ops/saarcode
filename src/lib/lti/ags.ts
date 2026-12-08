import "server-only";
import { SignJWT } from "jose";
import type { PlatformConfig } from "./config";
import { getToolKeys } from "./keys";

/**
 * LTI Advantage – Assignment and Grade Services (AGS) 2.0.
 * Saarcode schreibt damit Ergebnisse in das Moodle-Bewertungsbuch:
 *
 * 1. Zugriffstoken holen: OAuth2 „client_credentials“, Saarcode weist sich mit einem
 *    selbst signierten JWT aus (privater Schlüssel aus LTI_PRIVATE_KEY, Moodle prüft über /api/lti/jwks).
 * 2. Optional bisherige Note lesen:   GET  <lineitem>/results?user_id=…
 * 3. Note schreiben:                  POST <lineitem>/scores
 *
 * Die Adresse der Bewertungsspalte (lineitem) kommt signiert im Launch und liegt in der Session.
 */

export const SCOPE_SCORE = "https://purl.imsglobal.org/spec/lti-ags/scope/score";
export const SCOPE_RESULT = "https://purl.imsglobal.org/spec/lti-ags/scope/result.readonly";

export class AgsError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
  }
}

type CachedToken = { token: string; expiresAt: number };
const tokenCache = new Map<string, CachedToken>();

/** Zugriffstoken für die AGS-Schnittstelle (gecacht bis kurz vor Ablauf). */
export async function getAccessToken(platform: PlatformConfig, scopes: string[]): Promise<string> {
  const scope = [...scopes].sort().join(" ");
  const cacheKey = cacheKeyFor(platform, scopes);
  const hit = tokenCache.get(cacheKey);
  if (hit && hit.expiresAt > Date.now() + 30_000) return hit.token;

  const { privateKey, publicJwk } = await getToolKeys();
  const assertion = await new SignJWT({})
    .setProtectedHeader({ alg: "RS256", kid: publicJwk.kid, typ: "JWT" })
    .setIssuer(platform.clientId)
    .setSubject(platform.clientId)
    .setAudience(platform.tokenUrl)
    .setIssuedAt()
    .setExpirationTime("5m")
    .setJti(crypto.randomUUID())
    .sign(privateKey);

  const res = await fetch(platform.tokenUrl, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", accept: "application/json" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_assertion_type: "urn:ietf:params:oauth:client-assertion-type:jwt-bearer",
      client_assertion: assertion,
      scope,
    }),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new AgsError(`Moodle hat kein Zugriffstoken ausgegeben (${res.status}): ${(await res.text()).slice(0, 200)}`, res.status);
  }
  const data = (await res.json()) as { access_token?: string; expires_in?: number };
  if (!data.access_token) throw new AgsError("Antwort von Moodle enthält kein access_token.");
  tokenCache.set(cacheKey, { token: data.access_token, expiresAt: Date.now() + (data.expires_in ?? 3600) * 1000 });
  return data.access_token;
}

/**
 * Aufruf mit Zugriffstoken. Lehnt Moodle das (gecachte) Token ab, z. B. nach einem Neustart
 * oder weil es widerrufen wurde, wird einmal ein neues geholt.
 */
async function withToken(platform: PlatformConfig, scopes: string[], call: (token: string) => Promise<Response>) {
  let res = await call(await getAccessToken(platform, scopes));
  if (res.status === 401) {
    forgetToken(platform, scopes);
    res = await call(await getAccessToken(platform, scopes));
  }
  return res;
}

function cacheKeyFor(platform: PlatformConfig, scopes: string[]) {
  return `${platform.issuer}|${platform.clientId}|${[...scopes].sort().join(" ")}`;
}

function forgetToken(platform: PlatformConfig, scopes: string[]) {
  tokenCache.delete(cacheKeyFor(platform, scopes));
}

/** Hängt einen Unterpfad an die Lineitem-Adresse, Query-Parameter bleiben erhalten (Moodle: …/lineitem?type_id=1). */
export function lineitemUrl(lineitem: string, sub: "scores" | "results", query?: Record<string, string>) {
  const url = new URL(lineitem);
  url.pathname = `${url.pathname.replace(/\/$/, "")}/${sub}`;
  for (const [k, v] of Object.entries(query ?? {})) url.searchParams.set(k, v);
  return url.toString();
}

/** Lineitem muss zur registrierten Plattform gehören, sonst ginge das Zugriffstoken an einen fremden Server. */
export function assertSameOrigin(platform: PlatformConfig, lineitem: string) {
  const origin = new URL(platform.tokenUrl).origin;
  if (new URL(lineitem).origin !== origin) throw new AgsError("Bewertungsspalte gehört nicht zur registrierten Moodle-Plattform.");
}

export type Score = {
  userId: string;
  scoreGiven: number;
  scoreMaximum: number;
  comment?: string;
};

export async function postScore(platform: PlatformConfig, lineitem: string, score: Score) {
  assertSameOrigin(platform, lineitem);
  const body = JSON.stringify({
    ...score,
    timestamp: new Date().toISOString(),
    activityProgress: "Completed",
    gradingProgress: "FullyGraded",
  });
  const res = await withToken(platform, [SCOPE_SCORE], (token) =>
    fetch(lineitemUrl(lineitem, "scores"), {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/vnd.ims.lis.v1.score+json" },
      body,
      cache: "no-store",
    }),
  );
  if (!res.ok) {
    throw new AgsError(`Moodle hat die Note nicht angenommen (${res.status}): ${(await res.text()).slice(0, 200)}`, res.status);
  }
}

/** Bisherige Note dieser Person in der Spalte als Anteil 0…1, oder null, wenn es noch keine gibt. */
export async function getCurrentResult(platform: PlatformConfig, lineitem: string, userId: string): Promise<number | null> {
  assertSameOrigin(platform, lineitem);
  const res = await withToken(platform, [SCOPE_RESULT], (token) =>
    fetch(lineitemUrl(lineitem, "results", { user_id: userId }), {
      headers: { authorization: `Bearer ${token}`, accept: "application/vnd.ims.lis.v2.resultcontainer+json" },
      cache: "no-store",
    }),
  );
  if (!res.ok) throw new AgsError(`Bisherige Note nicht lesbar (${res.status}).`, res.status);
  const results = (await res.json()) as { userId?: string; resultScore?: number; resultMaximum?: number }[];
  const mine = results.find((r) => r.userId === userId && typeof r.resultScore === "number");
  if (!mine) return null;
  return mine.resultScore! / (mine.resultMaximum || 100);
}
