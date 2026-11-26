# Inhalte (Content)

Alle Lerninhalte liegen hier, getrennt vom Code. Zum Reviewen reicht ein Texteditor
oder die GitHub-Ansicht, Programmierkenntnisse sind nicht nötig.

## Struktur

```
content/courses/<kurs-id>/
  course.json              # Titel, Beschreibung, Reihenfolge der Kapitel
  chapters/<kapitel-id>.md # ein Kapitel = eine Datei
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

## Review-Ablauf

1. Neue oder KI-erstellte Kapitel starten mit `status: draft`.
2. Zum Review auf `review` setzen und einen Pull Request öffnen.
3. Reviewer kommentieren im Pull Request. Nach Freigabe wird `approved` gesetzt.

Neues Kapitel: Datei anlegen **und** die ID in `course.json` unter `chapters` eintragen.
