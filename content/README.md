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
- Antwortoptionen werden beim Üben gemischt, die Reihenfolge in der Datei ist egal.
- Fehler im Format (z. B. keine richtige Antwort) brechen den Build mit einer Meldung ab,
  die Datei und Frage nennt.

## Review-Ablauf

1. Neue oder KI-erstellte Kapitel starten mit `status: draft`.
2. Zum Review auf `review` setzen und einen Pull Request öffnen.
3. Reviewer kommentieren im Pull Request. Nach Freigabe wird `approved` gesetzt.
4. Quizdateien haben ebenfalls einen `status` und laufen durch denselben Ablauf.

Neues Kapitel: Datei anlegen **und** die ID in `course.json` unter `chapters` eintragen.
