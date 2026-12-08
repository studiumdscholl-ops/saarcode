---
title: Layout mit Flexbox, Grid und Media Queries
summary: Du ordnest Elemente nebeneinander, in Rastern und so an, dass deine App auf dem Handy genauso gut aussieht wie am Laptop.
duration: 65
status: draft
objectives:
  - Du baust Zeilen und Spalten mit Flexbox und richtest Elemente aus.
  - Du baust Raster mit CSS Grid.
  - Du entscheidest, wann Flexbox und wann Grid passt.
  - Du machst Layouts mit Media Queries und dem Mobile-first-Ansatz responsiv.
---

## Das Problem

Ohne Layout-Werkzeuge stehen Block-Elemente einfach untereinander. Für eine App brauchst du aber Kopfzeilen mit Logo links und Menü rechts, Karten nebeneinander, Seitenleisten und Formulare mit sauber ausgerichteten Feldern. Und das alles auf Bildschirmen von 320 bis 2500 Pixel Breite.

Modernes CSS hat dafür zwei Werkzeuge:

- **Flexbox** für eine Richtung: eine Zeile **oder** eine Spalte.
- **Grid** für zwei Richtungen: Zeilen **und** Spalten gleichzeitig.

## Flexbox: Container und Elemente

Flexbox schaltest du am **Elternelement** ein. Seine direkten Kinder werden dann zu Flex-Elementen:

```css
.leiste {
  display: flex;
  flex-direction: row;         /* Standard: nebeneinander. column = untereinander */
  justify-content: space-between; /* Verteilung auf der Hauptachse */
  align-items: center;         /* Ausrichtung auf der Querachse */
  gap: 1rem;                   /* Abstand zwischen den Elementen */
}
```

Das Wichtigste an Flexbox sind die **zwei Achsen**:

- Die **Hauptachse** folgt `flex-direction` (bei `row` waagerecht). Auf ihr wirkt `justify-content`.
- Die **Querachse** steht senkrecht dazu. Auf ihr wirkt `align-items`.

| `justify-content` | Wirkung |
|---|---|
| `flex-start` | alles an den Anfang (Standard) |
| `center` | mittig |
| `flex-end` | alles ans Ende |
| `space-between` | erstes und letztes Element am Rand, Rest gleichmäßig verteilt |
| `space-around` / `space-evenly` | gleichmäßiger Abstand auch an den Rändern |

Probier die Werte aus. Ändere auch `flex-direction` auf `column`:

```live
---
title: Flexbox-Spielplatz
height: 190
---
=== html ===
<header class="leiste">
  <strong class="logo">Saarcode</strong>
  <nav>
    <a href="#">Kurse</a>
    <a href="#">Wiederholen</a>
    <a href="#">Prüfung</a>
  </nav>
</header>
<div class="reihe">
  <div class="box">1</div>
  <div class="box gross">2</div>
  <div class="box">3</div>
</div>
=== css ===
.leiste {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  border-bottom: 3px solid #e95634;
}
.leiste nav { display: flex; gap: 12px; }
.reihe {
  display: flex;
  justify-content: center;   /* probiere: flex-start, space-between */
  align-items: flex-start;   /* probiere: center, stretch */
  gap: 10px;
  margin-top: 16px;
  height: 90px;
  background: #f2f4f5;
}
.box { background: #00434e; color: white; padding: 10px 18px; border-radius: 6px; }
.gross { padding: 24px 18px; }
```

## Wachsen und schrumpfen

Mit `flex` an den **Kindern** legst du fest, wie sie den freien Platz aufteilen. Die Kurzform hat drei Werte:

```css
.karte { flex: 1 1 250px; }
/*            │ │  └─ flex-basis: Ausgangsgröße
              │ └──── flex-shrink: darf schrumpfen (1 = ja)
              └────── flex-grow: darf wachsen (Anteil am freien Platz) */
```

Typische Muster:

- `flex: 1` an allen Kindern: alle gleich breit.
- Ein Suchfeld mit `flex: 1` neben einem Button ohne `flex`: Das Feld nimmt den Rest.
- `flex-wrap: wrap` am Container: Kinder dürfen in die nächste Zeile umbrechen.

## Grid: Raster in zwei Richtungen

Bei Grid legst du am Container die **Spalten** (und bei Bedarf Zeilen) fest:

```css
.galerie {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;  /* drei gleich breite Spalten */
  gap: 1rem;
}
```

Die Einheit `fr` (*fraction*) verteilt den freien Platz: `2fr 1fr` heißt, die erste Spalte bekommt doppelt so viel wie die zweite.

Besonders praktisch ist diese Zeile. Sie erzeugt **automatisch so viele Spalten, wie passen**, jede mindestens 200 Pixel breit, ganz ohne Media Query:

```css
grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
```

Ein Element kann sich über mehrere Spalten erstrecken:

```css
.hervorgehoben { grid-column: span 2; }
```

Mit `grid-template-areas` kannst du ein Seitenlayout fast „zeichnen“. Zieh die Vorschau schmaler oder ändere die Werte:

```live
---
title: Seitenlayout mit Grid
height: 300
---
=== html ===
<div class="seite">
  <header>Kopf</header>
  <nav>Kapitel</nav>
  <main>
    <div class="karten">
      <div class="karte">HTML</div>
      <div class="karte">CSS</div>
      <div class="karte">JavaScript</div>
      <div class="karte">Formulare</div>
      <div class="karte">Layout</div>
    </div>
  </main>
  <footer>Fuß</footer>
</div>
=== css ===
.seite {
  display: grid;
  grid-template-columns: 140px 1fr;
  grid-template-areas:
    "kopf kopf"
    "nav  inhalt"
    "fuss fuss";
  gap: 8px;
}
header { grid-area: kopf; }
nav    { grid-area: nav; }
main   { grid-area: inhalt; }
footer { grid-area: fuss; }
header, nav, main, footer { background: #f2f4f5; padding: 8px; border-radius: 6px; }
.karten {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(110px, 1fr));
  gap: 8px;
}
.karte { background: white; border-top: 3px solid #e95634; padding: 12px; }
```

## Flexbox oder Grid?

| Situation | Werkzeug |
|---|---|
| Elemente in **einer** Reihe: Menü, Button-Leiste, Icon neben Text | Flexbox |
| Inhalt bestimmt die Größe, Elemente sollen „fließen“ | Flexbox |
| **Raster** aus Zeilen und Spalten: Kartengalerie, Dashboard | Grid |
| Seitenlayout mit Kopf, Seitenleiste, Inhalt, Fuß | Grid |

In der Praxis kombinierst du beides: Grid für das große Layout, Flexbox für Details darin.

```frage
{
  "id": "flex-oder-grid",
  "type": "single",
  "question": "Du willst eine Kartengalerie bauen, die je nach Bildschirmbreite 1, 2 oder 4 gleich breite Spalten hat. Was passt am besten?",
  "options": [
    { "text": "Grid mit `repeat(auto-fill, minmax(200px, 1fr))`", "correct": true },
    { "text": "Flexbox mit `justify-content: center`" },
    { "text": "eine Tabelle" },
    { "text": "`float: left` an allen Karten" }
  ],
  "explanation": "Ein Raster aus gleich breiten Spalten ist der Paradefall für Grid. `auto-fill` mit `minmax` passt die Spaltenzahl automatisch an."
}
```

## Responsives Design

Eine Seite ist **responsiv**, wenn sie sich an die Bildschirmgröße anpasst. Drei Zutaten:

1. Das **Viewport-Meta-Tag** im `<head>` (aus Kapitel 2), sonst zoomt das Handy heraus:
   `<meta name="viewport" content="width=device-width, initial-scale=1">`
2. **Flexible Größen**: `%`, `fr`, `rem`, `max-width` statt fester Pixelbreiten. Bilder mit `max-width: 100%`.
3. **Media Queries**: CSS-Regeln, die nur ab einer bestimmten Breite gelten.

```css
/* gilt immer: eine Spalte (Handy) */
.karten { display: grid; gap: 1rem; }

/* ab 600px Breite: zwei Spalten */
@media (min-width: 600px) {
  .karten { grid-template-columns: 1fr 1fr; }
}

/* ab 1000px: vier Spalten */
@media (min-width: 1000px) {
  .karten { grid-template-columns: repeat(4, 1fr); }
}
```

### Mobile first

Schreib zuerst das CSS für das **Handy** und ergänze mit `min-width` schrittweise mehr für größere Bildschirme. Gründe:

- Die meisten Menschen nutzen das Web vor allem mobil, auch Studierende für Moodle.
- Ein einspaltiges Layout ist einfacher. Mehr Spalten hinzuzufügen ist leichter als sie wegzunehmen.
- Du denkst zuerst an das Wichtigste, weil auf dem kleinen Bildschirm nur das Wichtigste Platz hat.

> **Tipp:** In den Entwicklertools gibt es eine Geräteansicht (Symbol mit Handy und Tablet oder `Strg + Shift + M`). Damit testest du verschiedene Breiten, ohne das Handy zu zücken.

## Übung: Responsive Kartenliste

```uebung
---
id: responsive-karten
lernziel: 4
title: Karten nebeneinander, auf dem Handy untereinander
height: 260
aufgabe: |
  Gestalte den Bereich `.karten` mit CSS:

  1. Er ist ein **Grid** mit einem Abstand (`gap`) von mindestens 8px.
  2. Bei schmalem Fenster (unter 600px) stehen die Karten **untereinander** (eine Spalte).
  3. Ab **600px** Breite stehen **drei** Karten nebeneinander.
  4. Die Kopfzeile `.kopf` ist eine **Flexbox**, Titel links und Button rechts (`space-between`).

  Die Prüfung testet dein Layout automatisch bei 800px Breite und simuliert ein Handy mit 400px.
hinweise:
  - "Grid einschalten: `.karten { display: grid; gap: 12px; }`. Ohne `grid-template-columns` gibt es genau eine Spalte."
  - "Ab 600px: `@media (min-width: 600px) { .karten { grid-template-columns: repeat(3, 1fr); } }`"
  - "Kopfzeile: `.kopf { display: flex; justify-content: space-between; align-items: center; }`"
pruefungen:
  - text: "`.karten` ist ein Grid mit Abstand."
    test: |
      const s = getComputedStyle(document.querySelector(".karten"));
      return s.display === "grid" && parseFloat(s.rowGap || s.gap) >= 8;
  - text: Bei 800px stehen drei Karten in einer Reihe.
    test: |
      const k = [...document.querySelectorAll(".karte")];
      const top = k[0].getBoundingClientRect().top;
      return k.slice(0, 3).every(e => Math.abs(e.getBoundingClientRect().top - top) < 2) && k[3].getBoundingClientRect().top > top + 2;
  - text: Bei 400px stehen alle Karten untereinander.
    test: |
      document.body.style.width = "400px";
      const rules = [...document.styleSheets].flatMap(s => [...s.cssRules]);
      const media = rules.filter(r => r.media && /min-width/.test(r.media.mediaText));
      media.forEach(r => { r.__alt = r.media.mediaText; r.media.mediaText = "(min-width: 99999px)"; });
      const k = [...document.querySelectorAll(".karte")];
      const ok = k.every((e, i) => i === 0 || e.getBoundingClientRect().top > k[i - 1].getBoundingClientRect().top + 2);
      media.forEach(r => { r.media.mediaText = r.__alt; });
      document.body.style.width = "";
      return ok;
  - text: Die Kopfzeile verteilt Titel und Button mit Flexbox an die Ränder.
    test: |
      const s = getComputedStyle(document.querySelector(".kopf"));
      return s.display === "flex" && s.justifyContent === "space-between";
---
=== html ===
<div class="kopf">
  <h2>Meine Kapitel</h2>
  <button>Neu</button>
</div>
<div class="karten">
  <div class="karte">HTML</div>
  <div class="karte">CSS</div>
  <div class="karte">JavaScript</div>
  <div class="karte">Formulare</div>
  <div class="karte">Layout</div>
  <div class="karte">Daten</div>
</div>
=== css ===
.karte {
  background: #f2f4f5;
  border-top: 3px solid #e95634;
  padding: 12px;
  border-radius: 6px;
}
/* Dein Layout */

=== loesung css ===
.karte {
  background: #f2f4f5;
  border-top: 3px solid #e95634;
  padding: 12px;
  border-radius: 6px;
}
.kopf {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.karten {
  display: grid;
  gap: 12px;
}
@media (min-width: 600px) {
  .karten {
    grid-template-columns: repeat(3, 1fr);
  }
}
```

## Mit KI bauen

Layout-Fragen lassen sich gut mit KI klären, wenn du dein Ziel genau beschreibst. Noch besser: Lass dir **erklären**, statt nur Code zu bekommen.

```
Ich habe eine Liste von Lernkarten (HTML unten). Auf dem Handy sollen sie
untereinander stehen, ab 600px zwei und ab 1000px drei Spalten.
Schreibe mobile-first CSS mit Grid und erkläre jede Zeile.
Erkläre außerdem, warum hier Grid besser passt als Flexbox.
```

## Zusammenfassung

- **Flexbox** ordnet Elemente in einer Richtung an. `justify-content` wirkt auf der Hauptachse, `align-items` auf der Querachse, `gap` setzt Abstände.
- `flex: 1` lässt Elemente den freien Platz teilen, `flex-wrap: wrap` erlaubt Umbrüche.
- **Grid** baut Raster aus Spalten und Zeilen. `fr` verteilt freien Platz, `repeat(auto-fill, minmax(…))` passt die Spaltenzahl automatisch an.
- **Responsiv** = Viewport-Tag + flexible Größen + **Media Queries**.
- **Mobile first:** erst das Handy-Layout, dann mit `min-width` erweitern.
