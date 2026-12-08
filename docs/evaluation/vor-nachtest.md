# Vor- und Nachtest – Kapitel 7 „Layout mit Flexbox, Grid und Media Queries“

Zwei gleichwertige Formen **A** und **B**. Jede Aufgabe in A hat in B ein Gegenstück mit
gleichem Lernziel und gleicher Bloom-Stufe. Hälfte der Teilnehmenden: Vortest A, Nachtest B;
andere Hälfte umgekehrt. Bearbeitungszeit je 10 Minuten, keine Hilfsmittel, kein Raten
erzwingen („weiß ich nicht“ ist erlaubt und gibt 0 Punkte).

Die Fragen überschneiden sich bewusst **nicht** mit dem Kapitel-Quiz in der App
(`07-layout-flexbox-grid.quiz.json`), damit der Nachtest nicht einfach Wiedererkennung misst.

**Punkte:** Aufgaben 1–7 je 1 Punkt (bei Mehrfachauswahl nur ganz richtig), Aufgabe 8 bis
2 Punkte. Maximum 9.

## Zuordnung zu Lernzielen

| Nr. | Lernziel (Kapitel 7) | Bloom-Stufe |
|---|---|---|
| 1 | Flexbox/Grid einschalten | Erinnern |
| 2 | Haupt- und Querachse bei Flexbox | Verstehen |
| 3 | Spalten mit Grid festlegen | Anwenden |
| 4 | Spaltenbreiten mit `fr` berechnen | Anwenden |
| 5 | Media Queries und Mobile first | Verstehen |
| 6 | Flexbox oder Grid wählen | Analysieren |
| 7 | Fehler im Layout-Code finden | Analysieren |
| 8 | Layout selbst schreiben | Anwenden |

---

## Form A

Code: ______

**A1.** Welche Deklaration macht ein Element zum Flex-Container?
- ☐ `flex: container;`
- ☐ `display: flex;`
- ☐ `position: flex;`
- ☐ `layout: flexbox;`
- ☐ weiß ich nicht

**A2.** Ein Container hat `display: flex;` und `flex-direction: row;`. In welche Richtung wirkt `align-items: center;`?
- ☐ waagerecht (die Elemente rücken in die Mitte der Zeile)
- ☐ senkrecht (die Elemente werden in der Höhe des Containers mittig ausgerichtet)
- ☐ in beide Richtungen
- ☐ gar nicht, `align-items` gilt nur für Grid
- ☐ weiß ich nicht

**A3.** Ein Grid-Container soll **drei gleich breite Spalten** haben. Welche Zeile passt?
- ☐ `grid-columns: 3;`
- ☐ `grid-template-columns: repeat(3, 1fr);`
- ☐ `columns: 3 equal;`
- ☐ `flex: 3;`
- ☐ weiß ich nicht

**A4.** Ein Grid-Container ist **700px** breit und hat `grid-template-columns: 200px 1fr;` und `gap: 20px;`. Wie breit ist die zweite Spalte?
- ☐ 500px
- ☐ 480px
- ☐ 350px
- ☐ 680px
- ☐ weiß ich nicht

**A5.** Gegeben ist dieses CSS:
```css
.liste { display: block; }
@media (min-width: 768px) {
  .liste { display: flex; }
}
```
Wie werden die Elemente von `.liste` auf einem **500px** breiten Handy angezeigt?
- ☐ nebeneinander, weil Flexbox gilt
- ☐ untereinander, weil die Media Query erst ab 768px gilt
- ☐ gar nicht
- ☐ das hängt vom Browser ab
- ☐ weiß ich nicht

**A6.** Du baust eine **Bildergalerie**, deren Bilder in Zeilen *und* Spalten angeordnet sind und sich der Bildschirmbreite anpassen. Was passt am besten?
- ☐ Flexbox, weil es für eine Richtung gedacht ist
- ☐ Grid, weil es Zeilen und Spalten gleichzeitig steuert
- ☐ Tabellen (`<table>`)
- ☐ `float: left;`
- ☐ weiß ich nicht

**A7.** Die Karten sollen in drei Spalten stehen, stehen aber **untereinander**:
```css
.karten {
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}
```
Was fehlt?
- ☐ `display: grid;`
- ☐ `flex-wrap: wrap;`
- ☐ `width: 100%;`
- ☐ `grid-rows: auto;`
- ☐ weiß ich nicht

**A8.** Schreibe das CSS für `.menue`: Die Links darin sollen **nebeneinander** stehen, mit **16px Abstand** zueinander und **senkrecht mittig** ausgerichtet sein.
```css
.menue {



}
```

---

## Form B

Code: ______

**B1.** Welche Deklaration macht ein Element zum Grid-Container?
- ☐ `grid: on;`
- ☐ `position: grid;`
- ☐ `display: grid;`
- ☐ `layout: grid;`
- ☐ weiß ich nicht

**B2.** Ein Container hat `display: flex;` und `flex-direction: column;`. In welche Richtung wirkt `justify-content: center;`?
- ☐ waagerecht
- ☐ senkrecht (entlang der Spalte)
- ☐ in beide Richtungen
- ☐ gar nicht, bei `column` ist `justify-content` wirkungslos
- ☐ weiß ich nicht

**B3.** Ein Grid-Container soll **zwei Spalten** haben, die **linke doppelt so breit** wie die rechte. Welche Zeile passt?
- ☐ `grid-template-columns: 2fr 1fr;`
- ☐ `grid-template-columns: 2 1;`
- ☐ `grid-columns: 200% 100%;`
- ☐ `flex: 2 1;`
- ☐ weiß ich nicht

**B4.** Ein Grid-Container ist **800px** breit und hat `grid-template-columns: 1fr 3fr;` ohne `gap`. Wie breit sind die Spalten?
- ☐ 400px und 400px
- ☐ 266px und 533px
- ☐ 200px und 600px
- ☐ 100px und 300px
- ☐ weiß ich nicht

**B5.** Gegeben ist dieses CSS:
```css
.nav { display: flex; }
@media (max-width: 599px) {
  .nav { flex-direction: column; }
}
```
Wie werden die Elemente von `.nav` auf einem **400px** breiten Handy angezeigt?
- ☐ nebeneinander, weil `display: flex` gilt
- ☐ untereinander, weil die Media Query bis 599px gilt
- ☐ gar nicht
- ☐ das hängt vom Browser ab
- ☐ weiß ich nicht

**B6.** Du baust eine **Kopfzeile**: Logo links, Menü rechts, alles in **einer** Zeile. Was passt am besten?
- ☐ Flexbox, weil es Elemente in einer Richtung verteilt
- ☐ Grid mit 12 Spalten
- ☐ Tabellen (`<table>`)
- ☐ `position: absolute;` für beide Elemente
- ☐ weiß ich nicht

**B7.** Titel und Button sollen an den Rand verteilt in einer Zeile stehen, stehen aber **untereinander am linken Rand**:
```css
.kopf {
  justify-content: space-between;
  align-items: center;
}
```
Was fehlt?
- ☐ `display: flex;`
- ☐ `text-align: justify;`
- ☐ `width: 100%;`
- ☐ `flex-wrap: nowrap;`
- ☐ weiß ich nicht

**B8.** Schreibe das CSS für `.galerie`: ein **Raster mit zwei gleich breiten Spalten** und **12px Abstand** zwischen den Bildern.
```css
.galerie {



}
```

---

## Lösungen (nur für die Testleitung)

| Nr. | Form A | Form B |
|---|---|---|
| 1 | `display: flex;` | `display: grid;` |
| 2 | senkrecht | senkrecht (entlang der Spalte) |
| 3 | `repeat(3, 1fr)` | `2fr 1fr` |
| 4 | 480px (700 − 200 − 20) | 200px und 600px |
| 5 | untereinander | untereinander |
| 6 | Grid | Flexbox |
| 7 | `display: grid;` | `display: flex;` |

**Aufgabe 8, Bewertung (0–2 Punkte)**

Form A, Musterlösung:
```css
.menue { display: flex; gap: 16px; align-items: center; }
```
Form B, Musterlösung:
```css
.galerie { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
/* gleichwertig: repeat(2, 1fr) */
```

| Punkte | Kriterium |
|---|---|
| 2 | Layout-Modus (`display`) und beide Anforderungen richtig; kleine Tippfehler egal |
| 1 | Layout-Modus richtig und eine Anforderung richtig, oder alles richtig gemeint, aber mit falschem Eigenschaftsnamen (z. B. `grid-columns`) |
| 0 | Layout-Modus fehlt oder falsch |

Gleichwertige Lösungen zählen (z. B. `margin` statt `gap` bei A8 → 1 Punkt, weil der Abstand
dann auch am Rand entsteht).

## Auswertung
- Punkte Vor (V) und Nach (N) pro Person, Maximum M = 9
- normierter Gewinn: g = (N − V) / (M − V); bei V = M nicht definiert (Person aus der Gewinn-Auswertung nehmen, aber berichten)
- Für die Gleichwertigkeitsprüfung: Mittelwert der Formen A und B im Vortest vergleichen (Hinweis, keine Kalibrierung)
