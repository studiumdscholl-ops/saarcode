# Inhalte (Content)

Alle Lerninhalte liegen hier, getrennt vom Code. Zum Reviewen reicht ein Texteditor
oder die GitHub-Ansicht, Programmierkenntnisse sind nicht nötig.

## Struktur

```
content/courses/<kurs-id>/
  course.json              # Titel, Beschreibung, Reihenfolge der Kapitel
  chapters/<kapitel-id>.md        # ein Kapitel = eine Datei
  chapters/<kapitel-id>.quiz.json # Quizfragen zum Kapitel (optional)
```

## Kapiteldatei

Oben steht ein Kopfbereich (Frontmatter) zwischen `---`:

```yaml
---
title: HTML-Grundlagen
summary: Ein Satz, worum es geht.
duration: 30          # geschätzte Lernzeit in Minuten
status: draft         # draft | review | approved
objectives:
  - Lernziel 1
  - Lernziel 2
---
```

Darunter folgt der Text in Markdown (Überschriften mit `##`, Code in ```-Blöcken).

## Quizdatei

Neben jedem Kapitel kann eine Datei `<kapitel-id>.quiz.json` liegen. Die Fragen werden
in den Modi **Wiederholen**, **Prüfungsvorbereitung** und im Kapitel-Quiz verwendet.
In Fragen, Antworten und Erklärungen darf `Code` in Backticks und **fett** stehen.

```json
{
  "status": "draft",
  "questions": [
    {
      "id": "dns",
      "objective": 2,
      "type": "single",
      "question": "Welche Aufgabe hat das DNS?",
      "options": [
        { "text": "Es übersetzt eine Domain in eine IP-Adresse.", "correct": true },
        { "text": "Es verschlüsselt die Verbindung." }
      ],
      "explanation": "Wird nach dem Antworten angezeigt."
    }
  ]
}
```

| `type` | Was es ist | Besonderheiten |
|---|---|---|
| `single` | Single Choice | genau eine Option mit `"correct": true` |
| `multiple` | Multiple Choice | mindestens eine Option richtig, alle richtigen müssen gewählt werden |
| `gap` | Lückentext | statt `options` ein Feld `text`, Lücken als `{{Antwort}}`, Alternativen mit `|`: `{{body|<body>}}`. Groß-/Kleinschreibung egal. |
| `code` | Code lesen | wie `single`, zusätzlich `code` (der Ausschnitt) und `language` (`html`, `css`, `js`, `text`) |

Regeln:
- Die `id` ist innerhalb der Datei eindeutig und wird **nicht mehr geändert**, sobald
  jemand geübt hat (der Lernstand hängt an der ID). Neue Frage = neue ID.
- `objective` ist die **Nummer des Lernziels** aus dem Kapitelkopf (`objectives`, gezählt ab 1),
  das die Frage prüft. Daraus berechnet „Mein Lernstand“, wie sicher jemand ein Lernziel beherrscht.
  Beim Review bitte mitprüfen: Passt die Frage wirklich zu diesem Lernziel? Wer die Reihenfolge der
  Lernziele ändert, muss die Nummern in Quiz und Übungen mit anpassen (der Build meldet Nummern,
  die es nicht gibt).
- Antwortoptionen werden beim Üben gemischt, die Reihenfolge in der Datei ist egal.
- Fehler im Format (z. B. keine richtige Antwort) brechen den Build mit einer Meldung ab,
  die Datei und Frage nennt.

## Interaktive Bausteine im Kapitel

Im Kapiteltext können drei besondere Codeblöcke stehen. Sie werden beim Bauen geprüft;
ein Fehler (z. B. fehlende `id`) bricht den Build mit einer Meldung ab, die Kapitel und Block nennt.

### Live-Code: ```` ```live ````

Editierbarer Code mit Vorschau. Optional oben ein Kopfbereich, dann die Dateien,
getrennt durch `=== html ===`, `=== css ===`, `=== js ===` (ohne Trenner ist alles HTML).

````
```live
---
title: Box-Modell zum Anfassen   # optional
height: 230                      # Höhe der Vorschau in px, optional (80–900)
---
=== html ===
<div class="box">Inhalt</div>
=== css ===
.box { padding: 20px; }
```
````

### Übung: ```` ```uebung ````

Aufgabe mit Startcode, Hinweisen, Lösung und automatischer Prüfung.

````
```uebung
---
id: klickzaehler                 # Pflicht, eindeutig im Kapitel, nicht mehr ändern
lernziel: 3                      # Nummer des Lernziels aus dem Kapitelkopf, das die Übung prüft
title: Klickzähler
height: 160
aufgabe: |
  Markdown-Text der Aufgabe.
hinweise:
  - "Erster Hinweis (wird nach und nach aufgedeckt)"
pruefungen:
  - text: Am Anfang steht `0`.
    test: |
      return document.querySelector("#zahl").textContent.trim() === "0";
---
=== html ===
<h1 id="zahl">0</h1>
=== js ===
// Startcode
=== loesung js ===
// Musterlösung
```
````

- Jeder `test` ist der Rumpf einer JavaScript-Funktion, die `true` (bestanden) zurückgibt.
  Er läuft nach dem Laden des Codes in einem versteckten, abgeschotteten Fenster.
  `await` ist erlaubt. Die Tests laufen nacheinander im selben Fenster (Klicks wirken weiter).
- `test` **immer** mit `|` als mehrzeiligen Block schreiben, dann stören Doppelpunkte im Code nicht.
- Texte in `hinweise`, die mit einem Backtick beginnen, in Anführungszeichen setzen.
- Die Lösung (`=== loesung html/css/js ===`) muss alle Prüfungen bestehen, der Startcode nicht.

### Kurz gecheckt: ```` ```frage ````

Eine einzelne Quizfrage direkt im Text, im selben JSON-Format wie in der Quizdatei
(alle Typen). Sie zählt nicht für Wiederholen/Prüfung.

````
```frage
{ "id": "alt-text", "type": "single", "question": "…", "options": [ … ], "explanation": "…" }
```
````

### Technik und Sicherheit

Code der Lernenden läuft in einem `iframe` mit `sandbox` ohne `allow-same-origin`: Er kann
Saarcode selbst (Cookies, Fortschritt) nicht erreichen. `localStorage` wird im Fenster
nachgebildet und unter der Vorschau angezeigt. Übungsstand und eigener Code werden im Browser
gespeichert (`webwerkstatt.exercises.v1`).

## Review-Ablauf

1. Neue oder KI-erstellte Kapitel starten mit `status: draft`.
2. Zum Review auf `review` setzen und einen Pull Request öffnen.
3. Reviewer kommentieren im Pull Request. Nach Freigabe wird `approved` gesetzt.
4. Quizdateien haben ebenfalls einen `status` und laufen durch denselben Ablauf.

Neues Kapitel: Datei anlegen **und** die ID in `course.json` unter `chapters` eintragen.
