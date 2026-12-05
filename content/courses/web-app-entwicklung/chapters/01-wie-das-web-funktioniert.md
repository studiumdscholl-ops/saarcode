---
title: Wie das Web funktioniert
summary: Was passiert eigentlich, wenn du eine Adresse in den Browser tippst?
duration: 25
status: draft
objectives:
  - Du kannst erklären, was Client und Server sind.
  - Du weißt, was eine URL, DNS und HTTP sind.
  - Du kennst den Unterschied zwischen Website und Web-App.
---

## Ein Gespräch zwischen zwei Rechnern

Wenn du `https://www.htwsaar.de` aufrufst, passiert in Sekundenbruchteilen eine ganze Kette von Schritten:

1. **Du** (genauer: dein Browser, der **Client**) möchtest eine Seite haben.
2. Der Browser fragt das **DNS** (Domain Name System), welche IP-Adresse hinter `www.htwsaar.de` steckt. DNS ist das Telefonbuch des Internets.
3. Der Browser schickt eine **HTTP-Anfrage** (Request) an diese Adresse.
4. Ein **Server** nimmt die Anfrage an und schickt eine **Antwort** (Response) zurück, meist HTML.
5. Der Browser liest das HTML, lädt weitere Dateien nach (CSS, JavaScript, Bilder) und zeichnet die Seite.

> **Merksatz:** Der Client fragt, der Server antwortet. Jede Webseite entsteht aus vielen solchen Frage-Antwort-Runden.

## Die Bestandteile einer URL

```
https://www.htwsaar.de/studium?fach=dbit#bewerbung
└─┬─┘   └──────┬──────┘└──┬───┘└───┬───┘└────┬───┘
Protokoll    Domain      Pfad   Parameter  Anker
```

- **Protokoll:** `https` ist HTTP mit Verschlüsselung. Heute Standard.
- **Domain:** der menschenlesbare Name des Servers.
- **Pfad:** welche Seite auf dem Server gemeint ist.
- **Parameter:** zusätzliche Angaben, z. B. Filter oder Suchbegriffe.
- **Anker:** eine Stelle innerhalb der Seite.

## Die drei Sprachen des Browsers

| Sprache | Aufgabe | Vergleich |
|---|---|---|
| **HTML** | Struktur und Inhalt | das Skelett |
| **CSS** | Aussehen und Layout | die Kleidung |
| **JavaScript** | Verhalten und Interaktion | die Muskeln |

Alles, was du im Browser siehst, besteht aus diesen drei Bausteinen. Auch Seiten, die mit großen Frameworks oder KI-Tools gebaut wurden, kommen am Ende als HTML, CSS und JavaScript im Browser an.

## Website oder Web-App?

Die Grenze ist fließend, aber eine Faustregel hilft:

- Eine **Website** zeigt vor allem Inhalte. Alle Besucher sehen ungefähr dasselbe. Beispiel: die Seite eines Restaurants.
- Eine **Web-App** reagiert auf dich. Du meldest dich an, speicherst Daten, die App verändert sich durch deine Eingaben. Beispiele: Moodle, Online-Banking, diese App hier (Saarcode).

Web-Apps brauchen deshalb oft zusätzlich ein **Backend**: einen Server mit eigener Logik und meist eine **Datenbank**.

## Selbst ausprobieren

1. Öffne in deinem Browser eine beliebige Seite.
2. Drücke `F12` (oder Rechtsklick → *Untersuchen*), um die **Entwicklertools** zu öffnen.
3. Wechsle zum Reiter **Netzwerk** und lade die Seite neu.

Du siehst jetzt jede einzelne Anfrage, die der Browser stellt. Zähle grob: Wie viele sind es? Welche Dateitypen erkennst du?

## Mit KI weiterlernen

KI-Assistenten sind gut darin, Konzepte auf dein Niveau herunterzubrechen. Probiere zum Beispiel diesen Prompt:

```
Erkläre mir den Ablauf einer HTTP-Anfrage wie einem Erstsemester.
Nutze ein Alltagsbeispiel und stelle mir danach drei Kontrollfragen.
```

Prüfe die Antwort kritisch: Stimmt sie mit diesem Kapitel überein?

## Zusammenfassung

- Der **Browser** (Client) stellt Anfragen, der **Server** antwortet.
- **DNS** übersetzt Domains in IP-Adressen, **HTTP(S)** ist die Sprache der Anfragen.
- Im Browser landet immer **HTML, CSS und JavaScript**.
- **Web-Apps** sind interaktiv und brauchen meist ein Backend mit Datenbank.
