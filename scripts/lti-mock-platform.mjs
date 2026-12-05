// Testet die LTI-1.3-Endpunkte von Saarcode ohne echtes Moodle.
// Simuliert eine Plattform (eigener Schlüssel + JWKS-Server) und spielt einen kompletten Launch durch.
//
// 1. App starten mit:  LTI_ISSUER=http://localhost:8099 LTI_CLIENT_ID=test-client LTI_DEPLOYMENT_ID=1
//                      LTI_JWKS_URL=http://localhost:8099/jwks  (plus SESSION_SECRET, LTI_PRIVATE_KEY)
// 2. npm run lti:test   (APP_URL=http://localhost:3000 als Standard)
import http from "node:http";
import { exportJWK, generateKeyPair, SignJWT } from "jose";

const APP = process.env.APP_URL ?? "http://localhost:3000";
const ISS = "http://localhost:8099";
const CLIENT_ID = "test-client";
const C = "https://purl.imsglobal.org/spec/lti/claim/";

const { publicKey, privateKey } = await generateKeyPair("RS256");
const jwk = { ...(await exportJWK(publicKey)), kid: "mock-1", alg: "RS256", use: "sig" };
const server = http.createServer((req, res) => {
  res.setHeader("content-type", "application/json");
  res.end(JSON.stringify({ keys: [jwk] }));
}).listen(8099);

let failed = 0;
const check = (ok, msg) => {
  console.log(`${ok ? "✓" : "✗"} ${msg}`);
  if (!ok) failed++;
};
const cookiesFrom = (res) => res.headers.getSetCookie().map((c) => c.split(";")[0]);

async function login() {
  const q = new URLSearchParams({ iss: ISS, login_hint: "42", target_link_uri: `${APP}/api/lti/launch`, client_id: CLIENT_ID, lti_message_hint: "msg" });
  const res = await fetch(`${APP}/api/lti/login?${q}`, { redirect: "manual" });
  const loc = new URL(res.headers.get("location") ?? "http://x/");
  return { res, loc, cookies: cookiesFrom(res) };
}

function idToken(nonce, extra = {}) {
  return new SignJWT({
    nonce,
    name: "Erika Mustermann",
    [`${C}message_type`]: "LtiResourceLinkRequest",
    [`${C}version`]: "1.3.0",
    [`${C}deployment_id`]: "1",
    [`${C}target_link_uri`]: `${APP}/api/lti/launch`,
    [`${C}resource_link`]: { id: "rl-1" },
    [`${C}roles`]: ["http://purl.imsglobal.org/vocab/lis/v2/membership#Learner"],
    [`${C}context`]: { id: "7", title: "WINF-Projekt" },
    [`${C}custom`]: { kurs: "web-app-entwicklung" },
    ...extra,
  })
    .setProtectedHeader({ alg: "RS256", kid: "mock-1" })
    .setIssuer(ISS).setAudience(CLIENT_ID).setSubject("42").setIssuedAt().setExpirationTime("5m")
    .sign(privateKey);
}

async function launch(token, state, cookies) {
  return fetch(`${APP}/api/lti/launch`, {
    method: "POST",
    redirect: "manual",
    headers: { "content-type": "application/x-www-form-urlencoded", cookie: cookies.join("; ") },
    body: new URLSearchParams({ id_token: token, state }),
  });
}

try {
  // JWKS
  const jwks = await (await fetch(`${APP}/api/lti/jwks`)).json();
  check(jwks.keys?.length === 1 && jwks.keys[0].kid, "JWKS liefert öffentlichen Schlüssel");

  // Erfolgreicher Launch
  const a = await login();
  check(a.res.status === 302 && a.loc.pathname === "/mod/lti/auth.php", "Login-Initiierung leitet zu Moodle-Auth weiter");
  check(a.loc.searchParams.get("redirect_uri") === `${APP}/api/lti/launch` && a.loc.searchParams.get("lti_message_hint") === "msg", "redirect_uri und lti_message_hint korrekt");
  const ok = await launch(await idToken(a.loc.searchParams.get("nonce")), a.loc.searchParams.get("state"), a.cookies);
  check(ok.status === 303 && new URL(ok.headers.get("location")).pathname === "/kurse/web-app-entwicklung", `Launch → Weiterleitung in den zugeordneten Kurs (${ok.status} ${ok.headers.get("location")})`);
  const session = cookiesFrom(ok).find((c) => c.startsWith("saarcode_session="));
  check(!!session, "Session-Cookie gesetzt");
  const me = await (await fetch(`${APP}/api/session`, { headers: { cookie: session ?? "" } })).json();
  check(me.user?.name === "Erika Mustermann" && me.user?.role === "studierende" && me.user?.course === "WINF-Projekt", `Session: ${JSON.stringify(me.user)}`);
  const anon = await (await fetch(`${APP}/api/session`)).json();
  check(anon.user === null, "Ohne Cookie: Demo-Zugang");

  // Angriffe / Fehler
  const b = await login();
  const replay = await launch(await idToken("falsche-nonce"), b.loc.searchParams.get("state"), b.cookies);
  check(replay.status === 400, "Falsche nonce wird abgelehnt");
  const c = await login();
  const noCookie = await launch(await idToken(c.loc.searchParams.get("nonce")), c.loc.searchParams.get("state"), []);
  check(noCookie.status === 400, "Fehlendes state-Cookie wird abgelehnt");
  const d = await login();
  const { privateKey: fremd } = await generateKeyPair("RS256");
  const forged = await new SignJWT({ nonce: d.loc.searchParams.get("nonce") }).setProtectedHeader({ alg: "RS256", kid: "mock-1" })
    .setIssuer(ISS).setAudience(CLIENT_ID).setSubject("1").setIssuedAt().setExpirationTime("5m").sign(fremd);
  const bad = await launch(forged, d.loc.searchParams.get("state"), d.cookies);
  check(bad.status === 400, "Gefälschte Signatur wird abgelehnt");
  const e = await login();
  const otherDep = await launch(await idToken(e.loc.searchParams.get("nonce"), { [`${C}deployment_id`]: "99" }), e.loc.searchParams.get("state"), e.cookies);
  check(otherDep.status === 400, "Fremde deployment_id wird abgelehnt");
  const wrongIss = await fetch(`${APP}/api/lti/login?iss=http://evil&login_hint=1`, { redirect: "manual" });
  check(wrongIss.status === 400, "Unbekannte Plattform beim Login abgelehnt");
} finally {
  server.close();
}
console.log(failed ? `\n${failed} Prüfung(en) fehlgeschlagen` : "\nAlle Prüfungen bestanden");
process.exit(failed ? 1 : 0);
