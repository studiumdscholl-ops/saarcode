---
title: "Abschlussprojekt: Deine fertige Web-App"
summary: Du planst, baust, testest und veröffentlichst eine vollständige Lernkarten-App mit Wiederholsystem und bringst dabei alles aus dem Lernbuch zusammen.
duration: 120
status: draft
objectives:
  - Du planst eine Web-App von der Idee über Anforderungen bis zur Architektur.
  - Du setzt ein Wiederholsystem nach dem Leitner-Prinzip um.
  - Du testest deine App systematisch (Funktion, Randfälle, Handy, Tastatur).
  - Du veröffentlichst und präsentierst dein Ergebnis und reflektierst den Einsatz von KI.
---

## Das Ziel

In diesem Kapitel entsteht aus den Bausteinen der letzten Kapitel eine **fertige Web-App**. Als Beispiel dient die Lernkarten-App, die dich seit Kapitel 5 begleitet. Du kannst aber auch eine eigene Idee umsetzen (Vorschläge am Ende).

Am Ende hast du:

- eine App, die online erreichbar ist und auf Handy und Laptop funktioniert,
- Code in einem Git-Repository mit sauberer Geschichte,
- eine kurze Dokumentation und eine Präsentation.

## Phase 1: Planen

### Problem und Zielgruppe

Beginne nicht mit Code, sondern mit zwei Sätzen: **Wer** hat **welches Problem**, und wie löst deine App es?

> Studierende vergessen Prüfungsstoff, weil sie kurz vor der Prüfung alles auf einmal lernen. Die Lernkarten-App erinnert sie daran, Karten in wachsenden Abständen zu wiederholen, und zeigt, wie viel sie schon können.

### Anforderungen als User Stories

Formuliere Anforderungen aus Sicht der Nutzer, jeweils mit einem prüfbaren **Akzeptanzkriterium**:

| Als … | möchte ich … | damit … | erledigt, wenn … |
|---|---|---|---|
| Lernende*r | Karten mit Frage und Antwort anlegen | ich meinen Stoff erfasse | eine neue Karte nach dem Speichern in der Liste steht |
| Lernende*r | nur fällige Karten abgefragt werden | ich nicht unnötig wiederhole | Karten erst nach Ablauf ihres Intervalls wieder erscheinen |
| Lernende*r | meinen Fortschritt sehen | ich motiviert bleibe | die Startseite „x von y Karten sicher“ anzeigt |
| Lernende*r | meine Karten exportieren | ich sie sichern oder teilen kann | eine JSON-Datei heruntergeladen wird |

Sortiere die Stories nach **Muss**, **Soll** und **Kann**. Baue zuerst ein **MVP** (*Minimum Viable Product*): die kleinste Version, die das Problem schon löst. Alles Weitere kommt danach.

```frage
{
  "id": "mvp",
  "type": "single",
  "question": "Was ist ein MVP (Minimum Viable Product)?",
  "options": [
    { "text": "Die kleinste Version der App, die das Kernproblem schon löst", "correct": true },
    { "text": "Die Version mit den meisten Funktionen" },
    { "text": "Ein Prototyp, der nur aus Bildern besteht" },
    { "text": "Die Version, die nach dem Test veröffentlicht wird" }
  ],
  "explanation": "Mit einem MVP bekommst du früh Rückmeldung, ob die Idee funktioniert. Weitere Funktionen kommen danach in kleinen Schritten."
}
```

### Architektur und Daten

Entscheide, bevor du Code schreibst:

- **Frontend:** reines HTML/CSS/JS (Kapitel 2–11) oder ein Framework (Kapitel 13)?
- **Daten:** `localStorage` (Kapitel 10) oder Backend mit Datenbank (Kapitel 14)?
- **Hosting:** statisch (GitHub Pages) oder mit Server-Funktionen (Kapitel 12)?

Für ein erstes Projekt ist **reines JavaScript mit localStorage und statischem Hosting** eine sehr gute Wahl: wenig Abhängigkeiten, keine Kosten, sofort online. Lege das **Datenmodell** fest:

```js
// Eine Karte
{
  id: 1733561000000,        // eindeutig, z. B. Date.now()
  frage: "Was ist ein Promise?",
  antwort: "Ein Objekt für einen Wert, der später kommt",
  kategorie: "JavaScript",
  box: 1,                   // Leitner-Box 1–5
  faelligAm: "2026-12-07",  // Datum der nächsten Wiederholung
}
```

## Phase 2: Das Leitner-System

Das **Leitner-System** (nach dem Wissenschaftsjournalisten Sebastian Leitner) nutzt den **Spacing-Effekt**: Wir behalten Wissen besser, wenn wir es in **wachsenden Abständen** wiederholen, statt alles auf einmal zu pauken. Saarcode verwendet dasselbe Prinzip im Modus „Wiederholen“.

1. Neue Karten liegen in **Box 1**.
2. Weißt du die Antwort, wandert die Karte **eine Box weiter**. Höhere Boxen werden seltener wiederholt.
3. Weißt du sie nicht, fällt sie **zurück in Box 1**.

| Box | wieder fällig nach |
|---|---|
| 1 | 0 Tagen (noch heute) |
| 2 | 1 Tag |
| 3 | 3 Tagen |
| 4 | 7 Tagen |
| 5 | 14 Tagen |

Diese Logik ist das Herz der App. Darum schreibst du sie als **reine Funktionen**: Sie bekommen Daten, liefern ein Ergebnis und verändern nichts anderes. Solche Funktionen sind leicht zu verstehen und zu testen.

```uebung
---
id: leitner-logik
lernziel: 2
title: Die Leitner-Logik programmieren
height: 90
aufgabe: |
  Schreibe zwei reine Funktionen. Datumsangaben sind Strings im Format `JJJJ-MM-TT`; die Hilfsfunktion `plusTage` ist schon fertig.

  1. `beantworten(karte, gewusst, heute)` gibt eine **neue** Karte zurück (die alte bleibt unverändert):
     - gewusst: `box` + 1, aber höchstens 5,
     - nicht gewusst: `box` wird 1,
     - `faelligAm` = `heute` plus die Tage aus `INTERVALLE` für die **neue** Box.
  2. `faelligeKarten(karten, heute)` gibt alle Karten zurück, deren `faelligAm` am oder vor `heute` liegt.

  Tipp: Datums-Strings im Format `JJJJ-MM-TT` kann man direkt mit `<=` vergleichen.
hinweise:
  - "Neue Box: `const box = gewusst ? Math.min(karte.box + 1, 5) : 1;`"
  - "Neue Karte ohne Veränderung der alten: `return { ...karte, box, faelligAm: plusTage(heute, INTERVALLE[box]) };`"
  - "`faelligeKarten`: `return karten.filter((k) => k.faelligAm <= heute);`"
pruefungen:
  - text: Gewusst schiebt die Karte eine Box weiter und setzt das Datum.
    test: |
      const k = beantworten({ id: 1, box: 2, faelligAm: "2026-12-01" }, true, "2026-12-07");
      return k.box === 3 && k.faelligAm === "2026-12-10";
  - text: Box 5 bleibt bei gewusst in Box 5 (14 Tage).
    test: |
      const k = beantworten({ id: 1, box: 5, faelligAm: "2026-12-01" }, true, "2026-12-07");
      return k.box === 5 && k.faelligAm === "2026-12-21";
  - text: Nicht gewusst setzt die Karte auf Box 1, heute fällig.
    test: |
      const k = beantworten({ id: 1, box: 4, faelligAm: "2026-12-01" }, false, "2026-12-07");
      return k.box === 1 && k.faelligAm === "2026-12-07";
  - text: Die ursprüngliche Karte wird nicht verändert.
    test: |
      const alt = { id: 1, box: 2, faelligAm: "2026-12-01" };
      const neu = beantworten(alt, true, "2026-12-07");
      return neu !== alt && alt.box === 2 && alt.faelligAm === "2026-12-01";
  - text: "`faelligeKarten` liefert genau die fälligen Karten."
    test: |
      const karten = [
        { id: 1, faelligAm: "2026-12-06" },
        { id: 2, faelligAm: "2026-12-07" },
        { id: 3, faelligAm: "2026-12-08" },
      ];
      return JSON.stringify(faelligeKarten(karten, "2026-12-07").map(k => k.id)) === "[1,2]";
---
=== js ===
const INTERVALLE = { 1: 0, 2: 1, 3: 3, 4: 7, 5: 14 };

// fertig: Tage zu einem Datum "JJJJ-MM-TT" addieren
function plusTage(datum, tage) {
  const d = new Date(datum + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + tage);
  return d.toISOString().slice(0, 10);
}

function beantworten(karte, gewusst, heute) {
  // …
}

function faelligeKarten(karten, heute) {
  // …
}

console.log(beantworten({ id: 1, box: 1, faelligAm: "2026-12-07" }, true, "2026-12-07"));
=== loesung js ===
const INTERVALLE = { 1: 0, 2: 1, 3: 3, 4: 7, 5: 14 };

function plusTage(datum, tage) {
  const d = new Date(datum + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + tage);
  return d.toISOString().slice(0, 10);
}

function beantworten(karte, gewusst, heute) {
  const box = gewusst ? Math.min(karte.box + 1, 5) : 1;
  return { ...karte, box, faelligAm: plusTage(heute, INTERVALLE[box]) };
}

function faelligeKarten(karten, heute) {
  return karten.filter((k) => k.faelligAm <= heute);
}

console.log(beantworten({ id: 1, box: 1, faelligAm: "2026-12-07" }, true, "2026-12-07"));
```

## Phase 3: Bauen

Baue in **kleinen, lauffähigen Schritten** und committe nach jedem (Kapitel 12). Eine bewährte Reihenfolge:

1. Datenmodell und reine Funktionen (Leitner-Logik, Statistik), mit `console.log` getestet.
2. Karten anlegen und auflisten (Kapitel 6 und 9).
3. Speichern und Laden (Kapitel 10).
4. Lernmodus mit fälligen Karten.
5. Layout und Design, mobile first (Kapitel 3 und 7).
6. Extras: Kategorien, Export/Import, Suche, Daten vom Server (Kapitel 11).

So kann das Ergebnis aussehen. Die komplette App läuft hier in der Vorschau, mit Speichern. Lies den Code: Du kennst inzwischen jede Zeile.

```live
---
title: Lernkarten-App, fertige Version
height: 520
---
=== html ===
<header class="kopf">
  <strong>📚 Lernkarten</strong>
  <span id="statistik" aria-live="polite"></span>
</header>
<main>
  <section class="lernen" aria-labelledby="lernen-titel">
    <h2 id="lernen-titel">Heute lernen</h2>
    <div id="lernbereich"></div>
  </section>
  <section aria-labelledby="neu-titel">
    <h2 id="neu-titel">Neue Karte</h2>
    <form id="neu" class="formular">
      <label>Frage <input name="frage" required minlength="3"></label>
      <label>Antwort <input name="antwort" required></label>
      <label>Kategorie
        <select name="kategorie">
          <option>HTML</option><option>CSS</option><option>JavaScript</option><option>Sonstiges</option>
        </select>
      </label>
      <button>Anlegen</button>
    </form>
  </section>
  <section aria-labelledby="alle-titel">
    <h2 id="alle-titel">Alle Karten</h2>
    <ul id="liste" class="liste"></ul>
    <button id="export" type="button">Als JSON exportieren</button>
  </section>
</main>
=== css ===
:root { --petrol: #00434e; --akzent: #d24324; --hell: #f2f4f5; }
* { box-sizing: border-box; }
body { margin: 0; font-family: system-ui, sans-serif; }
.kopf {
  display: flex; justify-content: space-between; align-items: center;
  padding: 10px 14px; border-bottom: 3px solid var(--akzent); color: var(--petrol);
}
main { display: grid; gap: 4px 20px; padding: 0 14px 14px; }
@media (min-width: 700px) {
  main { grid-template-columns: 1fr 1fr; }
  .lernen { grid-row: span 2; }
}
h2 { color: var(--petrol); font-size: 1.05rem; margin: 14px 0 8px; }
.karte {
  width: 100%; min-height: 110px; font-size: 1.1rem; padding: 12px;
  border: 2px solid var(--petrol); border-radius: 12px; background: white; cursor: pointer;
}
.karte.offen { background: #fdeee9; border-color: var(--akzent); }
.knoepfe { display: flex; gap: 8px; margin-top: 8px; }
.knoepfe button { flex: 1; padding: 8px; }
.formular { display: grid; gap: 6px; }
.formular input, .formular select { width: 100%; padding: 6px; font: inherit; }
.liste { list-style: none; padding: 0; margin: 0 0 8px; }
.liste li { display: flex; gap: 8px; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid #dee2e6; }
.box { background: var(--hell); border-radius: 99px; padding: 0 8px; font-size: 0.8rem; white-space: nowrap; }
=== js ===
// ---------- Logik (reine Funktionen) ----------
const INTERVALLE = { 1: 0, 2: 1, 3: 3, 4: 7, 5: 14 };
const heute = () => new Date().toISOString().slice(0, 10);
function plusTage(datum, tage) {
  const d = new Date(datum + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + tage);
  return d.toISOString().slice(0, 10);
}
function beantworten(karte, gewusst, tag) {
  const box = gewusst ? Math.min(karte.box + 1, 5) : 1;
  return { ...karte, box, faelligAm: plusTage(tag, INTERVALLE[box]) };
}
const faellig = (karten, tag) => karten.filter((k) => k.faelligAm <= tag);

// ---------- Speicher ----------
const SCHLUESSEL = "lernkarten.v2";
const START = [
  { frage: "Was macht JSON.parse?", antwort: "Text → Objekt", kategorie: "JavaScript" },
  { frage: "Welche Einheit nutzt man für Schriftgrößen?", antwort: "rem", kategorie: "CSS" },
  { frage: "Welches Attribut braucht jedes Bild?", antwort: "alt", kategorie: "HTML" },
].map((k, i) => ({ ...k, id: i + 1, box: 1, faelligAm: heute() }));

function laden() {
  try { return JSON.parse(localStorage.getItem(SCHLUESSEL)) ?? START; }
  catch { return START; }
}

// ---------- Zustand ----------
let karten = laden();
let offen = false;

function aendern(neu) {
  karten = neu;
  localStorage.setItem(SCHLUESSEL, JSON.stringify(karten));
  render();
}

// ---------- Darstellung ----------
function el(tag, text, attrs = {}) {
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  Object.assign(e, attrs);
  return e;
}

function render() {
  const jetzt = faellig(karten, heute());
  const sicher = karten.filter((k) => k.box >= 4).length;
  document.querySelector("#statistik").textContent =
    `${sicher} von ${karten.length} sicher · ${jetzt.length} fällig`;

  const bereich = document.querySelector("#lernbereich");
  bereich.replaceChildren();
  const karte = jetzt[0];
  if (!karte) {
    bereich.append(el("p", "Für heute ist alles wiederholt. 🎉 Komm morgen wieder!"));
  } else {
    const knopf = el("button", offen ? karte.antwort : karte.frage, { className: offen ? "karte offen" : "karte" });
    knopf.addEventListener("click", () => { offen = !offen; render(); });
    const ja = el("button", "Gewusst");
    const nein = el("button", "Nicht gewusst");
    ja.addEventListener("click", () => antworten(karte, true));
    nein.addEventListener("click", () => antworten(karte, false));
    const knoepfe = el("div", undefined, { className: "knoepfe" });
    knoepfe.append(ja, nein);
    bereich.append(el("p", `${karte.kategorie} · Box ${karte.box}`), knopf, knoepfe);
  }

  const liste = document.querySelector("#liste");
  liste.replaceChildren(...karten.map((k) => {
    const li = el("li");
    li.append(el("span", k.frage), el("span", `Box ${k.box}`, { className: "box" }));
    return li;
  }));
}

function antworten(karte, gewusst) {
  offen = false;
  const neu = beantworten(karte, gewusst, heute());
  // Nicht gewusste Karten ans Ende, damit nicht sofort dieselbe kommt
  aendern([...karten.filter((k) => k.id !== karte.id), neu]);
}

// ---------- Ereignisse ----------
document.querySelector("#neu").addEventListener("submit", (event) => {
  event.preventDefault();
  const d = new FormData(event.target);
  event.target.reset();
  aendern([...karten, {
    id: Date.now(), box: 1, faelligAm: heute(),
    frage: d.get("frage").trim(), antwort: d.get("antwort").trim(), kategorie: d.get("kategorie"),
  }]);
});

document.querySelector("#export").addEventListener("click", () => {
  const datei = new Blob([JSON.stringify(karten, null, 2)], { type: "application/json" });
  console.log("Export:", JSON.stringify(karten));
  const link = el("a", undefined, { href: URL.createObjectURL(datei), download: "lernkarten.json" });
  link.click();
});

render();
```

> In der Vorschau ist der Download aus Sicherheitsgründen gesperrt, der Export erscheint stattdessen in der Konsole. In deiner eigenen App funktioniert er.

## Phase 4: Testen

„Läuft bei mir“ reicht nicht. Teste systematisch und schreib dir die Ergebnisse auf:

| Bereich | Fragen |
|---|---|
| **Funktion** | Erfüllt jede User Story ihr Akzeptanzkriterium? |
| **Randfälle** | Keine Karten? Sehr lange Texte? Sonderzeichen wie `<b>`? Neu laden mitten im Lernen? |
| **Fehler** | Zeigt die Konsole Fehler? Was passiert bei kaputten Daten im Speicher? |
| **Geräte** | Handy, Tablet, Laptop? Verschiedene Browser? |
| **Barrierefreiheit** | Nur mit Tastatur bedienbar? Labels? Kontrast? Fokus sichtbar? |
| **Andere Menschen** | Lass zwei Kommilitonen die App ohne Erklärung benutzen und beobachte, wo sie hängen bleiben. |

Reine Funktionen wie `beantworten` kannst du automatisch testen, genau wie die Prüfungen in den Übungen dieses Buchs:

```js
function test(name, bedingung) {
  console.log(bedingung ? "✓" : "✗", name);
}

test("gewusst erhöht Box", beantworten({ box: 1 }, true, "2026-12-07").box === 2);
test("nicht gewusst → Box 1", beantworten({ box: 4 }, false, "2026-12-07").box === 1);
test("Box bleibt bei max. 5", beantworten({ box: 5 }, true, "2026-12-07").box === 5);
```

Profis nutzen dafür Test-Werkzeuge wie Vitest oder Playwright, die solche Prüfungen bei jedem Push automatisch ausführen.

Browser-Werkzeug zum Schluss: **Lighthouse** in den Entwicklertools bewertet Leistung, Barrierefreiheit und Best Practices deiner Seite und gibt konkrete Verbesserungsvorschläge.

## Phase 5: Veröffentlichen und präsentieren

1. Code auf GitHub, App über GitHub Pages, Netlify oder Vercel online (Kapitel 12).
2. Eine **README.md** im Repository: Was macht die App, wie startet man sie, welche Technik steckt drin, was ist noch offen.
3. Eine kurze **Präsentation** (5–10 Minuten):
   - **Problem:** Wer hat welches Problem?
   - **Lösung:** Live-Demo der wichtigsten User Stories, nicht jeder Knopf.
   - **Technik:** Architektur in einem Bild, ein interessantes Stück Code.
   - **KI-Einsatz:** Wobei hat KI geholfen, wo lag sie falsch, wie hast du geprüft?
   - **Learnings:** Was würdest du beim nächsten Mal anders machen?

> **Tipp für die Live-Demo:** Bereite Beispieldaten vor, teste die Demo auf dem Präsentationsrechner und habe Screenshots als Notfallplan, falls das Netz ausfällt.

## KI im Projekt: bewusst einsetzen

Du hast in jedem Kapitel gesehen, wie KI hilft. Im Projekt gilt:

- **Du entscheidest** Anforderungen, Architektur und Datenmodell. KI darf Vorschläge machen und begründen.
- **Kleine Aufträge:** eine Funktion, eine Komponente, ein Stylesheet. Nie „bau mir die ganze App“.
- **Alles prüfen:** lesen, verstehen, gegen die Anforderungen testen (Checkliste aus Kapitel 5).
- **Dokumentieren:** Notiere, wofür du KI genutzt hast. Das ist ehrlich, an Hochschulen oft Pflicht und ein starker Teil deiner Präsentation.

## Weitere Projektideen

Lieber etwas Eigenes? Diese Ideen nutzen dieselben Bausteine:

| Idee | Besonderheit |
|---|---|
| **Lerngruppen-Planer** | Termine, Teilnehmende, Aufgabenverteilung |
| **Mensa-Bewertung** | Gerichte bewerten, Durchschnitt mit `reduce`, Filter nach Tag |
| **Budget-Tracker für Studierende** | Einnahmen/Ausgaben, Kategorien, Monatsübersicht |
| **Prüfungs-Countdown** | Prüfungstermine, Tage bis zur Prüfung, Lernplan |
| **Quiz-App für dein Lieblingsfach** | Fragen als JSON laden (Kapitel 11), Punktestand, Bestenliste |

## Zusammenfassung

- Eine App entsteht in Phasen: **Planen → Bauen → Testen → Veröffentlichen → Präsentieren**.
- Anforderungen als **User Stories** mit Akzeptanzkriterien, zuerst ein **MVP**.
- Kernlogik als **reine Funktionen**: leicht zu verstehen und automatisch testbar. Das **Leitner-System** wiederholt in wachsenden Abständen.
- Testen heißt: Funktion, Randfälle, Geräte, Barrierefreiheit und echte Menschen.
- KI ist Werkzeug, nicht Autor: Du entscheidest, prüfst und dokumentierst.
- Herzlichen Glückwunsch: Du hast den Weg von „Was ist HTML?“ bis zur eigenen, veröffentlichten Web-App geschafft. 🎉
