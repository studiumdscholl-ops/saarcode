# Saarcode in Moodle: H5P-Pakete + Saarcode-Tool

Entscheidung (2026-12-08): **Lerntexte und Quizze laufen als H5P direkt in Moodle**, Live-Code,
Übungen mit automatischer Prüfung und der KI-Tutor bleiben im **Saarcode-Tool** (diese Next.js-App,
per LTI 1.3 aus Moodle gestartet, siehe `docs/MOODLE.md`). Das Tool läuft vorerst auf Vercel,
später auf einem htw-Server (`docs/DEPLOYMENT.md`).

| Was | Wo | Noten |
|---|---|---|
| Kapiteltext, „Kurz gecheckt“-Fragen, Kapitel-Quiz | H5P „Interaktives Buch“ in Moodle | Moodle-H5P-Aktivität → Bewertungsbuch |
| Live-Code, Übungen, KI-Tutor | Saarcode-Tool (LTI) | gelöste Übungen per LTI AGS |

## Pakete erzeugen

```bash
npm run h5p:export                                   # alle Kapitel → h5p/dist/<kurs>/<kapitel>.h5p
npm run h5p:export -- --url https://saarcode.example # andere Tool-Adresse für die Links
npm run h5p:export -- --kapitel 02-html-grundlagen   # nur ein Kapitel
```

Quelle sind dieselben Dateien wie für die App (`content/courses/…`): Kapitel-Markdown und
`*.quiz.json`. Nach einer Inhaltsänderung einfach neu exportieren und in Moodle ersetzen.

**Aufbau eines Buchs:** Überblick mit Lernzielen → eine Seite pro `## Abschnitt` → Seite „Quiz“.

| Im Kapitel | Im H5P-Buch |
|---|---|
| Markdown-Text | Text (H5P erlaubt keine Tabellen: sie werden zu Listen „Spalte: Wert“) |
| ` ```frage ` | H5P-Frage direkt im Text |
| ` ```live ` | Code zum Lesen + Link „Im Saarcode-Tool ausprobieren“ |
| ` ```uebung ` | Aufgabe, Prüfpunkte, Startcode + Link „Übung im Saarcode-Tool lösen“ |
| Quiz `single`, `multiple`, `code` | H5P Multiple Choice |
| Quiz `gap` | H5P Lückentext (Groß-/Kleinschreibung egal, wie in der App) |

Die H5P-Bibliotheken liegen in `h5p/libraries/` und werden in jedes Paket gelegt (Herkunft:
`h5p/libraries/SOURCES.md`). Dadurch klappt der Upload auch, wenn Moodle die Inhaltstypen noch
nicht kennt, sofern die hochladende Person H5P-Bibliotheken installieren darf
(Recht `moodle/h5p:updatelibraries`, standardmäßig Manager/Admin). Sonst einmal die
Moodle-Administration bitten, die Inhaltstypen „Interactive Book“ unter
*Website-Administration → H5P → H5P-Inhaltstypen verwalten* zu installieren.

## In Moodle einbinden

1. Im Kurs **Bearbeiten einschalten** → **Aktivität oder Material anlegen** → **H5P**.
2. Name, z. B. „Kapitel 2: HTML-Grundlagen“, und die Datei `02-html-grundlagen.h5p` hochladen.
3. Unter **Bewertung**: Bewertungsmethode z. B. „Höchste Bewertung“, maximale Punkte 100.
4. Speichern. Die Punkte aus dem Buch (Quiz und „Kurz gecheckt“) landen im Bewertungsbuch,
   sobald Studierende im Buch auf „Zusammenfassung & Abgabe“ → „Bericht senden“ klicken.
5. Für Live-Code und Übungen zusätzlich die Aktivität **Externes Tool → Saarcode** anlegen
   (Einrichtung in `docs/MOODLE.md`). Die Links im Buch öffnen dasselbe Kapitel im Tool.

## Testen ohne Moodle

Der Export wurde mit `h5p-standalone` im Browser geprüft: Bücher laden, Fragen werten aus,
Lücken mit Sonderzeichen wie `</p>` werden richtig erkannt.
