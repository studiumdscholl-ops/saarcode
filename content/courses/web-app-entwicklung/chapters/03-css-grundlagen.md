---
title: CSS-Grundlagen
summary: CSS bestimmt, wie deine Seite aussieht, von Farben über Schrift bis zu Abständen.
duration: 55
status: draft
objectives:
  - Du kannst CSS-Regeln aus Selektor und Deklarationen schreiben und einbinden.
  - Du kennst die wichtigsten Selektoren und verstehst Kaskade und Spezifität.
  - Du verstehst das Box-Modell und gängige Einheiten.
  - Du nutzt CSS-Variablen für Farben und Abstände und kennst Flexbox als Layout-Werkzeug.
---

## Eine CSS-Regel

CSS (*Cascading Style Sheets*) beschreibt, **wie** HTML-Elemente aussehen. Eine Regel besteht aus einem Selektor und einem Block mit Deklarationen:

```css
h1 {
  color: #00434e;
  font-size: 2rem;
}
```

- `h1` ist der **Selektor**: Welche Elemente sind gemeint?
- `color: #00434e;` ist eine **Deklaration** aus **Eigenschaft** und **Wert**, abgeschlossen mit Semikolon.

## CSS einbinden

Es gibt drei Wege, von denen du fast immer den ersten nimmst:

```html
<!-- 1. Externe Datei im <head> (empfohlen) -->
<link rel="stylesheet" href="style.css">

<!-- 2. Im <head> in einem style-Element -->
<style>
  p { color: gray; }
</style>

<!-- 3. Direkt am Element (nur in Ausnahmen) -->
<p style="color: gray;">Text</p>
```

Eine externe Datei hat den Vorteil, dass alle Seiten dasselbe Aussehen teilen und HTML und Design sauber getrennt bleiben.

## Probier es aus

Ändere Farben, Schriftgröße oder Abstände im Reiter **CSS**:

```live
---
title: Eine Karte gestalten
height: 230
---
=== html ===
<article class="karte">
  <h2>HTML-Grundlagen</h2>
  <p>Struktur für deine Seite.</p>
  <a href="#">Kapitel öffnen</a>
</article>
=== css ===
body {
  background: #f2f4f5;
}
.karte {
  background: white;
  padding: 16px 20px;
  border-radius: 8px;
  border-left: 6px solid #e95634;
  max-width: 320px;
}
.karte h2 {
  color: #00434e;
  margin-top: 0;
}
.karte a {
  color: #0f6cbf;
  font-weight: bold;
}
```

## Selektoren

| Selektor | Trifft | Beispiel |
|---|---|---|
| `p` | alle Absätze (Typselektor) | `p { line-height: 1.6; }` |
| `.hinweis` | alle Elemente mit `class="hinweis"` | `.hinweis { background: #fff3e0; }` |
| `#kopf` | das eine Element mit `id="kopf"` | `#kopf { padding: 1rem; }` |
| `nav a` | Links **innerhalb** von `nav` (Nachfahre) | `nav a { text-decoration: none; }` |
| `h1, h2` | `h1` **und** `h2` (Gruppe) | `h1, h2 { font-family: Georgia; }` |
| `a:hover` | Links, über denen die Maus ist (Pseudoklasse) | `a:hover { color: red; }` |
| `li:first-child` | jeweils erster Listenpunkt | `li:first-child { font-weight: bold; }` |

Am häufigsten arbeitest du mit **Klassen**: Du kannst sie beliebig oft vergeben und ein Element kann mehrere haben (`class="karte wichtig"`). IDs sind pro Seite eindeutig und eignen sich eher für Anker und JavaScript.

Wichtige Pseudoklassen für Interaktion: `:hover` (Maus darüber), `:focus` (per Tastatur ausgewählt), `:active` (gerade geklickt), `:disabled`.

## Kaskade und Spezifität

Was passiert, wenn zwei Regeln sich widersprechen? Dann entscheidet die **Kaskade**:

1. **Spezifität:** Der genauere Selektor gewinnt. ID schlägt Klasse, Klasse schlägt Typ.
2. **Reihenfolge:** Bei gleicher Spezifität gewinnt die Regel, die **später** steht.
3. **Vererbung:** Manche Eigenschaften wie `color` und `font-family` erben Kinder vom Elternelement, andere wie `border` oder `padding` nicht.

```css
p { color: black; }          /* Typ: schwach */
.hinweis { color: orange; }  /* Klasse: stärker */
#intro { color: green; }     /* ID: noch stärker */
```

Ein `<p id="intro" class="hinweis">` wird also grün.

```frage
{
  "id": "spezifitaet",
  "type": "code",
  "question": "Welche Farbe hat der Text von `<p class=\"info\">Hallo</p>`?",
  "code": ".info { color: blue; }\np { color: red; }\np { color: green; }",
  "language": "css",
  "options": [
    { "text": "blau", "correct": true },
    { "text": "rot" },
    { "text": "grün" },
    { "text": "schwarz" }
  ],
  "explanation": "Der Klassenselektor `.info` ist spezifischer als der Typselektor `p`. Die Reihenfolge entscheidet erst bei gleicher Spezifität."
}
```

> **Tipp:** Wenn eine Regel „nicht wirkt“, öffne die Entwicklertools (`F12`), wähle das Element aus und schau im Bereich *Styles*: Durchgestrichene Regeln wurden von einer anderen überschrieben.

## Farben und Einheiten

Farben kannst du auf mehrere Arten angeben:

```css
color: tomato;                 /* Name */
color: #e63b2e;                /* Hex: Rot, Grün, Blau je zweistellig */
color: rgb(230 59 46);         /* RGB von 0 bis 255 */
color: rgb(230 59 46 / 50%);   /* mit Transparenz */
```

Achte auf genug **Kontrast** zwischen Text und Hintergrund, damit alle die Seite lesen können (Barrierefreiheit).

Für Größen gibt es absolute und relative Einheiten:

| Einheit | Bedeutung | gut für |
|---|---|---|
| `px` | Pixel | Rahmen, feine Details |
| `rem` | Vielfaches der Grundschrift (meist 16px) | Schriftgrößen, Abstände |
| `em` | Vielfaches der Schrift des Elements selbst | Abstände relativ zum Text |
| `%` | Anteil am Elternelement | Breiten |
| `vw` / `vh` | Prozent der Fensterbreite / -höhe | Vollbild-Bereiche |

`rem` ist die beste Wahl für Schrift: Wer im Browser eine größere Grundschrift einstellt, bekommt dann automatisch eine größere Seite.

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

- **padding** ist Platz **innerhalb** des Rahmens, er hat die Hintergrundfarbe des Elements.
- **margin** ist Platz **außerhalb**, er ist durchsichtig und schiebt andere Elemente weg.

Mit dieser Zeile rechnet der Browser Breiten so, wie man es intuitiv erwartet (Padding und Rahmen zählen zur Breite dazu, statt sie zu vergrößern):

```css
* { box-sizing: border-box; }
```

Spiel mit den Werten und beobachte die Boxen:

```live
---
title: Box-Modell zum Anfassen
height: 230
---
=== html ===
<div class="box">Inhalt</div>
<div class="box">Noch eine Box</div>
=== css ===
* { box-sizing: border-box; }
.box {
  width: 220px;
  padding: 20px;          /* Innenabstand */
  border: 6px solid #00434e;
  margin: 16px;           /* Außenabstand */
  background: #fdeee9;
}
```

## Block und Inline

Elemente verhalten sich unterschiedlich:

- **Block-Elemente** (`<div>`, `<p>`, `<h1>`, `<section>`) beginnen in einer neuen Zeile und nehmen die volle Breite ein.
- **Inline-Elemente** (`<a>`, `<strong>`, `<span>`) fließen im Text mit. `width` und vertikaler `margin` wirken bei ihnen nicht.

Mit `display` änderst du das Verhalten: `display: block`, `display: inline-block` oder, für Layouts, `display: flex` und `display: grid`. Mehr dazu gleich.

## Ein erster Blick auf Flexbox

Für Layouts gibt es eigene Werkzeuge. Das wichtigste für den Anfang ist **Flexbox**: Es ordnet Elemente in einer Reihe oder Spalte an.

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

Damit bekommst du ohne viel Aufwand ein Layout, das auf Handy und Laptop funktioniert: Ist nicht genug Platz für alle Karten nebeneinander, rutschen sie in die nächste Zeile. Flexbox und Grid lernst du in Kapitel 7 ausführlich.

## Farben als Variablen

Statt Farben überall zu wiederholen, definierst du sie einmal als **CSS-Variable** (*Custom Property*):

```css
:root {
  --farbe-akzent: #d24324;
  --abstand: 1rem;
}
button {
  background: var(--farbe-akzent);
  padding: var(--abstand);
}
```

So funktioniert auch das Design dieser App: Alle Farben stehen an einer Stelle. Eine Änderung dort ändert das ganze Design.

## Übung: Ein Button im htw-saar-Look

```uebung
---
id: button-styling
lernziel: 1
title: Button gestalten
height: 200
aufgabe: |
  Gestalte den Button mit der Klasse `cta` so:

  1. Lege in `:root` eine Variable `--akzent` mit dem Wert `#d24324` an.
  2. Der Button nutzt die Variable als **Hintergrundfarbe** und hat **weiße Schrift**.
  3. Er hat keinen Rahmen (`border: none` oder `border: 0`) und abgerundete Ecken (`border-radius`).
  4. Er hat einen Innenabstand (`padding`) von mindestens 8px oben und unten.
  5. Bonus (nicht geprüft): ein dunkleres Rot bei `:hover`.
hinweise:
  - "Eine Variable legst du so an: `:root { --akzent: #d24324; }` und nutzt sie mit `var(--akzent)`."
  - "Weiße Schrift: `color: white;`"
  - "Padding mit zwei Werten: `padding: 10px 20px;` (oben/unten, links/rechts)."
pruefungen:
  - text: Die Variable `--akzent` ist `#d24324`.
    test: |
      return getComputedStyle(document.documentElement).getPropertyValue("--akzent").trim().toLowerCase() === "#d24324";
  - text: Der Button hat die Akzentfarbe als Hintergrund.
    test: |
      return getComputedStyle(document.querySelector(".cta")).backgroundColor === "rgb(210, 67, 36)";
  - text: Die Schrift ist weiß.
    test: |
      return getComputedStyle(document.querySelector(".cta")).color === "rgb(255, 255, 255)";
  - text: Kein Rahmen und abgerundete Ecken.
    test: |
      const s = getComputedStyle(document.querySelector(".cta"));
      return parseFloat(s.borderTopWidth) === 0 && parseFloat(s.borderTopLeftRadius) > 0;
  - text: Innenabstand oben und unten mindestens 8px.
    test: |
      const s = getComputedStyle(document.querySelector(".cta"));
      return parseFloat(s.paddingTop) >= 8 && parseFloat(s.paddingBottom) >= 8;
---
=== html ===
<p>Bereit für das nächste Kapitel?</p>
<button class="cta">Weiter lernen</button>
=== css ===
/* Dein CSS */

=== loesung css ===
:root {
  --akzent: #d24324;
}
.cta {
  background: var(--akzent);
  color: white;
  border: none;
  border-radius: 6px;
  padding: 10px 20px;
  font-size: 1rem;
  cursor: pointer;
}
.cta:hover {
  background: #b8391d;
}
```

## Mit KI bauen

KI-Tools sind stark darin, Designs vorzuschlagen. Bleib aber der Chef:

```
Hier ist mein HTML: [Code einfügen].
Schreib mir ein schlichtes CSS für ein Kartenlayout.
Verwende CSS-Variablen für die Farben und kommentiere jede Regel.
Achte auf guten Farbkontrast.
```

Ändere danach selbst eine Farbe und einen Abstand. Verstehst du, welche Regel was bewirkt? Wenn nicht: Frag nach, bis du es verstehst.

## Zusammenfassung

- Eine CSS-Regel besteht aus **Selektor** und **Deklarationen** (Eigenschaft: Wert).
- CSS gehört in eine **externe Datei**, eingebunden mit `<link>`.
- Bei Konflikten entscheidet die **Kaskade**: Spezifität (ID > Klasse > Typ), dann Reihenfolge.
- Jedes Element ist eine **Box** aus Inhalt, Padding, Border und Margin. `box-sizing: border-box` macht das Rechnen leichter.
- `rem` für Schrift, guter **Kontrast** für alle, **CSS-Variablen** halten Farben an einer Stelle.
