// Testet die Speicherung des Lernstands (/api/lernstand) ohne echtes Supabase.
// Simuliert die benötigten PostgREST-Endpunkte im Speicher und prüft die API von Saarcode.
//
// 1. App starten mit:  SUPABASE_URL=http://localhost:8099 SUPABASE_SECRET_KEY=sb_secret_test
//                      (plus SESSION_SECRET)
// 2. npm run lernstand:test   (APP_URL=http://localhost:3000 als Standard)
import http from "node:http";
import { SignJWT } from "jose";

const APP = process.env.APP_URL ?? "http://localhost:3000";
const SECRET = process.env.SESSION_SECRET;
const KEY = "sb_secret_test";
if (!SECRET) {
  console.error("SESSION_SECRET muss gesetzt sein (derselbe Wert wie in der App).");
  process.exit(1);
}

const learners = [];
const states = new Map(); // `${learner}|${course}` → row
let badKey = 0;

function filters(url) {
  const out = {};
  for (const [k, v] of url.searchParams) if (v.startsWith("eq.")) out[k] = v.slice(3);
  return out;
}

http
  .createServer((req, res) => {
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", () => {
      const url = new URL(req.url, "http://x");
      if (req.headers.apikey !== KEY || req.headers.authorization) {
        badKey++;
        res.writeHead(401).end();
        return;
      }
      const json = (status, body) => {
        res.writeHead(status, { "content-type": "application/json" });
        res.end(body === undefined ? "" : JSON.stringify(body));
      };
      const f = filters(url);
      if (url.pathname === "/rest/v1/learners" && req.method === "POST") {
        const b = JSON.parse(raw);
        let row = learners.find((l) => l.platform === b.platform && l.platform_user_id === b.platform_user_id);
        if (!row) learners.push((row = { id: crypto.randomUUID(), ...b }));
        return json(201, [{ id: row.id }]);
      }
      if (url.pathname === "/rest/v1/learners" && req.method === "DELETE") {
        const i = learners.findIndex((l) => l.platform === f.platform && l.platform_user_id === f.platform_user_id);
        if (i >= 0) {
          for (const k of [...states.keys()]) if (k.startsWith(`${learners[i].id}|`)) states.delete(k);
          learners.splice(i, 1);
        }
        return json(204);
      }
      if (url.pathname === "/rest/v1/learning_states" && req.method === "GET") {
        return json(200, [...states.values()].filter((r) => r.learner_id === f.learner_id));
      }
      if (url.pathname === "/rest/v1/learning_states" && req.method === "POST") {
        for (const r of JSON.parse(raw)) states.set(`${r.learner_id}|${r.course_id}`, r);
        return json(201);
      }
      json(404, { message: "unbekannt" });
    });
  })
  .listen(8099);

let failed = 0;
const check = (ok, msg) => {
  console.log(`${ok ? "✓" : "✗"} ${msg}`);
  if (!ok) failed++;
};
const cookieFor = async (sub) =>
  `saarcode_session=${await new SignJWT({ sub, iss: "http://localhost:8080", name: "Test", role: "studierende" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(new TextEncoder().encode(SECRET))}`;
const api = (method, cookie, body) =>
  fetch(`${APP}/api/lernstand`, {
    method,
    headers: { ...(cookie ? { cookie } : {}), ...(body ? { "content-type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });

const C = "web-app-entwicklung";
const card = (box, correct, wrong, due) => ({ box, due, correct, wrong });
const a = await cookieFor("2");
const b = await cookieFor("3");

check((await api("GET")).status === 401, "Ohne Moodle-Anmeldung: 401");
let r = await api("GET", a);
check(r.status === 200 && JSON.stringify((await r.json()).state) === "{}", "Neue Person: leerer Lernstand");

// Gerät 1
r = await api("PUT", a, {
  state: {
    [C]: {
      chapters: { "01-wie-das-web-funktioniert": "2026-12-01T10:00:00.000Z" },
      cards: { "01-wie-das-web-funktioniert/dns": card(3, 3, 1, "2026-12-10T10:00:00.000Z") },
      exercises: {},
      exams: [{ date: "2026-12-02T10:00:00.000Z", correct: 8, total: 10, durationSec: 300, timeLimitSec: 600 }],
    },
  },
});
check(r.status === 200, "Gerät 1 speichert");
// Gerät 2 mit älterem Stand derselben Karte und einem weiteren Kapitel
r = await api("PUT", a, {
  state: {
    [C]: {
      chapters: { "02-html-grundlagen": "2026-12-03T10:00:00.000Z" },
      cards: { "01-wie-das-web-funktioniert/dns": card(2, 1, 0, "2026-12-04T10:00:00.000Z") },
      exercises: { [`${C}/02-html-grundlagen/lerngruppe`]: "2026-12-03T11:00:00.000Z" },
      exams: [],
    },
  },
});
const merged = (await r.json()).state[C];
check(Object.keys(merged.chapters).length === 2, "Kapitel beider Geräte zusammengeführt");
check(merged.cards["01-wie-das-web-funktioniert/dns"].box === 3, "Neuere Karte (mehr Antworten) gewinnt");
check(merged.exams.length === 1 && Object.keys(merged.exercises).length === 1, "Prüfung und Übung erhalten");

r = await api("GET", b);
check(JSON.stringify((await r.json()).state) === "{}", "Andere Person sieht nichts davon");

check((await api("PUT", a, { state: { [C]: { cards: { "x/y": card(9, 0, 0, "2026-12-01T00:00:00Z") } } } })).status === 400, "Ungültige Box wird abgelehnt");
check((await api("PUT", a, { state: { "../x": {} } })).status === 400, "Ungültige Kurs-ID wird abgelehnt");
check((await api("PUT", a, { state: { [C]: { chapters: { a: "x".repeat(600000) } } } })).status === 413, "Zu große Anfrage wird abgelehnt");

check((await api("DELETE", a)).status === 204, "Löschen");
r = await api("GET", a);
check(JSON.stringify((await r.json()).state) === "{}", "Nach dem Löschen ist der Lernstand leer");
check(badKey === 0, "Secret Key nur im apikey-Header gesendet");

console.log(failed ? `\n${failed} Prüfung(en) fehlgeschlagen.` : "\nAlle Prüfungen bestanden.");
process.exit(failed ? 1 : 0);
