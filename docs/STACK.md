# Stack-Vorschlag – WebWerkstatt

**Status: Vorschlag, wartet auf Dennis' OK.** Bis dahin wird kein Code-Gerüst angelegt.

## Kriterien
1. Einfach (und kostenlos) zu hosten
2. In Moodle verlinkbar/einbettbar, idealerweise **echte Moodle-Anbindung (LTI 1.3)**
3. KI-Tutor über eine API anbindbar, Key bleibt auf dem Server
4. Inhalte als Dateien versioniert (Markdown/JSON in Git)
5. Gut präsentierbar und später zur Plattform ausbaubar

## Empfehlung: Next.js + Supabase + Vercel

| Baustein | Wahl | Warum |
|---|---|---|
| Framework | **Next.js (React, TypeScript)** | Frontend und Server-Endpunkte (KI-Tutor) in einem Projekt |
| Inhalte | **Markdown + JSON in `content/`**, beim Build gelesen | Review per Git-Diff, kein CMS nötig |
| Styling | CSS-Variablen als Design-Tokens (+ optional Tailwind) | Moodle-Farben an einer Stelle |
| Hosting | **Vercel** (kostenloser Plan) | Push auf GitHub → automatisch online, Preview-Links pro PR |
| KI-Tutor | Server-Route, die eine LLM-API aufruft (z. B. Claude) | Key nur in Umgebungsvariablen |
| Konten, Fortschritt, Gruppen, Chat (ab M4) | **Supabase** (Postgres, Auth, Realtime) | Ein Dienst für Login, Daten und Echtzeit-Chat, kostenloser Plan |

**Ablauf bis M3 ohne Datenbank:** Fortschritt liegt zunächst im Browser
(`localStorage`). Supabase kommt erst mit M4 dazu – das MVP bleibt so klein wie möglich.

## Moodle-Anbindung (gewünscht)
Drei Stufen, jede baut auf der vorigen auf:

| Stufe | Was | Aufwand | Voraussetzung |
|---|---|---|---|
| 1 | Link-Aktivität im Moodle-Kurs | minimal | keine |
| 2 | Einbettung per iframe (Textseite/Label) | gering | App erlaubt Einbettung von der Moodle-Domain (`frame-ancestors`) |
| 3 | **LTI 1.3 (Externes Tool)** | mittel | Tool muss in Moodle registriert werden (Kursverwaltung oder Moodle-Admin der htw saar) |

**Ziel ist Stufe 3, LTI 1.3:**
- **Single Sign-on:** Studierende starten die App aus Moodle und sind direkt eingeloggt
  (Name, Rolle Lehrende/Studierende, Kurs-ID kommen aus dem LTI-Launch).
- **Noten zurück an Moodle** (LTI Assignment and Grade Services): z. B. Ergebnis der
  Prüfungsvorbereitung oder Kursfortschritt landet im Moodle-Bewertungsbuch.
- Optional **Deep Linking:** Lehrende wählen in Moodle gezielt ein Kapitel als Aktivität aus.

**Wie es zum Stack passt:** LTI 1.3 ist OIDC + signierte JWTs. Next.js-Server-Routen
übernehmen die Endpunkte (Login-Initiierung, Launch, JWKS); Bibliotheken wie `ltijs`
oder eine schlanke eigene Umsetzung mit `jose` sind möglich (wird bei M6 entschieden).
Plattform-Registrierungen (Moodle-Issuer, Client-ID, Keys) liegen in der Datenbank (Supabase).

**Vision nicht verbauen:** LTI ist nur ein *Adapter*. Die App hat eigene Konten (Supabase Auth);
ein LTI-Launch verknüpft einen Moodle-Nutzer mit einem WebWerkstatt-Konto. Ohne Moodle
funktioniert alles weiter, und andere LMS (ILIAS, Canvas) könnten später über denselben
LTI-Adapter angebunden werden.

**Risiko:** Für LTI muss jemand mit Rechten das Tool im htw-saar-Moodle registrieren.
Das früh mit Prof. Abawi / der Moodle-Administration klären. Zum Entwickeln und für die
Demo reicht eine eigene Moodle-Testinstanz (z. B. per Docker) oder die öffentliche
LTI-Referenzumgebung, falls die Freigabe an der Hochschule dauert.

## Alternativen

| Option | Vorteile | Nachteile |
|---|---|---|
| **Vite + React** (+ Serverless-Funktion für den Tutor) | Sehr schlank, leicht zu verstehen | Server-Teil und Routing selbst zusammenstecken; weniger Struktur für späteres Wachstum |
| **Astro** | Ideal für Markdown-Inhalte, sehr schnell | Interaktive Teile (Chat, Gruppen, Quiz-Logik) sind umständlicher |
| **Single-File-HTML** (wie Chat-Prototypen) | Null Setup, überall hostbar | Inhalte und Code vermischt, kein sicherer Tutor-Key, skaliert nicht |
| **Firebase statt Supabase** | Bekannt, gute Echtzeit-Features | NoSQL; Fortschritt/Gruppen passen besser in relationale Tabellen |
| **Netlify statt Vercel** | Ähnlich einfach | Etwas weniger nahtlos mit Next.js |

## Zu entscheiden
- [ ] Framework: Next.js (empfohlen) oder Alternative
- [ ] Hosting: Vercel (empfohlen)
- [ ] Backend ab M4: Supabase (empfohlen)
- [ ] Moodle-Anbindung über LTI 1.3 anstreben (empfohlen; Freigabe an der htw saar klären)
- [ ] LLM-Anbieter für den Tutor (Kosten: für ein Semester mit kleinem Kurs voraussichtlich wenige Euro)
