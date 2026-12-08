---
title: Dynamische Oberflächen mit dem DOM
summary: Du erzeugst Listen aus Daten, reagierst auf Klicks in langen Listen und lernst das wichtigste Muster jeder Web-App, Zustand und Darstellung. Die Lernkarten-App, Teil 1.
duration: 75
status: draft
objectives:
  - Du erzeugst, änderst und entfernst Elemente mit JavaScript.
  - Du baust Oberflächen aus Daten nach dem Muster „Zustand → render()“.
  - Du nutzt Event-Delegation und data-Attribute.
  - Du vermeidest die Sicherheitslücke XSS bei Nutzereingaben.
---

## Von festen Seiten zu Oberflächen aus Daten

Bisher hast du einzelne Elemente verändert: einen Text, eine Klasse. In einer echten App ist die Oberfläche aber ein **Abbild von Daten**. Die Liste der Lernkarten auf dem Bildschirm ist nichts anderes als das Array `karten`, in HTML übersetzt. Kommt eine Karte dazu, muss ein Listeneintrag dazukommen. Wird eine gelöscht, verschwindet er.

In diesem Kapitel baust du dafür das Fundament der **Lernkarten-App**: eine Liste, in der man Karten anlegen, als gelernt markieren, filtern und löschen kann.

## Elemente erzeugen

```js
const li = document.createElement("li");   // neues Element, noch unsichtbar
li.textContent = "Was bedeutet HTML?";
li.classList.add("karte");
li.dataset.id = "1";                        // wird zu data-id="1"

document.querySelector("#liste").append(li); // jetzt ist es auf der Seite
```

| Methode | Wirkung |
|---|---|
| `document.createElement("li")` | neues Element erzeugen |
| `eltern.append(kind)` | als letztes Kind einfügen |
| `eltern.prepend(kind)` | als erstes Kind einfügen |
| `element.remove()` | Element entfernen |
| `eltern.replaceChildren()` | alle Kinder entfernen (oder ersetzen) |
| `element.closest(".karte")` | nächstes passendes Elternelement finden (oder sich selbst) |

## textContent oder innerHTML?

Mit `innerHTML` kannst du HTML als Text hineinschreiben. Das ist bequem, aber **gefährlich**, sobald Nutzereingaben im Spiel sind:

```js
const eingabe = '<img src="x" onerror="alert(\'gehackt\')">';

element.textContent = eingabe;   // sicher: wird als Text angezeigt
element.innerHTML = eingabe;     // gefährlich: der Browser führt den Code aus!
```

Diese Sicherheitslücke heißt **XSS** (*Cross-Site Scripting*): Jemand schleust über eine Eingabe Code ein, der dann im Browser anderer Nutzer läuft und zum Beispiel deren Sitzung stiehlt. XSS gehört seit Jahren zu den häufigsten Lücken im Web.

> **Regel:** Alles, was von Nutzern oder von außen kommt, setzt du mit `textContent` (oder `createElement`) ein. `innerHTML` nur mit festem, eigenem HTML ohne eingesetzte Werte.

Probier es aus: Gib in das Feld `<b>fett</b>` ein und beobachte beide Ausgaben.

```live
---
title: textContent und innerHTML im Vergleich
height: 170
---
=== html ===
<label>Eingabe <input id="ein" value="<b>fett</b>"></label>
<p>textContent: <span id="a"></span></p>
<p>innerHTML: <span id="b"></span></p>
=== js ===
const ein = document.querySelector("#ein");
function zeigen() {
  document.querySelector("#a").textContent = ein.value;
  document.querySelector("#b").innerHTML = ein.value; // nur zur Demo!
}
ein.addEventListener("input", zeigen);
zeigen();
```

## Das wichtigste Muster: Zustand und render()

Anfänger ändern bei jedem Klick einzelne Stellen im DOM. Bei kleinen Seiten geht das, bei Apps entsteht schnell Chaos: Die Anzeige und die Daten passen nicht mehr zusammen. Profis trennen deshalb strikt:

1. Der **Zustand** (*state*): die Daten, z. B. das Array `karten` und der aktuelle Filter.
2. Eine Funktion **`render()`**, die aus dem Zustand die **komplette** Oberfläche neu aufbaut.
3. **Ereignisse** ändern nur den Zustand und rufen danach `render()` auf.

```
 Klick ──► Zustand ändern ──► render() ──► Oberfläche
   ▲                                          │
   └──────────────────────────────────────────┘
```

So ist die Oberfläche immer ein exaktes Abbild der Daten. Genau dieses Prinzip steckt hinter React, Vue und anderen Frameworks (Kapitel 13), die den Schritt `render()` nur besonders effizient erledigen.

```js
// 1. Zustand
let karten = [
  { id: 1, frage: "Was bedeutet HTML?", gelernt: false },
];

// 2. Darstellung
function render() {
  const liste = document.querySelector("#liste");
  liste.replaceChildren();               // alles leeren
  for (const karte of karten) {
    const li = document.createElement("li");
    li.textContent = karte.frage;
    liste.append(li);
  }
}

// 3. Ereignis: Zustand ändern, dann render()
function karteHinzufuegen(frage) {
  karten.push({ id: Date.now(), frage, gelernt: false });
  render();
}

render();
```

## Event-Delegation

Wenn jede Karte einen „Löschen“-Button hat, könntest du an jeden einzelnen einen Event-Listener hängen. Weil `render()` die Buttons aber ständig neu erzeugt, ist das umständlich. Eleganter ist **Event-Delegation**: Ein einziger Listener am Elternelement fängt alle Klicks ab, denn Ereignisse „blubbern“ im DOM nach oben (*Bubbling*).

```js
liste.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-aktion]");
  if (!button) return;                          // Klick war nicht auf einem Button
  const id = Number(button.closest("li").dataset.id);
  if (button.dataset.aktion === "loeschen") {
    karten = karten.filter((k) => k.id !== id);
  }
  render();
});
```

- `event.target` ist das Element, das tatsächlich angeklickt wurde.
- `closest(…)` sucht von dort nach oben das passende Element.
- **data-Attribute** (`data-id`, `data-aktion`) speichern Informationen direkt am Element. In JavaScript liest du sie über `element.dataset`.

```frage
{
  "id": "delegation",
  "type": "single",
  "question": "Warum funktioniert ein einziger Klick-Listener an der `<ul>` auch für Buttons, die später durch `render()` neu erzeugt werden?",
  "options": [
    { "text": "Weil Klick-Ereignisse vom Button nach oben zu den Elternelementen weitergereicht werden (Bubbling).", "correct": true },
    { "text": "Weil `render()` die Listener automatisch kopiert." },
    { "text": "Weil Buttons immer zur `<ul>` gehören." },
    { "text": "Es funktioniert nicht, jeder Button braucht einen eigenen Listener." }
  ],
  "explanation": "Ein Ereignis wird erst am Ziel ausgelöst und steigt dann durch alle Elternelemente auf. Der Listener an der Liste bleibt bestehen, auch wenn ihre Kinder ausgetauscht werden."
}
```

## Die Lernkarten-App, Teil 1

Hier läuft alles zusammen: Formular aus Kapitel 6, Array-Methoden aus Kapitel 8, Zustand und `render()`. Leg Karten an, hake sie ab, filtere und lösche. Lies danach den Code im Reiter **JavaScript** Abschnitt für Abschnitt.

```live
---
title: Lernkarten-App, Teil 1
height: 400
---
=== html ===
<main class="app">
  <h1>Meine Lernkarten</h1>
  <form id="neu">
    <label for="frage">Neue Frage</label>
    <div class="zeile">
      <input id="frage" name="frage" required placeholder="z. B. Was ist das DOM?">
      <button>Anlegen</button>
    </div>
  </form>
  <div class="filter" role="group" aria-label="Filter">
    <button data-filter="alle">Alle</button>
    <button data-filter="offen">Offen</button>
    <button data-filter="gelernt">Gelernt</button>
  </div>
  <p id="stand" aria-live="polite"></p>
  <ul id="liste"></ul>
</main>
=== css ===
.app { max-width: 480px; }
.zeile { display: flex; gap: 6px; }
.zeile input { flex: 1; padding: 6px; }
.filter { display: flex; gap: 6px; margin: 12px 0 4px; }
.filter button[aria-pressed="true"] { background: #00434e; color: white; }
#liste { list-style: none; padding: 0; }
#liste li {
  display: flex; align-items: center; gap: 8px;
  padding: 8px; border-bottom: 1px solid #dee2e6;
}
#liste li span { flex: 1; }
#liste li.gelernt span { text-decoration: line-through; color: #5f6870; }
=== js ===
// ---------- 1. Zustand ----------
let karten = [
  { id: 1, frage: "Was bedeutet HTML?", gelernt: true },
  { id: 2, frage: "Was macht justify-content?", gelernt: false },
  { id: 3, frage: "Was liefert filter()?", gelernt: false },
];
let filter = "alle";

// ---------- 2. Darstellung ----------
const liste = document.querySelector("#liste");

function sichtbareKarten() {
  if (filter === "offen") return karten.filter((k) => !k.gelernt);
  if (filter === "gelernt") return karten.filter((k) => k.gelernt);
  return karten;
}

function render() {
  liste.replaceChildren();
  for (const karte of sichtbareKarten()) {
    const li = document.createElement("li");
    li.dataset.id = karte.id;
    li.classList.toggle("gelernt", karte.gelernt);

    const haken = document.createElement("input");
    haken.type = "checkbox";
    haken.checked = karte.gelernt;
    haken.dataset.aktion = "umschalten";
    haken.setAttribute("aria-label", "gelernt");

    const text = document.createElement("span");
    text.textContent = karte.frage; // sicher gegen XSS

    const loeschen = document.createElement("button");
    loeschen.textContent = "Löschen";
    loeschen.dataset.aktion = "loeschen";

    li.append(haken, text, loeschen);
    liste.append(li);
  }
  const gelernt = karten.filter((k) => k.gelernt).length;
  document.querySelector("#stand").textContent = `${gelernt} von ${karten.length} gelernt`;
  for (const b of document.querySelectorAll("[data-filter]")) {
    b.setAttribute("aria-pressed", b.dataset.filter === filter);
  }
}

// ---------- 3. Ereignisse ----------
document.querySelector("#neu").addEventListener("submit", (event) => {
  event.preventDefault();
  const feld = document.querySelector("#frage");
  karten.push({ id: Date.now(), frage: feld.value.trim(), gelernt: false });
  feld.value = "";
  render();
});

liste.addEventListener("click", (event) => {
  const el = event.target.closest("[data-aktion]");
  if (!el) return;
  const id = Number(el.closest("li").dataset.id);
  if (el.dataset.aktion === "loeschen") {
    karten = karten.filter((k) => k.id !== id);
  } else {
    karten = karten.map((k) => (k.id === id ? { ...k, gelernt: !k.gelernt } : k));
  }
  render();
});

document.querySelector(".filter").addEventListener("click", (event) => {
  const b = event.target.closest("[data-filter]");
  if (!b) return;
  filter = b.dataset.filter;
  render();
});

render();
```

Lädst du die Vorschau neu („Neu ausführen“), sind deine Karten weg: Der Zustand lebt nur im Arbeitsspeicher. Das lösen wir im nächsten Kapitel.

## Übung: Einkaufsliste nach dem render()-Muster

```uebung
---
id: render-liste
lernziel: 2
title: Liste aus Daten rendern
height: 230
aufgabe: |
  Vervollständige die Funktion `render()`, sodass sie für **jeden** Eintrag im Array `eintraege` ein `<li>` in der Liste `#liste` erzeugt:

  1. Das `<li>` enthält den Text des Eintrags (mit `textContent`, nicht `innerHTML`).
  2. Jedes `<li>` hat einen Button mit dem Text `Entfernen`.
  3. Ein Klick auf `Entfernen` löscht genau diesen Eintrag aus dem **Array** und ruft `render()` erneut auf.
  4. Das Formular fügt neue Einträge hinzu (ist schon fertig).

  Nutze Event-Delegation: **ein** Listener an `#liste`.
hinweise:
  - "Leere zuerst die Liste: `liste.replaceChildren();`, dann `eintraege.forEach((text, index) => { … })`."
  - "Merke dir die Position am Element: `li.dataset.index = index;`"
  - "Im Listener: `const li = event.target.closest(\"li\");` und dann `eintraege.splice(Number(li.dataset.index), 1); render();`"
pruefungen:
  - text: Für jeden Eintrag gibt es ein `<li>`.
    test: |
      return document.querySelectorAll("#liste li").length === eintraege.length && eintraege.length === 3;
  - text: Jedes `<li>` hat einen Button `Entfernen`.
    test: |
      return [...document.querySelectorAll("#liste li")].every(li => [...li.querySelectorAll("button")].some(b => b.textContent.trim() === "Entfernen"));
  - text: Eingaben werden als Text angezeigt, nicht als HTML.
    test: |
      eintraege.push("<b>fett</b>");
      render();
      const ok = [...document.querySelectorAll("#liste li")].some(li => li.textContent.includes("<b>fett</b>")) && !document.querySelector("#liste b");
      eintraege.pop();
      render();
      return ok;
  - text: Entfernen löscht genau den richtigen Eintrag aus Array und Liste.
    test: |
      const zweites = document.querySelectorAll("#liste li")[1];
      [...zweites.querySelectorAll("button")].find(b => b.textContent.trim() === "Entfernen").click();
      const texte = [...document.querySelectorAll("#liste li")].map(li => li.textContent);
      return eintraege.length === 2 && eintraege[1] === "Laptop laden" && texte.length === 2 && texte[1].includes("Laptop laden");
---
=== html ===
<form id="neu">
  <label for="text">Was brauchst du?</label>
  <input id="text" required>
  <button>Hinzufügen</button>
</form>
<ul id="liste"></ul>
=== js ===
const eintraege = ["Skript drucken", "Kaffee", "Laptop laden"];
const liste = document.querySelector("#liste");

function render() {
  // Hier die Liste aus dem Array bauen
}

// Entfernen per Event-Delegation


document.querySelector("#neu").addEventListener("submit", (event) => {
  event.preventDefault();
  const feld = document.querySelector("#text");
  eintraege.push(feld.value.trim());
  feld.value = "";
  render();
});

render();
=== loesung js ===
const eintraege = ["Skript drucken", "Kaffee", "Laptop laden"];
const liste = document.querySelector("#liste");

function render() {
  liste.replaceChildren();
  eintraege.forEach((text, index) => {
    const li = document.createElement("li");
    li.dataset.index = index;
    li.textContent = text + " ";
    const button = document.createElement("button");
    button.textContent = "Entfernen";
    li.append(button);
    liste.append(li);
  });
}

liste.addEventListener("click", (event) => {
  if (!event.target.closest("button")) return;
  const li = event.target.closest("li");
  eintraege.splice(Number(li.dataset.index), 1);
  render();
});

document.querySelector("#neu").addEventListener("submit", (event) => {
  event.preventDefault();
  const feld = document.querySelector("#text");
  eintraege.push(feld.value.trim());
  feld.value = "";
  render();
});

render();
```

## Mit KI bauen

Bitte die KI, das Muster ausdrücklich einzuhalten. Sonst bekommst du oft Code, der überall im DOM herumschreibt:

```
Erweitere meine Lernkarten-App (Code unten) um eine Suche: Ein Eingabefeld
filtert die Liste live nach dem Fragetext. Halte dich an das Muster
"Zustand → render()": Die Suche ist Teil des Zustands, nur render() fasst das
DOM an. Verwende textContent statt innerHTML. Zeige nur die geänderten Stellen.
```

## Zusammenfassung

- Mit `createElement`, `append` und `remove` baust du Oberflächen dynamisch.
- Nutzereingaben immer mit `textContent` einsetzen, nie mit `innerHTML`, sonst droht **XSS**.
- Muster jeder App: **Zustand** (Daten) → **`render()`** (Oberfläche) ← **Ereignisse** ändern nur den Zustand.
- **Event-Delegation:** ein Listener am Elternelement, `event.target.closest(…)` findet das geklickte Element. Dank **Bubbling** klappt das auch für neu erzeugte Elemente.
- **data-Attribute** (`data-id`) verbinden Elemente mit Daten, gelesen über `dataset`.
