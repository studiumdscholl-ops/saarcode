---
title: Formulare und Barrierefreiheit
summary: Mit Formularen nimmt deine Web-App Eingaben entgegen. Du lernst, sie zugänglich, geprüft und mit JavaScript zu verarbeiten.
duration: 60
status: draft
objectives:
  - Du baust Formulare mit passenden Eingabetypen und Beschriftungen.
  - Du nutzt die eingebaute Validierung von HTML.
  - Du verarbeitest Formulare mit JavaScript (submit, preventDefault, FormData).
  - Du kennst die wichtigsten Regeln für barrierefreie Formulare.
---

## Warum Formulare so wichtig sind

Fast jede Web-App lebt von Eingaben: Anmelden, Suchen, Nachricht schreiben, Lernkarte anlegen. Das Werkzeug dafür ist das **Formular**. HTML bringt dafür sehr viel mit, was du nicht selbst programmieren musst: Tastaturbedienung, Prüfung von Pflichtfeldern, passende Handytastaturen und Unterstützung für Screenreader.

## Ein erstes Formular

```html
<form>
  <label for="frage">Frage</label>
  <input id="frage" name="frage" type="text" required>

  <label for="antwort">Antwort</label>
  <textarea id="antwort" name="antwort" rows="3" required></textarea>

  <button type="submit">Karte anlegen</button>
</form>
```

| Element | Aufgabe |
|---|---|
| `<form>` | fasst die Felder zusammen, wird als Ganzes abgeschickt |
| `<label>` | Beschriftung, über `for` mit der `id` des Feldes verbunden |
| `<input>` | einzeiliges Eingabefeld, der `type` bestimmt die Art |
| `<textarea>` | mehrzeiliger Text |
| `<select>` mit `<option>` | Auswahlliste |
| `<button type="submit">` | schickt das Formular ab |

Das Attribut `name` ist der **Schlüssel**, unter dem der Wert später übermittelt wird. Ohne `name` wird ein Feld nicht mitgeschickt.

## Labels sind Pflicht

Ein Eingabefeld ohne Beschriftung ist für Screenreader-Nutzer ein Rätsel: Sie hören nur „Eingabefeld“. Darum gehört zu **jedem** Feld ein `<label>`. Bonus: Ein Klick auf das Label setzt den Cursor ins Feld, das hilft auf dem Handy enorm.

Zwei korrekte Varianten:

```html
<!-- Variante 1: for + id -->
<label for="email">E-Mail</label>
<input id="email" type="email">

<!-- Variante 2: Feld im Label -->
<label>E-Mail <input type="email"></label>
```

> **Merke:** Ein `placeholder` ist **kein** Ersatz für ein Label. Er verschwindet beim Tippen und hat oft zu wenig Kontrast.

## Eingabetypen

Der `type` sagt dem Browser, was erwartet wird. Auf dem Handy erscheint dann die passende Tastatur:

| `type` | Für | Besonderheit |
|---|---|---|
| `text` | allgemeiner Text | Standard |
| `email` | E-Mail-Adressen | prüft auf `@`, Tastatur mit `@` |
| `password` | Passwörter | Zeichen werden verdeckt |
| `number` | Zahlen | mit `min`, `max`, `step` |
| `date` | Datum | Kalenderauswahl |
| `checkbox` | ja/nein, mehrere Optionen | `checked` |
| `radio` | genau eine aus mehreren | gleicher `name` bildet eine Gruppe |
| `range` | Schieberegler | `min`, `max` |
| `search`, `tel`, `url`, `color` | … | passende Tastatur bzw. Auswahl |

Probier die verschiedenen Typen aus, auch auf dem Handy:

```live
---
title: Eingabetypen
height: 330
---
=== html ===
<form>
  <p><label>Name <input type="text" name="name"></label></p>
  <p><label>E-Mail <input type="email" name="email"></label></p>
  <p><label>Semester <input type="number" name="semester" min="1" max="12" value="1"></label></p>
  <p><label>Prüfungstermin <input type="date" name="termin"></label></p>
  <p><label>Motivation <input type="range" name="motivation" min="0" max="10"></label></p>
  <fieldset>
    <legend>Lieblingssprache</legend>
    <label><input type="radio" name="sprache" value="html"> HTML</label>
    <label><input type="radio" name="sprache" value="css"> CSS</label>
    <label><input type="radio" name="sprache" value="js" checked> JavaScript</label>
  </fieldset>
  <p><label><input type="checkbox" name="newsletter"> Newsletter abonnieren</label></p>
</form>
=== css ===
fieldset { border: 1px solid #ccc; border-radius: 6px; }
```

`<fieldset>` mit `<legend>` gruppiert zusammengehörige Felder, zum Beispiel Radio-Buttons. Die Legende wird von Screenreadern mit vorgelesen.

## Eingaben prüfen (Validierung)

HTML kann viele Prüfungen selbst, ganz ohne JavaScript:

| Attribut | Wirkung |
|---|---|
| `required` | Pflichtfeld |
| `minlength` / `maxlength` | Mindest- / Höchstzahl an Zeichen |
| `min` / `max` | kleinster / größter Wert (Zahlen, Datum) |
| `pattern` | muss zu einem Muster (regulärer Ausdruck) passen |
| `type="email"` usw. | prüft das Format |

Beim Abschicken zeigt der Browser dann eine Meldung am ersten fehlerhaften Feld. Mit CSS kannst du ungültige Felder markieren:

```css
input:user-invalid { border-color: #b42318; }
```

`:user-invalid` greift erst, nachdem jemand das Feld bearbeitet hat, damit nicht schon beim Laden alles rot ist.

> **Wichtig:** Prüfungen im Browser sind Komfort für die Nutzer, aber **keine Sicherheit**. Jeder kann sie umgehen. Der Server muss alle Daten noch einmal prüfen (Kapitel 14).

```frage
{
  "id": "validierung-sicherheit",
  "type": "single",
  "question": "Ein Formular prüft mit `required` und `maxlength=\"100\"`. Reicht das, damit der Server nur gültige Daten bekommt?",
  "options": [
    { "text": "Nein, der Server muss die Daten selbst noch einmal prüfen.", "correct": true },
    { "text": "Ja, der Browser lässt ungültige Daten nicht durch." },
    { "text": "Ja, wenn zusätzlich `pattern` gesetzt ist." },
    { "text": "Nur bei `type=\"email\"` muss der Server prüfen." }
  ],
  "explanation": "Browser-Prüfungen lassen sich abschalten oder umgehen, z. B. mit den Entwicklertools oder einer direkten HTTP-Anfrage. Sie verbessern nur die Bedienung."
}
```

## Formulare mit JavaScript verarbeiten

Ohne JavaScript schickt ein Formular die Daten an einen Server und **lädt die Seite neu**. In einer Web-App willst du die Daten meist selbst verarbeiten. Dafür reagierst du auf das Ereignis `submit` und verhinderst das Neuladen mit `preventDefault()`:

```js
const form = document.querySelector("#karten-form");

form.addEventListener("submit", (event) => {
  event.preventDefault();               // nicht neu laden
  const daten = new FormData(form);     // alle Felder mit name
  const frage = daten.get("frage").trim();
  const antwort = daten.get("antwort").trim();
  console.log({ frage, antwort });
  form.reset();                         // Felder leeren
});
```

Warum `submit` und nicht `click` am Button? Weil `submit` auch ausgelöst wird, wenn jemand im Feld **Enter** drückt, und weil die eingebaute Validierung vorher läuft. Das Ereignis kommt nur, wenn alle Felder gültig sind.

Probier es aus: Leg ein paar Karten an.

```live
---
title: Formular mit JavaScript auswerten
height: 330
---
=== html ===
<form id="karten-form">
  <p>
    <label for="frage">Frage</label><br>
    <input id="frage" name="frage" required minlength="3">
  </p>
  <p>
    <label for="antwort">Antwort</label><br>
    <textarea id="antwort" name="antwort" rows="2" required></textarea>
  </p>
  <button type="submit">Karte anlegen</button>
</form>
<h2>Deine Karten</h2>
<ul id="liste"></ul>
=== css ===
input, textarea { width: 100%; max-width: 360px; font: inherit; padding: 4px; }
input:user-invalid, textarea:user-invalid { border: 2px solid #b42318; }
=== js ===
const form = document.querySelector("#karten-form");
const liste = document.querySelector("#liste");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const daten = new FormData(form);
  const li = document.createElement("li");
  li.textContent = `${daten.get("frage")} → ${daten.get("antwort")}`;
  liste.append(li);
  console.log("Neue Karte:", Object.fromEntries(daten));
  form.reset();
  document.querySelector("#frage").focus();
});
```

`document.createElement` und `append` erzeugen neue Elemente. Das lernst du in Kapitel 9 ausführlich.

## Barrierefreiheit (Accessibility)

Etwa jeder zehnte Mensch hat eine Einschränkung, die die Nutzung des Webs beeinflusst: Sehbehinderung, motorische Einschränkung, Farbfehlsichtigkeit, aber auch ein gebrochener Arm oder grelles Sonnenlicht auf dem Handy. Barrierefreiheit ist in vielen Fällen auch **gesetzlich vorgeschrieben**, in der EU zum Beispiel durch das Barrierefreiheitsstärkungsgesetz. Die maßgeblichen Regeln heißen **WCAG** (*Web Content Accessibility Guidelines*).

Die wichtigsten Regeln für Formulare und Bedienelemente:

1. **Jedes Feld hat ein sichtbares Label.**
2. **Alles ist mit der Tastatur bedienbar:** `Tab` springt weiter, `Enter` bzw. Leertaste löst aus. Echte `<button>`, `<a>` und Formularfelder können das von selbst.
3. **Der Fokus ist sichtbar.** Entferne nie `outline` ohne Ersatz.
4. **Fehler werden in Worten erklärt**, nicht nur durch rote Farbe.
5. **Genug Kontrast** (mindestens 4,5 : 1 für normalen Text).
6. **Klickflächen sind groß genug**, mindestens etwa 24 × 24 Pixel, besser 44 × 44 auf dem Handy.

> **Test ohne Hilfsmittel:** Leg die Maus weg und bediene deine Seite nur mit `Tab`, `Shift + Tab`, `Enter` und Leertaste. Kommst du überall hin? Siehst du immer, wo du bist?

Für Fehlermeldungen, die per JavaScript erscheinen, hilft `aria-live`: Screenreader lesen Änderungen in diesem Bereich automatisch vor.

```html
<p id="fehler" aria-live="polite"></p>
```

**ARIA**-Attribute (`aria-…`) ergänzen Informationen für Hilfstechnologien. Die erste Regel von ARIA lautet aber: Wenn es ein passendes HTML-Element gibt, nimm das Element. Ein `<button>` ist besser als ein `<div role="button">`.

## Übung: Anmeldung zur Lerngruppe

```uebung
---
id: anmeldeformular
lernziel: 4
title: Barrierefreies Anmeldeformular
height: 300
aufgabe: |
  Baue ein Anmeldeformular mit der ID `anmeldung`:

  1. ein Pflichtfeld für den **Namen** (`name="name"`),
  2. ein Pflichtfeld für die **E-Mail** mit `type="email"` (`name="email"`),
  3. jedes Feld hat ein verbundenes `<label>`,
  4. ein Button zum Abschicken.
  5. Beim Abschicken lädt die Seite **nicht** neu, sondern der Absatz `#danke` zeigt `Danke, <Name>!` (also z. B. `Danke, Alex!`).
hinweise:
  - "Label und Feld verbindest du mit `for` und `id`: `<label for=\"name\">Name</label> <input id=\"name\" name=\"name\" required>`"
  - "Im JavaScript: `form.addEventListener(\"submit\", (e) => { e.preventDefault(); … })`"
  - "Den Namen bekommst du mit `new FormData(form).get(\"name\")`."
pruefungen:
  - text: Es gibt ein Formular `#anmeldung` mit Pflichtfeld `name`.
    test: |
      return !!document.querySelector('#anmeldung [name="name"][required]');
  - text: Es gibt ein Pflichtfeld `email` mit `type="email"`.
    test: |
      return !!document.querySelector('#anmeldung input[type="email"][name="email"][required]');
  - text: Jedes Feld hat ein verbundenes Label.
    test: |
      const felder = [...document.querySelectorAll("#anmeldung input, #anmeldung textarea, #anmeldung select")]
        .filter(f => !["submit", "button", "hidden"].includes(f.type));
      return felder.length >= 2 && felder.every(f => f.labels && f.labels.length > 0);
  - text: "Abschicken zeigt `Danke, Alex!` in `#danke`, ohne neu zu laden."
    test: |
      const form = document.querySelector("#anmeldung");
      form.querySelector('[name="name"]').value = "Alex";
      form.querySelector('[name="email"]').value = "alex@example.org";
      window.__nochDa = true;
      form.requestSubmit();
      await new Promise(r => setTimeout(r, 50));
      return window.__nochDa === true && document.querySelector("#danke").textContent.trim() === "Danke, Alex!";
---
=== html ===
<form id="anmeldung">
  <!-- Felder hier -->
</form>
<p id="danke" aria-live="polite"></p>
=== js ===
// Formular verarbeiten

=== loesung html ===
<form id="anmeldung">
  <p>
    <label for="name">Name</label>
    <input id="name" name="name" required>
  </p>
  <p>
    <label for="email">E-Mail</label>
    <input id="email" name="email" type="email" required>
  </p>
  <button type="submit">Anmelden</button>
</form>
<p id="danke" aria-live="polite"></p>
=== loesung js ===
const form = document.querySelector("#anmeldung");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = new FormData(form).get("name").trim();
  document.querySelector("#danke").textContent = `Danke, ${name}!`;
  form.reset();
});
```

## Mit KI bauen

KI-Tools erzeugen Formulare in Sekunden, vergessen aber oft Labels oder bauen Buttons aus `<div>`. Fordere Barrierefreiheit ausdrücklich ein:

```
Erstelle ein HTML-Formular zum Anlegen einer Lernkarte (Frage, Antwort,
Kategorie als Auswahlliste). Anforderungen: jedes Feld mit <label>,
Pflichtfelder mit required, Fehlermeldungen in Worten mit aria-live,
vollständig per Tastatur bedienbar. Erkläre, welche WCAG-Regeln du beachtest.
```

Teste das Ergebnis danach selbst mit der Tastatur.

## Zusammenfassung

- Formulare bestehen aus `<form>`, `<label>`, Eingabefeldern und einem Submit-Button. Felder brauchen ein `name`.
- Der passende `type` liefert Prüfung und die richtige Handytastatur.
- `required`, `minlength`, `min`/`max` und `pattern` prüfen im Browser, ersetzen aber **nie** die Prüfung auf dem Server.
- In JavaScript reagierst du auf `submit`, verhinderst das Neuladen mit `preventDefault()` und liest Werte mit `FormData`.
- Barrierefrei heißt: Labels, Tastaturbedienung, sichtbarer Fokus, Fehler in Worten, genug Kontrast.
