// Testet die LTI-1.3-Endpunkte von Saarcode ohne echtes Moodle.
// Simuliert eine Plattform (eigener Schlüssel + JWKS, Token-Endpunkt, Bewertungsbuch per AGS)
// und spielt Launch, Prüfung mit Note und Deep Linking durch.
//
// 1. App starten mit:  LTI_ISSUER=http://localhost:8099 LTI_CLIENT_ID=test-client LTI_DEPLOYMENT_ID=1
//                      LTI_JWKS_URL=http://localhost:8099/jwks  (plus SESSION_SECRET, LTI_PRIVATE_KEY)
// 2. npm run lti:test   (APP_URL=http://localhost:3000 als Standard; mit SESSION_SECRET in der
//                        Umgebung läuft zusätzlich der Test „Zeit abgelaufen“)
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRemoteJWKSet, decodeJwt, exportJWK, generateKeyPair, jwtVerify, SignJWT } from "jose";

const APP = process.env.APP_URL ?? "http://localhost:3000";
const ISS = "http://localhost:8099";
const CLIENT_ID = "test-client";
const C = "https://purl.imsglobal.org/spec/lti/claim/";
const AGS = "https://purl.imsglobal.org/spec/lti-ags/claim/endpoint";
const SCOPE_SCORE = "https://purl.imsglobal.org/spec/lti-ags/scope/score";
const SCOPE_RESULT = "https://purl.imsglobal.org/spec/lti-ags/scope/result.readonly";
const DL = "https://purl.imsglobal.org/spec/lti-dl/claim/";

const { publicKey, privateKey } = await generateKeyPair("RS256");
const KID = `mock-${Date.now()}`; // neuer kid pro Lauf, damit die App den neuen Schlüssel nachlädt
const jwk = { ...(await exportJWK(publicKey)), kid: KID, alg: "RS256", use: "sig" };

// --- Simuliertes Moodle: JWKS, OAuth2-Token, Bewertungsbuch (AGS) ---------------------------
const LINEITEM = `${ISS}/mod/lti/services.php/7/lineitems/3/lineitem?type_id=1`;
const gradebook = new Map(); // userId → { scoreGiven, scoreMaximum, comment }
const issuedTokens = new Map(); // access_token → scopes
const toolKeys = createRemoteJWKSet(new URL(`${APP}/api/lti/jwks`));
const usedJti = new Set();

async function readBody(req) {
  let data = "";
  for await (const chunk of req) data += chunk;
  return data;
}
function bearerScopes(req) {
  const token = req.headers.authorization?.replace(/^Bearer /, "");
  return issuedTokens.get(token) ?? [];
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, ISS);
  const json = (status, body) => {
    res.writeHead(status, { "content-type": "application/json" });
    res.end(JSON.stringify(body));
  };
  try {
    if (url.pathname === "/jwks") return json(200, { keys: [jwk] });

    if (url.pathname === "/mod/lti/token.php" && req.method === "POST") {
      const form = new URLSearchParams(await readBody(req));
      if (form.get("grant_type") !== "client_credentials") return json(400, { error: "unsupported_grant_type" });
      const { payload } = await jwtVerify(form.get("client_assertion") ?? "", toolKeys, {
        issuer: CLIENT_ID,
        subject: CLIENT_ID,
        audience: `${ISS}/mod/lti/token.php`,
      });
      if (!payload.jti || usedJti.has(payload.jti)) return json(400, { error: "invalid_client (jti)" });
      usedJti.add(payload.jti);
      const token = `tok-${issuedTokens.size + 1}`;
      issuedTokens.set(token, (form.get("scope") ?? "").split(" "));
      return json(200, { access_token: token, token_type: "Bearer", expires_in: 3600 });
    }

    const base = "/mod/lti/services.php/7/lineitems/3/lineitem";
    if (url.pathname === `${base}/scores` && req.method === "POST") {
      if (!bearerScopes(req).includes(SCOPE_SCORE)) return json(401, { error: "scope" });
      if (req.headers["content-type"] !== "application/vnd.ims.lis.v1.score+json") return json(415, { error: "content-type" });
      if (url.searchParams.get("type_id") !== "1") return json(404, { error: "type_id verloren" });
      const score = JSON.parse(await readBody(req));
      gradebook.set(score.userId, score);
      return json(200, {});
    }
    if (url.pathname === `${base}/results` && req.method === "GET") {
      if (!bearerScopes(req).includes(SCOPE_RESULT)) return json(401, { error: "scope" });
      const userId = url.searchParams.get("user_id");
      const s = gradebook.get(userId);
      return json(200, s ? [{ userId, resultScore: s.scoreGiven, resultMaximum: s.scoreMaximum }] : []);
    }
    json(404, { error: "not found" });
  } catch (e) {
    json(400, { error: String(e.message ?? e) });
  }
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

function idToken(nonce, extra = {}, sub = "42") {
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
    .setProtectedHeader({ alg: "RS256", kid: KID })
    .setIssuer(ISS).setAudience(CLIENT_ID).setSubject(sub).setIssuedAt().setExpirationTime("5m")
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

/** Kompletter Start aus Moodle, liefert das Session-Cookie. */
async function launchAs(extra = {}, sub = "42") {
  const l = await login();
  const res = await launch(await idToken(l.loc.searchParams.get("nonce"), extra, sub), l.loc.searchParams.get("state"), l.cookies);
  return { res, cookie: cookiesFrom(res).find((c) => c.startsWith("saarcode_session=")) ?? "" };
}

/** Richtige Antworten direkt aus den Quizdateien (Schlüssel <kapitel>/<frage-id>). */
function correctAnswers() {
  const dir = path.join(process.cwd(), "content/courses/web-app-entwicklung/chapters");
  const map = new Map();
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".quiz.json"))) {
    const chapter = f.replace(".quiz.json", "");
    for (const q of JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")).questions) {
      const a = q.type === "gap"
        ? [...q.text.matchAll(/\{\{(.+?)\}\}/g)].map((m) => m[1].split("|")[0].trim())
        : q.options.flatMap((o, i) => (o.correct ? [i] : []));
      map.set(`${chapter}/${q.id}`, a);
    }
  }
  return map;
}

const post = (url, cookie, body) =>
  fetch(`${APP}${url}`, { method: "POST", headers: { "content-type": "application/json", cookie }, body: JSON.stringify(body) });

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
  const forged = await new SignJWT({ nonce: d.loc.searchParams.get("nonce") }).setProtectedHeader({ alg: "RS256", kid: KID })
    .setIssuer(ISS).setAudience(CLIENT_ID).setSubject("1").setIssuedAt().setExpirationTime("5m").sign(fremd);
  const bad = await launch(forged, d.loc.searchParams.get("state"), d.cookies);
  check(bad.status === 400, "Gefälschte Signatur wird abgelehnt");
  const e = await login();
  const otherDep = await launch(await idToken(e.loc.searchParams.get("nonce"), { [`${C}deployment_id`]: "99" }), e.loc.searchParams.get("state"), e.cookies);
  check(otherDep.status === 400, "Fremde deployment_id wird abgelehnt");
  const wrongIss = await fetch(`${APP}/api/lti/login?iss=http://evil&login_hint=1`, { redirect: "manual" });
  check(wrongIss.status === 400, "Unbekannte Plattform beim Login abgelehnt");

  // --- Noten an Moodle (AGS) -------------------------------------------------------------
  console.log("\nNoten (AGS)");
  const agsClaim = { [AGS]: { scope: [SCOPE_SCORE, SCOPE_RESULT, "https://purl.imsglobal.org/spec/lti-ags/scope/lineitem.readonly"], lineitem: LINEITEM } };
  const erika = await launchAs({ ...agsClaim, [`${C}custom`]: { kurs: "web-app-entwicklung", pfad: "/kurse/web-app-entwicklung/pruefung" } });
  check(new URL(erika.res.headers.get("location")).pathname === "/kurse/web-app-entwicklung/pruefung", "Aktivität mit pfad startet direkt die Prüfung");
  const meAgs = await (await fetch(`${APP}/api/session`, { headers: { cookie: erika.cookie } })).json();
  check(meAgs.user?.grades?.policy === "best", `Session meldet Bewertung an (${JSON.stringify(meAgs.user?.grades)})`);

  const startExam = async (cookie, size = 10) => post("/api/pruefung/start", cookie, { kurs: "web-app-entwicklung", size });
  const s1 = await (await startExam(erika.cookie)).json();
  check(s1.ticket && s1.keys?.length === 10 && s1.timeLimitSec === 600, "Server wählt 10 Fragen und stellt Prüfungsschein aus");
  check(new Set(s1.keys.map((k) => k.split("/")[0])).size >= 5, "Fragen über mehrere Kapitel verteilt");

  const wrong = await post("/api/pruefung/abgabe", erika.cookie, { ticket: s1.ticket, answers: s1.keys.map(() => []) });
  const wrongBody = await wrong.json();
  check(wrong.status === 200 && wrongBody.status === "sent" && wrongBody.percent === 0, `Leere Abgabe → 0 % an Moodle (${JSON.stringify(wrongBody)})`);
  const g0 = gradebook.get("42");
  check(g0?.scoreGiven === 0 && g0.scoreMaximum === 100 && g0.gradingProgress === "FullyGraded" && g0.activityProgress === "Completed", "Bewertungsbuch: 0/100, FullyGraded");

  const solutions = correctAnswers();
  const s2 = await (await startExam(erika.cookie, 20)).json();
  const half = s2.keys.map((k, i) => (i % 2 === 0 ? solutions.get(k) : []));
  const r2 = await (await post("/api/pruefung/abgabe", erika.cookie, { ticket: s2.ticket, answers: half })).json();
  check(r2.status === "sent" && r2.percent === 50 && r2.previous === 0, `Besserer Versuch (50 %) ersetzt 0 % (${JSON.stringify(r2)})`);
  check(gradebook.get("42")?.scoreGiven === 50 && /10 von 20/.test(gradebook.get("42")?.comment ?? ""), `Kommentar im Bewertungsbuch: „${gradebook.get("42")?.comment}“`);

  const s3 = await (await startExam(erika.cookie)).json();
  const r3 = await (await post("/api/pruefung/abgabe", erika.cookie, { ticket: s3.ticket, answers: s3.keys.map(() => []) })).json();
  check(r3.status === "kept" && r3.previous === 0.5 && gradebook.get("42")?.scoreGiven === 50, "Schlechterer Versuch überschreibt die Note nicht (bester zählt)");

  const s4 = await (await startExam(erika.cookie)).json();
  const r4 = await (await post("/api/pruefung/abgabe", erika.cookie, { ticket: s4.ticket, answers: s4.keys.map((k) => solutions.get(k)) })).json();
  check(r4.status === "sent" && r4.percent === 100 && gradebook.get("42")?.scoreGiven === 100, "Alles richtig → 100 % in Moodle");

  // Manipulation
  const s5 = await (await startExam(erika.cookie)).json();
  const [h, p, sig] = s5.ticket.split(".");
  const fakePayload = Buffer.from(JSON.stringify({ ...decodeJwt(s5.ticket), keys: s5.keys.slice(0, 1) })).toString("base64url");
  const forgedTicket = await post("/api/pruefung/abgabe", erika.cookie, { ticket: `${h}.${fakePayload}.${sig}`, answers: [[]] });
  check(forgedTicket.status === 400 && p, "Veränderter Prüfungsschein wird abgelehnt");
  const badShape = await post("/api/pruefung/abgabe", erika.cookie, { ticket: s5.ticket, answers: s5.keys.map(() => [99]) });
  check(badShape.status === 400, "Antworten mit ungültigem Format werden abgelehnt");
  const max = await post("/api/pruefung/abgabe", erika.cookie, { ticket: s5.ticket, answers: [] });
  check(max.status === 400, "Falsche Anzahl Antworten wird abgelehnt");
  const max2 = await (await fetch(`${APP}/api/pruefung/start`, { method: "POST", headers: { "content-type": "application/json", cookie: erika.cookie }, body: JSON.stringify({ kurs: "web-app-entwicklung", size: 7 }) })).status;
  check(max2 === 400, "Ungültige Prüfungslänge wird abgelehnt");

  const max3 = await launchAs(agsClaim, "43");
  const foreign = await post("/api/pruefung/abgabe", max3.cookie, { ticket: s5.ticket, answers: s5.keys.map(() => []) });
  check(foreign.status === 403 && !gradebook.has("43"), "Prüfungsschein einer anderen Person wird abgelehnt");
  const noSession = await post("/api/pruefung/abgabe", "", { ticket: s5.ticket, answers: s5.keys.map(() => []) });
  check(noSession.status === 401, "Ohne Moodle-Sitzung keine Abgabe");

  if (process.env.SESSION_SECRET) {
    const late = await new SignJWT({ ...decodeJwt(s5.ticket), startedAt: Date.now() - 20 * 60_000, timeLimitSec: 600 })
      .setProtectedHeader({ alg: "HS256" }).setAudience("saarcode-pruefung").setIssuedAt().setExpirationTime("10m")
      .sign(new TextEncoder().encode(process.env.SESSION_SECRET));
    const lateRes = await post("/api/pruefung/abgabe", erika.cookie, { ticket: late, answers: s5.keys.map((k) => solutions.get(k)) });
    check(lateRes.status === 409, "Abgabe nach Ablauf der Zeit zählt nicht");
  }

  const noAgs = await launchAs({}, "44");
  const meNoAgs = await (await fetch(`${APP}/api/session`, { headers: { cookie: noAgs.cookie } })).json();
  check(meNoAgs.user?.grades === null, "Aktivität ohne Bewertung: keine Notenübermittlung angeboten");
  check((await startExam(noAgs.cookie)).status === 409, "Prüfungsschein nur, wenn Moodle Noten annimmt");
  const scoreOnly = await launchAs({ [AGS]: { scope: [SCOPE_SCORE], lineitem: LINEITEM } }, "45");
  const s6 = await (await startExam(scoreOnly.cookie)).json();
  const r6 = await (await post("/api/pruefung/abgabe", scoreOnly.cookie, { ticket: s6.ticket, answers: s6.keys.map(() => []) })).json();
  check(r6.status === "sent" && gradebook.get("45")?.scoreGiven === 0, "Ohne Leserecht wird die Note direkt geschrieben");

  // --- Deep Linking ----------------------------------------------------------------------
  console.log("\nDeep Linking");
  const teacherRole = ["http://purl.imsglobal.org/vocab/lis/v2/membership#Instructor"];
  const dlClaims = (settings = {}) => ({
    [`${C}message_type`]: "LtiDeepLinkingRequest",
    [`${C}roles`]: teacherRole,
    [`${DL}deep_link_settings`]: {
      deep_link_return_url: `${ISS}/mod/lti/contentitem_return.php?course=7&id=1`,
      accept_types: ["ltiResourceLink"],
      accept_presentation_document_targets: ["iframe", "window"],
      accept_multiple: true,
      data: "moodle-daten-123",
      ...settings,
    },
  });
  const dl = await launchAs(dlClaims(), "7");
  const page = await dl.res.text();
  check(dl.res.status === 200 && page.includes("Prüfungsvorbereitung") && page.includes("Kapitel 15"), "Auswahlseite listet Kurs, Prüfung und alle Kapitel");
  const pending = page.match(/name="pending" value="([^"]+)"/)?.[1];
  const choose = (items, action = "add") => {
    const body = new URLSearchParams({ pending, action });
    items.forEach((i) => body.append("item", i));
    return fetch(`${APP}/api/lti/deeplink`, { method: "POST", body });
  };
  const back = await (await choose(["web-app-entwicklung:pruefung", "web-app-entwicklung:02-html-grundlagen"])).text();
  const jwtBack = back.match(/name="JWT" value="([^"]+)"/)?.[1];
  check(back.includes(`action="${ISS}/mod/lti/contentitem_return.php?course=7&#38;id=1"`), "Antwort geht per Formular an Moodles Rücksprungadresse");
  const { payload: resp } = await jwtVerify(jwtBack ?? "", toolKeys, { issuer: CLIENT_ID, audience: ISS });
  const items = resp[`${DL}content_items`];
  check(resp[`${C}message_type`] === "LtiDeepLinkingResponse" && resp[`${DL}data`] === "moodle-daten-123" && resp[`${C}deployment_id`] === "1", "Antwort-JWT von Saarcode signiert, data und deployment_id zurückgegeben");
  check(items?.length === 2 && items[0].custom?.pfad === "/kurse/web-app-entwicklung/pruefung" && items[0].lineItem?.scoreMaximum === 100, "Prüfung als Aktivität mit Bewertungsspalte (100 Punkte)");
  check(items[1].custom?.pfad === "/kurse/web-app-entwicklung/02-html-grundlagen" && !items[1].lineItem, "Kapitel als Aktivität ohne Note");
  const cancel = await (await choose([], "cancel")).text();
  const { payload: cancelResp } = await jwtVerify(cancel.match(/name="JWT" value="([^"]+)"/)?.[1] ?? "", toolKeys, { issuer: CLIENT_ID, audience: ISS });
  check(Array.isArray(cancelResp[`${DL}content_items`]) && cancelResp[`${DL}content_items`].length === 0, "Abbrechen schickt leere Auswahl zurück");
  const single = await launchAs(dlClaims({ accept_multiple: false }), "7");
  const singlePage = await single.res.text();
  check(singlePage.includes('type="radio"') && !singlePage.includes('type="checkbox"'), "Nur eine Auswahl, wenn Moodle nur eine annimmt");
  const student = await launchAs({ ...dlClaims(), [`${C}roles`]: ["http://purl.imsglobal.org/vocab/lis/v2/membership#Learner"] }, "42");
  check(student.res.status === 403, "Studierende dürfen keine Inhalte einbinden");
  const evilReturn = await launchAs(dlClaims({ deep_link_return_url: "https://evil.example/steal" }), "7");
  check(evilReturn.res.status === 400, "Fremde Rücksprungadresse wird abgelehnt");
  const fakePending = await fetch(`${APP}/api/lti/deeplink`, { method: "POST", body: new URLSearchParams({ pending: "x.y.z", action: "add", item: "web-app-entwicklung:kurs" }) });
  check(fakePending.status === 400, "Gefälschte Auswahl wird abgelehnt");
} finally {
  server.close();
}
console.log(failed ? `\n${failed} Prüfung(en) fehlgeschlagen` : "\nAlle Prüfungen bestanden");
process.exit(failed ? 1 : 0);
