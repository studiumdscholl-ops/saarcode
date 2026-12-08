import type { NextConfig } from "next";

/**
 * Wer darf Saarcode in einem iframe einbetten? Nur Saarcode selbst und das registrierte Moodle
 * (LTI_ISSUER), damit Moodle die Aktivität „eingebettet“ anzeigen kann, fremde Seiten aber nicht
 * (Schutz vor Clickjacking). Ohne LTI_ISSUER bleibt es beim Browser-Standard.
 */
function frameAncestors() {
  const issuer = process.env.LTI_ISSUER?.trim();
  if (!issuer) return [];
  try {
    const origin = new URL(issuer).origin;
    return [{ key: "Content-Security-Policy", value: `frame-ancestors 'self' ${origin}` }];
  } catch {
    return [];
  }
}

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  async headers() {
    const headers = frameAncestors();
    return headers.length ? [{ source: "/:path*", headers }] : [];
  },
};

export default nextConfig;
