# CLAUDE.md – WebWerkstatt

Kontext für alle Claude-Sessions in diesem Repository. Bitte vor jeder Arbeit lesen.

## Projekt in einem Satz
**WebWerkstatt** ist eine Lern-Web-App, die zeigt, wie man Websites und Web-Apps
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
Genau **zwei Kurse**, dafür ausführlich:
1. **Website-Entwicklung**
2. **Web-App-Entwicklung** – der Kern, aufgebaut als komplettes **Lernbuch**, das bei
   den Grundlagen anfängt.

> ⛔ **Gestrichen und nicht wieder einbauen:** Recht, Mathe 2, Informatik 2 –
> auch nicht als Platzhalter, Beispieldaten oder Menüpunkte.

## Features
- **Lernmodi:** Lernen · Wiederholen · Prüfungsvorbereitung
- **Fortschritt** und **Level-System**
- **KI-Tutor** (über eine LLM-API, nur serverseitig angebunden)
- **Chat**
- **Gruppen**

Reihenfolge und Meilensteine: siehe [`ROADMAP.md`](ROADMAP.md).

## Design
- Farben orientieren sich am **Moodle der htw saar**, damit die App optisch zum Kurs passt.
- **Kein Blau-Lila-Look** (keine generischen Indigo/Violett-Verläufe).
- Farben ausschließlich als Design-Tokens (CSS-Variablen) an einer Stelle definieren.
- Die exakten Hex-Werte sind noch offen (siehe „Offene Punkte“) – nicht raten,
  sondern bei Dennis nachfragen bzw. aus einem Screenshot des Moodle-Kurses übernehmen.

## Inhalte (Content)
- Lerninhalte werden KI-unterstützt erstellt und von Dennis und Kommilitonen **reviewt**.
- Deshalb: Inhalte liegen als **Dateien getrennt vom Code** in `content/`
  (Markdown für Text, JSON für Quizfragen/Metadaten), **eine Datei pro Kapitel**.
- Inhalte nie in Komponenten hart codieren. Ein Review muss ohne Code-Kenntnis
  möglich sein (Diff einer Markdown-Datei reicht).
- Geplante Struktur (vorläufig, wird mit dem Stack bestätigt):
  ```
  content/
    courses/
      web-app-entwicklung/
        course.json            # Titel, Beschreibung, Kapitelreihenfolge
        chapters/
          01-grundlagen.md     # Frontmatter: id, title, level, status (draft|review|approved)
          01-grundlagen.quiz.json
      website-entwicklung/
        ...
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
- [ ] Tech-Stack bestätigen (Vorschlag: [`docs/STACK.md`](docs/STACK.md))
- [ ] Vorhandener Prototyp-Code aus dem Claude-Chat übernehmen? (Link/Upload ausstehend)
- [ ] Deadline / Präsentationstermin
- [ ] Gruppe: allein oder mit wem?
- [ ] Exakte Moodle-Farben der htw saar (Hex-Werte oder Screenshot)
- [ ] GitHub-Repository anlegen
- [ ] LTI-1.3-Registrierung im htw-saar-Moodle möglich? (Prof. Abawi / Moodle-Admin fragen)
