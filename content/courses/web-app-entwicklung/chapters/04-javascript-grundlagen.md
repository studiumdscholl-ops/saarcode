---
title: JavaScript-Grundlagen
summary: Mit JavaScript reagiert deine Seite auf Klicks und Eingaben. Der erste Schritt zur Web-App.
duration: 45
status: draft
objectives:
  - Du kennst Variablen, Funktionen und Bedingungen in JavaScript.
  - Du kannst Elemente der Seite auswählen und verändern (DOM).
  - Du kannst auf Ereignisse wie Klicks reagieren.
---

## JavaScript einbinden

JavaScript bindest du am Ende des `<body>` oder mit `defer` im `<head>` ein:

```html
<script src="app.js" defer></script>
```

Zum Ausprobieren eignet sich auch die **Konsole** in den Entwicklertools (`F12` → *Konsole*).

## Variablen, Funktionen, Bedingungen

```js
const name = "Alex";      // const: Wert ändert sich nicht
let punkte = 0;             // let: Wert darf sich ändern

function begruessen(person) {
  return `Hallo ${person}!`;
}

punkte = punkte + 10;

if (punkte >= 10) {
  console.log(begruessen(name), "Du hast Level 1 erreicht.");
} else {
  console.log("Weiter so!");
}
```

- `const` und `let` speichern Werte.
- **Funktionen** fassen Schritte zusammen, die du mehrfach brauchst.
- **Bedingungen** (`if`/`else`) treffen Entscheidungen.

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

1. `querySelector` sucht ein Element mit einem CSS-Selektor.
2. `addEventListener` wartet auf ein **Ereignis** (hier: Klick).
3. Die Funktion verändert dann den Text.

Genau so funktioniert der Button „Kapitel abschließen“ in dieser App, nur mit etwas mehr Komfort.

## Daten im Browser speichern

Mit `localStorage` merkt sich der Browser Werte, auch nach dem Neuladen:

```js
localStorage.setItem("punkte", "10");
const gespeichert = localStorage.getItem("punkte"); // "10"
```

Gespeichert wird nur auf **diesem** Gerät und in **diesem** Browser. Für Daten, die überall verfügbar sein sollen, braucht es später eine Datenbank.

## Selbst ausprobieren

Baue einen Klickzähler:

1. Eine Überschrift zeigt `0`.
2. Ein Button erhöht die Zahl bei jedem Klick um 1.
3. Bonus: Speichere den Wert in `localStorage`, damit er nach dem Neuladen erhalten bleibt.

## Mit KI bauen

Lass die KI erklären statt nur liefern:

```
Ich lerne JavaScript. Gib mir NICHT die fertige Lösung, sondern Schritt für
Schritt Hinweise, wie ich einen Klickzähler mit localStorage baue.
Warte nach jedem Schritt auf meinen Code und gib mir Feedback.
```

So nutzt du KI wie einen Tutor, und genau so arbeitet später auch der KI-Tutor dieser App.

## Zusammenfassung

- JavaScript bringt **Verhalten** in die Seite.
- Mit `const`/`let`, Funktionen und Bedingungen steuerst du den Ablauf.
- Über das **DOM** liest und veränderst du die Seite, über **Events** reagierst du auf Nutzer.
- `localStorage` speichert einfache Daten im Browser.
