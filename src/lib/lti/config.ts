import "server-only";

/**
 * Registrierung einer LTI-1.3-Plattform (vorerst genau eine: das Moodle aus der .env).
 * Später (M5) können Registrierungen aus der Datenbank kommen, um mehrere Moodles
 * oder andere LMS anzubinden – die Endpunkte bleiben gleich.
 */
export type PlatformConfig = {
  issuer: string; // „Plattform-ID“ in Moodle, z. B. http://localhost:8080
  clientId: string;
  deploymentId?: string; // optional: nur diese Bereitstellung akzeptieren
  authUrl: string; // OIDC-Authentifizierung (Moodle: /mod/lti/auth.php)
  jwksUrl: string; // Öffentliche Schlüssel der Plattform (Moodle: /mod/lti/certs.php)
  tokenUrl: string; // OAuth2-Token für Noten (Moodle: /mod/lti/token.php)
};

function env(name: string): string | undefined {
  const v = process.env[name]?.trim();
  return v ? v : undefined;
}

/** Öffentliche Basis-URL dieser App, z. B. http://localhost:3000 oder https://saarcode.vercel.app */
export function appUrl(): string {
  // Auf Vercel ohne APP_URL: automatisch die feste Produktionsadresse (z. B. saarcode.vercel.app)
  const vercel = env("VERCEL_PROJECT_PRODUCTION_URL");
  const fallback = vercel ? `https://${vercel}` : "http://localhost:3000";
  return (env("APP_URL") ?? fallback).replace(/\/$/, "");
}

export function getPlatform(): PlatformConfig | null {
  const issuer = env("LTI_ISSUER");
  const clientId = env("LTI_CLIENT_ID");
  if (!issuer || !clientId) return null;
  const base = issuer.replace(/\/$/, "");
  return {
    issuer,
    clientId,
    deploymentId: env("LTI_DEPLOYMENT_ID"),
    authUrl: env("LTI_AUTH_URL") ?? `${base}/mod/lti/auth.php`,
    jwksUrl: env("LTI_JWKS_URL") ?? `${base}/mod/lti/certs.php`,
    tokenUrl: env("LTI_TOKEN_URL") ?? `${base}/mod/lti/token.php`,
  };
}

/** Cookies über HTTPS: SameSite=None, damit der Launch auch aus fremder Domain / im iframe klappt. */
export function cookieSecurity() {
  const secure = appUrl().startsWith("https://");
  return secure
    ? ({ secure: true, sameSite: "none", partitioned: true } as const)
    : ({ secure: false, sameSite: "lax" } as const);
}
