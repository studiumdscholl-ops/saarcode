---
title: Daten im Browser speichern
summary: Deine App vergisst nichts mehr. Du speicherst Listen als JSON im localStorage und kennst die Grenzen dieser Lösung. Die Lernkarten-App, Teil 2.
duration: 55
status: draft
objectives:
  - Du speicherst und lädst ganze Datenstrukturen mit localStorage und JSON.
  - Du baust das Speichern sauber in das Muster „Zustand → render()“ ein.
  - Du fängst Fehler beim Laden ab und kennst Speicher-Schlüssel mit Version.
  - Du kennst die Grenzen von localStorage und die Alternativen.
---

## Warum die App alles vergisst

Alle Variablen deines Programms liegen im **Arbeitsspeicher** des Browser-Tabs. Lädst du die Seite neu, startet das Programm von vorn: Das Array `karten` hat wieder seinen Anfangswert. Für eine Lern-App ist das untragbar.

Der Browser bietet mehrere Speicher, die ein Neuladen überleben. Der einfachste ist **`localStorage`**, den du aus Kapitel 4 schon kennst.

## localStorage speichert nur Text

```js
localStorage.setItem("name", "Alex");
localStorage.getItem("name");      // "Alex"
localStorage.getItem("gibtsnicht"); // null
localStorage.removeItem("name");
```

Das Problem: `localStorage` kann nur **Strings** speichern. Gibst du ein Array hinein, wird daraus ein unbrauchbarer Text:

```js
localStorage.setItem("karten", [{ frage: "A" }]);
localStorage.getItem("karten");   // "[object Object]"  ← Daten verloren!
```

Die Lösung kennst du aus Kapitel 8: **JSON**.

```js
// Speichern: Objekt → Text
localStorage.setItem("karten", JSON.stringify(karten));

// Laden: Text → Objekt
const gespeichert = JSON.parse(localStorage.getItem("karten"));
```

```frage
{
  "id": "json-speichern",
  "type": "gap",
  "question": "Ergänze den Code zum Speichern und Laden eines Arrays.",
  "text": "Speichern: localStorage.setItem(\"karten\", JSON.{{stringify}}(karten)). Laden: const karten = JSON.{{parse}}(localStorage.getItem(\"karten\")).",
  "explanation": "`JSON.stringify` macht aus Daten Text, `JSON.parse` macht aus Text wieder Daten."
}
```

## Robust laden

Beim **ersten** Besuch gibt es noch keine gespeicherten Daten, `getItem` liefert `null`. Außerdem können die Daten kaputt sein, etwa weil jemand in den Entwicklertools herumgespielt hat oder eine alte Version deiner App ein anderes Format gespeichert hat. Deshalb lädt man immer mit **Standardwert** und **Fehlerbehandlung**:

```js
const SPEICHER_SCHLUESSEL = "lernkarten.v1";

function laden() {
  try {
    const text = localStorage.getItem(SPEICHER_SCHLUESSEL);
    return text ? JSON.parse(text) : [];
  } catch (fehler) {
    console.warn("Gespeicherte Daten unlesbar, starte leer.", fehler);
    return [];
  }
}

function speichern(karten) {
  localStorage.setItem(SPEICHER_SCHLUESSEL, JSON.stringify(karten));
}
```

- `try { … } catch (fehler) { … }` fängt Fehler ab, statt das Programm abstürzen zu lassen. `JSON.parse` wirft einen Fehler bei ungültigem Text.
- Die **Version** im Schlüssel (`.v1`) hilft später: Änderst du das Datenformat, nimmst du `.v2` und kannst alte Daten gezielt umwandeln.
- Ein **Präfix** (`lernkarten.`) verhindert Kollisionen mit anderen Daten derselben Website. Saarcode speichert deinen Fortschritt übrigens genauso, unter Schlüsseln wie `webwerkstatt.progress.v1`. Schau mal in den Entwicklertools unter *Anwendung* → *Lokaler Speicher* nach.

## Speichern im render()-Muster

Wann speicherst du? Am saubersten an **einer** Stelle: immer dann, wenn sich der Zustand geändert hat. Eine bewährte Lösung ist eine kleine Funktion, über die jede Änderung läuft:

```js
let karten = laden();

function aendern(neueKarten) {
  karten = neueKarten;
  speichern(karten);
  render();
}

// Ereignisse rufen nur noch aendern() auf:
aendern([...karten, { id: Date.now(), frage, gelernt: false }]);
aendern(karten.filter((k) => k.id !== id));
```

So kann keine Änderung „vergessen“ werden zu speichern.

## Die Lernkarten-App, Teil 2

Die App aus Kapitel 9 bekommt jetzt ein Gedächtnis und einen **Lernmodus**: Karten haben eine Antwort, die man aufdecken kann. Leg Karten an, markiere welche als gelernt und klick dann auf **Neu ausführen**: Alles ist noch da. Unter der Vorschau siehst du, was im Speicher liegt.

```live
---
title: Lernkarten-App, Teil 2 (mit Speichern)
height: 420
---
=== html ===
<main class="app">
  <h1>Meine Lernkarten</h1>
  <section class="lernen" aria-label="Lernmodus">
    <p id="stand" aria-live="polite"></p>
    <button id="karte" class="karte"></button>
    <div class="zeile">
      <button id="kann">Kann ich</button>
      <button id="nochmal">Nochmal</button>
    </div>
  </section>
  <form id="neu">
    <h2>Neue Karte</h2>
    <label>Frage <input name="frage" required></label>
    <label>Antwort <input name="antwort" required></label>
    <button>Anlegen</button>
  </form>
  <button id="reset" type="button">Alles zurücksetzen</button>
</main>
=== css ===
.app { max-width: 460px; }
.karte {
  width: 100%; min-height: 90px; font-size: 1.1rem;
  border: 2px solid #00434e; border-radius: 12px; background: white; cursor: pointer;
}
.karte.offen { background: #fdeee9; border-color: #d24324; }
.zeile { display: flex; gap: 6px; margin: 8px 0 16px; }
.zeile button { flex: 1; padding: 6px; }
form { display: grid; gap: 6px; }
form h2 { margin: 0; font-size: 1.1rem; }
#reset { margin-top: 12px; }
=== js ===
const SCHLUESSEL = "lernkarten.v1";
const BEISPIELE = [
  { id: 1, frage: "Was speichert localStorage?", antwort: "Nur Strings", gelernt: false },
  { id: 2, frage: "Text → Objekt?", antwort: "JSON.parse", gelernt: false },
];

// ---------- Speicher ----------
function laden() {
  try {
    const text = localStorage.getItem(SCHLUESSEL);
    return text ? JSON.parse(text) : BEISPIELE;
  } catch {
    return BEISPIELE;
  }
}
function speichern() {
  localStorage.setItem(SCHLUESSEL, JSON.stringify(karten));
}

// ---------- Zustand ----------
let karten = laden();
let aktuelleId = null;
let offen = false;

function aendern(neueKarten) {
  karten = neueKarten;
  speichern();
  render();
}

function naechsteKarte() {
  const offene = karten.filter((k) => !k.gelernt && k.id !== aktuelleId);
  const kandidaten = offene.length ? offene : karten.filter((k) => !k.gelernt);
  aktuelleId = kandidaten.length ? kandidaten[Math.floor(Math.random() * kandidaten.length)].id : null;
  offen = false;
}

// ---------- Darstellung ----------
function render() {
  const karte = karten.find((k) => k.id === aktuelleId);
  const el = document.querySelector("#karte");
  el.textContent = karte ? (offen ? karte.antwort : karte.frage) : "Alles gelernt! 🎉";
  el.classList.toggle("offen", offen);
  const gelernt = karten.filter((k) => k.gelernt).length;
  document.querySelector("#stand").textContent = `${gelernt} von ${karten.length} Karten gelernt`;
}

// ---------- Ereignisse ----------
document.querySelector("#karte").addEventListener("click", () => {
  offen = !offen;
  render();
});
document.querySelector("#kann").addEventListener("click", () => {
  const id = aktuelleId;
  naechsteKarte();
  aendern(karten.map((k) => (k.id === id ? { ...k, gelernt: true } : k)));
});
document.querySelector("#nochmal").addEventListener("click", () => {
  naechsteKarte();
  render();
});
document.querySelector("#neu").addEventListener("submit", (event) => {
  event.preventDefault();
  const daten = new FormData(event.target);
  event.target.reset();
  aendern([...karten, {
    id: Date.now(),
    frage: daten.get("frage").trim(),
    antwort: daten.get("antwort").trim(),
    gelernt: false,
  }]);
  if (aktuelleId === null) { naechsteKarte(); render(); }
});
document.querySelector("#reset").addEventListener("click", () => {
  localStorage.removeItem(SCHLUESSEL);
  karten = BEISPIELE;
  naechsteKarte();
  render();
});

naechsteKarte();
render();
```

## Grenzen von localStorage

`localStorage` ist bequem, hat aber klare Grenzen:

| Grenze | Folge |
|---|---|
| nur auf **diesem Gerät** und in **diesem Browser** | Am Handy siehst du deine Laptop-Karten nicht. |
| etwa **5 MB** pro Website | für Texte reichlich, für Bilder zu wenig |
| nur **Strings**, synchron | große Datenmengen bremsen die Seite |
| jeder Code auf der Seite kann ihn lesen | **keine Passwörter oder Tokens** speichern (XSS!) |
| Nutzer können ihn löschen (Browserdaten löschen, privater Modus) | nie die einzige Kopie wichtiger Daten |

Alternativen im Browser:

- **`sessionStorage`**: gleiche Bedienung, aber nur bis der Tab geschlossen wird. Gut für Zwischenstände, z. B. ein halb ausgefülltes Formular.
- **Cookies**: kleine Werte, die bei **jeder Anfrage an den Server mitgeschickt** werden. Gedacht für Anmeldungen und Sitzungen (Kapitel 14).
- **IndexedDB**: eine echte Datenbank im Browser für große Datenmengen, auch offline. Mächtig, aber komplizierter.

Und für Daten, die auf allen Geräten verfügbar sein und mit anderen geteilt werden sollen, brauchst du einen **Server mit Datenbank** (Kapitel 14). Saarcode macht es übrigens genauso: Heute liegt dein Fortschritt im Browser, später in einer Datenbank.

> **Datenschutz:** Auch Daten im Browser können personenbezogen sein. Speichere nur, was du wirklich brauchst, und erkläre in deiner App, was gespeichert wird.

## Übung: Notizzettel, der sich alles merkt

```uebung
---
id: notizen-speichern
lernziel: 1
title: Notizen dauerhaft speichern
height: 230
aufgabe: |
  Die Notiz-App kann schon Notizen anzeigen und hinzufügen, vergisst aber alles beim Neuladen. Ergänze:

  1. `speichern()` schreibt das Array `notizen` als JSON unter dem Schlüssel `notizen.v1` in den `localStorage`.
  2. `laden()` liest es wieder ein. Gibt es noch nichts (`null`) oder ist der Inhalt kaputt, liefert sie ein **leeres Array**.
  3. Nach jedem Hinzufügen wird gespeichert.
  4. Beim Start wird `notizen` mit `laden()` befüllt.

  Probiere es aus: Notiz anlegen, dann **Neu ausführen**. Die Notiz muss bleiben.
hinweise:
  - "Speichern: `localStorage.setItem(\"notizen.v1\", JSON.stringify(notizen));`"
  - "Laden mit `try { … } catch { return []; }` und `text ? JSON.parse(text) : []`."
  - "Im Submit-Handler nach `notizen.push(…)` die Funktion `speichern()` aufrufen."
pruefungen:
  - text: "`laden()` liefert `[]`, wenn nichts gespeichert ist."
    test: |
      localStorage.removeItem("notizen.v1");
      const r = laden();
      return Array.isArray(r) && r.length === 0;
  - text: "`laden()` liefert `[]` bei kaputtem Inhalt (statt abzustürzen)."
    test: |
      localStorage.setItem("notizen.v1", "{kaputt");
      const r = laden();
      localStorage.removeItem("notizen.v1");
      return Array.isArray(r) && r.length === 0;
  - text: Hinzufügen speichert die Notizen als JSON-Array.
    test: |
      localStorage.removeItem("notizen.v1");
      document.querySelector("#text").value = "Prüfung am Freitag";
      document.querySelector("#neu").requestSubmit();
      const gespeichert = JSON.parse(localStorage.getItem("notizen.v1"));
      return Array.isArray(gespeichert) && gespeichert.includes("Prüfung am Freitag");
  - text: "`laden()` liest gespeicherte Notizen wieder ein."
    test: |
      localStorage.setItem("notizen.v1", JSON.stringify(["A", "B"]));
      const r = laden();
      return Array.isArray(r) && r.length === 2 && r[1] === "B";
---
=== html ===
<form id="neu">
  <label for="text">Notiz</label>
  <input id="text" required>
  <button>Speichern</button>
</form>
<ul id="liste"></ul>
=== js ===
const SCHLUESSEL = "notizen.v1";

function laden() {
  // …
  return [];
}

function speichern() {
  // …
}

let notizen = [];

function render() {
  const liste = document.querySelector("#liste");
  liste.replaceChildren();
  for (const n of notizen) {
    const li = document.createElement("li");
    li.textContent = n;
    liste.append(li);
  }
}

document.querySelector("#neu").addEventListener("submit", (event) => {
  event.preventDefault();
  const feld = document.querySelector("#text");
  notizen.push(feld.value.trim());
  feld.value = "";
  render();
});

render();
=== loesung js ===
const SCHLUESSEL = "notizen.v1";

function laden() {
  try {
    const text = localStorage.getItem(SCHLUESSEL);
    return text ? JSON.parse(text) : [];
  } catch {
    return [];
  }
}

function speichern() {
  localStorage.setItem(SCHLUESSEL, JSON.stringify(notizen));
}

let notizen = laden();

function render() {
  const liste = document.querySelector("#liste");
  liste.replaceChildren();
  for (const n of notizen) {
    const li = document.createElement("li");
    li.textContent = n;
    liste.append(li);
  }
}

document.querySelector("#neu").addEventListener("submit", (event) => {
  event.preventDefault();
  const feld = document.querySelector("#text");
  notizen.push(feld.value.trim());
  feld.value = "";
  speichern();
  render();
});

render();
```

## Mit KI bauen

```
Meine Lernkarten-App speichert ihre Karten als JSON in localStorage unter
"lernkarten.v1" (Format: Array von { id, frage, antwort, gelernt }).
Ich möchte ein neues Feld "kategorie" einführen. Schreibe eine Ladefunktion,
die alte v1-Daten in ein v2-Format umwandelt (Kategorie "Allgemein") und
unter "lernkarten.v2" speichert. Erkläre, warum man so vorgeht.
```

Dieses Vorgehen heißt **Migration**. Es begegnet dir bei jeder Datenbank wieder.

## Zusammenfassung

- Variablen leben nur im Arbeitsspeicher. **`localStorage`** überlebt das Neuladen.
- `localStorage` speichert nur Strings: Daten mit `JSON.stringify` speichern, mit `JSON.parse` laden.
- Laden immer mit **Standardwert** und `try`/`catch`. Schlüssel mit Präfix und **Version** (`lernkarten.v1`).
- Speichern an **einer** Stelle, z. B. in einer Funktion `aendern()`, die auch `render()` aufruft.
- Grenzen: nur ein Gerät, ca. 5 MB, für jeden Code lesbar (keine Geheimnisse). Alternativen: `sessionStorage`, Cookies, IndexedDB, Server-Datenbank.
