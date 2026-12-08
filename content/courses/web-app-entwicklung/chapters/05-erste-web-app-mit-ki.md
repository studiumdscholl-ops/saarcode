---
title: Deine erste Web-App mit KI
summary: Du baust eine kleine Lernkarten-App, zusammen mit einem KI-Assistenten, und verstehst jeden Schritt.
duration: 75
status: draft
objectives:
  - Du kannst eine Web-App-Idee in Anforderungen zerlegen.
  - Du kannst gute Prompts für Code-Generierung schreiben und in kleinen Schritten mit KI arbeiten.
  - Du prüfst KI-generierten Code kritisch, findest Fehler und passt ihn selbst an.
---

## Das Ziel

Wir bauen eine **Lernkarten-App**: Vorne steht eine Frage, ein Klick dreht die Karte um und zeigt die Antwort. Die App merkt sich, welche Karten du schon kannst.

Das klingt einfach, enthält aber alles, was eine Web-App ausmacht: **Daten**, **Darstellung**, **Interaktion** und **Speichern**. Diese App begleitet dich durch das ganze Lernbuch: Heute entsteht sie mit KI, in den nächsten Kapiteln baust du sie selbst sauber nach, erweiterst sie und bringst sie am Ende online.

## Wie KI-Assistenten Code schreiben

Sprachmodelle wie Claude, ChatGPT oder Copilot haben aus sehr vielen Texten und Programmen gelernt, welche Zeichen typischerweise aufeinander folgen. Sie **erzeugen** Code, der wahrscheinlich passt. Daraus folgt:

- Sie sind **schnell** und kennen viele Muster und Bibliotheken.
- Sie können **sich irren**, und zwar mit voller Überzeugung. Sie erfinden manchmal Funktionen, die es nicht gibt.
- Sie kennen **deinen Kontext nicht**, außer du gibst ihn ihnen.
- Ihr Wissen hat einen **Stichtag**. Neuere Versionen von Werkzeugen kennen sie eventuell nicht.

Die Verantwortung für den Code bleibt deshalb bei dir.

## Schritt 1: Anforderungen aufschreiben

Bevor du eine KI fragst, schreib auf, was die App können soll. Je klarer du bist, desto besser das Ergebnis:

- Es gibt eine Liste von Karten mit `frage` und `antwort`.
- Eine Karte wird angezeigt; Klick dreht sie um.
- Buttons „Kann ich“ und „Nochmal“.
- Die App zeigt an, wie viele Karten du schon kannst.
- Der Fortschritt bleibt nach dem Neuladen erhalten.

Formuliere Anforderungen so, dass man sie **prüfen** kann. „Die App soll schön sein“ kann man nicht prüfen, „der Fortschritt bleibt nach dem Neuladen erhalten“ schon.

## Schritt 2: Ein guter Prompt

Ein guter Prompt enthält **Rolle, Ziel, Rahmen und Format**:

```
Du bist ein erfahrener Webentwickler und erklärst Anfängern.
Baue eine Lernkarten-App mit reinem HTML, CSS und JavaScript (ohne Frameworks)
in drei Dateien: index.html, style.css, app.js.

Anforderungen:
- Karten als Array von Objekten { frage, antwort }
- Klick auf die Karte dreht sie um
- Buttons "Kann ich" und "Nochmal"
- Anzeige "x von y Karten gelernt"
- Fortschritt in localStorage speichern

Kommentiere den Code auf Deutsch und erkläre danach den Aufbau in 5 Sätzen.
```

| Teil | Im Beispiel |
|---|---|
| **Rolle** | erfahrener Webentwickler, erklärt Anfängern |
| **Ziel** | Lernkarten-App |
| **Rahmen** | reines HTML/CSS/JS, drei Dateien, keine Frameworks |
| **Format** | deutsche Kommentare, Erklärung in 5 Sätzen |

## Schritt 3: In kleinen Schritten arbeiten

Statt alles auf einmal zu verlangen, arbeiten Profis **iterativ**:

1. Erst nur die Anzeige einer Karte.
2. Dann das Umdrehen.
3. Dann die Buttons und den Zähler.
4. Zum Schluss das Speichern.

Nach jedem Schritt: ausprobieren, verstehen, erst dann weiter. Kleine Schritte erzeugen kleine Antworten, die du wirklich prüfen kannst. Wenn etwas schiefgeht, weißt du genau, welcher Schritt schuld war.

## Schritt 4: Den Code verstehen

So könnte das Ergebnis des ersten Schritts aussehen. Klick in der Vorschau auf die Karte und probier die Buttons aus:

```live
---
title: Lernkarten-App (Version der KI)
height: 300
---
=== html ===
<main>
  <p id="stand"></p>
  <button id="karte" class="karte"></button>
  <div class="aktionen">
    <button id="kann">Kann ich</button>
    <button id="nochmal">Nochmal</button>
  </div>
</main>
=== css ===
:root { --akzent: #d24324; }
.karte {
  display: block;
  width: 100%;
  min-height: 120px;
  font-size: 1.2rem;
  border: 2px solid #00434e;
  border-radius: 12px;
  background: white;
  cursor: pointer;
}
.karte.umgedreht { background: #fdeee9; border-color: var(--akzent); }
.aktionen { display: flex; gap: 8px; margin-top: 12px; }
.aktionen button { flex: 1; padding: 8px; }
=== js ===
// Die Karten: ein Array von Objekten
const karten = [
  { frage: "Was bedeutet HTML?", antwort: "HyperText Markup Language" },
  { frage: "Welche CSS-Eigenschaft ändert die Textfarbe?", antwort: "color" },
  { frage: "Womit vergleicht man in JS sicher?", antwort: "===" },
];

let index = 0;          // welche Karte gerade angezeigt wird
let umgedreht = false;  // zeigt die Karte gerade die Antwort?
const gelernt = new Set();

const karteEl = document.querySelector("#karte");
const standEl = document.querySelector("#stand");

function anzeigen() {
  const karte = karten[index];
  karteEl.textContent = umgedreht ? karte.antwort : karte.frage;
  karteEl.classList.toggle("umgedreht", umgedreht);
  standEl.textContent = `${gelernt.size} von ${karten.length} Karten gelernt`;
}

function naechste() {
  index = (index + 1) % karten.length;
  umgedreht = false;
  anzeigen();
}

karteEl.addEventListener("click", () => {
  umgedreht = !umgedreht;
  anzeigen();
});
document.querySelector("#kann").addEventListener("click", () => {
  gelernt.add(index);
  naechste();
});
document.querySelector("#nochmal").addEventListener("click", naechste);

anzeigen();
```

Lies den Code, bevor du ihn benutzt. Prüfe dabei mit dem Wissen aus den letzten Kapiteln:

| Frage | Kapitel |
|---|---|
| Ist das HTML semantisch aufgebaut? Ist die Karte mit der Tastatur bedienbar? | HTML-Grundlagen |
| Werden Farben über Variablen gesteuert? | CSS-Grundlagen |
| Wo wird auf Klicks reagiert? Wo wird gespeichert? | JavaScript-Grundlagen |

Fällt dir etwas auf? Die Anforderung „Fortschritt bleibt nach dem Neuladen erhalten“ ist noch **nicht** erfüllt: `gelernt` lebt nur im Speicher. Typisch für KI-Code: Er wirkt fertig, erfüllt aber nicht alle Anforderungen. Prüfe deshalb immer gegen deine Liste aus Schritt 1.

Wenn du eine Zeile nicht verstehst, frag nach: *„Erkläre mir die Zeile `index = (index + 1) % karten.length;`.“*

```frage
{
  "id": "modulo",
  "type": "single",
  "question": "Es gibt 3 Karten und `index` ist `2`. Was ergibt `(index + 1) % karten.length`?",
  "options": [
    { "text": "`0`, die App springt zurück zur ersten Karte", "correct": true },
    { "text": "`3`, also eine Karte, die es nicht gibt" },
    { "text": "`1`" },
    { "text": "einen Fehler" }
  ],
  "explanation": "`%` liefert den Rest der Division: 3 geteilt durch 3 ist 1 Rest **0**. So läuft der Index im Kreis."
}
```

## Schritt 5: KI-Code reparieren

Ein Kommilitone hat die KI um einen Zähler gebeten. Leider zeigt die App Unsinn an. Finde und behebe die Fehler.

```uebung
---
id: ki-code-reparieren
lernziel: 3
title: Den Fehler im KI-Code finden
height: 170
aufgabe: |
  Der Code soll anzeigen, wie viele Karten gelernt sind, zum Beispiel `1 von 3 Karten gelernt`.
  Ein Klick auf **Kann ich** soll den Zähler um 1 erhöhen, aber nie über die Anzahl der Karten hinaus.

  Schau in die Konsole und in die Vorschau. Repariere den Code im Reiter **JavaScript**.
hinweise:
  - "Was passiert, wenn du `\"0\" + 1` rechnest? Woher kommt der Wert `gelernt`?"
  - "Werte aus `textContent` oder `localStorage` sind Text. Lege den Zähler als Zahl an: `let gelernt = 0;`"
  - "Für die Obergrenze: `if (gelernt < karten.length) { gelernt++; }`"
pruefungen:
  - text: Am Anfang steht `0 von 3 Karten gelernt`.
    test: |
      return document.querySelector("#stand").textContent.trim() === "0 von 3 Karten gelernt";
  - text: Nach einem Klick steht `1 von 3 Karten gelernt`.
    test: |
      document.querySelector("#kann").click();
      return document.querySelector("#stand").textContent.trim() === "1 von 3 Karten gelernt";
  - text: Nach vielen Klicks steht höchstens `3 von 3 Karten gelernt`.
    test: |
      for (let i = 0; i < 6; i++) document.querySelector("#kann").click();
      return document.querySelector("#stand").textContent.trim() === "3 von 3 Karten gelernt";
---
=== html ===
<p id="stand"></p>
<button id="kann">Kann ich</button>
=== js ===
const karten = ["HTML", "CSS", "JavaScript"];
let gelernt = "0";

function anzeigen() {
  document.querySelector("#stand").textContent =
    `${gelernt} von ${karten.length} Karten gelernt`;
}

document.querySelector("#kann").addEventListener("click", () => {
  gelernt = gelernt + 1;
  anzeigen();
});

anzeigen();
=== loesung js ===
const karten = ["HTML", "CSS", "JavaScript"];
let gelernt = 0;

function anzeigen() {
  document.querySelector("#stand").textContent =
    `${gelernt} von ${karten.length} Karten gelernt`;
}

document.querySelector("#kann").addEventListener("click", () => {
  if (gelernt < karten.length) {
    gelernt++;
  }
  anzeigen();
});

anzeigen();
```

## Schritt 6: Selbst anpassen

Jetzt wird es deine App. Ändere im Live-Code oben **ohne KI**:

1. Ersetze die Beispielkarten durch fünf Fragen aus diesem Kurs.
2. Ändere die Akzentfarbe.
3. Füge einen Button „Fortschritt zurücksetzen“ hinzu.

Klappt etwas nicht, schau in die **Konsole**. Fehlermeldungen dort sind dein bester Hinweis.

## Typische Fallen bei KI-Code

- **Zu viel auf einmal:** Große Prompts erzeugen große, schwer prüfbare Antworten. Lieber in Schritten bauen.
- **Unvollständig:** Anforderungen fehlen still und leise (wie das Speichern oben). Prüfe gegen deine Liste.
- **Veraltete Muster:** KI schlägt manchmal alte Techniken vor (z. B. `var`). Frag nach, ob es eine modernere Variante gibt.
- **Erfundenes:** Funktionen oder Bibliotheken, die es nicht gibt. Im Zweifel in der offiziellen Doku nachsehen (z. B. MDN).
- **Unsichtbare Fehler:** Code kann laufen und trotzdem falsch sein. Teste Randfälle: Was passiert ohne Karten?
- **Barrierefreiheit vergessen:** `<div>` statt `<button>`, fehlende `alt`-Texte, zu wenig Kontrast.
- **Geheimnisse:** API-Schlüssel gehören nie in Frontend-Code, den jeder im Browser lesen kann.

## Checkliste für KI-Code

Bevor du KI-Code übernimmst, beantworte für dich:

- [ ] Verstehe ich jede Zeile, oder habe ich nachgefragt?
- [ ] Erfüllt er **alle** Anforderungen aus meiner Liste?
- [ ] Habe ich ihn ausprobiert, auch mit Randfällen?
- [ ] Zeigt die Konsole keine Fehler?
- [ ] Ist er mit der Tastatur bedienbar?
- [ ] Enthält er keine Geheimnisse?

## Selbst programmieren oder KI?

Beides. Die KI beschleunigt dich, aber nur wer den Code versteht, kann ihn prüfen, reparieren und erweitern. Darum lernst du in diesem Buch immer beide Wege. In den nächsten Kapiteln lernst du alles, um die Lernkarten-App komplett selbst zu bauen und zu verstehen: Formulare zum Anlegen von Karten, ein responsives Layout, Listen mit JavaScript, Speichern, Daten vom Server und schließlich die Veröffentlichung.

## Zusammenfassung

- Erst **Anforderungen**, dann Prompt, dann Code.
- Gute Prompts nennen **Rolle, Ziel, Rahmen und Format**.
- Arbeite in **kleinen Schritten** und probiere nach jedem Schritt aus.
- KI-Code wird **gelesen, verstanden, gegen die Anforderungen geprüft und angepasst**, nie blind übernommen.
- Mit HTML, CSS und JavaScript hast du jetzt alles für eine erste eigene Web-App.
