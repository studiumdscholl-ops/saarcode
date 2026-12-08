---
title: JavaScript-Grundlagen
summary: Mit JavaScript reagiert deine Seite auf Klicks und Eingaben. Der erste Schritt zur Web-App.
duration: 70
status: draft
objectives:
  - Du kennst Variablen, Datentypen, Operatoren, Funktionen und Bedingungen in JavaScript.
  - Du kannst Elemente der Seite auswählen und verändern (DOM).
  - Du kannst auf Ereignisse wie Klicks und Eingaben reagieren.
  - Du nutzt die Konsole, um Fehler zu finden.
---

## Was JavaScript macht

HTML ist das Skelett, CSS die Kleidung, **JavaScript** sind die Muskeln: Es bringt **Verhalten** in die Seite. JavaScript ist eine echte Programmiersprache. Der Browser führt sie Zeile für Zeile aus, sobald die Seite sie lädt.

Typische Aufgaben:

- auf Klicks, Tastendrücke und Eingaben reagieren,
- Inhalte der Seite ändern, ohne neu zu laden,
- Daten vom Server holen und anzeigen,
- Daten im Browser speichern.

## JavaScript einbinden

JavaScript bindest du am Ende des `<body>` oder mit `defer` im `<head>` ein:

```html
<script src="app.js" defer></script>
```

`defer` sorgt dafür, dass das Skript erst läuft, wenn das HTML vollständig gelesen ist. Sonst würde dein Code nach Elementen suchen, die es noch gar nicht gibt.

Zum Ausprobieren eignet sich die **Konsole** in den Entwicklertools (`F12` → *Konsole*). Mit `console.log(…)` gibst du dort Werte aus. Das ist dein wichtigstes Werkzeug, um zu verstehen, was dein Programm gerade tut.

## Variablen

Eine Variable ist ein benannter Speicherplatz für einen Wert:

```js
const name = "Alex";      // const: wird nicht neu zugewiesen
let punkte = 0;           // let: darf sich ändern

punkte = punkte + 10;     // jetzt 10
punkte += 5;              // Kurzform: jetzt 15
```

Faustregel: Nimm immer `const`, außer du weißt, dass sich der Wert ändern muss. Dann `let`. Das ältere `var` solltest du nicht mehr verwenden.

Namen schreibt man in JavaScript üblicherweise in **camelCase**: `anzahlKarten`, `istAngemeldet`.

## Datentypen

| Typ | Beispiel | Bedeutung |
|---|---|---|
| String | `"Hallo"`, `'Hallo'`, `` `Hallo ${name}` `` | Text |
| Number | `42`, `3.14` | Zahl (ganz oder mit Komma, als Punkt geschrieben) |
| Boolean | `true`, `false` | wahr oder falsch |
| `undefined` | `let x;` | „hat noch keinen Wert“ |
| `null` | `let x = null;` | „absichtlich leer“ |
| Array | `[1, 2, 3]` | Liste (Kapitel 8) |
| Object | `{ name: "Alex", alter: 21 }` | Sammlung benannter Werte (Kapitel 8) |

Mit **Template-Strings** in Backticks setzt du Werte bequem in Text ein:

```js
const name = "Alex";
const punkte = 15;
console.log(`${name} hat ${punkte} Punkte.`); // Alex hat 15 Punkte.
```

## Rechnen und vergleichen

```js
10 + 5      // 15
10 - 5      // 5
10 * 5      // 50
10 / 4      // 2.5
10 % 4      // 2 (Rest der Division)
"5" + 1     // "51" (Achtung: Text + Zahl = Text!)
Number("5") + 1  // 6
```

Vergleiche liefern `true` oder `false`:

```js
5 === 5      // true: gleich (Wert UND Typ)
5 === "5"    // false: Zahl ist nicht Text
5 !== 3      // true: ungleich
5 > 3, 5 >= 5, 2 < 1   // true, true, false
```

> **Merke:** Vergleiche immer mit `===` und `!==`. Das ältere `==` wandelt Typen heimlich um (`5 == "5"` ist `true`) und führt zu schwer findbaren Fehlern.

Mehrere Bedingungen verknüpfst du mit `&&` (und), `||` (oder) und `!` (nicht).

```frage
{
  "id": "plus-string",
  "type": "single",
  "question": "Was ergibt `\"3\" + 4` in JavaScript?",
  "options": [
    { "text": "`\"34\"`", "correct": true },
    { "text": "`7`" },
    { "text": "einen Fehler" },
    { "text": "`\"7\"`" }
  ],
  "explanation": "Ist einer der Werte ein String, hängt `+` Text aneinander. Das passiert oft bei Werten aus Eingabefeldern, die immer Text sind."
}
```

## Funktionen

Funktionen fassen Schritte zusammen, die du mehrfach brauchst. Sie nehmen **Parameter** entgegen und geben mit `return` ein Ergebnis zurück:

```js
function begruessen(person) {
  return `Hallo ${person}!`;
}

// gleiche Funktion als Pfeilfunktion (arrow function)
const begruessen2 = (person) => `Hallo ${person}!`;

console.log(begruessen("Alex"));   // Hallo Alex!
```

Pfeilfunktionen begegnen dir sehr oft, vor allem als kurze Funktionen, die man an andere Funktionen übergibt, zum Beispiel bei Klick-Ereignissen.

## Bedingungen

Mit `if` und `else` trifft dein Programm Entscheidungen:

```js
const punkte = 72;

if (punkte >= 90) {
  console.log("Sehr gut");
} else if (punkte >= 50) {
  console.log("Bestanden");
} else {
  console.log("Leider nicht bestanden");
}
```

Probier es aus: Ändere `punkte` und beobachte die Konsole unter der Vorschau.

```live
---
title: Variablen, Funktionen, Bedingungen
height: 90
---
=== js ===
const name = "Alex";
let punkte = 40;
punkte = punkte + 25;

function bewerten(p) {
  if (p >= 90) {
    return "Sehr gut";
  } else if (p >= 50) {
    return "Bestanden";
  }
  return "Nicht bestanden";
}

console.log(`${name} hat ${punkte} Punkte: ${bewerten(punkte)}`);
console.log("Typ von punkte:", typeof punkte);
```

## Das DOM: die Seite als Objekt

Der Browser macht aus deinem HTML einen Baum aus Objekten, das **DOM** (*Document Object Model*). JavaScript kann diesen Baum lesen und verändern:

```html
<p id="status">Noch nichts passiert.</p>
<button id="knopf">Klick mich</button>
```

```js
const status = document.querySelector("#status");
const knopf = document.querySelector("#knopf");

knopf.addEventListener("click", () => {
  status.textContent = "Du hast geklickt!";
});
```

1. `querySelector` sucht das erste Element, auf das ein CSS-Selektor passt. `querySelectorAll` findet alle.
2. `addEventListener` wartet auf ein **Ereignis** (hier: Klick) und ruft dann die Funktion auf.
3. Die Funktion verändert den Text über `textContent`.

Weitere nützliche Eigenschaften und Methoden:

| Code | Wirkung |
|---|---|
| `el.textContent = "…"` | Text setzen |
| `el.classList.add("aktiv")` / `.remove(…)` / `.toggle(…)` | CSS-Klassen ändern |
| `el.style.color = "red"` | einzelne Stile setzen (besser: Klassen) |
| `input.value` | aktueller Inhalt eines Eingabefelds (immer ein String) |
| `el.hidden = true` | Element verstecken |

## Auf Ereignisse reagieren

Häufige Ereignisse sind `click`, `input` (Eingabe ändert sich), `submit` (Formular abgeschickt) und `keydown` (Taste gedrückt). Hier reagiert die Seite auf jede Eingabe:

```live
---
title: Eingaben live verarbeiten
height: 200
---
=== html ===
<label for="name">Wie heißt du?</label>
<input id="name" placeholder="Name eingeben">
<p id="gruss">Hallo, Unbekannte*r!</p>
<button id="farbe">Farbe wechseln</button>
=== css ===
.hervorgehoben { color: #d24324; font-weight: bold; }
=== js ===
const eingabe = document.querySelector("#name");
const gruss = document.querySelector("#gruss");

eingabe.addEventListener("input", () => {
  const name = eingabe.value.trim();
  gruss.textContent = name ? `Hallo, ${name}!` : "Hallo, Unbekannte*r!";
});

document.querySelector("#farbe").addEventListener("click", () => {
  gruss.classList.toggle("hervorgehoben");
});
```

Genau so funktioniert der Button „Kapitel abschließen“ in dieser App, nur mit etwas mehr Komfort.

## Daten im Browser speichern

Mit `localStorage` merkt sich der Browser Werte, auch nach dem Neuladen:

```js
localStorage.setItem("punkte", "10");
const gespeichert = localStorage.getItem("punkte"); // "10" (immer ein String!)
const zahl = Number(gespeichert);                   // 10
```

Gespeichert wird nur auf **diesem** Gerät und in **diesem** Browser. Für Daten, die überall verfügbar sein sollen, braucht es später eine Datenbank (Kapitel 14). Wie du ganze Listen speicherst, lernst du in Kapitel 10.

## Fehler finden

Fehler gehören zum Programmieren. Wichtig ist, sie lesen zu können. Typische Meldungen in der Konsole:

| Meldung | Bedeutung |
|---|---|
| `ReferenceError: x is not defined` | Variable gibt es nicht (Tippfehler?) |
| `TypeError: Cannot read properties of null` | `querySelector` hat nichts gefunden, das Element ist `null` |
| `TypeError: Assignment to constant variable` | einer `const` wurde ein neuer Wert zugewiesen |
| `SyntaxError: Unexpected token` | Klammer oder Anführungszeichen vergessen |

Die Meldung nennt auch die **Zeile**. Lies sie genau, bevor du etwas änderst. Hier ist ein kaputtes Programm. Findest du die zwei Fehler mit Hilfe der Konsole?

```live
---
title: Fehlersuche
height: 120
---
=== html ===
<p id="ausgabe">…</p>
=== js ===
const ziel = document.querySelector("#ausgabee");
const anzahl = 3;
anzahl = anzahl + 1;
ziel.textContent = `Anzahl: ${anzahl}`;
```

## Übung: Klickzähler

```uebung
---
id: klickzaehler
lernziel: 3
title: Klickzähler
height: 160
aufgabe: |
  Baue einen Klickzähler:

  1. Die Überschrift mit der ID `zahl` zeigt am Anfang `0`.
  2. Jeder Klick auf den Button `#plus` erhöht die Zahl um 1.
  3. Der Button `#reset` setzt sie wieder auf `0`.

  Tipp: Speichere den Zählerstand in einer Variablen mit `let` und schreibe ihn nach jeder Änderung mit `textContent` in die Überschrift.
hinweise:
  - "Hole dir die Elemente mit `document.querySelector(\"#zahl\")` usw. und speichere sie in Konstanten."
  - "Lege `let zaehler = 0;` an. Im Klick-Handler: `zaehler++` (oder `zaehler = zaehler + 1`)."
  - "Danach die Anzeige aktualisieren: `zahl.textContent = zaehler;`"
pruefungen:
  - text: Am Anfang steht `0` in `#zahl`.
    test: |
      return document.querySelector("#zahl").textContent.trim() === "0";
  - text: Ein Klick auf `#plus` zeigt `1`.
    test: |
      document.querySelector("#plus").click();
      return document.querySelector("#zahl").textContent.trim() === "1";
  - text: Zwei weitere Klicks zeigen `3`.
    test: |
      document.querySelector("#plus").click();
      document.querySelector("#plus").click();
      return document.querySelector("#zahl").textContent.trim() === "3";
  - text: "`#reset` setzt auf `0` zurück, danach zählt es wieder ab 1."
    test: |
      document.querySelector("#reset").click();
      const nachReset = document.querySelector("#zahl").textContent.trim();
      document.querySelector("#plus").click();
      return nachReset === "0" && document.querySelector("#zahl").textContent.trim() === "1";
---
=== html ===
<h1 id="zahl">0</h1>
<button id="plus">+1</button>
<button id="reset">Zurücksetzen</button>
=== js ===
// Dein JavaScript

=== loesung js ===
const zahl = document.querySelector("#zahl");
let zaehler = 0;

function anzeigen() {
  zahl.textContent = zaehler;
}

document.querySelector("#plus").addEventListener("click", () => {
  zaehler++;
  anzeigen();
});

document.querySelector("#reset").addEventListener("click", () => {
  zaehler = 0;
  anzeigen();
});
```

Bonus: Speichere den Zählerstand mit `localStorage`, damit er nach „Neu ausführen“ erhalten bleibt. Unter der Vorschau siehst du, was gespeichert ist.

## Mit KI bauen

Lass die KI erklären statt nur liefern:

```
Ich lerne JavaScript. Gib mir NICHT die fertige Lösung, sondern Schritt für
Schritt Hinweise, wie ich einen Klickzähler mit localStorage baue.
Warte nach jedem Schritt auf meinen Code und gib mir Feedback.
```

So nutzt du KI wie einen Tutor, und genau so arbeitet auch der KI-Tutor dieser App.

## Zusammenfassung

- JavaScript bringt **Verhalten** in die Seite.
- `const` (Standard) und `let` (ändert sich) speichern Werte verschiedener **Datentypen**.
- Vergleiche immer mit `===`. Achtung: `+` mit Text hängt Text an.
- **Funktionen** fassen Schritte zusammen, **Bedingungen** (`if`/`else`) treffen Entscheidungen.
- Über das **DOM** liest und veränderst du die Seite, über **Events** reagierst du auf Nutzer.
- `localStorage` speichert einfache Daten im Browser, immer als String.
- Die **Konsole** zeigt Fehler mit Zeilennummer: erst lesen, dann ändern.
