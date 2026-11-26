---
title: CSS-Grundlagen
summary: CSS bestimmt, wie deine Seite aussieht, von Farben bis zum Layout.
duration: 40
status: draft
objectives:
  - Du kannst CSS-Regeln aus Selektor und Deklarationen schreiben.
  - Du verstehst das Box-Modell.
  - Du kannst mit Flexbox einfache Layouts bauen.
---

## Eine CSS-Regel

```css
h1 {
  color: #333333;
  font-size: 2rem;
}
```

- `h1` ist der **Selektor**: Welche Elemente sind gemeint?
- `color: #333333;` ist eine **Deklaration** aus Eigenschaft und Wert.

CSS bindest du im `<head>` deiner HTML-Seite ein:

```html
<link rel="stylesheet" href="style.css">
```

## Selektoren

| Selektor | Trifft | Beispiel |
|---|---|---|
| `p` | alle Absätze | `p { line-height: 1.6; }` |
| `.hinweis` | alle Elemente mit `class="hinweis"` | `.hinweis { background: #fff3e0; }` |
| `#kopf` | das Element mit `id="kopf"` | `#kopf { padding: 1rem; }` |
| `nav a` | Links innerhalb von `nav` | `nav a { text-decoration: none; }` |

Am häufigsten arbeitest du mit **Klassen**, weil du sie beliebig oft vergeben kannst.

## Das Box-Modell

Jedes Element ist für CSS ein Kasten aus vier Schichten:

```
┌─────────── margin (Außenabstand) ───────────┐
│ ┌───────── border (Rahmen) ───────────────┐ │
│ │ ┌─────── padding (Innenabstand) ──────┐ │ │
│ │ │            content (Inhalt)         │ │ │
│ │ └─────────────────────────────────────┘ │ │
│ └─────────────────────────────────────────┘ │
└─────────────────────────────────────────────┘
```

Tipp: Mit dieser Zeile rechnet der Browser Breiten so, wie man es intuitiv erwartet:

```css
* { box-sizing: border-box; }
```

## Layout mit Flexbox

Flexbox ordnet Elemente in einer Reihe oder Spalte an:

```css
.karten {
  display: flex;
  gap: 1rem;          /* Abstand zwischen den Karten */
  flex-wrap: wrap;    /* auf kleinen Bildschirmen umbrechen */
}
.karte {
  flex: 1 1 250px;    /* mindestens ca. 250px breit, sonst wachsen */
}
```

Damit bekommst du ohne viel Aufwand ein Layout, das auf Handy und Laptop funktioniert.

## Farben als Variablen

Statt Farben überall zu wiederholen, definierst du sie einmal:

```css
:root {
  --farbe-akzent: #f98012;
}
button {
  background: var(--farbe-akzent);
}
```

So funktioniert auch das Design dieser App: Alle Farben stehen an einer Stelle.

## Selbst ausprobieren

Gestalte deine `index.html` aus dem letzten Kapitel:

1. Lege eine `style.css` an und binde sie ein.
2. Gib dem `body` eine Schriftart und einen Innenabstand.
3. Mach aus deiner Liste drei nebeneinanderliegende Karten mit Flexbox.

## Mit KI bauen

KI-Tools sind stark darin, Designs vorzuschlagen. Bleib aber der Chef:

```
Hier ist mein HTML: [Code einfügen].
Schreib mir ein schlichtes CSS mit Flexbox für ein Kartenlayout.
Verwende CSS-Variablen für die Farben und kommentiere jede Regel.
```

Ändere danach selbst eine Farbe und einen Abstand. Verstehst du, welche Regel was bewirkt?

## Zusammenfassung

- Eine CSS-Regel besteht aus **Selektor** und **Deklarationen**.
- Jedes Element ist eine **Box** aus Inhalt, Padding, Border und Margin.
- **Flexbox** ist das wichtigste Werkzeug für einfache, flexible Layouts.
- **CSS-Variablen** halten Farben und Abstände an einer Stelle.
