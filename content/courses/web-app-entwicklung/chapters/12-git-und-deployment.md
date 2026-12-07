---
title: Git, GitHub und Veröffentlichen
summary: Du versionierst deinen Code mit Git, arbeitest mit GitHub im Team und bringst deine Web-App ins Internet.
duration: 60
status: draft
objectives:
  - Du verstehst, wozu Versionsverwaltung dient, und kennst die wichtigsten Git-Befehle.
  - Du arbeitest mit Branches und Pull Requests.
  - Du veröffentlichst eine Web-App auf einem Hosting-Dienst.
  - Du gehst sicher mit Geheimnissen wie API-Schlüsseln um.
---

## Warum Versionsverwaltung?

Kennst du Dateien wie `hausarbeit_final_v3_wirklich_final.docx`? Beim Programmieren wäre das ein Albtraum: Hunderte Dateien, mehrere Personen, und ab und zu macht eine Änderung alles kaputt.

**Git** löst das. Es ist ein **Versionsverwaltungssystem**, das jede Änderung an deinem Projekt mit Zeitpunkt, Autor und Beschreibung speichert. Damit kannst du:

- jederzeit zu einem früheren Stand zurück,
- nachvollziehen, wer wann was warum geändert hat,
- gefahrlos experimentieren (auf einem eigenen Zweig),
- mit anderen gleichzeitig am selben Code arbeiten.

Git ist der Standard in der Softwareentwicklung. Auch Saarcode selbst wird mit Git verwaltet, und die Kapitel dieses Buchs werden per Pull Request reviewt.

## Die Grundbegriffe

| Begriff | Bedeutung |
|---|---|
| **Repository** (Repo) | dein Projektordner mit der kompletten Versionsgeschichte |
| **Commit** | ein gespeicherter Stand mit Beschreibung, wie ein Speicherpunkt im Spiel |
| **Staging** | Auswahl der Änderungen, die in den nächsten Commit sollen |
| **Branch** | ein Entwicklungszweig, auf dem du unabhängig arbeitest |
| **Merge** | einen Branch mit einem anderen zusammenführen |
| **Remote** | eine Kopie des Repos auf einem Server, z. B. bei GitHub |
| **Push / Pull** | eigene Commits hochladen / fremde Commits herunterladen |

## Der Alltag mit Git

Git bedienst du über das Terminal oder über die Git-Ansicht in VS Code. Die Befehle im Terminal:

```bash
git init                     # einmalig: Ordner zum Repository machen
git status                   # was hat sich geändert?
git add index.html app.js    # Änderungen vormerken (Staging)
git add .                    # alle Änderungen vormerken
git commit -m "Karten lassen sich löschen"   # Commit mit Nachricht
git log --oneline            # Geschichte ansehen
```

Der Ablauf ist immer derselbe: **ändern → `git add` → `git commit`**.

```
Arbeitsordner ──git add──► Staging ──git commit──► Repository
```

### Gute Commits

- **Klein und zusammenhängend:** ein Commit = eine logische Änderung. „Formular für neue Karten“ ist gut, „diverses“ nicht.
- **Aussagekräftige Nachricht:** Was ändert sich, und wenn nötig warum. Schreib sie so, dass du sie in drei Monaten noch verstehst.
- **Nur funktionierender Code** auf dem Hauptzweig.

```frage
{
  "id": "git-reihenfolge",
  "type": "single",
  "question": "Du hast `app.js` geändert und willst die Änderung speichern. Welche Reihenfolge stimmt?",
  "options": [
    { "text": "`git add app.js`, dann `git commit -m \"…\"`, dann `git push`", "correct": true },
    { "text": "`git commit`, dann `git add`, dann `git push`" },
    { "text": "`git push`, dann `git commit`" },
    { "text": "`git init`, dann `git push`" }
  ],
  "explanation": "Erst vormerken (Staging), dann als Commit speichern, dann auf den Server (Remote) hochladen."
}
```

## .gitignore: was nicht ins Repo gehört

In einer Datei `.gitignore` listest du, was Git ignorieren soll:

```
node_modules/
.env
.DS_Store
```

- `node_modules/` enthält installierte Bibliotheken. Die kann jeder mit `npm install` neu holen.
- `.env` enthält **Geheimnisse** wie API-Schlüssel und Passwörter.

> **Wichtig:** Ein Geheimnis, das einmal committet und gepusht wurde, gilt als **verbrannt**, auch wenn du es später löschst: Es steht in der Geschichte. Ein solcher Schlüssel muss sofort beim Anbieter gesperrt und neu erzeugt werden. Bots durchsuchen öffentliche Repositories gezielt nach Schlüsseln.

## Branches

Auf dem Hauptzweig (`main`) liegt die funktionierende Version. Für jede neue Funktion legst du einen eigenen **Branch** an:

```bash
git switch -c suche-einbauen     # neuen Branch anlegen und wechseln
# … arbeiten, committen …
git switch main                  # zurück zum Hauptzweig
git merge suche-einbauen         # Funktion übernehmen
```

```
main     ●───●───────────●  (merge)
              \         /
suche          ●───●───●
```

Haben zwei Branches dieselbe Zeile unterschiedlich geändert, entsteht ein **Merge-Konflikt**. Git markiert die Stelle, und du entscheidest, welche Version (oder welche Mischung) richtig ist. Das ist normal und kein Grund zur Panik.

## GitHub und Pull Requests

**GitHub** (oder GitLab, Codeberg) ist ein Dienst, der Repositories im Internet bereitstellt. Dort arbeitet ein Team so:

1. Du pushst deinen Branch: `git push -u origin suche-einbauen`.
2. Auf GitHub öffnest du einen **Pull Request** (PR): „Bitte übernehmt meine Änderungen nach `main`.“
3. Andere sehen die Änderungen Zeile für Zeile, **kommentieren** und geben Feedback (*Code Review*).
4. Automatische Prüfungen laufen (Tests, Build).
5. Nach Freigabe wird der PR **gemergt**.

Code Reviews finden Fehler, verbreiten Wissen im Team und sind einer der wichtigsten Qualitätsfaktoren in Softwareprojekten. Gerade bei KI-generiertem Code ist ein zweiter Blick wertvoll.

## Deine App veröffentlichen

Damit andere deine App nutzen können, muss sie auf einem **Server** im Internet liegen. Das nennt man **Deployment** oder Hosting. Für Web-Apps aus HTML, CSS und JavaScript ist das heute einfach und für kleine Projekte kostenlos.

| Art | Was es ist | Beispiele |
|---|---|---|
| **Statisches Hosting** | liefert fertige Dateien aus (HTML, CSS, JS, Bilder) | GitHub Pages, Netlify, Vercel |
| **Plattform mit Server-Funktionen** | zusätzlich Backend-Code, der auf Anfrage läuft | Vercel, Netlify Functions, Render |
| **Eigener Server** | volle Kontrolle, volle Verantwortung (Updates, Sicherheit) | virtueller Server bei einem Hoster |

Der moderne Ablauf ist **Continuous Deployment**: Du verbindest das Hosting mit deinem GitHub-Repository. Jeder Push auf `main` baut und veröffentlicht die App automatisch. Viele Dienste erzeugen sogar für jeden Pull Request eine **Vorschau-URL**, auf der man die Änderung testen kann, bevor sie live geht.

Beispiel GitHub Pages für eine reine HTML/CSS/JS-App:

1. Repository auf GitHub anlegen und den Code pushen (`index.html` im Hauptordner).
2. Im Repository: *Settings* → *Pages* → Quelle „Deploy from a branch“, Branch `main`.
3. Nach kurzer Zeit ist die App unter `https://<name>.github.io/<repo>/` erreichbar.

### Checkliste vor dem Veröffentlichen

- [ ] Läuft die App ohne Fehler in der Konsole?
- [ ] Funktioniert sie auf dem Handy (Viewport-Tag, responsives Layout)?
- [ ] Ist sie mit der Tastatur bedienbar, haben Bilder `alt`-Texte?
- [ ] Sind **keine Geheimnisse** im Frontend-Code oder im Repository?
- [ ] Gibt es ein **Impressum** und eine **Datenschutzerklärung**, falls die Seite öffentlich ist? In Deutschland ist das für die meisten öffentlichen Angebote Pflicht.
- [ ] Läuft alles über **HTTPS**? (Bei den genannten Diensten automatisch.)

## Umgebungsvariablen

Backend-Code braucht oft Geheimnisse, zum Beispiel einen Datenbank-Zugang. Die gehören nicht in den Code, sondern in **Umgebungsvariablen**:

- lokal in einer Datei `.env` (steht in `.gitignore`),
- beim Hosting in den Projekteinstellungen,
- im Repository nur eine `.env.example` mit den **Namen** der Variablen, ohne Werte.

```bash
# .env (nie committen!)
DATENBANK_URL=postgres://…
API_SCHLUESSEL=sk-…
```

Saarcode macht es genauso: Der Schlüssel für den KI-Tutor steht nur in den Einstellungen des Servers.

```frage
{
  "id": "geheimnis-gepusht",
  "type": "single",
  "question": "Du merkst, dass du deine `.env` mit einem API-Schlüssel auf GitHub gepusht hast. Was ist der wichtigste Schritt?",
  "options": [
    { "text": "Den Schlüssel beim Anbieter sofort sperren und einen neuen erzeugen.", "correct": true },
    { "text": "Die Datei löschen und neu committen, dann ist alles gut." },
    { "text": "Das Repository auf privat stellen, dann reicht es." },
    { "text": "Nichts, solange niemand das Repository kennt." }
  ],
  "explanation": "Der Schlüssel steht in der Git-Geschichte und kann längst kopiert worden sein. Nur Sperren und Neuerzeugen beseitigt die Gefahr. Danach die `.env` in die `.gitignore` aufnehmen."
}
```

## Mit KI arbeiten

KI hilft beim Verstehen von Git-Fehlermeldungen und beim Schreiben von Commit-Nachrichten. Gib ihr die genaue Meldung:

```
Ich bekomme beim git push diese Meldung: [Meldung einfügen].
Erkläre mir, was passiert ist, und gib mir die Befehle zur Lösung.
Erkläre vor jedem Befehl, was er tut. Ich möchte keine Daten verlieren.
```

Vorsicht bei Befehlen mit `--force` oder `reset --hard`: Sie können Arbeit unwiderruflich löschen. Führe sie nur aus, wenn du verstehst, was passiert.

## Zusammenfassung

- **Git** speichert die Geschichte deines Projekts in **Commits**: ändern → `git add` → `git commit -m "…"`.
- Kleine Commits mit klaren Nachrichten. `.gitignore` hält `node_modules` und `.env` heraus.
- **Branches** für neue Funktionen, **Pull Requests** auf GitHub für Review und Zusammenführen.
- **Deployment:** statisches Hosting (GitHub Pages, Netlify, Vercel) reicht für Frontend-Apps, automatisch bei jedem Push.
- Vor dem Veröffentlichen: Konsole, Handy, Tastatur, keine Geheimnisse, Impressum und Datenschutz, HTTPS.
- Geheimnisse gehören in **Umgebungsvariablen**. Ein geleakter Schlüssel muss sofort gesperrt werden.
