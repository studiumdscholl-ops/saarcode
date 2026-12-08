# CLAUDE.md – Saarcode

Kontext für alle Claude-Sessions in diesem Repository. Bitte vor jeder Arbeit lesen.

## Projekt in einem Satz
**Saarcode** (bis 2026-12-05 „WebWerkstatt“; die localStorage-Schlüssel heißen deshalb noch `webwerkstatt.*`) ist eine Lern-Web-App, die zeigt, wie man Websites und Web-Apps
erstellt – sowohl durch **selbst programmieren** als auch durch **Bauen mit KI-Tools**.

## Rahmen
- Wahlfach „Wirtschaftsinformatik Projekt“ (Prof. Dr. Daniel F. Abawi), Studiengang
  Digital Business und IT, **htw saar**. Umfang: **10 ECTS** (≈ 250–300 Stunden).
- Kursvorgabe: digitale Lehrmaterialien zum Selbststudium mit KI-Tools erstellen,
  im **Moodle-Kurs veröffentlichen** und vor dem Kurs **präsentieren**.
- Bewertete Ziele: Technologie-, Präsentations- und Fachkompetenz, strukturierte
  Aufarbeitung von Inhalten. Die App muss also auch *gut vorführbar* sein.
- Verantwortlich: Dennis (Repo-Owner `studiumdscholl-ops`).

## Umfang (bewusst eng)
Aktuell **ein Kurs**, dafür ausführlich:
- **Web-App-Entwicklung** – der Kern, aufgebaut als komplettes **Lernbuch**, das bei
  den Grundlagen anfängt: 15 Kapitel (Stand 2026-12-07) von „Wie das Web funktioniert“ bis
  „Abschlussprojekt“. Roter Faden ist eine **Lernkarten-App** (Kap. 5 mit KI, 9–10 selbst gebaut,
  13 als React, 14 mit Backend, 15 fertig mit Leitner-System).

> ⏸ **Website-Entwicklung** ist seit 2026-12-05 vorerst aus der App entfernt (Wunsch von Dennis).
> Die alte `course.json` liegt in der Git-Historie; zurückholen = Ordner wieder anlegen.

> ⛔ **Gestrichen und nicht wieder einbauen:** Recht, Mathe 2, Informatik 2 –
> auch nicht als Platzhalter, Beispieldaten oder Menüpunkte.

## Features
- **Lernmodi:** Lernen · Wiederholen · Prüfungsvorbereitung
- **Fortschritt** und **Level-System**
- **KI-Tutor** (über eine LLM-API, nur serverseitig angebunden)
- **Chat**
- **Gruppen**

Reihenfolge und Meilensteine: siehe [`ROADMAP.md`](ROADMAP.md).

## Stack (bestätigt am 2026-11-26)
- **Next.js 16** (App Router, TypeScript, `src/`), gehostet auf **Vercel** (geplant).
- Diese Next.js-Version weicht von älterem Wissen ab: vor dem Schreiben von Next.js-Code
  die passende Seite in `node_modules/next/dist/docs/` lesen (siehe `AGENTS.md`).
- Inhalte: `content/` (Markdown + Frontmatter, `course.json`), geladen in `src/lib/content.ts`.
- Quizfragen: `*.quiz.json` neben jedem Kapitel, geladen und validiert in `src/lib/quiz.ts`.
- **Interaktive Lernelemente (2026-12-07):** Codeblöcke `live` (Live-Code-Editor mit Vorschau), `uebung`
  (Aufgabe mit automatischer Prüfung, Hinweisen, Lösung) und `frage` (Quizfrage im Text) im Kapitel-Markdown.
  Parser/Validierung `src/lib/interactive.ts`, Darstellung `src/components/chapter-body.tsx` und
  `src/components/interactive/`. Bewusst **ohne Editor-Bibliothek** (Textarea; Code läuft in `iframe` mit
  `sandbox` ohne same-origin). Format: `content/README.md`. Übungsstand: `src/lib/exercise-store.ts` (localStorage).
- **Moodle-Anbindung (LTI 1.3, Pflicht seit 2026-12-05):** eigene Umsetzung mit `jose` in
  `src/app/api/lti/{login,launch,jwks}` und `src/lib/lti/`; Session als signiertes Cookie
  (`src/lib/session.ts`), Plattform-Registrierung in `.env`. Moodle-Kurs → Saarcode-Kurs über
  Custom-Parameter `kurs`. Test-Moodle: `moodle-dev/`, Anleitung: [`docs/MOODLE.md`](docs/MOODLE.md).
  Ohne Moodle bleibt ein Demo-Zugang. Test: `npm run lti:test`.
  Noten (AGS, 2026-12-08): Quiz-Noten kommen aus H5P in Moodle; Saarcode meldet **gelöste Live-Code-Übungen**
  (Kapitel oder Kurs der Aktivität) über `/api/uebungen/note` und `src/lib/lti/ags.ts`, Note sinkt nie
  (`LTI_GRADE_POLICY`). Deep Linking: `src/lib/lti/deep-linking.ts`, `/api/lti/deeplink`.
- **KI-Tutor (M4, 2026-12-07):** `src/app/api/tutor/route.ts` ruft Claude über `@anthropic-ai/sdk` auf
  (Modell per `TUTOR_MODEL`, Standard `claude-opus-5-5`, Effort `low`, gestreamte Antwort). Kapiteltext lädt der
  Server selbst; Regeln/Didaktik stehen in `content/tutor/systemprompt.md` (reviewbar). Kostenschutz in
  `src/lib/tutor/rate-limit.ts` (im Speicher, ab M5 Datenbank). Oberfläche: `src/components/tutor.tsx`
  (Knopf unten rechts im Kapitel). Test ohne Kosten: `npm run tutor:test`. Details: [`docs/TUTOR.md`](docs/TUTOR.md).
- Fortschritt: im Browser (`src/lib/progress-store.ts` für Kapitel, `src/lib/quiz-store.ts`
  für Quiz-Lernstand und Prüfungsergebnisse, `src/lib/exercise-store.ts`, alles localStorage).
- **Lernstand (M5, 2026-12-08):** Fragen/Übungen sind Lernzielen zugeordnet (`objective` / `lernziel`),
  Stand pro Lernziel, XP, Level, Abzeichen in `src/lib/mastery.ts`, Seite `/kurse/[kurs]/lernstand`.
  Mit Moodle-Login zusätzlich in **Supabase** (`supabase/migrations/`, `src/lib/db/`, `/api/lernstand`,
  Abgleich `src/components/lernstand-sync-client.tsx`), ohne Keys rein lokal. Test: `npm run lernstand:test`.
  Datenschutzinfo `/datenschutz`. Details: [`docs/LERNSTAND.md`](docs/LERNSTAND.md).
- Details und Alternativen: [`docs/STACK.md`](docs/STACK.md).

### Befehle
```bash
npm install      # Abhängigkeiten
npm run dev      # Entwicklung auf http://localhost:3000
npm run build    # Produktions-Build (prüft auch TypeScript)
npm run lint     # ESLint
npm run lti:keys # Schlüssel/Secret für LTI und Session erzeugen (→ .env)
npm run lti:test # LTI-Launch gegen simulierte Plattform testen
npm run tutor:test # KI-Tutor gegen simulierte Claude-API testen (keine Kosten)
npm run lernstand:test # Lernstand-API gegen simulierte Datenbank testen
```

### Struktur
```
content/                 Lerninhalte (reviewbar, ohne Code), content/tutor/ = Systemprompt des KI-Tutors
src/app/                 Seiten (Kursübersicht, /kurse/[kurs], /kurse/[kurs]/[kapitel],
                         /kurse/[kurs]/[kapitel]/quiz, /kurse/[kurs]/wiederholen, /kurse/[kurs]/pruefung)
src/components/          UI-Bausteine (Fortschritt, Lernmodi, Markdown, quiz/)
src/lib/                 Content- und Quiz-Loader, Fortschrittsspeicher
src/app/globals.css      Design-Tokens (alle Farben) und Styles
```

## Design
- Look des **htw-saar-Moodle** (Vorlage: Screenshot der Moodle-Startseite, 2026-12-05).
- **Kein Blau-Lila-Look** (keine generischen Indigo/Violett-Verläufe). Der Regenbogen-Verlauf
  ist der htw-saar-Akzent und wird nur als Linie/Rahmen eingesetzt, nie als Flächenhintergrund.
- Farben ausschließlich als Design-Tokens in `:root` von `src/app/globals.css`:
  Petrol `#00434e` (Überschriften), Regenbogen `#f7a824 → #ed5d67 → #a455a6 → #109ee1 → #8ac358`
  (Linie unter Titeln, Rahmen von Info-Boxen, Pill-Labels, Fortschrittsbalken),
  Orange-Rot `#e95634` (Deko) bzw. `#d24324` (Buttons, kontraststark mit Weiß),
  Moodle-Blau `#0f6cbf` (Links, aktiver Tab, Fokus).
- Bausteine: `.rainbow-title`, `.rainbow-box`, `.pill`, `.tile`, `.cta-tile`.
- Logo: „</>“ weiß auf Tomatenrot `#e63b2e` (Entwurf 4, gewählt 2026-12-05, darf sich noch ändern), Schriftzug „Saarcode“ fett. Komponente `src/components/logo.tsx`, Favicon `src/app/icon.svg`, Farbe als Token `--color-logo`. Kein htw-Logo-Nachbau.

## Inhalte (Content)
- Lerninhalte werden KI-unterstützt erstellt und von Dennis und Kommilitonen **reviewt**.
- Deshalb: Inhalte liegen als **Dateien getrennt vom Code** in `content/`
  (Markdown für Text, JSON für Quizfragen/Metadaten), **eine Datei pro Kapitel**.
- Inhalte nie in Komponenten hart codieren. Ein Review muss ohne Code-Kenntnis
  möglich sein (Diff einer Markdown-Datei reicht).
- Struktur (Details in `content/README.md`):
  ```
  content/
    courses/
      web-app-entwicklung/
        course.json            # Titel, Beschreibung, Kapitelreihenfolge
        chapters/
          01-grundlagen.md     # Frontmatter: id, title, level, status (draft|review|approved)
          01-grundlagen.quiz.json  # Quizfragen (Format: content/README.md)
  ```
- Jede Kapiteldatei trägt einen `status` (`draft` → `review` → `approved`), damit
  der Review-Stand sichtbar ist.

## Langfristige Vision (nicht jetzt bauen, aber nichts verbauen)
Eine eigenständige **Lernplattform für Hochschulen**, unabhängig von Moodle, mit mehr
Modulen und kreativeren Lernformaten. Konsequenzen für heute:
- Kurse sind **Daten**, keine Sonderfälle im Code (ein dritter Kurs = neuer Ordner).
- Keine Moodle-spezifische Logik im Kern. Die Moodle-Anbindung ist ein **Adapter**:
  Link/iframe, idealerweise **LTI 1.3** (Single Sign-on, Noten zurück an Moodle).
  Die App hat eigene Konten und funktioniert auch ohne Moodle.

## Konventionen
- **Sprache:** Antworten und Doku auf Deutsch; Code, Bezeichner und Kommentare dürfen Englisch sein.
- **Kleine, nachvollziehbare Commits** mit aussagekräftiger Nachricht.
- **Vor Architekturentscheidungen fragen** (Stack, Datenbank, Auth, Hosting, größere Umbauten).
- **Secrets:** API-Keys nur in `.env` (lokal) bzw. in den Umgebungsvariablen des Hostings.
  `.env` wird **nie** committet; `.env.example` dokumentiert die benötigten Variablen ohne Werte.
- Der KI-Tutor ruft die LLM-API **nur serverseitig** auf – nie einen Key ins Frontend.

## Offene Punkte
- [ ] Vorhandener Prototyp-Code aus dem Claude-Chat übernehmen? (Link/Upload ausstehend)
- [ ] Deadline / Präsentationstermin
- [ ] Gruppe: allein oder mit wem?
- [x] Moodle-Farben der htw saar (aus Screenshot übernommen, 2026-12-05)
- [ ] GitHub-Repository anlegen
- [ ] LTI-1.3-Registrierung im htw-saar-Moodle möglich? (Prof. Abawi / Moodle-Admin fragen) – bis dahin Test-Moodle (`moodle-dev/`)
