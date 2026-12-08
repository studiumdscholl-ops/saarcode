import { cookies } from "next/headers";
import { createRemoteJWKSet, jwtVerify, type JWTPayload } from "jose";
import { appUrl, cookieSecurity, getPlatform } from "@/lib/lti/config";
import { ltiError } from "@/lib/lti/errors";
import { DL_CLAIM, html, selectionPage, signPending, type DeepLinkSettings } from "@/lib/lti/deep-linking";
import { getCourses } from "@/lib/content";
import { gradeScopeFor } from "@/lib/exercises";
import { readState, signSession, SESSION_COOKIE, SESSION_MAX_AGE, type SaarcodeSession } from "@/lib/session";

/**
 * LTI 1.3, Schritt 2: Launch („Tool-URL“ / „Redirection URI“ in Moodle).
 * Moodle schickt per Formular-POST ein signiertes id_token. Wir prüfen Signatur, Aussteller,
 * Empfänger, nonce und state, legen die Saarcode-Session an und leiten in die App weiter.
 */
const C = "https://purl.imsglobal.org/spec/lti/claim/";
const AGS = "https://purl.imsglobal.org/spec/lti-ags/claim/endpoint";
const AGS_SCORE = "https://purl.imsglobal.org/spec/lti-ags/scope/score";
const AGS_RESULT = "https://purl.imsglobal.org/spec/lti-ags/scope/result.readonly";

const jwksCache = new Map<string, ReturnType<typeof createRemoteJWKSet>>();
function platformKeys(url: string) {
  let set = jwksCache.get(url);
  if (!set) {
    set = createRemoteJWKSet(new URL(url));
    jwksCache.set(url, set);
  }
  return set;
}

export async function POST(request: Request) {
  const platform = getPlatform();
  if (!platform) return ltiError("Saarcode ist noch nicht mit einem Moodle verbunden.", 500);

  const form = await request.formData();
  const idToken = form.get("id_token");
  const state = form.get("state");
  if (typeof idToken !== "string" || typeof state !== "string") {
    return ltiError(form.get("error_description")?.toString() ?? "id_token oder state fehlt.");
  }

  const jar = await cookies();
  const stateCookie = `saarcode_lti_${state}`;
  const saved = await readState(jar.get(stateCookie)?.value);
  if (!saved || saved.state !== state) {
    return ltiError("Sitzung abgelaufen oder Cookies blockiert (state passt nicht). Tipp: In Moodle „In neuem Fenster öffnen“ wählen.");
  }

  let claims: JWTPayload & Record<string, unknown>;
  try {
    const { payload } = await jwtVerify(idToken, platformKeys(platform.jwksUrl), {
      issuer: platform.issuer,
      audience: platform.clientId,
      algorithms: ["RS256", "RS384", "RS512", "ES256"],
    });
    claims = payload as typeof claims;
  } catch (e) {
    return ltiError(`Token aus Moodle ungültig: ${(e as Error).message}`);
  }

  if (claims.nonce !== saved.nonce) return ltiError("nonce passt nicht.");
  if (Array.isArray(claims.aud) && claims.aud.length > 1 && claims.azp !== platform.clientId) {
    return ltiError("azp passt nicht.");
  }
  if (claims[`${C}version`] !== "1.3.0") return ltiError("Nur LTI 1.3 wird unterstützt.");
  const messageType = claims[`${C}message_type`];
  if (messageType !== "LtiResourceLinkRequest" && messageType !== "LtiDeepLinkingRequest") {
    return ltiError(`Nachrichtentyp ${String(messageType)} wird nicht unterstützt.`);
  }
  const deploymentId = claims[`${C}deployment_id`];
  if (platform.deploymentId && deploymentId !== platform.deploymentId) return ltiError("Unbekannte Bereitstellung (deployment_id).");
  if (typeof deploymentId !== "string" || !deploymentId) return ltiError("deployment_id fehlt.");
  if (typeof claims.sub !== "string" || !claims.sub) return ltiError("Anonyme Starts werden nicht unterstützt (sub fehlt).");

  const roles = (claims[`${C}roles`] as string[] | undefined) ?? [];
  const isTeacher = roles.some((r) => /membership#(Instructor|ContentDeveloper)|institution#Administrator|system#Administrator/.test(r));

  // Deep Linking: Lehrende wählen beim Anlegen der Moodle-Aktivität, was sie öffnen soll.
  if (messageType === "LtiDeepLinkingRequest") {
    if (!isTeacher) return ltiError("Nur Lehrende können Saarcode-Inhalte in Moodle einbinden.", 403);
    const settings = claims[`${DL_CLAIM}deep_link_settings`] as DeepLinkSettings | undefined;
    if (!settings?.deep_link_return_url) return ltiError("deep_link_return_url fehlt.");
    if (settings.accept_types && !settings.accept_types.includes("ltiResourceLink")) {
      return ltiError("Moodle akzeptiert an dieser Stelle keine Aktivitäts-Links.");
    }
    if (new URL(settings.deep_link_return_url).origin !== new URL(platform.authUrl).origin) {
      return ltiError("Rücksprungadresse gehört nicht zur registrierten Moodle-Plattform.");
    }
    jar.delete({ name: stateCookie, path: "/api/lti" });
    const pending = await signPending({
      returnUrl: settings.deep_link_return_url,
      deploymentId,
      multiple: settings.accept_multiple === true,
      ...(settings.data ? { data: settings.data } : {}),
    });
    return html(selectionPage(pending, settings.accept_multiple === true));
  }
  const context = claims[`${C}context`] as { id?: string; title?: string } | undefined;
  // Noten (AGS): Moodle schickt die Bewertungsspalte nur, wenn die Aktivität Bewertungen annimmt.
  const ags = claims[AGS] as { lineitem?: string; scope?: string[] } | undefined;
  const canScore = !!ags?.lineitem && (ags.scope ?? []).includes(AGS_SCORE);
  const name =
    (claims.name as string | undefined) ??
    [claims.given_name, claims.family_name].filter(Boolean).join(" ") ??
    "Moodle-Nutzer";

  // Custom-Parameter der Moodle-Aktivität (siehe unten und docs/MOODLE.md)
  const custom = claims[`${C}custom`] as Record<string, string> | undefined;
  const kursId = getCourses().find((c) => c.id === custom?.kurs)?.id;
  const path = custom?.pfad ?? custom?.path;
  // Noten: gelöste Live-Code-Übungen des Kapitels bzw. Kurses, den die Aktivität öffnet.
  const gradeScope = canScore ? gradeScopeFor(kursId, typeof path === "string" ? path : undefined) : undefined;
  const session: SaarcodeSession = {
    sub: claims.sub,
    iss: platform.issuer,
    name: name || "Moodle-Nutzer",
    role: isTeacher ? "lehrende" : "studierende",
    ...(context?.id ? { course: { id: context.id, title: context.title } } : {}),
    ...(kursId ? { kurs: kursId } : {}),
    ...(canScore && gradeScope
      ? { lineitem: ags!.lineitem, canReadResults: (ags!.scope ?? []).includes(AGS_RESULT), gradeScope }
      : {}),
  };

  jar.delete({ name: stateCookie, path: "/api/lti" });
  jar.set(SESSION_COOKIE, await signSession(session), {
    httpOnly: true,
    path: "/",
    maxAge: SESSION_MAX_AGE,
    ...cookieSecurity(),
  });

  // Ziel bestimmen. Custom-Parameter in der Moodle-Aktivität:
  //   kurs=web-app-entwicklung   → ordnet diesen Moodle-Kurs einem Saarcode-Kurs zu (mehrere Module möglich)
  //   pfad=/kurse/web-app-entwicklung/02-html-grundlagen → springt direkt auf eine Seite
  const target =
    typeof path === "string" && path.startsWith("/") && !path.startsWith("//")
      ? path
      : kursId
        ? `/kurse/${kursId}`
        : "/";
  return Response.redirect(new URL(target, appUrl()).toString(), 303);
}
