---
title: HTML-Grundlagen
summary: Mit HTML gibst du einer Seite Struktur. So schreibst du deine erste eigene Seite.
duration: 35
status: draft
objectives:
  - Du kennst den Grundaufbau eines HTML-Dokuments.
  - Du kannst Überschriften, Absätze, Listen, Links und Bilder einsetzen.
  - Du verstehst, warum semantisches HTML wichtig ist.
---

## Elemente und Tags

HTML besteht aus **Elementen**. Ein Element wird meist von einem öffnenden und einem schließenden **Tag** eingerahmt:

```html
<p>Das ist ein Absatz.</p>
```

- `<p>` öffnet den Absatz (*paragraph*),
- `</p>` schließt ihn,
- dazwischen steht der Inhalt.

Elemente können **Attribute** haben, die zusätzliche Informationen liefern:

```html
<a href="https://www.htwsaar.de">Zur htw saar</a>
```

## Das Grundgerüst

Jede HTML-Seite hat denselben Rahmen:

```html
<!DOCTYPE html>
<html lang="de">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Meine erste Seite</title>
  </head>
  <body>
    <h1>Hallo Web!</h1>
    <p>Das ist meine erste eigene Seite.</p>
  </body>
</html>
```

- Im `<head>` stehen Informationen **über** die Seite (Titel, Zeichensatz).
- Im `<body>` steht alles, was **sichtbar** ist.

## Die wichtigsten Elemente

| Element | Bedeutung |
|---|---|
| `<h1>` bis `<h6>` | Überschriften, `h1` ist die wichtigste |
| `<p>` | Absatz |
| `<a href="…">` | Link |
| `<img src="…" alt="…">` | Bild, `alt` beschreibt das Bild für Screenreader |
| `<ul>` / `<ol>` mit `<li>` | Aufzählung / nummerierte Liste |
| `<button>` | Schaltfläche |
| `<form>`, `<input>`, `<label>` | Formulare |

## Semantisch statt beliebig

Man könnte eine ganze Seite nur aus `<div>`-Kästen bauen. Besser ist es, Elemente zu verwenden, die ihre **Bedeutung** ausdrücken:

```html
<header>Logo und Navigation</header>
<main>
  <article>
    <h2>Neuigkeiten</h2>
    <p>…</p>
  </article>
</main>
<footer>Impressum</footer>
```

Das hilft Screenreadern (Barrierefreiheit), Suchmaschinen und dir selbst beim Lesen des Codes.

## Selbst ausprobieren

1. Lege auf deinem Rechner eine Datei `index.html` an.
2. Kopiere das Grundgerüst hinein und öffne die Datei per Doppelklick im Browser.
3. Ergänze eine Liste mit drei Dingen, die du in diesem Kurs lernen möchtest, und einen Link zu deinem Moodle-Kurs.

## Mit KI bauen

Lass dir von einem KI-Assistenten eine Seite erzeugen und **lies den Code danach selbst**:

```
Erstelle eine einfache HTML-Seite für eine Lerngruppe mit Überschrift,
kurzer Beschreibung, einer Liste der Termine und einem Kontaktlink.
Nutze semantische HTML-Elemente und erkläre jedes Element in einem Satz.
```

Frag dich: Welche Elemente kennst du schon? Hat die KI wirklich semantische Elemente verwendet?

## Zusammenfassung

- HTML beschreibt die **Struktur** einer Seite mit Elementen und Tags.
- `<head>` enthält Metadaten, `<body>` den sichtbaren Inhalt.
- Semantische Elemente wie `<header>`, `<main>` und `<footer>` machen Seiten verständlicher und barrierefreier.
