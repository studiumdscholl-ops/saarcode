---
title: Komponenten und Frameworks am Beispiel React
summary: Große Apps baut man aus Komponenten. Du verstehst die Ideen hinter React und Next.js und erkennst sie in deinem eigenen Code wieder.
duration: 70
status: draft
objectives:
  - Du erklärst, welche Probleme Frameworks wie React lösen.
  - Du verstehst Komponenten, Props und State.
  - Du liest und schreibst einfache JSX-Komponenten.
  - Du ordnest Next.js, Vite und Co. ein und weißt, wann sich ein Framework lohnt.
---

## Warum Frameworks?

Deine Lernkarten-App aus Kapitel 10 hat rund 100 Zeilen JavaScript. Stell dir vor, sie wächst auf 50 Seiten, mit Anmeldung, Gruppen, Chat und Statistiken. Dann tauchen Probleme auf:

- `render()` baut **alles** neu, auch wenn sich nur ein Haken geändert hat. Das wird langsam, und Eingabefelder verlieren dabei den Fokus.
- Code für ähnliche Dinge (eine Karte hier, eine Karte dort) wird kopiert statt wiederverwendet.
- Viele Personen arbeiten am selben Code und brauchen klare Regeln.

**Frameworks** und Bibliotheken wie **React**, Vue, Svelte oder Angular lösen diese Probleme mit denselben Ideen, die du schon kennst. React ist die am weitesten verbreitete, deshalb lernst du die Ideen hier an React. Auch Saarcode ist mit React (über Next.js) gebaut.

## Idee 1: Komponenten

Eine **Komponente** ist ein wiederverwendbarer Baustein der Oberfläche: ein Button, eine Lernkarte, eine Kopfzeile, eine ganze Seite. Technisch ist sie eine **Funktion, die beschreibt, wie ein Teil der Oberfläche aussieht**.

Das Prinzip funktioniert sogar ohne Framework. Hier ist jede Karte eine Funktion, die ein Element erzeugt:

```live
---
title: Komponenten-Idee ohne Framework
height: 260
---
=== html ===
<div id="app"></div>
=== css ===
.karte { border: 2px solid #00434e; border-radius: 10px; padding: 8px 12px; margin: 6px 0; }
.karte.gelernt { border-color: #357a32; background: #e7f3e6; }
.kopf { color: #00434e; }
=== js ===
// Eine "Komponente": bekommt Daten (props), liefert Oberfläche
function Karte(props) {
  const el = document.createElement("article");
  el.className = props.gelernt ? "karte gelernt" : "karte";
  el.textContent = (props.gelernt ? "✓ " : "") + props.frage;
  return el;
}

function Kopf(props) {
  const h = document.createElement("h2");
  h.className = "kopf";
  h.textContent = `${props.titel} (${props.anzahl})`;
  return h;
}

// Komponenten setzen sich zu größeren Komponenten zusammen
function KartenListe(props) {
  const wrapper = document.createElement("section");
  wrapper.append(Kopf({ titel: "Meine Karten", anzahl: props.karten.length }));
  for (const k of props.karten) wrapper.append(Karte(k));
  return wrapper;
}

const karten = [
  { frage: "Was ist eine Komponente?", gelernt: true },
  { frage: "Was sind Props?", gelernt: false },
  { frage: "Was ist State?", gelernt: false },
];
document.querySelector("#app").append(KartenListe({ karten }));
```

## Idee 2: JSX

Mit `createElement` zu arbeiten, ist mühsam. React erlaubt deshalb **JSX**: HTML-ähnliche Schreibweise direkt im JavaScript. Dieselbe Karte in React:

```jsx
function Karte({ frage, gelernt }) {
  return (
    <article className={gelernt ? "karte gelernt" : "karte"}>
      {gelernt && "✓ "}
      {frage}
    </article>
  );
}

function KartenListe({ karten }) {
  return (
    <section>
      <h2>Meine Karten ({karten.length})</h2>
      {karten.map((k) => (
        <Karte key={k.id} frage={k.frage} gelernt={k.gelernt} />
      ))}
    </section>
  );
}
```

Was dir auffallen sollte:

- Komponenten-Namen beginnen mit **Großbuchstaben** (`Karte`), damit React sie von HTML-Elementen unterscheidet.
- In `{ … }` steht **JavaScript**: Variablen, Bedingungen (`gelernt && …`), Listen mit `map`.
- `class` heißt in JSX `className`, weil `class` in JavaScript ein reserviertes Wort ist.
- Bei Listen braucht jedes Element einen eindeutigen **`key`**, damit React Elemente beim Aktualisieren wiedererkennt.
- JSX ist kein gültiges JavaScript. Ein **Build-Werkzeug** übersetzt es vor dem Ausliefern in normale Funktionsaufrufe.
- Texte setzt React automatisch sicher ein (wie `textContent`), XSS durch einfache Ausgaben ist damit ausgeschlossen.

## Idee 3: Props

**Props** (*properties*) sind die Eingaben einer Komponente, wie Parameter einer Funktion. Sie fließen immer **von oben nach unten**: Die Elternkomponente gibt sie an die Kinder weiter. Eine Komponente verändert ihre Props nie selbst.

```jsx
<Karte frage="Was sind Props?" gelernt={false} />
```

## Idee 4: State und automatisches Rendern

**State** ist der Zustand einer Komponente, also das, was du bisher in `let`-Variablen gehalten hast. In React legst du ihn mit dem Hook `useState` an:

```jsx
import { useState } from "react";

function Zaehler() {
  const [anzahl, setAnzahl] = useState(0);   // Wert und Änderungsfunktion
  return (
    <button onClick={() => setAnzahl(anzahl + 1)}>
      {anzahl} Klicks
    </button>
  );
}
```

Der entscheidende Unterschied zu deinem Code: Du rufst **nie selbst `render()` auf**. Sobald du `setAnzahl` aufrufst, rendert React die Komponente neu und aktualisiert im DOM **nur das, was sich wirklich geändert hat**. Das Muster „Zustand → Darstellung“ aus Kapitel 9 ist hier eingebaut.

```
    Kapitel 9 (selbst gebaut)        React
    ─────────────────────────        ─────────────────────
    let karten = […]                 const [karten, setKarten] = useState([…])
    karten = neu; render();          setKarten(neu)
    function render() {…}            die Komponente selbst (JSX)
    addEventListener("click", …)     onClick={…}
```

Wichtig: State wird **nicht verändert, sondern ersetzt**. Statt `karten.push(neu)` schreibst du `setKarten([...karten, neu])`. Genau dafür hast du in Kapitel 8 Spread und `map`/`filter` gelernt.

```frage
{
  "id": "react-state",
  "type": "single",
  "question": "In einer React-Komponente ist `const [karten, setKarten] = useState([])`. Wie fügst du richtig eine Karte hinzu?",
  "options": [
    { "text": "`setKarten([...karten, neueKarte])`", "correct": true },
    { "text": "`karten.push(neueKarte)`" },
    { "text": "`karten = [...karten, neueKarte]`" },
    { "text": "`karten.push(neueKarte); render();`" }
  ],
  "explanation": "React bemerkt Änderungen nur über die Setter-Funktion. Sie bekommt ein **neues** Array. `push` verändert das alte Array, ohne dass React neu rendert."
}
```

## Die Lernkarte als React-Komponente

So sähe der Lernmodus aus Kapitel 10 in React aus. Lies ihn und vergleiche ihn mit deiner Version:

```jsx
import { useState } from "react";

export function Lernkarte({ karte, onGelernt, onNochmal }) {
  const [offen, setOffen] = useState(false);

  return (
    <div>
      <button className={offen ? "karte offen" : "karte"} onClick={() => setOffen(!offen)}>
        {offen ? karte.antwort : karte.frage}
      </button>
      <div className="zeile">
        <button onClick={() => { setOffen(false); onGelernt(karte.id); }}>Kann ich</button>
        <button onClick={() => { setOffen(false); onNochmal(); }}>Nochmal</button>
      </div>
    </div>
  );
}
```

Die Komponente weiß nichts davon, wo die Karten gespeichert werden. Sie bekommt eine Karte und zwei **Funktionen als Props** (`onGelernt`, `onNochmal`) und meldet damit nach oben, was passiert ist. So bleiben Komponenten klein und wiederverwendbar.

## Effekte

Manches gehört nicht zur Darstellung: Daten laden, in `localStorage` schreiben, einen Timer starten. Dafür gibt es in React `useEffect`:

```jsx
useEffect(() => {
  localStorage.setItem("lernkarten.v1", JSON.stringify(karten));
}, [karten]);   // läuft jedes Mal, wenn sich karten ändert
```

Faustregel: Wenn sich etwas aus vorhandenen Daten **berechnen** lässt (z. B. „3 von 5 gelernt“), brauchst du keinen Effekt und keinen eigenen State, sondern rechnest es beim Rendern aus.

## Das Ökosystem einordnen

| Werkzeug | Wofür |
|---|---|
| **React** | Bibliothek für Komponenten, State und Rendern |
| **Next.js** | Framework auf Basis von React: Seiten und Routing über Ordner, Server-Code, Rendern auf dem Server, Optimierungen. Saarcode nutzt Next.js. |
| **Vite** | schnelles Build-Werkzeug und Entwicklungsserver, z. B. für reine React-Apps |
| **npm** | Paketmanager: installiert Bibliotheken (`npm install react`), Liste in `package.json` |
| **TypeScript** | JavaScript mit Typen. Fehler wie „Zahl statt Text“ fallen schon beim Schreiben auf. |

Ein neues Next.js-Projekt startest du mit:

```bash
npx create-next-app@latest lernkarten
cd lernkarten
npm run dev      # Entwicklungsserver auf http://localhost:3000
```

### Brauche ich ein Framework?

- **Nein** für eine Visitenkarten-Website, ein kleines Tool oder zum Lernen. Reines HTML, CSS und JavaScript sind schneller, einfacher und haben keine Abhängigkeiten.
- **Ja**, sobald die App viele Ansichten, viel Zustand und mehrere Entwickler hat. Dann sparen Komponenten und automatisches Rendern viel Zeit und Fehler.

Und: Wer die Grundlagen aus den Kapiteln 2 bis 11 verstanden hat, lernt jedes Framework schnell. Frameworks wechseln, HTML, CSS und JavaScript bleiben.

## Übung: Eine Komponente schreiben

```uebung
---
id: komponente-fortschritt
lernziel: 3
title: Komponente für den Fortschrittsbalken
height: 200
aufgabe: |
  Schreibe eine Komponente nach der Idee von oben (ohne Framework): die Funktion `Fortschritt(props)`.

  1. Sie bekommt `props.gelernt` und `props.gesamt` (Zahlen) und **gibt ein Element zurück**, hängt aber selbst nichts an die Seite.
  2. Das Element hat die Klasse `fortschritt` und enthält den Text `3 von 5 gelernt` (mit den jeweiligen Zahlen).
  3. Es enthält ein `<progress>`-Element mit `value` = gelernt und `max` = gesamt.
  4. Ist alles gelernt (`gelernt === gesamt` und `gesamt > 0`), hat das äußere Element zusätzlich die Klasse `fertig`.
hinweise:
  - "Gerüst: `function Fortschritt({ gelernt, gesamt }) { const el = document.createElement(\"div\"); …; return el; }`"
  - "Ein Fortschrittsbalken: `const p = document.createElement(\"progress\"); p.value = gelernt; p.max = gesamt;`"
  - "Text und Balken anhängen: `el.append(text, p)` (Text z. B. als `<span>` mit `textContent`)."
pruefungen:
  - text: "`Fortschritt` gibt ein Element mit der Klasse `fortschritt` zurück."
    test: |
      const el = Fortschritt({ gelernt: 3, gesamt: 5 });
      return el instanceof HTMLElement && el.classList.contains("fortschritt");
  - text: "Der Text lautet `3 von 5 gelernt`."
    test: |
      return Fortschritt({ gelernt: 3, gesamt: 5 }).textContent.includes("3 von 5 gelernt");
  - text: "Ein `<progress>` hat `value` 3 und `max` 5."
    test: |
      const p = Fortschritt({ gelernt: 3, gesamt: 5 }).querySelector("progress");
      return !!p && p.value === 3 && p.max === 5;
  - text: "Die Klasse `fertig` gibt es nur, wenn alles gelernt ist."
    test: |
      return Fortschritt({ gelernt: 5, gesamt: 5 }).classList.contains("fertig")
        && !Fortschritt({ gelernt: 4, gesamt: 5 }).classList.contains("fertig")
        && !Fortschritt({ gelernt: 0, gesamt: 0 }).classList.contains("fertig");
  - text: Die Funktion verändert die Seite nicht selbst.
    test: |
      const vorher = document.body.innerHTML;
      Fortschritt({ gelernt: 1, gesamt: 2 });
      return document.body.innerHTML === vorher;
---
=== html ===
<div id="app"></div>
=== css ===
.fortschritt { display: flex; gap: 8px; align-items: center; }
.fertig { color: #357a32; font-weight: bold; }
=== js ===
function Fortschritt(props) {
  // Element bauen und zurückgeben
}

const app = document.querySelector("#app");
app.append(Fortschritt({ gelernt: 3, gesamt: 5 }));
app.append(Fortschritt({ gelernt: 5, gesamt: 5 }));
=== loesung js ===
function Fortschritt({ gelernt, gesamt }) {
  const el = document.createElement("div");
  el.classList.add("fortschritt");
  if (gesamt > 0 && gelernt === gesamt) el.classList.add("fertig");

  const text = document.createElement("span");
  text.textContent = `${gelernt} von ${gesamt} gelernt`;

  const balken = document.createElement("progress");
  balken.value = gelernt;
  balken.max = gesamt;

  el.append(text, balken);
  return el;
}

const app = document.querySelector("#app");
app.append(Fortschritt({ gelernt: 3, gesamt: 5 }));
app.append(Fortschritt({ gelernt: 5, gesamt: 5 }));
```

## Mit KI bauen

KI-Assistenten schreiben sehr gutes React, wenn du die Versionen nennst, denn React und Next.js ändern sich schnell:

```
Ich habe eine Lernkarten-App in reinem JavaScript (Code unten). Übersetze sie
in React-Komponenten (Funktionskomponenten mit Hooks) für ein Next.js-Projekt
mit App Router. Teile sie in sinnvolle Komponenten auf, erkläre die Aufteilung
und markiere, wo vorher render() aufgerufen wurde und was React jetzt übernimmt.
```

Prüfe danach: Nutzt der Code `useState` richtig (neue Arrays statt `push`)? Hat jede Liste einen `key`?

## Zusammenfassung

- Frameworks lösen Probleme großer Apps: effizientes Aktualisieren, Wiederverwendung, Struktur im Team.
- **Komponenten** sind Funktionen, die einen Teil der Oberfläche beschreiben. In React schreibt man sie mit **JSX**.
- **Props** sind Eingaben von oben, **State** (`useState`) ist der eigene Zustand. Ändern nur über die Setter-Funktion mit **neuen** Werten.
- React rendert automatisch neu und ändert im DOM nur, was nötig ist. Das ist dein Muster „Zustand → render()“, eingebaut.
- **Next.js** ist ein Framework auf React-Basis mit Routing und Server-Code. Für kleine Projekte reicht reines JavaScript.
