# Saarcode mit Moodle verbinden (LTI 1.3)

Saarcode ist ein **externes Tool** für Moodle. Moodle hostet die App nicht, es *startet* sie:
Beim Klick auf die Aktivität meldet Moodle den Nutzer per LTI 1.3 bei Saarcode an
(Single Sign-on). Saarcode läuft eigenständig (lokal oder auf Vercel).

```
Browser ──klickt Aktivität──▶ Moodle ──(1) Login-Initiierung──▶ Saarcode /api/lti/login
        ◀──────────── Weiterleitung zu Moodle /mod/lti/auth.php (state, nonce) ─────
Moodle ──(2) signiertes id_token per POST──▶ Saarcode /api/lti/launch
Saarcode prüft Signatur (Moodle-JWKS), nonce, state → Session-Cookie → Kursseite
```

| Endpunkt | Zweck | Feld in Moodle |
|---|---|---|
| `/api/lti/login` | OIDC-Login-Initiierung | Initiate login URL / Login-URL |
| `/api/lti/launch` | Launch (prüft das `id_token`) | Tool URL **und** Redirection URI(s) |
| `/api/lti/jwks` | Öffentlicher Schlüssel von Saarcode (für Noten/AGS und Deep Linking) | Public keyset URL |
| `/api/lti/deeplink` | Auswahl der Lehrenden zurück an Moodle (Deep Linking) | – (intern) |
| `/api/uebungen/note` | Gelöste Übungen als Note an Moodle melden (AGS) | – |
| `/api/session` | Wer ist angemeldet? (Anzeige im Kopf) | – |

Ohne Moodle bleibt die App als **Demo-Zugang** nutzbar (Fortschritt nur im Browser).

## 1. Test-Moodle lokal starten

Voraussetzung: [Docker Desktop](https://www.docker.com/products/docker-desktop/).

```bash
cd moodle-dev
docker compose up -d
docker compose logs -f moodle   # warten, bis die Installation fertig ist (erster Start: einige Minuten)
```

Dann <http://localhost:8080> öffnen, Anmeldung mit `admin` / `Saarcode-Test-1`
(änderbar über `MOODLE_ADMIN_USER` / `MOODLE_ADMIN_PASSWORD`).
Stoppen: `docker compose down` (Daten bleiben erhalten), alles löschen: `docker compose down -v`.

## 2. Schlüssel für Saarcode erzeugen

```bash
cp .env.example .env
npm run lti:keys        # gibt LTI_PRIVATE_KEY und SESSION_SECRET aus → in .env eintragen
```

## 3. Saarcode in Moodle als Tool anlegen

*Site administration → Plugins → Activity modules → External tool → Manage tools →
„configure a tool manually“* (deutsch: *Website-Administration → Plugins → Aktivitäten →
Externes Tool → Tools verwalten → Tool manuell konfigurieren*).

| Feld | Wert |
|---|---|
| Tool name | `Saarcode` |
| Tool URL | `http://localhost:3000/api/lti/launch` |
| LTI version | `LTI 1.3` |
| Public key type | `Keyset URL` |
| Public keyset | `http://host.docker.internal:3000/api/lti/jwks` (Moodle läuft im Container, daher nicht `localhost`) |
| Initiate login URL | `http://localhost:3000/api/lti/login` |
| Redirection URI(s) | `http://localhost:3000/api/lti/launch` |
| Custom parameters | `kurs=web-app-entwicklung` |
| Tool configuration usage | Show in activity chooser and as a preconfigured tool |
| Default launch container | **New window** (empfohlen) oder *Embed* (siehe „Einbettung“) |
| Supports Deep Linking (Content-Item Message) | ✔ angehakt |
| Content Selection URL | `http://localhost:3000/api/lti/launch` |
| Services → IMS LTI Assignment and Grade Services | Use this service for grade sync and column management |
| Privacy → Share launcher's name with tool | Always |
| Privacy → Share launcher's email with tool | Never (wird nicht gebraucht) |
| Privacy → Accept grades from the tool | Always |

Speichern. Danach in der Tool-Liste bei Saarcode auf **„View configuration details“**
(Lupen-/Listensymbol) klicken und die Werte in die `.env` übernehmen:

```env
APP_URL=http://localhost:3000
LTI_ISSUER=http://localhost:8080        # „Platform ID“
LTI_CLIENT_ID=...                       # „Client ID“
LTI_DEPLOYMENT_ID=...                   # „Deployment ID“
```

Auth-, Keyset- und Token-URL leitet Saarcode aus `LTI_ISSUER` ab (`/mod/lti/auth.php`,
`/mod/lti/certs.php`, `/mod/lti/token.php`).

> Nur für das Test-Moodle: Damit Moodle später (Noten/AGS) den Schlüssel unter
> `host.docker.internal` abrufen darf, unter *Site administration → General → Security →
> HTTP security* die Liste **„cURL blocked hosts list“** leeren. Für den Login ist das nicht nötig.

## 4. Ausprobieren

1. Saarcode starten: `npm run dev`
2. In Moodle einen Kurs anlegen (z. B. „WINF-Projekt“), Testnutzer einschreiben.
3. Im Kurs *Aktivität hinzufügen → Saarcode* wählen, speichern, öffnen.
4. Saarcode öffnet sich in der Kursübersicht, oben rechts steht der Moodle-Name.

## Noten ins Bewertungsbuch (AGS)

**Aufteilung (Entscheidung von Dennis, 2026-12-08):** Quiz-Noten kommen aus den **H5P-Aktivitäten**
in Moodle. Saarcode meldet, was H5P nicht kann: **gelöste Live-Code-Übungen**.

1. Aktivität anlegen, am einfachsten per **„Inhalt auswählen“** (Deep Linking, siehe unten):
   - ein **Kapitel** mit Übung → Note = gelöste Übungen dieses Kapitels,
   - den **ganzen Kurs** → Note = Anteil aller gelösten Übungen des Kurses (zurzeit 13).
   Moodle legt die Bewertungsspalte (max. 100 Punkte) dabei selbst an. Von Hand geht es auch:
   Custom-Parameter `pfad=/kurse/web-app-entwicklung/02-html-grundlagen` (oder nur `kurs=…` für den
   ganzen Kurs) und in der Aktivität unter *Bewertung* den Typ „Punkt“ wählen.
2. Im Tool muss *IMS LTI Assignment and Grade Services* auf „Use this service for grade sync and
   column management“ und *Accept grades from the tool* auf „Always“ stehen (siehe Tabelle oben).
3. Moodle ruft den Schlüssel von Saarcode ab, um die Note anzunehmen. Für das Docker-Moodle deshalb
   die **„cURL blocked hosts list“** leeren (siehe Hinweis oben).

So läuft es ab:

- Beim Start aus einer bewerteten Aktivität steht über dem Kapitel bzw. in der Kursübersicht
  **„Zählt in Moodle“** mit dem aktuellen Stand.
- Sobald eine Übung zum ersten Mal gelöst ist (und beim Öffnen der Seite), meldet Saarcode
  „x von y Übungen gelöst“ an Moodle. Der Server zählt dabei nur Übungen, die es im Kapitel bzw.
  Kurs der Aktivität wirklich gibt.
- **Die Note sinkt nie** (`LTI_GRADE_POLICY=best`, Standard): Saarcode liest die bisherige Note und
  überschreibt sie nur mit einem besseren Stand. Wichtig, weil der Übungsstand im Browser liegt: Wer
  auf einem anderen Gerät weitermacht, verliert in Moodle nichts. `LTI_GRADE_POLICY=latest` meldet immer
  den aktuellen Stand.
- In Moodle steht zur Note ein Kommentar, z. B. „Saarcode: 5 von 13 Übungen gelöst (38 %).“
- Ohne Moodle (Demo-Zugang) oder in Aktivitäten ohne Bewertung bleibt alles wie bisher im Browser.

**Grenze:** Die Übungen werden im Browser geprüft (der Code läuft dort im abgeschotteten iframe).
Wer es darauf anlegt, kann eine gelöste Übung vortäuschen. Für eine Übungs- bzw. Fleißnote ist das
vertretbar; eine prüfungsrelevante Note bräuchte eine Prüfung auf dem Server.

## Deep Linking: Inhalte in Moodle auswählen

Mit Deep Linking legen Lehrende Aktivitäten an, ohne Pfade abzutippen:
*Aktivität hinzufügen → Saarcode → **Inhalt auswählen***. Saarcode zeigt eine Auswahl
(ganzer Kurs, Wiederholen, Prüfungsvorbereitung, jedes Kapitel). Einträge mit Live-Code-Übungen
tragen das Etikett **„mit Note“**; dafür legt Moodle automatisch eine Bewertungsspalte an. Nach
„Auswahl übernehmen“ füllt Moodle Titel, Beschreibung und Custom-Parameter selbst aus.
Nur Lehrende (Rolle Instructor/Admin) können auswählen.

## Einbettung im Moodle-Fenster

- **Neues Fenster** bleibt die robusteste Wahl (keine Cookie-Probleme, volle Breite).
- **Eingebettet** (*Embed*) geht auch: Über HTTPS setzt Saarcode die Cookies mit
  `SameSite=None; Secure; Partitioned`, sodass der Start im iframe in Chrome, Edge und Firefox klappt.
  Browser, die Cookies im iframe ganz blockieren (z. B. Safari mit Standardeinstellungen), zeigen
  dann die Fehlerseite mit dem Tipp „In neuem Fenster öffnen“. Lokal über `http://localhost`
  funktioniert die Einbettung, weil Moodle und Saarcode als dieselbe Site gelten.
- Saarcode erlaubt die Einbettung nur sich selbst und dem Moodle aus `LTI_ISSUER`
  (`Content-Security-Policy: frame-ancestors`), fremde Seiten können Saarcode nicht einrahmen.
  Der Header wird beim Build gesetzt: Nach einer Änderung von `LTI_ISSUER` die App neu bauen (`npm run build`).

## Mehrere Kurse / Module

Ein Moodle-Kurs wird über den Custom-Parameter **`kurs`** einem Saarcode-Kurs zugeordnet
(`kurs=<Ordnername unter content/courses/>`). Für weitere Module einfach weitere
Aktivitäten (oder ein weiteres Tool) mit anderem `kurs` anlegen. Mit **`pfad`** springt
eine Aktivität direkt auf eine Seite, z. B. `pfad=/kurse/web-app-entwicklung/02-html-grundlagen`.

## Ohne Moodle testen

`npm run lti:test` spielt alles gegen ein simuliertes Moodle durch (38 Prüfungen): Launch,
Noten (Token-Endpunkt, Bewertungsbuch, Note sinkt nie, Kapitel- und Kursnote) und Deep Linking,
inklusive Angriffsfällen (falsche nonce, gefälschte Signatur, erfundene Übungen, Bewertungsspalte
auf fremdem Server, fremde Rücksprungadresse).
Dazu die App mit den Test-Werten starten, die oben in `scripts/lti-mock-platform.mjs` stehen.

## Produktion (Vercel + htw-saar-Moodle)

- In Moodle alle `http://localhost:3000` durch die Vercel-Adresse ersetzen (HTTPS).
- Auf Vercel `APP_URL`, `SESSION_SECRET`, `LTI_*` als Umgebungsvariablen setzen.
- Über HTTPS setzt Saarcode die Cookies mit `SameSite=None; Secure; Partitioned`, damit der
  Start auch eingebettet funktioniert. „Neues Fenster“ bleibt trotzdem die robusteste Wahl.
- Registrierung im htw-saar-Moodle braucht Admin-Rechte (Prof. Abawi / Moodle-Administration).

## Noch offen
- Probelauf von Noten und Deep Linking mit dem echten Docker-Moodle (Dennis).
- Übungsstand in der Datenbank statt im Browser (M5), dann zählt er geräteübergreifend.
- Mehrere Plattformen gleichzeitig (Registrierungen in der Datenbank statt `.env`).
