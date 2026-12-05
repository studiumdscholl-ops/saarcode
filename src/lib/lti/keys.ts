import "server-only";
import { calculateJwkThumbprint, exportJWK, importPKCS8, type JWK } from "jose";

/**
 * Schlüsselpaar des Tools (Saarcode). Der private Schlüssel liegt als PEM in LTI_PRIVATE_KEY
 * (nur .env / Vercel-Umgebungsvariable). Moodle braucht ihn für Noten (AGS): Saarcode
 * signiert damit die Token-Anfrage, Moodle prüft die Signatur über den JWKS-Endpunkt.
 * Erzeugen: `npm run lti:keys`
 */
const ALG = "RS256";

let cached: Promise<{ privateKey: CryptoKey; publicJwk: JWK }> | null = null;

export function getToolKeys() {
  if (!cached) cached = loadKeys();
  return cached;
}

async function loadKeys() {
  const pem = process.env.LTI_PRIVATE_KEY?.replace(/\\n/g, "\n").trim();
  if (!pem) throw new Error("LTI_PRIVATE_KEY fehlt (siehe docs/MOODLE.md)");
  const privateKey = await importPKCS8(pem, ALG, { extractable: true });
  const jwk = await exportJWK(privateKey);
  const publicJwk: JWK = { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: ALG, use: "sig" };
  publicJwk.kid = await calculateJwkThumbprint(publicJwk);
  return { privateKey, publicJwk };
}
