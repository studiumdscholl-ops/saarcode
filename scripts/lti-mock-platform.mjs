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
import { createRemoteJWKSet, exportJWK, generateKeyPair, jwtVerify, SignJWT } from "jose";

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

/** Alle Übungen des Kurses direkt aus den Kapiteldateien (Schlüssel <kurs>/<kapitel>/<übungs-id>). */
function exerciseKeys() {
  const dir = path.join(process.cwd(), "content/courses/web-app-entwicklung/chapters");
  return fs.readdirSync(dir).filter((f) => f.endsWith(".md")).sort().flatMap((f) =>
    [...fs.readFileSync(path.join(dir, f), "utf8").matchAll(/```uebung\n---\nid: ([a-z0-9-]+)/g)]
      .map((m) => `web-app-entwicklung/${f.replace(".md", "")}/${m[1]}`));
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

  // --- Noten an Moodle (AGS): gelöste Live-Code-Übungen ----------------------------------
  console.log("\nNoten (AGS)");
  const agsClaim = { [AGS]: { scope: [SCOPE_SCORE, SCOPE_RESULT, "https://purl.imsglobal.org/spec/lti-ags/scope/lineitem.readonly"], lineitem: LINEITEM } };
  const all = exerciseKeys();
  const K = "web-app-entwicklung";
  check(all.length >= 10, `${all.length} Übungen im Kurs gefunden`);
  const note = (cookie, solved) => post("/api/uebungen/note", cookie, { solved });

  // Aktivität für den ganzen Kurs
  const erika = await launchAs(agsClaim);
  const meAgs = await (await fetch(`${APP}/api/session`, { headers: { cookie: erika.cookie } })).json();
  check(meAgs.user?.grades?.policy === "best" && meAgs.user?.grades?.scope === K, `Session meldet Bewertung für den Kurs an (${JSON.stringify(meAgs.user?.grades)})`);
  const n0 = await (await note(erika.cookie, [])).json();
  check(n0.status === "sent" && n0.solved === 0 && n0.total === all.length, `Nichts gelöst → 0 an Moodle (${JSON.stringify(n0)})`);
  const g0 = gradebook.get("42");
  check(g0?.scoreGiven === 0 && g0.scoreMaximum === all.length && g0.gradingProgress === "FullyGraded" && g0.activityProgress === "Completed", "Bewertungsbuch: 0 von allen Übungen, FullyGraded");
  const three = all.slice(0, 3);
  const n1 = await (await note(erika.cookie, [...three, `${K}/99-gibt-es-nicht/fake`, "anderer-kurs/x/y"])).json();
  check(n1.status === "sent" && n1.solved === 3 && n1.previous === 0, `3 gelöst, erfundene Übungen zählen nicht (${JSON.stringify(n1)})`);
  check(gradebook.get("42")?.scoreGiven === 3 && /3 von \d+ Übungen gelöst/.test(gradebook.get("42")?.comment ?? ""), `Kommentar im Bewertungsbuch: „${gradebook.get("42")?.comment}“`);
  const n2 = await (await note(erika.cookie, all.slice(0, 1))).json();
  check(n2.status === "kept" && gradebook.get("42")?.scoreGiven === 3, "Anderes Gerät mit weniger gelösten Übungen senkt die Note nicht");
  const n3 = await (await note(erika.cookie, all)).json();
  check(n3.status === "sent" && n3.percent === 100 && gradebook.get("42")?.scoreGiven === all.length, "Alle gelöst → volle Punktzahl");

  // Aktivität für ein Kapitel
  const ch = all[0].split("/")[1];
  const chKeys = all.filter((k) => k.startsWith(`${K}/${ch}/`));
  const lena = await launchAs({ ...agsClaim, [`${C}custom`]: { kurs: K, pfad: `/kurse/${K}/${ch}` } }, "46");
  const meCh = await (await fetch(`${APP}/api/session`, { headers: { cookie: lena.cookie } })).json();
  check(meCh.user?.grades?.scope === `${K}/${ch}`, `Kapitel-Aktivität bewertet nur dieses Kapitel (${meCh.user?.grades?.scope})`);
  const n4 = await (await note(lena.cookie, all)).json();
  check(n4.solved === chKeys.length && n4.total === chKeys.length && n4.percent === 100, `Nur Übungen des Kapitels zählen (${JSON.stringify(n4)})`);

  // Fehlerfälle
  check((await note("", all)).status === 401, "Ohne Moodle-Sitzung keine Note");
  check((await post("/api/uebungen/note", erika.cookie, { solved: "alles" })).status === 400, "Ungültige Liste wird abgelehnt");
  const noAgs = await launchAs({}, "44");
  const meNoAgs = await (await fetch(`${APP}/api/session`, { headers: { cookie: noAgs.cookie } })).json();
  check(meNoAgs.user?.grades === null && (await note(noAgs.cookie, all)).status === 409, "Aktivität ohne Bewertung: keine Note");
  const noEx = await launchAs({ ...agsClaim, [`${C}custom`]: { kurs: K, pfad: `/kurse/${K}/12-git-und-deployment` } }, "47");
  const meNoEx = await (await fetch(`${APP}/api/session`, { headers: { cookie: noEx.cookie } })).json();
  check(meNoEx.user?.grades?.scope === K, "Kapitel ohne Übung: zählt der ganze Kurs");
  const scoreOnly = await launchAs({ [AGS]: { scope: [SCOPE_SCORE], lineitem: LINEITEM } }, "45");
  const n5 = await (await note(scoreOnly.cookie, three)).json();
  check(n5.status === "sent" && gradebook.get("45")?.scoreGiven === 3, "Ohne Leserecht wird die Note direkt geschrieben");
  const evil = await launchAs({ [AGS]: { scope: [SCOPE_SCORE], lineitem: "https://evil.example/lineitem" } }, "48");
  check((await note(evil.cookie, three)).status === 502, "Bewertungsspalte auf fremdem Server: kein Token dorthin");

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
  const back = await (await choose(["web-app-entwicklung:02-html-grundlagen", "web-app-entwicklung:12-git-und-deployment"])).text();
  const jwtBack = back.match(/name="JWT" value="([^"]+)"/)?.[1];
  check(back.includes(`action="${ISS}/mod/lti/contentitem_return.php?course=7&#38;id=1"`), "Antwort geht per Formular an Moodles Rücksprungadresse");
  const { payload: resp } = await jwtVerify(jwtBack ?? "", toolKeys, { issuer: CLIENT_ID, audience: ISS });
  const items = resp[`${DL}content_items`];
  check(resp[`${C}message_type`] === "LtiDeepLinkingResponse" && resp[`${DL}data`] === "moodle-daten-123" && resp[`${C}deployment_id`] === "1", "Antwort-JWT von Saarcode signiert, data und deployment_id zurückgegeben");
  check(items?.length === 2 && items[0].custom?.pfad === "/kurse/web-app-entwicklung/02-html-grundlagen" && items[0].lineItem?.scoreMaximum === 100, "Kapitel mit Übung als Aktivität mit Bewertungsspalte");
  check(items[1].custom?.pfad === "/kurse/web-app-entwicklung/12-git-und-deployment" && !items[1].lineItem, "Kapitel ohne Übung als Aktivität ohne Note");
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
