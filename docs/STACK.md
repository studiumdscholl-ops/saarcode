# Stack-Vorschlag – WebWerkstatt

**Status: Vorschlag, wartet auf Dennis' OK.** Bis dahin wird kein Code-Gerüst angelegt.

## Kriterien
1. Einfach (und kostenlos) zu hosten
2. In Moodle verlinkbar oder per iframe einbettbar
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

**Moodle:** Die App läuft unter eigener URL; im Kurs als Link-Aktivität oder per
iframe eingebunden. Kein LTI nötig für das Projekt (LTI wäre später für die
Plattform-Vision möglich).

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
- [ ] LLM-Anbieter für den Tutor (Kosten: für ein Semester mit kleinem Kurs voraussichtlich wenige Euro)
