---
title: Deine erste Web-App mit KI
summary: Du baust eine kleine Lernkarten-App, zusammen mit einem KI-Assistenten, und verstehst jeden Schritt.
duration: 60
status: draft
objectives:
  - Du kannst eine Web-App-Idee in Anforderungen zerlegen.
  - Du kannst gute Prompts für Code-Generierung schreiben.
  - Du prüfst KI-generierten Code kritisch und passt ihn selbst an.
---

## Das Ziel

Wir bauen eine **Lernkarten-App**: Vorne steht eine Frage, ein Klick dreht die Karte um und zeigt die Antwort. Die App merkt sich, welche Karten du schon kannst.

Das klingt einfach, enthält aber alles, was eine Web-App ausmacht: **Daten**, **Darstellung**, **Interaktion** und **Speichern**.

## Schritt 1: Anforderungen aufschreiben

Bevor du eine KI fragst, schreib auf, was die App können soll. Je klarer du bist, desto besser das Ergebnis:

- Es gibt eine Liste von Karten mit `frage` und `antwort`.
- Eine Karte wird angezeigt; Klick dreht sie um.
- Buttons „Kann ich“ und „Nochmal“.
- Die App zeigt an, wie viele Karten du schon kannst.
- Der Fortschritt bleibt nach dem Neuladen erhalten.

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

## Schritt 3: Den Code verstehen

Lies den generierten Code, bevor du ihn benutzt. Prüfe dabei mit dem Wissen aus den letzten Kapiteln:

| Frage | Kapitel |
|---|---|
| Ist das HTML semantisch aufgebaut? | HTML-Grundlagen |
| Werden Farben über Variablen gesteuert? | CSS-Grundlagen |
| Wo wird auf Klicks reagiert? Wo wird gespeichert? | JavaScript-Grundlagen |

Wenn du eine Zeile nicht verstehst, frag nach: *„Erkläre mir Zeile 12 von app.js.“*

## Schritt 4: Selbst anpassen

Jetzt wird es deine App. Ändere **ohne KI**:

1. Ersetze die Beispielkarten durch fünf Fragen aus diesem Kurs.
2. Ändere die Akzentfarbe.
3. Füge einen Button „Fortschritt zurücksetzen“ hinzu.

Klappt etwas nicht, öffne die **Konsole** (`F12`). Fehlermeldungen dort sind dein bester Hinweis.

## Typische Fallen bei KI-Code

- **Zu viel auf einmal:** Große Prompts erzeugen große, schwer prüfbare Antworten. Lieber in Schritten bauen.
- **Veraltete Muster:** KI schlägt manchmal alte Techniken vor. Frag nach, ob es eine modernere Variante gibt.
- **Unsichtbare Fehler:** Code kann laufen und trotzdem falsch sein. Teste Randfälle: Was passiert ohne Karten?
- **Geheimnisse:** API-Schlüssel gehören nie in Frontend-Code, den jeder im Browser lesen kann.

## Selbst programmieren oder KI?

Beides. Die KI beschleunigt dich, aber nur wer den Code versteht, kann ihn prüfen, reparieren und erweitern. Darum lernst du in diesem Buch immer beide Wege.

## Zusammenfassung

- Erst **Anforderungen**, dann Prompt, dann Code.
- Gute Prompts nennen **Rolle, Ziel, Rahmen und Format**.
- KI-Code wird **gelesen, verstanden und angepasst**, nie blind übernommen.
- Mit HTML, CSS und JavaScript hast du jetzt alles für eine erste eigene Web-App.
