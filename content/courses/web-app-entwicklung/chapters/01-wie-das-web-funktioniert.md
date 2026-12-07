---
title: Wie das Web funktioniert
summary: Was passiert eigentlich, wenn du eine Adresse in den Browser tippst?
duration: 35
status: draft
objectives:
  - Du kannst erklären, was Client und Server sind.
  - Du weißt, was eine URL, DNS und HTTP sind.
  - Du kennst HTTP-Methoden und Statuscodes.
  - Du kennst den Unterschied zwischen Website und Web-App sowie zwischen Frontend und Backend.
---

## Internet und Web sind nicht dasselbe

Das **Internet** ist das weltweite Netz aus verbundenen Rechnern, die Infrastruktur: Kabel, Funk, Router. Über das Internet laufen viele Dienste: E-Mail, Videotelefonie, Online-Spiele und eben das **World Wide Web**.

Das **Web** ist der Teil, den du mit dem Browser nutzt: Seiten, die über Links verbunden sind. Erfunden hat es Tim Berners-Lee 1989 am CERN, mit drei Ideen, die bis heute tragen:

- **HTML** beschreibt Seiten,
- **URLs** geben jeder Seite eine Adresse,
- **HTTP** regelt, wie Seiten übertragen werden.

## Ein Gespräch zwischen zwei Rechnern

Wenn du `https://www.htwsaar.de` aufrufst, passiert in Sekundenbruchteilen eine ganze Kette von Schritten:

1. **Du** (genauer: dein Browser, der **Client**) möchtest eine Seite haben.
2. Der Browser fragt das **DNS** (Domain Name System), welche IP-Adresse hinter `www.htwsaar.de` steckt. DNS ist das Telefonbuch des Internets.
3. Der Browser baut eine Verbindung zu dieser Adresse auf, bei `https` verschlüsselt.
4. Er schickt eine **HTTP-Anfrage** (Request).
5. Ein **Server** nimmt die Anfrage an und schickt eine **Antwort** (Response) zurück, meist HTML.
6. Der Browser liest das HTML, lädt weitere Dateien nach (CSS, JavaScript, Bilder) und zeichnet die Seite.

> **Merksatz:** Der Client fragt, der Server antwortet. Jede Webseite entsteht aus vielen solchen Frage-Antwort-Runden.

Eine **IP-Adresse** ist die eigentliche Nummer eines Rechners im Netz, zum Beispiel `134.96.7.10`. Menschen merken sich Namen besser als Zahlen, darum gibt es Domains und DNS.

## Die Bestandteile einer URL

```
https://www.htwsaar.de/studium?fach=dbit#bewerbung
└─┬─┘   └──────┬──────┘└──┬───┘└───┬───┘└────┬───┘
Protokoll    Domain      Pfad   Parameter  Anker
```

- **Protokoll:** `https` ist HTTP mit Verschlüsselung. Heute Standard.
- **Domain:** der menschenlesbare Name des Servers.
- **Pfad:** welche Seite auf dem Server gemeint ist.
- **Parameter** (Query): zusätzliche Angaben nach dem `?`, mehrere mit `&` getrennt, z. B. `?suche=html&seite=2`.
- **Anker** (Fragment): eine Stelle innerhalb der Seite. Er wird nicht an den Server geschickt.

```frage
{
  "id": "url-pfad",
  "type": "gap",
  "question": "Ergänze die Teile der URL `https://moodle.htwsaar.de/course/view.php?id=42`.",
  "text": "Das Protokoll ist {{https}}, die Domain ist {{moodle.htwsaar.de}} und der Parameter heißt {{id}}.",
  "explanation": "Nach dem Protokoll folgt die Domain, dann der Pfad `/course/view.php`, nach dem `?` die Parameter (hier `id=42`)."
}
```

## Was in einer HTTP-Nachricht steht

HTTP ist ein einfaches Textformat. Eine Anfrage sieht vereinfacht so aus:

```
GET /studium HTTP/1.1
Host: www.htwsaar.de
Accept: text/html
```

Und die Antwort des Servers:

```
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8

<!DOCTYPE html>
<html> … </html>
```

Jede Anfrage nennt eine **Methode**, also was der Client will:

| Methode | Bedeutung | Beispiel |
|---|---|---|
| `GET` | Daten abrufen | eine Seite laden |
| `POST` | Daten senden, etwas Neues anlegen | Formular abschicken, Beitrag erstellen |
| `PUT` / `PATCH` | Daten ändern | Profil bearbeiten |
| `DELETE` | Daten löschen | Nachricht löschen |

Jede Antwort hat einen **Statuscode**. Die erste Ziffer verrät die Art:

| Code | Bedeutung |
|---|---|
| `2xx` | Erfolg, z. B. `200 OK`, `201 Created` |
| `3xx` | Umleitung, z. B. `301 Moved Permanently` |
| `4xx` | Fehler beim Client, z. B. `404 Not Found`, `401 Unauthorized`, `403 Forbidden` |
| `5xx` | Fehler beim Server, z. B. `500 Internal Server Error` |

> **Faustregel:** Bei `4xx` hat die Anfrage nicht gepasst (falsche Adresse, nicht angemeldet). Bei `5xx` hat der Server ein Problem, egal wie gut die Anfrage war.

## HTTP ist zustandslos

Der Server vergisst nach jeder Antwort, wer du warst. Jede Anfrage steht für sich. Damit Web-Apps sich trotzdem merken können, dass du angemeldet bist, schickt der Browser bei jeder Anfrage ein kleines Stück Information mit, meist ein **Cookie** mit einer Sitzungskennung. Genau so erkennt dich Saarcode, wenn du über Moodle kommst.

## Die drei Sprachen des Browsers

| Sprache | Aufgabe | Vergleich |
|---|---|---|
| **HTML** | Struktur und Inhalt | das Skelett |
| **CSS** | Aussehen und Layout | die Kleidung |
| **JavaScript** | Verhalten und Interaktion | die Muskeln |

Alles, was du im Browser siehst, besteht aus diesen drei Bausteinen. Auch Seiten, die mit großen Frameworks oder KI-Tools gebaut wurden, kommen am Ende als HTML, CSS und JavaScript im Browser an.

Hier siehst du alle drei zusammen. Klick auf die Reiter, um zwischen HTML, CSS und JavaScript zu wechseln, und klick dann auf den Button in der Vorschau:

```live
---
title: HTML, CSS und JavaScript im Zusammenspiel
height: 200
---
=== html ===
<h1>Willkommen bei Saarcode</h1>
<button id="knopf">Klick mich</button>
<p id="ausgabe"></p>
=== css ===
h1 { color: #00434e; }
button {
  background: #d24324;
  color: white;
  border: 0;
  padding: 8px 16px;
  border-radius: 6px;
}
=== js ===
document.querySelector("#knopf").addEventListener("click", () => {
  document.querySelector("#ausgabe").textContent = "JavaScript hat reagiert!";
});
```

## Frontend und Backend

- Das **Frontend** ist alles, was im Browser läuft: HTML, CSS, JavaScript. Jeder kann es sich ansehen (`F12`).
- Das **Backend** läuft auf dem Server: Es prüft Anmeldungen, rechnet, speichert Daten in einer **Datenbank** und liefert Antworten.

Wer beides kann, nennt sich **Full-Stack-Entwickler**. Daraus folgt eine wichtige Regel: Geheimnisse wie Passwörter oder API-Schlüssel gehören **nie** ins Frontend.

## Website oder Web-App?

Die Grenze ist fließend, aber eine Faustregel hilft:

- Eine **Website** zeigt vor allem Inhalte. Alle Besucher sehen ungefähr dasselbe. Beispiel: die Seite eines Restaurants.
- Eine **Web-App** reagiert auf dich. Du meldest dich an, speicherst Daten, die App verändert sich durch deine Eingaben. Beispiele: Moodle, Online-Banking, diese App hier (Saarcode).

Web-Apps brauchen deshalb oft zusätzlich ein **Backend** mit Datenbank. In diesem Lernbuch baust du Schritt für Schritt eine eigene Web-App: eine **Lernkarten-App**, erst mit KI, dann selbst, am Ende mit Datenbank und online.

```frage
{
  "id": "statuscode-404",
  "type": "single",
  "question": "Du rufst eine Seite auf, die es nicht gibt. Welchen Statuscode bekommst du typischerweise?",
  "options": [
    { "text": "`404 Not Found`", "correct": true },
    { "text": "`200 OK`" },
    { "text": "`500 Internal Server Error`" },
    { "text": "`301 Moved Permanently`" }
  ],
  "explanation": "`4xx` heißt: Die Anfrage passt nicht. `404` bedeutet, dass unter dieser Adresse nichts gefunden wurde."
}
```

## Selbst ausprobieren

1. Öffne in deinem Browser eine beliebige Seite.
2. Drücke `F12` (oder Rechtsklick → *Untersuchen*), um die **Entwicklertools** zu öffnen.
3. Wechsle zum Reiter **Netzwerk** und lade die Seite neu.

Du siehst jetzt jede einzelne Anfrage, die der Browser stellt. Zähle grob: Wie viele sind es? Welche Dateitypen erkennst du? Klicke eine Anfrage an: Unter *Header* findest du Methode und Statuscode. Tippe danach eine Adresse ein, die es nicht gibt (z. B. `/gibtsnicht`), und schau dir den Statuscode an.

## Mit KI weiterlernen

KI-Assistenten sind gut darin, Konzepte auf dein Niveau herunterzubrechen. Probiere zum Beispiel diesen Prompt:

```
Erkläre mir den Ablauf einer HTTP-Anfrage wie einem Erstsemester.
Nutze ein Alltagsbeispiel und stelle mir danach drei Kontrollfragen.
```

Prüfe die Antwort kritisch: Stimmt sie mit diesem Kapitel überein? Oder frag den **KI-Tutor** unten rechts, er kennt dieses Kapitel.

## Zusammenfassung

- Das **Web** ist ein Dienst im **Internet**, gebaut auf HTML, URLs und HTTP.
- Der **Browser** (Client) stellt Anfragen, der **Server** antwortet.
- **DNS** übersetzt Domains in IP-Adressen, **HTTP(S)** ist die Sprache der Anfragen.
- Anfragen haben eine **Methode** (`GET`, `POST`, …), Antworten einen **Statuscode** (`200`, `404`, `500`, …).
- HTTP ist **zustandslos**, Anmeldungen funktionieren über Cookies.
- Im Browser landet immer **HTML, CSS und JavaScript** (Frontend), Daten und Logik liegen im **Backend**.
