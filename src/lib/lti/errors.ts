import "server-only";

/** Einfache, verständliche Fehlerseite für fehlgeschlagene Launches (statt JSON). */
export function ltiError(message: string, status = 400): Response {
  const safe = message.replace(/[<>&"]/g, (c) => `&#${c.charCodeAt(0)};`);
  const html = `<!doctype html><html lang="de"><meta charset="utf-8"><title>Start aus Moodle fehlgeschlagen</title>
<body style="font-family:system-ui,sans-serif;max-width:40rem;margin:3rem auto;padding:0 1rem;color:#1d2125">
<h1 style="color:#00434e">Start aus Moodle fehlgeschlagen</h1>
<p>${safe}</p>
<p>Bitte Saarcode erneut aus dem Moodle-Kurs öffnen. Ohne Moodle geht es über die <a href="/">Startseite</a> weiter.</p>
</body></html>`;
  return new Response(html, { status, headers: { "content-type": "text/html; charset=utf-8" } });
}
