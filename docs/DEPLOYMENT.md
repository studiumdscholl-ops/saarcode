# Saarcode online stellen (GitHub + Vercel)

Ziel: Saarcode ist unter einer festen Adresse wie `https://saarcode-seven.vercel.app` erreichbar,
damit Prof. Abawi und Kommilitonen es ohne Installation testen können. Jeder Push auf
`main` geht danach automatisch online, jeder Pull Request bekommt einen eigenen Vorschau-Link.

Kosten: keine. GitHub (privates Repo) und Vercel „Hobby“ sind kostenlos.

## 1. GitHub-Repo anlegen (einmalig, ca. 2 Minuten)

1. Auf <https://github.com/new> gehen (mit deinem GitHub-Konto angemeldet).
2. **Repository name:** `saarcode`
3. **Private** auswählen.
4. Nichts ankreuzen (kein README, keine .gitignore, keine Lizenz), damit das Repo leer bleibt.
5. **Create repository** klicken.

Danach lädt Claude den Code samt Git-Historie hoch.

## 2. Vercel mit GitHub verbinden (einmalig, ca. 5 Minuten)

1. <https://vercel.com/signup> öffnen → **Hobby** wählen, Namen eintragen →
   **Continue with GitHub**. Vercel den Zugriff auf das Repo `saarcode` erlauben
   („Only select repositories“ → `saarcode`).
2. Auf <https://vercel.com/new> beim Repo `saarcode` auf **Import** klicken.
3. **Project Name:** `saarcode` (daraus wird die Adresse). Framework „Next.js“ erkennt
   Vercel selbst; Build-Einstellungen nicht ändern.
4. **Environment Variables** aufklappen. Den Inhalt der Datei `deploy/vercel-env-GEHEIM.txt`
   (liegt in den Projektdateien, nicht im Repo) komplett kopieren und in das erste
   **Key**-Feld einfügen. Vercel verteilt die Zeilen selbst auf `LTI_PRIVATE_KEY` und
   `SESSION_SECRET`.
5. **Deploy** klicken. Nach 1 bis 2 Minuten erscheint die Adresse.

Die App läuft auch ohne diese Variablen (Demo-Zugang). Sie werden erst für Moodle gebraucht,
aber so ist der LTI-Schlüssel ab dem ersten Deployment fest und ändert sich nicht mehr.

## Umgebungsvariablen

| Variable | Wofür | Pflicht? |
|---|---|---|
| `SESSION_SECRET` | Signiert das Session-Cookie nach dem Moodle-Login | für Moodle |
| `LTI_PRIVATE_KEY` | Schlüssel von Saarcode (JWKS, später Noten an Moodle) | für Moodle |
| `LTI_ISSUER`, `LTI_CLIENT_ID`, `LTI_DEPLOYMENT_ID` | Kommen aus Moodle, wenn das Tool dort angelegt ist (siehe `docs/MOODLE.md`) | für Moodle |
| `APP_URL` | Öffentliche Adresse. Auf Vercel nicht nötig: ohne Eintrag gilt die Produktionsadresse (`VERCEL_PROJECT_PRODUCTION_URL`) | nein |
| `ANTHROPIC_API_KEY` | KI-Tutor. Ohne Key zeigt der Tutor „noch nicht eingerichtet“ | nein |

Eine Variable ändern: Vercel → Projekt → **Settings → Environment Variables**, danach unter
**Deployments** beim neuesten Eintrag **⋯ → Redeploy**, damit sie wirkt.

## Moodle mit der Online-Version

In `docs/MOODLE.md` statt `http://localhost:3000` die Vercel-Adresse eintragen:

| Feld in Moodle | Wert |
|---|---|
| Tool URL | `https://<adresse>/api/lti/launch` |
| Public keyset | `https://<adresse>/api/lti/jwks` |
| Initiate login URL | `https://<adresse>/api/lti/login` |
| Redirection URI(s) | `https://<adresse>/api/lti/launch` |

Über HTTPS setzt Saarcode die Cookies mit `SameSite=None; Secure; Partitioned`, damit der
Start aus Moodle (auch im iframe) funktioniert. Ein lokales Docker-Moodle kann die
Vercel-Adresse erreichen; für das htw-saar-Moodle muss die Moodle-Administration das Tool
mit diesen Adressen registrieren.

## Hinweise

- **Vorschau-Deployments** (Pull Requests) sind auf Vercel standardmäßig nur für dich
  sichtbar (Vercel-Login). Die Produktionsadresse ist öffentlich.
- **KI-Tutor-Limits** liegen im Serverspeicher und gelten auf Vercel nur ungefähr
  (mehrere Instanzen). Harte Grenze bleibt das Ausgabenlimit in der Claude-Konsole.
- **Fortschritt** liegt bis M5 im Browser (`localStorage`), es werden keine Daten auf dem
  Server gespeichert.
