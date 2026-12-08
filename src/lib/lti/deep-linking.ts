import "server-only";
import { jwtVerify, SignJWT } from "jose";
import { getChapters, getCourses } from "@/lib/content";
import { exerciseKeys } from "@/lib/exercises";
import { appUrl, type PlatformConfig } from "./config";
import { getToolKeys } from "./keys";

/**
 * LTI Deep Linking 2.0: Lehrende legen in Moodle eine Aktivität an und wählen in Saarcode aus,
 * was sie verlinkt (Kursübersicht, ein Kapitel, Wiederholen oder die bewertete Prüfung).
 * Saarcode schickt die Auswahl als signiertes JWT an Moodle zurück; Moodle legt daraus
 * die Aktivität an. Wo es Live-Code-Übungen gibt, samt Spalte im Bewertungsbuch (Note = gelöste Übungen).
 * Quiz-Noten kommen seit 2026-12-08 aus H5P in Moodle, nicht aus Saarcode.
 */

export const DL_CLAIM = "https://purl.imsglobal.org/spec/lti-dl/claim/";

export type DeepLinkSettings = {
  deep_link_return_url: string;
  accept_types?: string[];
  accept_multiple?: boolean;
  data?: string;
};

/** Was zwischen Auswahlseite und Rücksprung zu Moodle gemerkt wird (signiert, 30 Minuten gültig). */
type Pending = { returnUrl: string; data?: string; deploymentId: string; multiple: boolean };

export type DeepLinkOption = {
  id: string; // z. B. "web-app-entwicklung:pruefung"
  group: string;
  title: string;
  text: string;
  pfad: string;
  kurs: string;
  graded?: boolean;
};

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET fehlt oder ist kürzer als 32 Zeichen");
  return new TextEncoder().encode(s);
}

export async function signPending(p: Pending) {
  return new SignJWT({ ...p }).setProtectedHeader({ alg: "HS256" }).setAudience("saarcode-deeplink").setIssuedAt().setExpirationTime("30m").sign(secret());
}

export async function readPending(token: string): Promise<Pending | null> {
  try {
    const { payload } = await jwtVerify(token, secret(), { algorithms: ["HS256"], audience: "saarcode-deeplink" });
    return payload as unknown as Pending;
  } catch {
    return null;
  }
}

/** Alles, was Lehrende als Moodle-Aktivität anlegen können. */
export function deepLinkOptions(): DeepLinkOption[] {
  return getCourses().flatMap((c) => {
    const courseExercises = exerciseKeys(c.id).length;
    return [
      {
        id: `${c.id}:kurs`,
        group: c.title,
        kurs: c.id,
        pfad: `/kurse/${c.id}`,
        title: c.title,
        text: courseExercises
          ? `Ganzer Kurs. Note: Anteil der ${courseExercises} gelösten Live-Code-Übungen.`
          : `Kursübersicht: ${c.subtitle}`,
        graded: courseExercises > 0,
      },
      {
        id: `${c.id}:wiederholen`,
        group: c.title,
        kurs: c.id,
        pfad: `/kurse/${c.id}/wiederholen`,
        title: `${c.title}: Wiederholen`,
        text: "Fällige Fragen nach dem Leitner-System wiederholen.",
      },
      {
        id: `${c.id}:pruefung`,
        group: c.title,
        kurs: c.id,
        pfad: `/kurse/${c.id}/pruefung`,
        title: `${c.title}: Prüfungsvorbereitung`,
        text: "Gemischter Übungstest aus allen Kapiteln mit Zeitlimit (ohne Note).",
      },
      ...getChapters(c.id).map((ch) => {
        const n = exerciseKeys(c.id, ch.id).length;
        return {
          id: `${c.id}:${ch.id}`,
          group: c.title,
          kurs: c.id,
          pfad: `/kurse/${c.id}/${ch.id}`,
          title: `Kapitel ${ch.number}: ${ch.title}`,
          text: n ? `${ch.summary} Note: ${n === 1 ? "die Live-Code-Übung" : `${n} Live-Code-Übungen`}.` : ch.summary,
          graded: n > 0,
        };
      }),
    ];
  });
}

/** Signierte Antwort an Moodle (LtiDeepLinkingResponse) mit den gewählten Inhalten. */
export async function buildResponseJwt(platform: PlatformConfig, pending: Pending, chosen: DeepLinkOption[]) {
  const { privateKey, publicJwk } = await getToolKeys();
  const items = chosen.map((o) => ({
    type: "ltiResourceLink",
    title: o.title,
    text: o.text,
    url: `${appUrl()}/api/lti/launch`,
    custom: { kurs: o.kurs, pfad: o.pfad },
    ...(o.graded ? { lineItem: { scoreMaximum: 100, label: `${o.title} (Übungen)`, resourceId: o.id, tag: "saarcode-uebungen" } } : {}),
  }));
  return new SignJWT({
    nonce: crypto.randomUUID(),
    "https://purl.imsglobal.org/spec/lti/claim/message_type": "LtiDeepLinkingResponse",
    "https://purl.imsglobal.org/spec/lti/claim/version": "1.3.0",
    "https://purl.imsglobal.org/spec/lti/claim/deployment_id": pending.deploymentId,
    [`${DL_CLAIM}content_items`]: items,
    ...(pending.data ? { [`${DL_CLAIM}data`]: pending.data } : {}),
  })
    .setProtectedHeader({ alg: "RS256", kid: publicJwk.kid, typ: "JWT" })
    .setIssuer(platform.clientId)
    .setAudience(platform.issuer)
    .setIssuedAt()
    .setExpirationTime("5m")
    .sign(privateKey);
}

const esc = (s: string) => s.replace(/[<>&"']/g, (c) => `&#${c.charCodeAt(0)};`);

const PAGE_STYLE = `body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;color:#1d2125;margin:0;background:#fff}
header{padding:1rem 1.5rem;border-bottom:4px solid;border-image:linear-gradient(90deg,#f7a824,#ed5d67 28%,#a455a6 50%,#109ee1 72%,#8ac358) 1}
h1{color:#00434e;font-size:1.3rem;margin:0}main{padding:1rem 1.5rem 6rem;max-width:48rem}
h2{color:#00434e;font-size:1.05rem;margin:1.5rem 0 .5rem}label{display:flex;gap:.75rem;padding:.6rem .75rem;border:1px solid #dee2e6;border-radius:.5rem;margin:.4rem 0;cursor:pointer}
label:hover{border-color:#00434e}label small{display:block;color:#5f6870}.badge{background:#e7f3e6;color:#357a32;border-radius:1rem;padding:0 .5rem;font-size:.8rem;margin-left:.4rem}
footer{position:fixed;bottom:0;left:0;right:0;background:#fff;border-top:1px solid #dee2e6;padding:.75rem 1.5rem;display:flex;gap:.75rem}
button{font:inherit;border-radius:.5rem;padding:.55rem 1.1rem;cursor:pointer;border:1px solid #d24324}
.primary{background:#d24324;color:#fff}.primary:hover{background:#b8391d}.ghost{background:#fff;color:#d24324}`;

/** Auswahlseite, die Moodle beim Anlegen der Aktivität (meist im Dialog) anzeigt. */
export function selectionPage(pendingToken: string, multiple: boolean) {
  const options = deepLinkOptions();
  const groups = [...new Set(options.map((o) => o.group))];
  const type = multiple ? "checkbox" : "radio";
  const list = groups
    .map(
      (g) =>
        `<h2>${esc(g)}</h2>` +
        options
          .filter((o) => o.group === g)
          .map(
            (o, i) =>
              `<label><input type="${type}" name="item" value="${esc(o.id)}"${!multiple && i === 0 && g === groups[0] ? " checked" : ""}>` +
              `<span><strong>${esc(o.title)}</strong>${o.graded ? '<span class="badge">mit Note</span>' : ""}<small>${esc(o.text)}</small></span></label>`,
          )
          .join(""),
    )
    .join("");
  return `<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Saarcode-Inhalt auswählen</title><style>${PAGE_STYLE}</style>
<form method="post" action="${esc(appUrl())}/api/lti/deeplink">
<header><h1>Saarcode: Was soll diese Moodle-Aktivität öffnen?</h1></header>
<main><input type="hidden" name="pending" value="${esc(pendingToken)}">${list}</main>
<footer><button class="primary" type="submit" name="action" value="add">Auswahl übernehmen</button>
<button class="ghost" type="submit" name="action" value="cancel">Abbrechen</button></footer>
</form></html>`;
}

/** Schickt das signierte JWT per automatischem Formular-POST an Moodle zurück. */
export function autoPostPage(returnUrl: string, jwt: string) {
  return `<!doctype html><html lang="de"><meta charset="utf-8"><title>Zurück zu Moodle …</title>
<body onload="document.forms[0].submit()" style="font-family:system-ui,sans-serif;padding:2rem">
<form method="post" action="${esc(returnUrl)}"><input type="hidden" name="JWT" value="${esc(jwt)}">
<p>Zurück zu Moodle …</p><noscript><button type="submit">Weiter zu Moodle</button></noscript></form></body></html>`;
}

export const html = (body: string, status = 200) =>
  new Response(body, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
