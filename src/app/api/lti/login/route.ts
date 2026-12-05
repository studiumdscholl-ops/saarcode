import { cookies } from "next/headers";
import { appUrl, cookieSecurity, getPlatform } from "@/lib/lti/config";
import { ltiError } from "@/lib/lti/errors";
import { signState } from "@/lib/session";

/**
 * LTI 1.3, Schritt 1: OIDC-Login-Initiierung („Login-URL“ in Moodle).
 * Moodle ruft diese Adresse auf (GET oder POST); wir leiten zur Moodle-Authentifizierung
 * weiter und merken uns state + nonce in einem signierten, kurzlebigen Cookie.
 */
async function handle(params: URLSearchParams | FormData) {
  const platform = getPlatform();
  if (!platform) return ltiError("Saarcode ist noch nicht mit einem Moodle verbunden (LTI_ISSUER/LTI_CLIENT_ID fehlen).", 500);

  const get = (k: string) => {
    const v = params.get(k);
    return typeof v === "string" && v ? v : undefined;
  };
  const iss = get("iss");
  const loginHint = get("login_hint");
  const clientId = get("client_id");

  if (iss !== platform.issuer) return ltiError("Unbekannte Plattform (iss).");
  if (!loginHint) return ltiError("login_hint fehlt.");
  if (clientId && clientId !== platform.clientId) return ltiError("Unbekannte Client-ID.");

  const state = crypto.randomUUID();
  const nonce = crypto.randomUUID();
  const jar = await cookies();
  jar.set(`saarcode_lti_${state}`, await signState({ state, nonce }), {
    httpOnly: true,
    path: "/api/lti",
    maxAge: 600,
    ...cookieSecurity(),
  });

  const auth = new URL(platform.authUrl);
  const q = auth.searchParams;
  q.set("scope", "openid");
  q.set("response_type", "id_token");
  q.set("response_mode", "form_post");
  q.set("prompt", "none");
  q.set("client_id", platform.clientId);
  q.set("redirect_uri", `${appUrl()}/api/lti/launch`);
  q.set("login_hint", loginHint);
  q.set("state", state);
  q.set("nonce", nonce);
  const messageHint = get("lti_message_hint");
  if (messageHint) q.set("lti_message_hint", messageHint);

  return Response.redirect(auth.toString(), 302);
}

export async function GET(request: Request) {
  return handle(new URL(request.url).searchParams);
}

export async function POST(request: Request) {
  return handle(await request.formData());
}
