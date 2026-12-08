---
title: "JavaScript: Arrays, Objekte und Schleifen"
summary: Web-Apps verarbeiten Daten. Du lernst, sie in Listen und Objekten zu speichern, zu durchlaufen, zu filtern und umzuformen.
duration: 70
status: draft
objectives:
  - Du speicherst Daten in Arrays und Objekten und greifst darauf zu.
  - Du durchläufst Listen mit Schleifen.
  - Du nutzt die Array-Methoden map, filter, find und reduce.
  - Du kennst das Datenformat JSON.
---

## Daten sind das Herz jeder App

Eine Lernkarten-App hat Karten, Moodle hat Kurse und Teilnehmende, ein Online-Shop hat Produkte. Bevor etwas auf dem Bildschirm erscheint, liegt es als **Daten** im Programm. Die zwei wichtigsten Strukturen dafür sind **Arrays** (Listen) und **Objekte** (Datensätze).

## Arrays: geordnete Listen

```js
const sprachen = ["HTML", "CSS", "JavaScript"];

sprachen[0];          // "HTML" (Zählung beginnt bei 0!)
sprachen[2];          // "JavaScript"
sprachen.length;      // 3
sprachen[sprachen.length - 1]; // letztes Element: "JavaScript"

sprachen.push("SQL"); // hinten anhängen → 4 Elemente
sprachen.includes("CSS"); // true
sprachen.indexOf("CSS");  // 1
```

Auch wenn das Array mit `const` angelegt ist, kannst du seinen **Inhalt** ändern. `const` verhindert nur, dass die Variable auf ein **anderes** Array zeigt.

## Objekte: Datensätze mit Namen

Ein Objekt fasst zusammengehörige Werte unter **Schlüsseln** (Eigenschaften) zusammen:

```js
const karte = {
  id: 1,
  frage: "Was bedeutet CSS?",
  antwort: "Cascading Style Sheets",
  gelernt: false,
};

karte.frage;            // "Was bedeutet CSS?"
karte["antwort"];       // gleiche Schreibweise mit Klammern
karte.gelernt = true;   // Wert ändern
karte.kategorie = "CSS"; // neue Eigenschaft hinzufügen
```

Objekte können auch Funktionen enthalten, dann heißen sie **Methoden**. Du kennst schon welche: `console.log` ist die Methode `log` des Objekts `console`.

## Arrays aus Objekten

Die typische Form von App-Daten ist eine **Liste von Objekten**:

```js
const karten = [
  { id: 1, frage: "Was bedeutet HTML?", kategorie: "HTML", gelernt: true },
  { id: 2, frage: "Was macht `gap`?", kategorie: "CSS", gelernt: false },
  { id: 3, frage: "Was ist das DOM?", kategorie: "JS", gelernt: false },
];

karten[1].frage;   // "Was macht `gap`?"
karten.length;     // 3
```

Genau so sehen Daten aus, die später aus einer Datenbank oder von einem Server kommen.

## Schleifen

Eine Schleife wiederholt Code, zum Beispiel für jedes Element einer Liste. Die moderne und lesbarste Variante ist `for … of`:

```js
for (const karte of karten) {
  console.log(karte.frage);
}
```

Die klassische Zählschleife brauchst du, wenn du den **Index** brauchst oder eine Anzahl von Wiederholungen:

```js
for (let i = 0; i < 3; i++) {
  console.log(`Runde ${i + 1}`);
}
```

Sie hat drei Teile: Start (`let i = 0`), Bedingung (`i < 3`) und Schritt (`i++`). Achtung vor **Endlosschleifen**: Wird die Bedingung nie falsch, hängt der Browser.

Für Objekte gibt es `Object.keys(obj)`, `Object.values(obj)` und `Object.entries(obj)`, die Schlüssel, Werte oder Paare als Array liefern.

## Array-Methoden: map, filter, find, reduce

Statt Schleifen von Hand zu schreiben, nutzen Profis die eingebauten **Array-Methoden**. Sie bekommen eine Funktion übergeben, die für jedes Element aufgerufen wird:

| Methode | Liefert | Beispiel |
|---|---|---|
| `filter` | neues Array mit den Elementen, für die die Funktion `true` liefert | offene Karten |
| `map` | neues Array, jedes Element umgeformt | nur die Fragen |
| `find` | das **erste** passende Element (oder `undefined`) | Karte mit `id` 2 |
| `some` / `every` | `true`/`false`: passt mindestens eins / passen alle? | Sind alle gelernt? |
| `reduce` | **einen** Wert aus allen Elementen | Summe, Zählung |
| `sort` | sortiert das Array (verändert es!) | nach Frage sortieren |
| `forEach` | nichts, führt nur etwas aus | Ausgabe |

```js
const offen = karten.filter((k) => !k.gelernt);        // Karten 2 und 3
const fragen = karten.map((k) => k.frage);             // ["Was bedeutet HTML?", …]
const karte2 = karten.find((k) => k.id === 2);         // { id: 2, … }
const alleGelernt = karten.every((k) => k.gelernt);    // false
const anzahlGelernt = karten.reduce((summe, k) => summe + (k.gelernt ? 1 : 0), 0); // 1
```

Methoden lassen sich **verketten**:

```js
const offeneFragen = karten
  .filter((k) => !k.gelernt)
  .map((k) => k.frage.toUpperCase());
```

`filter` und `map` **verändern das ursprüngliche Array nicht**, sie liefern ein neues. Das macht Code vorhersagbar und ist die Grundlage moderner Frameworks wie React (Kapitel 13).

Spiel damit. Die Ergebnisse erscheinen in der Konsole:

```live
---
title: Array-Methoden ausprobieren
height: 80
---
=== js ===
const karten = [
  { id: 1, frage: "Was bedeutet HTML?", kategorie: "HTML", gelernt: true },
  { id: 2, frage: "Was macht gap?", kategorie: "CSS", gelernt: false },
  { id: 3, frage: "Was ist das DOM?", kategorie: "JS", gelernt: false },
  { id: 4, frage: "Was ist ein Selektor?", kategorie: "CSS", gelernt: true },
];

console.log("Offen:", karten.filter((k) => !k.gelernt).map((k) => k.frage));
console.log("CSS-Karten:", karten.filter((k) => k.kategorie === "CSS").length);
console.log("Karte 3:", karten.find((k) => k.id === 3));
console.log("Gelernt:", karten.reduce((n, k) => n + (k.gelernt ? 1 : 0), 0), "von", karten.length);

// Kategorien zählen: { HTML: 1, CSS: 2, JS: 1 }
const proKategorie = karten.reduce((zaehler, k) => {
  zaehler[k.kategorie] = (zaehler[k.kategorie] ?? 0) + 1;
  return zaehler;
}, {});
console.log("Pro Kategorie:", proKategorie);
```

```frage
{
  "id": "filter-map",
  "type": "code",
  "question": "Was steht in `ergebnis`?",
  "code": "const zahlen = [1, 2, 3, 4, 5];\nconst ergebnis = zahlen\n  .filter((z) => z % 2 === 1)\n  .map((z) => z * 10);",
  "language": "js",
  "options": [
    { "text": "`[10, 30, 50]`", "correct": true },
    { "text": "`[20, 40]`" },
    { "text": "`[10, 20, 30, 40, 50]`" },
    { "text": "`90`" }
  ],
  "explanation": "`filter` behält die ungeraden Zahlen 1, 3, 5 (Rest 1 bei Division durch 2), `map` multipliziert jede mit 10."
}
```

## Moderne Kurzschreibweisen

Diese Schreibweisen siehst du in fast jedem aktuellen Code, auch in KI-generiertem:

```js
// Destrukturierung: Werte aus Objekten und Arrays herausziehen
const { frage, antwort } = karte;
const [erste, zweite] = karten;

// Spread: Arrays und Objekte kopieren und erweitern
const mehrKarten = [...karten, { id: 5, frage: "Neu?" }];
const geaendert = { ...karte, gelernt: true };   // Kopie mit geändertem Wert

// Optional Chaining und Standardwert
const kat = karte.kategorie?.toUpperCase() ?? "OHNE";
```

- `?.` greift nur zu, wenn der Wert davor nicht `null` oder `undefined` ist, sonst kommt `undefined` heraus statt eines Fehlers.
- `??` liefert den rechten Wert, wenn der linke `null` oder `undefined` ist.

## JSON: Daten als Text

**JSON** (*JavaScript Object Notation*) ist das Standardformat, um Daten zu speichern und zwischen Programmen auszutauschen. Es sieht aus wie JavaScript-Objekte, mit strengeren Regeln: Schlüssel und Strings immer in **doppelten Anführungszeichen**, keine Kommentare, kein Komma nach dem letzten Element, keine Funktionen.

```json
[
  { "id": 1, "frage": "Was bedeutet HTML?", "gelernt": true },
  { "id": 2, "frage": "Was macht gap?", "gelernt": false }
]
```

JavaScript wandelt in beide Richtungen um:

```js
const text = JSON.stringify(karten);   // Objekt → Text
const daten = JSON.parse(text);        // Text → Objekt
```

Du brauchst das gleich zweimal: um Listen in `localStorage` zu speichern (Kapitel 10) und um Daten vom Server zu lesen (Kapitel 11). Übrigens: Die Quizfragen dieser App liegen auch als JSON-Dateien vor.

## Übung: Lernstatistik

```uebung
---
id: lernstatistik
lernziel: 3
title: Statistik für die Lernkarten
height: 90
aufgabe: |
  Gegeben ist ein Array `karten`. Schreibe drei Funktionen, **ohne** das Array zu verändern:

  1. `offeneKarten(karten)` gibt ein Array der Karten zurück, die **nicht** gelernt sind.
  2. `fragenListe(karten)` gibt ein Array nur mit den **Fragen** (Strings) zurück.
  3. `fortschritt(karten)` gibt den Anteil gelernter Karten in **Prozent** zurück, gerundet auf eine ganze Zahl (`Math.round`). Bei einem leeren Array: `0`.

  Teste deine Funktionen mit `console.log`.
hinweise:
  - "`filter` mit einer Bedingung: `karten.filter((k) => !k.gelernt)`"
  - "`map` formt um: `karten.map((k) => k.frage)`"
  - "Prozent: Anzahl gelernt geteilt durch `karten.length`, mal 100. Prüfe vorher `if (karten.length === 0) return 0;`"
pruefungen:
  - text: "`offeneKarten` liefert nur die nicht gelernten Karten."
    test: |
      const r = offeneKarten(karten);
      return Array.isArray(r) && r.length === 2 && r.every(k => !k.gelernt);
  - text: "`fragenListe` liefert die Fragen als Strings."
    test: |
      return JSON.stringify(fragenListe(karten)) === JSON.stringify(karten.map(k => k.frage));
  - text: "`fortschritt` liefert `60` für 3 von 5 gelernten Karten."
    test: |
      return fortschritt(karten) === 60;
  - text: "`fortschritt([])` liefert `0` und rundet richtig (1 von 3 → 33)."
    test: |
      return fortschritt([]) === 0 && fortschritt([{ gelernt: true }, { gelernt: false }, { gelernt: false }]) === 33;
  - text: Das ursprüngliche Array bleibt unverändert.
    test: |
      const kopie = JSON.stringify(karten);
      offeneKarten(karten); fragenListe(karten); fortschritt(karten);
      return JSON.stringify(karten) === kopie && karten.length === 5;
---
=== js ===
const karten = [
  { frage: "Was bedeutet HTML?", gelernt: true },
  { frage: "Was macht gap?", gelernt: false },
  { frage: "Was ist das DOM?", gelernt: true },
  { frage: "Was liefert filter?", gelernt: false },
  { frage: "Was ist JSON?", gelernt: true },
];

function offeneKarten(karten) {
  // …
}

function fragenListe(karten) {
  // …
}

function fortschritt(karten) {
  // …
}

console.log(offeneKarten(karten));
console.log(fragenListe(karten));
console.log(fortschritt(karten));
=== loesung js ===
const karten = [
  { frage: "Was bedeutet HTML?", gelernt: true },
  { frage: "Was macht gap?", gelernt: false },
  { frage: "Was ist das DOM?", gelernt: true },
  { frage: "Was liefert filter?", gelernt: false },
  { frage: "Was ist JSON?", gelernt: true },
];

function offeneKarten(karten) {
  return karten.filter((k) => !k.gelernt);
}

function fragenListe(karten) {
  return karten.map((k) => k.frage);
}

function fortschritt(karten) {
  if (karten.length === 0) return 0;
  const gelernt = karten.filter((k) => k.gelernt).length;
  return Math.round((gelernt / karten.length) * 100);
}

console.log(offeneKarten(karten));
console.log(fragenListe(karten));
console.log(fortschritt(karten));
```

## Mit KI bauen

Array-Methoden sind ein Bereich, in dem KI sehr hilfreich ist, gerade für knifflige `reduce`-Ausdrücke. Bitte aber um eine Erklärung mit Zwischenschritten:

```
Ich habe ein Array von Lernkarten-Objekten mit den Feldern frage, kategorie
und gelernt. Schreibe eine Funktion, die pro Kategorie zählt, wie viele Karten
gelernt sind. Nutze reduce und erkläre an einem Beispiel mit 3 Karten Schritt
für Schritt, welchen Wert der Akkumulator nach jedem Durchlauf hat.
```

## Zusammenfassung

- **Arrays** sind geordnete Listen (Index ab 0), **Objekte** fassen Werte unter Namen zusammen. App-Daten sind meist **Arrays aus Objekten**.
- `for … of` durchläuft Listen, die Zählschleife `for (let i = 0; …)` zählt.
- `filter`, `map`, `find`, `some`/`every` und `reduce` ersetzen viele Schleifen und verändern das Original nicht.
- Destrukturierung, Spread (`...`), `?.` und `??` sind moderne Kurzschreibweisen.
- **JSON** ist Daten als Text: `JSON.stringify` und `JSON.parse` wandeln um.
