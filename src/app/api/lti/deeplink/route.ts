import { getPlatform } from "@/lib/lti/config";
import { autoPostPage, buildResponseJwt, deepLinkOptions, html, readPending } from "@/lib/lti/deep-linking";
import { ltiError } from "@/lib/lti/errors";

/** Deep Linking, Schritt 2: Auswahl der Lehrenden entgegennehmen und signiert an Moodle zurückgeben. */
export async function POST(request: Request) {
  const platform = getPlatform();
  if (!platform) return ltiError("Saarcode ist noch nicht mit einem Moodle verbunden.", 500);
  const form = await request.formData();
  const pending = await readPending(String(form.get("pending") ?? ""));
  if (!pending) return ltiError("Auswahl abgelaufen. Bitte in Moodle erneut „Inhalt auswählen“ klicken.");

  const ids = form.getAll("item").map(String);
  const all = deepLinkOptions();
  const chosen = form.get("action") === "cancel" ? [] : all.filter((o) => ids.includes(o.id));
  if (form.get("action") !== "cancel" && chosen.length === 0) return ltiError("Bitte mindestens einen Inhalt auswählen.");
  const jwt = await buildResponseJwt(platform, pending, pending.multiple ? chosen : chosen.slice(0, 1));
  return html(autoPostPage(pending.returnUrl, jwt));
}
