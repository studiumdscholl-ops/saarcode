# Entscheidungen – Saarcode

Kurzform von Architecture Decision Records: Kontext → Entscheidung → verworfene Alternativen →
Folgen. Neue Entscheidungen unten anhängen, alte nicht löschen, sondern als „ersetzt durch“ markieren.

| # | Datum | Entscheidung | Status |
|---|---|---|---|
| E01 | 2026-11-26 | Next.js + Vercel, Supabase ab Fortschritt/Konten | gilt |
| E02 | 2026-11-26 | Inhalte als Markdown/JSON in `content/`, getrennt vom Code | gilt |
| E03 | 2026-12-05 | Ein Kurs (Web-App-Entwicklung) statt mehrerer | gilt |
| E04 | 2026-12-05 | Moodle-Anbindung per LTI 1.3 ist Pflicht | gilt, ergänzt durch E16 |
| E05 | 2026-12-05 | Eigene LTI-Umsetzung mit `jose` statt `ltijs` | gilt |
| E06 | 2026-12-05 | Session als signiertes Cookie, kein eigener Login | gilt |
| E07 | 2026-11-26 | Fortschritt vorerst im Browser (localStorage) | teilweise ersetzt durch E13 |
| E08 | 2026-12-07 | Interaktive Bausteine ohne Editor-Bibliothek, Sandbox-iframe | gilt |
| E09 | 2026-12-07 | KI-Tutor: Claude über offizielles SDK, nur serverseitig, Systemprompt als Inhalt | gilt |
| E10 | 2026-12-07 | Kostenschutz Tutor: Limits im Speicher + Ausgabenlimit | gilt bis M5 |
| E11 | 2026-12-08 | Gruppen-Chat zurückgestellt zugunsten Evaluation, Moodle-Noten, Deployment | gilt |
| E12 | 2026-12-05 | Design im htw-saar-Moodle-Look, Name „Saarcode“ | gilt |
| E13 | 2026-12-08 | Supabase als optionale Datenbank, Lernstand pro Lernziel | PR #1, Review offen |
| E14 | 2026-12-08 | Noten: H5P-Punkte über Moodle, gelöste Übungen per AGS, Note sinkt nie | gilt (Branch) |
| E15 | 2026-12-08 | Hosting vorübergehend Vercel, später htw-Server | gilt |
| E16 | 2026-12-08 | Architektur „H5P + kleines Moodle-Tool“ | gilt |

---

### E01 – Next.js + Vercel, Supabase später
- **Kontext:** Frontend, Server-Endpunkte (LTI, KI-Tutor) und Inhalte in einem Projekt; kostenlos hostbar; später ausbaubar.
- **Entscheidung:** Next.js (App Router, TypeScript) auf Vercel; Supabase (Postgres) erst, wenn Daten serverseitig gebraucht werden.
- **Alternativen:** Vite + React (Server-Teil selbst bauen), Astro (gut für Inhalte, schwach bei Interaktivität), Firebase (NoSQL passt schlechter zu Fortschritt/Gruppen), Single-File-HTML (kein sicherer Key).
- **Folgen:** ein Repo, Preview-Links pro Push; Abhängigkeit von Vercel, aber Next.js läuft auch anderswo. Details: [`STACK.md`](STACK.md).

### E02 – Inhalte als Dateien
- **Kontext:** Inhalte werden KI-unterstützt erstellt und von Kommilitonen ohne Programmierkenntnisse geprüft.
- **Entscheidung:** ein Kapitel = eine Markdown-Datei mit Frontmatter (Lernziele, Status), Quiz als JSON daneben; interaktive Bausteine als Codeblöcke (`live`, `uebung`, `frage`).
- **Alternativen:** CMS (zusätzlicher Dienst, schwer versionierbar), Inhalte im Code (nicht reviewbar).
- **Folgen:** Review per Git-Diff, neuer Kurs = neuer Ordner; Validierung beim Build nötig (gebaut).

### E03 – Ein Kurs, dafür tief
- **Kontext:** Mehrere Kurse (u. a. Website-Entwicklung) hätten Zeit auf Breite statt Qualität verteilt.
- **Entscheidung:** nur Web-App-Entwicklung als Lernbuch mit 15 Kapiteln; Website-Entwicklung pausiert.
- **Folgen:** stärkerer roter Faden (Lernkarten-App); Mehrkurs-Fähigkeit bleibt technisch erhalten.

### E04 – Moodle per LTI 1.3
- **Kontext:** Kursvorgabe „im Moodle-Kurs veröffentlichen“; Wunsch nach echter Integration statt Link.
- **Entscheidung:** LTI 1.3 mit Single Sign-on, später Noten (AGS). Saarcode bleibt eigenständig gehostet.
- **Alternativen:** Link-Aktivität (keine Identität), iframe (keine Identität, Cookie-Probleme), Moodle-Plugin (an Moodle gebunden, Admin-Installation, PHP).
- **Folgen:** Registrierung im htw-Moodle braucht Admin-Rechte (Risiko, früh klären); Test-Moodle per Docker; andere LMS später über denselben Adapter.

### E05 – Eigene LTI-Umsetzung mit `jose`
- **Kontext:** `ltijs` bringt eigene Datenbank (MongoDB/Sequelize) und Express-Server mit, passt schlecht zu Next.js-Routen.
- **Entscheidung:** schlanke eigene Umsetzung der drei Endpunkte mit `jose`, abgesichert durch ein Testskript mit Angriffsfällen.
- **Folgen:** volle Kontrolle und Verständnis des Protokolls (gut für die Präsentation); Verantwortung für korrekte Prüfungen liegt bei uns.

### E06 – Signiertes Cookie statt eigenem Login
- **Kontext:** Moodle liefert die Identität; eigener Login wäre doppelt.
- **Entscheidung:** nach dem Launch ein HS256-signiertes Cookie (8 h) mit minimalen Angaben; Demo-Zugang ohne Moodle bleibt.
- **Folgen:** keine Passwörter, keine Datenbank nötig für die Anmeldung; geräteübergreifender Fortschritt erst mit M5.

### E07 – Fortschritt im Browser (vorläufig)
- **Kontext:** MVP so klein wie möglich.
- **Entscheidung:** localStorage, gekapselt in `*-store.ts`, damit der Speicher später austauschbar ist.
- **Folgen:** Fortschritt nur auf einem Gerät; wird durch M5 ersetzt ✏️.

### E08 – Live-Code ohne Editor-Bibliothek
- **Kontext:** Live-Code und Übungen sollen leicht, schnell und sicher sein.
- **Entscheidung:** Textarea + Vorschau in `iframe` mit `sandbox` ohne same-origin; Prüfungen laufen im iframe und melden per `postMessage`.
- **Alternativen:** CodeMirror/Monaco (Syntax-Highlighting, aber Gewicht und Komplexität), externe Sandbox (CodeSandbox, StackBlitz: Abhängigkeit, Datenschutz).
- **Folgen:** kein Highlighting im Editor; Lernenden-Code kann die App nicht erreichen.

### E09 – KI-Tutor mit Claude, serverseitig, Prompt als Inhalt
- **Kontext:** Tutor soll das Kapitel kennen, Hinweise statt Lösungen geben, Key darf nie in den Browser.
- **Entscheidung:** `/api/tutor` ruft Claude über das offizielle Anthropic-SDK auf; Kapiteltext lädt der Server; Systemprompt liegt reviewbar in `content/tutor/systemprompt.md`; Modell per `TUTOR_MODEL` wählbar.
- **Alternativen:** Tutor im Browser (Key-Leck), allgemeiner Chatbot ohne Kontext (keine Leitplanken), anderes Modell/Anbieter (über Konfiguration später möglich).
- **Folgen:** laufende Kosten pro Frage; Datenübermittlung an US-Anbieter (siehe [`DATENSCHUTZ.md`](DATENSCHUTZ.md)); Leitplanken werden gemessen ([`EVALUATION.md`](EVALUATION.md)).

### E10 – Kostenschutz ohne Datenbank
- **Entscheidung:** Limits pro Person/Stunde, pro IP/Stunde und gesamt pro Tag im Serverspeicher; harte Grenze ist das Ausgabenlimit in der Claude-Konsole.
- **Folgen:** auf Vercel nur ungefähr (mehrere Instanzen); ab M5 in der Datenbank.

### E11 – Gruppen-Chat zurückgestellt
- **Kontext:** 10 ECTS verlangen eine starke, belegte Idee. Ein Chat stützt die Kernthese (Lernen durch Üben mit begrenzter KI) kaum, bringt aber Moderations- und Datenschutzaufwand.
- **Entscheidung (Dennis, 2026-12-08):** Zeit fließt in Evaluation, Moodle-Noten, Fortschritt pro Lernziel, Deployment und Doku.
- **Folgen:** Gruppen bleiben als Ausblick; Moodle-Kurs kann später als Gruppe dienen.

### E12 – Design und Name
- **Entscheidung:** Look des htw-saar-Moodle (Petrol, Regenbogen nur als Linie, orange-rote Buttons), kein Blau-Lila; Name „Saarcode“ statt „WebWerkstatt“, Logo „</>“ auf Tomatenrot.
- **Folgen:** wirkt in Moodle wie zu Hause; alle Farben als Design-Tokens an einer Stelle.

### E13 – Supabase als optionale Datenbank
- **Kontext:** Lernstand soll geräteübergreifend und pro Lernziel sichtbar sein; die App muss aber auch ohne Datenbank (Demo) laufen.
- **Entscheidung (Dennis, 2026-12-08):** Supabase (Postgres) nur, wenn ein Moodle-Login vorliegt und die Schlüssel gesetzt sind; sonst localStorage. Zugriff per REST ohne `supabase-js`. Fragen und Übungen sind Lernzielen zugeordnet.
- **Alternativen:** Firebase (NoSQL), eigene Postgres-Instanz (Betrieb), nur localStorage (kein geräteübergreifender Stand).
- **Folgen:** Projekt in EU-Region (Frankfurt) anlegen; Schwellen für Mastery und XP-Werte sind Vorschläge, noch nicht bestätigt ✏️.

### E14 – Was als Note an Moodle geht
- **Kontext:** Mit H5P bewertet Moodle die Quizze bereits selbst. Doppelte Quiznoten aus dem Tool wären verwirrend.
- **Entscheidung (Dennis, 2026-12-08):** Das Tool meldet **gelöste Live-Code-Übungen** (Kapitel oder Kurs der Aktivität) per AGS; **bester Stand zählt, die Note sinkt nie**. Die Prüfungsnote aus dem Tool wurde wieder entfernt.
- **Alternativen:** Prüfungsergebnis aus dem Tool melden (überschneidet sich mit H5P), keine Note aus dem Tool (Übungen wären unsichtbar für Lehrende).
- **Folgen:** Übungen werden im Browser geprüft und sind damit fälschbar; das ist für eine Übungsnote akzeptiert, nicht für eine Prüfungsleistung.

### E15 – Hosting
- **Entscheidung (Dennis, 2026-12-08):** Das Tool läuft vorerst auf Vercel (<https://saarcode-seven.vercel.app>), später auf einem Server der htw saar.
- **Folgen:** Adresse nur über Umgebungsvariablen und Export-Parameter, damit der Umzug nur Konfiguration ist. Mit dem htw-Server entfällt die Übermittlung an einen US-Hoster.

### E16 – H5P + kleines Moodle-Tool
- **Kontext:** Dennis will, dass Saarcode „mit H5P und Moodle läuft“. Lesen und Quizze kann Moodle mit H5P selbst; Code ausführen und KI-Tutor kann H5P nicht.
- **Entscheidung (Dennis, 2026-12-08):** Lerntexte, „Kurz gecheckt“-Fragen und Kapitel-Quiz als **H5P „Interaktives Buch“** je Kapitel in Moodle. Live-Code, Übungen, KI-Tutor, Wiederholen, Prüfung und Lernstand bleiben im **Next.js-Tool**, per LTI 1.3 gestartet. Beide werden aus `content/` erzeugt (`npm run h5p:export`).
- **Alternativen:** alles im Tool (wie vorher; Moodle nur als Startpunkt), alles in H5P (kein Live-Code, kein Tutor), Moodle-Plugin (PHP, Admin-Installation).
- **Folgen:** Inhalte sind ohne externen Dienst in Moodle nutzbar, auch wenn das Tool ausfällt; dafür ein Wechsel zwischen Buch und Tool (wird in der Evaluation gemessen). H5P kennt keine Tabellen (werden zu Listen). Für den Upload braucht es den Inhaltstyp „Interactive Book“ im htw-Moodle.
