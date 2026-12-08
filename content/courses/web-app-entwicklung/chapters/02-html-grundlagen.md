---
title: HTML-Grundlagen
summary: Mit HTML gibst du einer Seite Struktur. So schreibst du deine erste eigene Seite.
duration: 50
status: draft
objectives:
  - Du kennst den Grundaufbau eines HTML-Dokuments.
  - Du kannst Überschriften, Absätze, Listen, Links, Bilder und Tabellen einsetzen.
  - Du verstehst, warum semantisches HTML wichtig ist.
  - Du findest typische Fehler in HTML-Code selbst.
---

## Elemente und Tags

HTML (*HyperText Markup Language*) ist keine Programmiersprache, sondern eine **Auszeichnungssprache**: Du markierst Text, damit der Browser weiß, was er bedeutet. Ist das eine Überschrift? Ein Link? Eine Liste?

HTML besteht aus **Elementen**. Ein Element wird meist von einem öffnenden und einem schließenden **Tag** eingerahmt:

```html
<p>Das ist ein Absatz.</p>
```

- `<p>` öffnet den Absatz (*paragraph*),
- `</p>` schließt ihn (mit Schrägstrich),
- dazwischen steht der **Inhalt**.

Elemente können **Attribute** haben. Sie stehen im öffnenden Tag und liefern zusätzliche Informationen, immer als `name="wert"`:

```html
<a href="https://www.htwsaar.de" target="_blank">Zur htw saar</a>
```

Manche Elemente haben keinen Inhalt und darum kein schließendes Tag. Man nennt sie **leere Elemente**, zum Beispiel `<img>`, `<br>`, `<input>` und `<meta>`.

Elemente lassen sich **verschachteln**. Wichtig ist, dass du sie in umgekehrter Reihenfolge wieder schließt, wie bei Klammern in der Mathematik:

```html
<p>Das ist <strong>sehr</strong> wichtig.</p>   <!-- richtig -->
<p>Das ist <strong>sehr</p> wichtig.</strong>   <!-- falsch -->
```

Text zwischen `<!--` und `-->` ist ein **Kommentar**. Der Browser zeigt ihn nicht an, er ist nur eine Notiz für Menschen.

## Probier es aus

Ändere den Text, füge einen zweiten Absatz hinzu oder mache ein Wort mit `<strong>` fett. Die Vorschau rechts aktualisiert sich von selbst.

```live
---
title: Dein erstes HTML
height: 220
---
<h1>Hallo Web!</h1>
<p>Das ist meine <strong>erste</strong> eigene Seite.</p>
<p>Ich lerne gerade <em>HTML</em> an der htw saar.</p>
<!-- Dieser Kommentar ist in der Vorschau unsichtbar -->
```

## Das Grundgerüst

Jede vollständige HTML-Seite hat denselben Rahmen:

```html
<!DOCTYPE html>
<html lang="de">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Meine erste Seite</title>
  </head>
  <body>
    <h1>Hallo Web!</h1>
    <p>Das ist meine erste eigene Seite.</p>
  </body>
</html>
```

| Teil | Bedeutung |
|---|---|
| `<!DOCTYPE html>` | sagt dem Browser: modernes HTML (HTML5) |
| `<html lang="de">` | Wurzel der Seite, `lang` nennt die Sprache (wichtig für Screenreader und Silbentrennung) |
| `<head>` | Informationen **über** die Seite, nicht sichtbar |
| `<meta charset="UTF-8">` | Zeichensatz, damit Umlaute wie „ä“ richtig erscheinen |
| `<meta name="viewport" …>` | sorgt dafür, dass die Seite auf dem Handy nicht winzig dargestellt wird |
| `<title>` | Text im Browser-Tab und in Suchergebnissen |
| `<body>` | alles, was **sichtbar** ist |

> **Merke:** Der Browser ist sehr fehlertolerant. Er zeigt auch kaputtes HTML irgendwie an. Gerade deshalb lohnt es sich, sauber zu arbeiten: Fehler fallen sonst erst spät auf.

## Text strukturieren

Überschriften gibt es in sechs Stufen, von `<h1>` (die wichtigste, meist nur einmal pro Seite) bis `<h6>`. Sie bilden die **Gliederung** der Seite, wie das Inhaltsverzeichnis eines Buchs. Wähle die Stufe nach der Bedeutung, nicht nach der Schriftgröße; die Größe regelst du später mit CSS.

| Element | Bedeutung |
|---|---|
| `<h1>` bis `<h6>` | Überschriften, `h1` ist die wichtigste |
| `<p>` | Absatz |
| `<strong>` | wichtig (meist fett dargestellt) |
| `<em>` | betont (meist kursiv dargestellt) |
| `<br>` | Zeilenumbruch innerhalb eines Absatzes (sparsam verwenden) |
| `<code>` | Code im Fließtext |

## Listen

Es gibt zwei Arten von Listen. Beide enthalten Listenpunkte `<li>` (*list item*):

```html
<ul>                <!-- unordered list: Aufzählung mit Punkten -->
  <li>HTML</li>
  <li>CSS</li>
</ul>

<ol>                <!-- ordered list: nummeriert -->
  <li>Datei anlegen</li>
  <li>Im Browser öffnen</li>
</ol>
```

Verwende `<ol>`, wenn die Reihenfolge eine Rolle spielt (Anleitung, Rangliste), sonst `<ul>`. Auch Navigationsmenüs sind übrigens fast immer eine `<ul>`.

## Links und Bilder

Ein Link (*anchor*) braucht das Attribut `href`. Das Ziel kann eine andere Website, eine Datei im selben Projekt oder eine Stelle auf der Seite sein:

```html
<a href="https://moodle.htwsaar.de">Moodle</a>          <!-- absolute URL -->
<a href="impressum.html">Impressum</a>                  <!-- relative URL: Datei im selben Ordner -->
<a href="#kontakt">Zum Kontakt</a>                      <!-- Anker: Element mit id="kontakt" -->
<a href="mailto:info@example.org">Schreib uns</a>       <!-- öffnet das Mailprogramm -->
```

Bilder bindest du mit `<img>` ein. Zwei Attribute sind Pflicht:

```html
<img src="campus.jpg" alt="Studierende vor dem Hauptgebäude der htw saar">
```

- `src` ist die Bildquelle.
- `alt` ist der **Alternativtext**: Er wird vorgelesen, wenn jemand einen Screenreader nutzt, und angezeigt, wenn das Bild nicht lädt. Beschreibe, was auf dem Bild wichtig ist. Rein dekorative Bilder bekommen ein leeres `alt=""`.

```frage
{
  "id": "alt-text",
  "type": "single",
  "question": "Welcher Alternativtext ist für ein Foto vom Campus-Eingang am besten?",
  "options": [
    { "text": "`alt=\"Haupteingang der htw saar mit Glasfassade\"`", "correct": true },
    { "text": "`alt=\"bild1.jpg\"`" },
    { "text": "`alt=\"Bild\"`" },
    { "text": "Kein `alt`-Attribut, das Bild ist ja sichtbar." }
  ],
  "explanation": "Der Alternativtext beschreibt den Inhalt des Bildes. Dateinamen oder „Bild“ helfen Menschen mit Screenreader nicht weiter."
}
```

## Tabellen

Tabellen sind für **tabellarische Daten** da, zum Beispiel einen Stundenplan, nicht für das Layout einer Seite.

```live
---
title: Ein kleiner Stundenplan
height: 200
---
=== html ===
<table>
  <caption>Mein Stundenplan</caption>
  <thead>
    <tr><th>Tag</th><th>Fach</th><th>Raum</th></tr>
  </thead>
  <tbody>
    <tr><td>Montag</td><td>Web-App-Entwicklung</td><td>5.01</td></tr>
    <tr><td>Mittwoch</td><td>Projektmanagement</td><td>2.14</td></tr>
  </tbody>
</table>
=== css ===
table { border-collapse: collapse; }
th, td { border: 1px solid #ccc; padding: 4px 10px; text-align: left; }
caption { font-weight: bold; margin-bottom: 4px; }
```

- `<tr>` ist eine Zeile (*table row*), `<th>` eine Kopfzelle, `<td>` eine Datenzelle.
- `<thead>` und `<tbody>` trennen Kopf und Inhalt, `<caption>` ist die Beschriftung.

Füge in der Vorschau eine dritte Zeile für Freitag hinzu.

## Semantisch statt beliebig

Man könnte eine ganze Seite nur aus `<div>`-Kästen bauen. `<div>` und `<span>` sind **bedeutungslose** Container: Sie gruppieren nur. Besser ist es, Elemente zu verwenden, die ihre **Bedeutung** ausdrücken:

```html
<header>Logo und Navigation</header>
<nav>Hauptmenü</nav>
<main>
  <article>
    <h2>Neuigkeiten</h2>
    <p>…</p>
  </article>
  <aside>Termine</aside>
</main>
<footer>Impressum</footer>
```

| Element | Wofür |
|---|---|
| `<header>` | Kopfbereich (Logo, Titel) |
| `<nav>` | Navigation |
| `<main>` | Hauptinhalt, genau einmal pro Seite |
| `<article>` | in sich geschlossener Inhalt (Beitrag, Karte) |
| `<section>` | thematischer Abschnitt mit Überschrift |
| `<aside>` | Nebeninhalt (Infokasten, Seitenleiste) |
| `<footer>` | Fußbereich |

Warum das wichtig ist:

1. **Barrierefreiheit:** Screenreader können direkt zum Hauptinhalt oder zur Navigation springen.
2. **Suchmaschinen** verstehen die Seite besser.
3. **Du selbst** und dein Team lesen den Code leichter.

Und genauso wichtig: Für Klickbares nimmst du `<button>` (Aktion auf der Seite) oder `<a>` (geht woanders hin), nie ein `<div>` mit Klick-Funktion. Ein echter Button ist automatisch mit der Tastatur bedienbar.

## Typische Fehler finden

Diese Fehler passieren am Anfang allen:

- ein Tag wird nicht geschlossen (`<p>Text` ohne `</p>`),
- Anführungszeichen am Attribut fehlen oder sind doppelt,
- `alt` am Bild fehlt,
- Elemente sind falsch verschachtelt (`<li>` direkt im `<body>` statt in `<ul>`),
- mehrere `<h1>` oder übersprungene Ebenen (`<h1>` → `<h4>`).

Ein guter Helfer ist der **Validator** des W3C (validator.w3.org). Er prüft dein HTML und erklärt Fehler.

## Übung: Deine Lerngruppen-Seite

```uebung
---
id: lerngruppe
lernziel: 2
title: Steckbrief der Lerngruppe
height: 320
aufgabe: |
  Baue eine kleine Seite für deine Lerngruppe. Sie soll enthalten:

  1. eine Hauptüberschrift `<h1>` mit dem Namen der Gruppe,
  2. eine Aufzählung (`<ul>`) mit **mindestens drei** Mitgliedern,
  3. einen Link zu `https://moodle.htwsaar.de`,
  4. ein Bild mit Alternativtext (als Quelle kannst du `logo.png` nehmen),
  5. und alles Sichtbare im Hauptbereich `<main>`.

  Klicke dann auf **Prüfen**.
hinweise:
  - "Eine Aufzählung sieht so aus: `<ul><li>Anna</li><li>Ben</li></ul>`"
  - "Ein Link: `<a href=\"https://moodle.htwsaar.de\">Moodle</a>`"
  - "Das Bild braucht `src` und `alt`: `<img src=\"logo.png\" alt=\"Logo der Gruppe\">`"
pruefungen:
  - text: Es gibt genau eine `<h1>` mit Text.
    test: |
      const h = document.querySelectorAll("h1");
      return h.length === 1 && h[0].textContent.trim().length > 0;
  - text: Eine `<ul>` enthält mindestens drei `<li>`.
    test: |
      return [...document.querySelectorAll("ul")].some(u => u.querySelectorAll("li").length >= 3);
  - text: Ein Link führt zu `https://moodle.htwsaar.de`.
    test: |
      return !!document.querySelector('a[href^="https://moodle.htwsaar.de"]');
  - text: Ein Bild hat einen sinnvollen Alternativtext (mindestens 3 Zeichen).
    test: |
      return [...document.querySelectorAll("img")].some(i => (i.getAttribute("alt") || "").trim().length >= 3);
  - text: Überschrift, Liste, Link und Bild stehen in `<main>`.
    test: |
      const m = document.querySelector("main");
      return !!m && ["h1", "ul", "a", "img"].every(t => m.querySelector(t));
---
=== html ===
<!-- Schreibe hier deine Seite -->
<h1>Unsere Lerngruppe</h1>

=== loesung html ===
<main>
  <h1>Die Web-Füchse</h1>
  <img src="logo.png" alt="Logo der Web-Füchse: ein Fuchs mit Laptop">
  <p>Wir treffen uns jeden Dienstag in der Bibliothek.</p>
  <ul>
    <li>Anna</li>
    <li>Ben</li>
    <li>Chiara</li>
  </ul>
  <p><a href="https://moodle.htwsaar.de">Zu unserem Moodle-Kurs</a></p>
</main>
```

## Auf deinem Rechner

Was hier im Browser klappt, geht genauso auf deinem Computer:

1. Lege einen Ordner `meine-seite` an und darin eine Datei `index.html`.
2. Öffne sie mit einem Editor. Empfehlung: **Visual Studio Code** (kostenlos).
3. Kopiere das Grundgerüst hinein, ergänze deinen Steckbrief und öffne die Datei per Doppelklick im Browser.
4. Nach jeder Änderung: speichern und im Browser neu laden (`F5`).

## Mit KI bauen

Lass dir von einem KI-Assistenten eine Seite erzeugen und **lies den Code danach selbst**:

```
Erstelle eine einfache HTML-Seite für eine Lerngruppe mit Überschrift,
kurzer Beschreibung, einer Liste der Termine und einem Kontaktlink.
Nutze semantische HTML-Elemente und erkläre jedes Element in einem Satz.
```

Frag dich: Welche Elemente kennst du schon? Hat die KI wirklich semantische Elemente verwendet? Hat jedes Bild einen Alternativtext? Kopiere den Code in die Übung oben und prüfe ihn.

## Zusammenfassung

- HTML beschreibt die **Struktur** einer Seite mit Elementen, Tags und Attributen.
- `<head>` enthält Metadaten, `<body>` den sichtbaren Inhalt.
- Überschriften bilden die Gliederung, Listen ordnen Aufzählungen, `<a>` verlinkt, `<img>` braucht immer `alt`.
- Tabellen nur für Daten, nie fürs Layout.
- Semantische Elemente wie `<header>`, `<main>`, `<nav>` und `<footer>` machen Seiten verständlicher und barrierefreier.
