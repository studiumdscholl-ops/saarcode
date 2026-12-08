---
title: Asynchrones JavaScript und APIs
summary: Web-Apps holen Daten von Servern. Du lernst Promises, async/await und fetch und baust Lade- und Fehlerzustände ein.
duration: 70
status: draft
objectives:
  - Du verstehst, warum Anfragen an Server asynchron sind.
  - Du arbeitest mit Promises, async und await.
  - Du holst JSON-Daten mit fetch von einer API und sendest Daten mit POST.
  - Du behandelst Lade- und Fehlerzustände sauber.
---

## Warten, ohne einzufrieren

Eine Anfrage an einen Server dauert: manchmal 50 Millisekunden, im Zugnetz auch mal 5 Sekunden. Würde JavaScript in dieser Zeit einfach warten, wäre die ganze Seite eingefroren: kein Scrollen, kein Klicken.

Deshalb arbeitet JavaScript **asynchron**: Es stößt die Anfrage an, macht mit anderem weiter und reagiert, sobald die Antwort da ist. Du kennst das Prinzip schon von Event-Listenern: „Wenn geklickt wird, dann …“. Bei Anfragen heißt es: „Wenn die Antwort da ist, dann …“.

```live
---
title: Reihenfolge bei asynchronem Code
height: 80
---
=== js ===
console.log("1. Anfrage wird gestartet");

setTimeout(() => {
  console.log("3. Antwort ist da (nach 1 Sekunde)");
}, 1000);

console.log("2. Programm läuft sofort weiter");
```

## Promises

Ein **Promise** („Versprechen“) ist ein Objekt für einen Wert, der **später** kommt. Es hat drei Zustände:

- *pending*: wartet noch,
- *fulfilled*: erfüllt, der Wert ist da,
- *rejected*: abgelehnt, es gab einen Fehler.

Mit `await` wartest du auf ein Promise, ohne die Seite zu blockieren. `await` darf nur in Funktionen stehen, die mit `async` markiert sind (oder ganz oben in Modulen):

```js
function warte(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function ablauf() {
  console.log("Start");
  await warte(1000);          // pausiert nur diese Funktion
  console.log("Eine Sekunde später");
}

ablauf();
console.log("läuft trotzdem sofort weiter");
```

Eine `async`-Funktion gibt selbst immer ein Promise zurück. Fehler fängst du wie gewohnt mit `try`/`catch`.

> Ältere Code-Beispiele nutzen statt `await` die Schreibweise `promise.then(…).catch(…)`. Sie bedeutet dasselbe, ist aber schwerer zu lesen.

## Was ist eine API?

Eine **API** (*Application Programming Interface*) ist eine Schnittstelle, über die Programme miteinander sprechen. Im Web ist damit meist eine **Web-API** gemeint: Ein Server stellt unter bestimmten URLs Daten bereit, in der Regel als **JSON** statt als HTML.

```
GET https://api.open-meteo.com/v1/forecast?latitude=49.23&longitude=6.99&current=temperature_2m
```

liefert zum Beispiel:

```json
{
  "latitude": 49.24,
  "longitude": 7.0,
  "current": { "time": "2026-12-07T10:00", "temperature_2m": 4.3 }
}
```

Die **Dokumentation** einer API beschreibt, welche URLs es gibt, welche Parameter sie verstehen und wie die Antwort aussieht. Sie zu lesen gehört zum Handwerk.

## fetch: Daten holen

Mit `fetch` stellt JavaScript HTTP-Anfragen. Das Muster ist immer gleich:

```js
async function wetterLaden() {
  const antwort = await fetch("https://api.open-meteo.com/v1/forecast?latitude=49.23&longitude=6.99&current=temperature_2m");
  if (!antwort.ok) {
    throw new Error(`HTTP-Fehler ${antwort.status}`);
  }
  const daten = await antwort.json();   // JSON-Text → Objekt
  return daten.current.temperature_2m;
}
```

1. `await fetch(url)` wartet auf die Antwort des Servers.
2. `antwort.ok` ist `true` bei Statuscodes `200–299`. **Wichtig:** `fetch` wirft bei `404` oder `500` **keinen** Fehler, das musst du selbst prüfen.
3. `await antwort.json()` liest den Inhalt und wandelt JSON in JavaScript-Daten um.

Hier fragt die Vorschau das aktuelle Wetter in Saarbrücken ab (dafür ist eine Internetverbindung nötig). Ändere die Koordinaten oder baue absichtlich einen Fehler in die URL ein:

```live
---
title: Wetter in Saarbrücken (echte API)
height: 170
---
=== html ===
<button id="laden">Wetter laden</button>
<p id="ausgabe" aria-live="polite">Noch nichts geladen.</p>
=== js ===
const URL = "https://api.open-meteo.com/v1/forecast?latitude=49.23&longitude=6.99&current=temperature_2m,wind_speed_10m";
const ausgabe = document.querySelector("#ausgabe");

document.querySelector("#laden").addEventListener("click", async () => {
  ausgabe.textContent = "Lade …";
  try {
    const antwort = await fetch(URL);
    if (!antwort.ok) throw new Error(`HTTP-Fehler ${antwort.status}`);
    const daten = await antwort.json();
    console.log(daten);
    const { temperature_2m, wind_speed_10m } = daten.current;
    ausgabe.textContent = `Saarbrücken: ${temperature_2m} °C, Wind ${wind_speed_10m} km/h`;
  } catch (fehler) {
    ausgabe.textContent = "Konnte das Wetter nicht laden. Bist du online?";
    console.error(fehler);
  }
});
```

## Laden, Erfolg, Fehler

Jede Anfrage kann gut oder schlecht ausgehen. Eine gute App zeigt deshalb immer einen von drei **Zuständen**:

| Zustand | Was die Nutzer sehen |
|---|---|
| **Laden** | Hinweis „Lade …“ oder ein Spinner, Button deaktiviert (keine Doppelklicks) |
| **Erfolg** | die Daten |
| **Fehler** | eine verständliche Meldung und am besten „Erneut versuchen“ |

Fehlerquellen sind vielfältig: kein Netz, Server down (`5xx`), falsche URL (`404`), Zugriff verweigert (`401`/`403`), unerwartetes Datenformat. Ein leerer Bildschirm ohne Erklärung ist die schlechteste Antwort.

```frage
{
  "id": "fetch-404",
  "type": "single",
  "question": "`fetch(url)` bekommt vom Server die Antwort `404 Not Found`. Was passiert?",
  "options": [
    { "text": "Das Promise wird erfüllt, aber `antwort.ok` ist `false`. Man muss es selbst prüfen.", "correct": true },
    { "text": "`fetch` wirft automatisch einen Fehler, der `catch`-Block läuft." },
    { "text": "`antwort.json()` liefert `null`." },
    { "text": "Der Browser zeigt eine Fehlerseite an." }
  ],
  "explanation": "`fetch` lehnt nur bei Netzwerkfehlern ab. HTTP-Fehler wie 404 oder 500 sind aus Sicht von `fetch` gültige Antworten. Darum immer `if (!antwort.ok) throw …`."
}
```

## Daten senden mit POST

Zum Speichern auf dem Server schickst du Daten mit, meist als JSON:

```js
const antwort = await fetch("/api/karten", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ frage: "Was ist fetch?", antwort: "Eine Funktion für HTTP-Anfragen" }),
});
const neueKarte = await antwort.json();   // der Server antwortet z. B. mit der gespeicherten Karte inkl. id
```

`PUT`/`PATCH` (ändern) und `DELETE` (löschen) funktionieren genauso. Welche Methoden eine API anbietet, steht in ihrer Doku. In Kapitel 14 baust du so eine API selbst.

## CORS: Warum manche Anfragen scheitern

Ruft deine Seite von `meine-app.de` eine API auf `andere-api.de` auf, ist das eine **Cross-Origin-Anfrage**. Aus Sicherheitsgründen erlaubt der Browser das nur, wenn der fremde Server ausdrücklich zustimmt (mit dem Header `Access-Control-Allow-Origin`). Fehlt die Zustimmung, siehst du in der Konsole einen **CORS-Fehler**.

Das ist kein Fehler in deinem Code, sondern eine Entscheidung des Servers. Lösungen: eine API wählen, die CORS erlaubt, oder die Anfrage über dein **eigenes Backend** leiten. Letzteres ist auch der Weg, wenn eine API einen **geheimen Schlüssel** braucht. Der darf nie ins Frontend, sonst kann ihn jeder in den Entwicklertools lesen. Der KI-Tutor von Saarcode arbeitet genau so: Der Browser fragt den Saarcode-Server, nur der Server kennt den Schlüssel.

## Übung: Lernkarten vom Server laden

```uebung
---
id: karten-laden
lernziel: 4
title: Karten mit fetch laden
height: 220
aufgabe: |
  Ein (simulierter) Server liefert unter `karten.json` ein Array von Lernkarten. Schreibe die Funktion `ladeKarten()`:

  1. Sie zeigt beim Start `Lade …` in `#status`.
  2. Sie holt `karten.json` mit `fetch` und wandelt die Antwort mit `.json()` um.
  3. Für jede Karte erscheint ein `<li>` mit der Frage in `#liste`, und `#status` zeigt `3 Karten geladen`.
  4. Wenn die Antwort nicht `ok` ist, zeigt `#status` einen Text, der das Wort `Fehler` enthält.

  Rufe `ladeKarten()` am Ende auf. Mit dem Schalter im HTML kannst du einen Serverfehler simulieren.
hinweise:
  - "Gerüst: `async function ladeKarten() { statusEl.textContent = \"Lade …\"; try { … } catch (e) { … } }`"
  - "`const antwort = await fetch(\"karten.json\"); if (!antwort.ok) throw new Error(antwort.status);`"
  - "`const karten = await antwort.json();` und dann für jede Karte ein `li` mit `textContent = karte.frage`."
pruefungen:
  - text: Während des Ladens steht `Lade …` in `#status`.
    test: |
      window.serverVerzoegerung = 300;
      ladeKarten();
      await new Promise(r => setTimeout(r, 50));
      const t = document.querySelector("#status").textContent;
      await new Promise(r => setTimeout(r, 400));
      window.serverVerzoegerung = 20;
      return /lade/i.test(t);
  - text: Nach dem Laden gibt es drei `<li>` mit den Fragen.
    test: |
      await new Promise(r => setTimeout(r, 100));
      const li = [...document.querySelectorAll("#liste li")];
      return li.length === 3 && li[0].textContent.includes("Was ist ein Promise?");
  - text: "`#status` zeigt `3 Karten geladen`."
    test: |
      return document.querySelector("#status").textContent.trim() === "3 Karten geladen";
  - text: Bei einem Serverfehler (500) erscheint eine Fehlermeldung.
    test: |
      window.serverFehler = true;
      document.querySelector("#liste").replaceChildren();
      await ladeKarten();
      await new Promise(r => setTimeout(r, 100));
      window.serverFehler = false;
      return /fehler/i.test(document.querySelector("#status").textContent);
---
=== html ===
<p id="status"></p>
<ul id="liste"></ul>
<label><input type="checkbox" onchange="serverFehler = this.checked"> Serverfehler simulieren</label>
<script>
  // Simulierter Server: beantwortet fetch("karten.json"). Nicht verändern.
  window.serverFehler = false;
  window.serverVerzoegerung = 400;
  const echtesFetch = window.fetch;
  window.fetch = (url, opt) => {
    if (!String(url).endsWith("karten.json")) return echtesFetch(url, opt);
    const karten = [
      { id: 1, frage: "Was ist ein Promise?", antwort: "Ein Wert, der später kommt" },
      { id: 2, frage: "Wozu dient await?", antwort: "Auf ein Promise warten" },
      { id: 3, frage: "Wann ist antwort.ok false?", antwort: "Bei Status außerhalb 200–299" },
    ];
    return new Promise((resolve) => setTimeout(() => resolve(
      window.serverFehler
        ? new Response("Interner Fehler", { status: 500 })
        : new Response(JSON.stringify(karten), { status: 200, headers: { "Content-Type": "application/json" } })
    ), window.serverVerzoegerung));
  };
</script>
=== js ===
const statusEl = document.querySelector("#status");
const liste = document.querySelector("#liste");

async function ladeKarten() {
  // …
}

ladeKarten();
=== loesung js ===
const statusEl = document.querySelector("#status");
const liste = document.querySelector("#liste");

async function ladeKarten() {
  statusEl.textContent = "Lade …";
  try {
    const antwort = await fetch("karten.json");
    if (!antwort.ok) throw new Error(`HTTP ${antwort.status}`);
    const karten = await antwort.json();
    liste.replaceChildren();
    for (const karte of karten) {
      const li = document.createElement("li");
      li.textContent = karte.frage;
      liste.append(li);
    }
    statusEl.textContent = `${karten.length} Karten geladen`;
  } catch (fehler) {
    statusEl.textContent = `Fehler beim Laden (${fehler.message}). Bitte später erneut versuchen.`;
  }
}

ladeKarten();
```

## Mit KI bauen

KI-Assistenten kennen viele öffentliche APIs. Lass dir aber die **Doku-Quelle** nennen und prüfe sie, denn Endpunkte ändern sich und KI erfindet gelegentlich Parameter.

```
Ich möchte in meiner Lernkarten-App eine Karte "Wort des Tages" mit einer
kostenlosen API ohne Schlüssel anzeigen. Schlage zwei passende APIs vor,
nenne die Links zur offiziellen Doku und schreibe eine fetch-Funktion mit
Lade-, Erfolgs- und Fehlerzustand. Erkläre, ob CORS ein Problem sein könnte.
```

## Zusammenfassung

- Serveranfragen sind **asynchron**: JavaScript wartet nicht, sondern reagiert, wenn die Antwort da ist.
- Ein **Promise** steht für einen späteren Wert. `async`/`await` macht asynchronen Code gut lesbar, Fehler fängt `try`/`catch`.
- **Web-APIs** liefern Daten meist als JSON. `fetch(url)` → `antwort.ok` prüfen → `await antwort.json()`.
- Gute Apps zeigen immer **Laden, Erfolg oder Fehler**.
- `POST` mit `body: JSON.stringify(…)` sendet Daten. **CORS** regelt, welche fremden Seiten eine API aufrufen dürfen.
- Geheime API-Schlüssel gehören **nur ins Backend**.
