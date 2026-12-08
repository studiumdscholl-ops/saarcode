# Projektdokumentation – Saarcode

Status: **Gerüst** vom 2026-12-08, aktualisiert auf die Architektur „H5P + Saarcode-Tool“ (2026-12-08). Abschnitte mit ✅ beschreiben den gebauten Stand,
Abschnitte mit ✏️ sind noch zu füllen (meist sobald ein paralleler Arbeitsstrang fertig ist).
Aufbau angelehnt an arc42, gekürzt auf das, was für die Bewertung zählt.

| Dokument | Inhalt |
|---|---|
| [`KONZEPT.md`](KONZEPT.md) | Idee, These, Zielgruppe, Didaktik, Abgrenzung |
| **`PROJEKTDOKU.md`** (dieses) | Architektur, Qualität, Vorgehen, Reflexion |
| [`ENTSCHEIDUNGEN.md`](ENTSCHEIDUNGEN.md) | Architektur- und Projektentscheidungen mit Begründung |
| [`DATENSCHUTZ.md`](DATENSCHUTZ.md) | Welche Daten wo, wie lange, auf welcher Grundlage |
| [`EVALUATION.md`](EVALUATION.md) | Nutzertest und Leitplankentest, Ergebnisse |
| [`STACK.md`](STACK.md), [`MOODLE.md`](MOODLE.md), [`H5P.md`](H5P.md), [`TUTOR.md`](TUTOR.md), [`DEPLOYMENT.md`](DEPLOYMENT.md), `LERNSTAND.md` (mit PR #1) | technische Detailanleitungen |
| [`../content/README.md`](../content/README.md) | Format der Lerninhalte |

---

## 1. Einführung und Ziele ✅
Saarcode ist eine Lern-Web-App für das Wahlfach „Wirtschaftsinformatik Projekt“ (htw saar,
Prof. Dr. Daniel F. Abawi, 10 ECTS). Sie vermittelt Web-App-Entwicklung als Lernbuch und
besteht aus zwei Teilen: **H5P-„Interaktive Bücher“** im Moodle-Kurs (Lerntexte, Fragen,
Kapitel-Quiz) und dem **Saarcode-Tool** (Live-Code, Übungen mit automatischer Prüfung,
Wiederholen, Prüfungsvorbereitung, Lernstand, KI-Tutor), das Moodle per LTI 1.3 startet. Idee und Begründung: [`KONZEPT.md`](KONZEPT.md).

**Qualitätsziele (priorisiert)**

| # | Ziel | Woran man es merkt |
|---|---|---|
| 1 | Lernwirksamkeit | messbarer Lernzuwachs im Nutzertest |
| 2 | Einfache Bedienung für Einsteiger | SUS ≥ 68, Aufgaben ohne Hilfe lösbar |
| 3 | Sicherheit und Datensparsamkeit | keine Secrets im Browser, LTI-Launch geprüft, minimale Personendaten |
| 4 | Pflegbarkeit der Inhalte | Kapitel ohne Code-Kenntnisse reviewbar und änderbar |
| 5 | Erweiterbarkeit | neuer Kurs = neuer Ordner, Moodle nur als Adapter |

**Beteiligte**

| Rolle | Wer | Erwartung |
|---|---|---|
| Entwickler, Autor | Dennis | Bestehen mit starkem Projekt, vorführbare App |
| Betreuer, Prüfer | Prof. Dr. Abawi | nachvollziehbare Idee, saubere Umsetzung, Moodle-Einbindung |
| Reviewende | Kommilitoninnen und Kommilitonen | Inhalte prüfen, am Nutzertest teilnehmen |
| Lernende | Studierende im Grundstudium | verständlich, motivierend, ohne Hürde |

## 2. Randbedingungen ✅
- Umfang ca. 250–300 Stunden, eine Person, Entwicklung KI-unterstützt (Claude Code)
- Pflicht: Veröffentlichung im Moodle-Kurs, Präsentation vor dem Kurs
- Kosten möglichst null: kostenlose Pläne (Vercel, Supabase), KI-API nur mit Ausgabenlimit
- Moodle-nah: was Moodle selbst kann (Lesen, Quiz, Noten), läuft als H5P in Moodle (Entscheidung E16)
- Hosting des Tools vorübergehend Vercel, später ein Server der htw saar
- Sprache der Oberfläche und Inhalte: Deutsch
- Design im Look des htw-saar-Moodle (Petrol, Regenbogen-Akzent, orange-rote Buttons)

## 3. Kontext ✅

```
                 ┌──────────────────── Moodle (htw saar / Test-Moodle) ────────────────────┐
 Studierende ───▶│  H5P-Aktivität „Kapitel n“ (Interaktives Buch)   Externes Tool „Saarcode“ │
                 │   Text, Fragen, Quiz → Punkte ins Bewertungsbuch  (LTI 1.3)               │
                 └────────────┬─────────────────────────────────────┬──────────▲──────────┘
                              │ Link „Im Saarcode-Tool ausprobieren“ │ Launch    │ Note für gelöste
                              │ (öffnet das Tool-Kapitel)            │ (OIDC +   │ Übungen (AGS)
                              ▼                                      ▼ id_token) │
                 ┌─────────────── Saarcode-Tool (Next.js, vorerst Vercel, später htw) ─────┐
                 │  Live-Code, Übungen, Wiederholen, Prüfung, Lernstand, KI-Tutor, LTI      │
                 └────────────┬──────────────────────────────────────┬──────────────────┘
                              │ Kapitel + Frage                       │ Lernstand (optional)
                              ▼                                       ▼
                      Claude-API (Anthropic)                 Supabase (Postgres, EU)

 Quelle für beides: content/ (Markdown + Quiz-JSON) ──npm run h5p:export──▶ h5p/dist/*.h5p
```

| Nachbarsystem | Schnittstelle | Daten |
|---|---|---|
| Moodle: H5P-Aktivität | H5P-Paket, von Lehrenden hochgeladen | Punkte aus Fragen und Quiz (verarbeitet Moodle selbst) |
| Moodle: Externes Tool | LTI 1.3 (OIDC, JWT), AGS, Deep Linking | Nutzer-ID, Name, Rolle, Kurs; Note für gelöste Übungen zurück |
| Claude-API | HTTPS, offizielles SDK, nur serverseitig | Systemprompt, Kapiteltext, Chatverlauf (max. 12 Nachrichten) |
| Supabase (optional) | REST-API ohne `supabase-js`, nur mit Moodle-Login und gesetzten Schlüsseln | Lernstand pro Lernziel, XP |
| Vercel (vorübergehend) | GitHub-Repo `studiumdscholl-ops/saarcode` → Build → <https://saarcode-seven.vercel.app> | – |

## 4. Lösungsstrategie ✅
| Ziel | Ansatz |
|---|---|
| Lernwirksamkeit | Lernzyklus pro Kapitel (Erklären → Live-Code → Übung → Quiz → Leitner → Prüfung), Tutor mit Leitplanken |
| Einfache Bedienung | Start aus Moodle ohne Login, alles im Browser, keine Installation |
| Moodle-Nähe | Lesen und Quiz als H5P direkt in Moodle; nur was H5P nicht kann, läuft im Tool |
| Sicherheit | Server-only für Secrets und KI, LTI-Prüfungen mit `jose`, Lernenden-Code in Sandbox-iframe |
| Pflegbarkeit | Inhalte als Markdown/JSON in `content/`, interaktive Bausteine als Codeblöcke; H5P-Pakete werden daraus erzeugt, nie von Hand gepflegt |
| Erweiterbarkeit | Kurse sind Daten, LTI als austauschbarer Adapter, Speicherzugriffe gekapselt (`*-store.ts`) |

## 5. Bausteinsicht ✅

```
content/
  courses/<kurs>/course.json, chapters/*.md, *.quiz.json   Lerninhalte (reviewbar)
  tutor/systemprompt.md                                   Regeln des KI-Tutors
src/app/
  page.tsx, kurse/[kurs]/…                                Seiten: Kursübersicht, Kapitel, Quiz, Wiederholen, Prüfung
  api/lti/{login,launch,jwks}                             LTI-1.3-Adapter
  api/session                                             Wer ist angemeldet / Abmelden
  api/tutor                                               KI-Tutor (Streaming, Limits)
src/lib/
  content.ts, quiz.ts, interactive.ts                     Laden und Validieren der Inhalte
  lti/, session.ts                                        LTI-Konfiguration, Schlüssel, signierte Session
  tutor/                                                  Modellkonfiguration, Prompt-Aufbau, Rate-Limit
  progress-store.ts, quiz-store.ts, exercise-store.ts     Lernstand (heute localStorage, ab M5 Datenbank)
src/components/
  chapter-body.tsx, interactive/                          Live-Code, Übung, Frage im Text, Sandbox-Vorschau
  quiz/                                                   Üben (Leitner) und Prüfung
  tutor.tsx, session-badge.tsx, progress.tsx              Tutor-Fenster, Moodle-Anzeige, Fortschritt
scripts/                                                  Testskripte (LTI-Plattform, Tutor-API simuliert), H5P-Export
h5p/libraries/                                            H5P-Bibliotheken, die in jedes Paket gelegt werden (Herkunft: SOURCES.md)
moodle-dev/                                               Test-Moodle per Docker Compose
```

Ergänzungen auf Branch bzw. PR (noch nicht in `main`, Stand 2026-12-08):
- `src/app/api/uebungen/note` – meldet gelöste Übungen per AGS an Moodle (Branch `moodle-noten-deep-linking`)
- Deep Linking und `frame-ancestors` für die Einbettung (gleicher Branch)
- `src/lib/mastery.ts`, Supabase-Zugriff, Seite `/datenschutz`, `docs/LERNSTAND.md` (PR #1, Branch `m5-lernstand`)
- ✏️ nach dem Merge Pfade prüfen und Schema der Datenbank hier kurz beschreiben

## 6. Laufzeitsicht

### 6.1 Start aus Moodle (LTI 1.3) ✅
1. Moodle ruft `/api/lti/login` auf (OIDC-Login-Initiierung).
2. Saarcode erzeugt `state` und `nonce`, speichert sie signiert in einem kurzlebigen Cookie (10 min) und leitet zu Moodle zurück.
3. Moodle schickt ein signiertes `id_token` per POST an `/api/lti/launch`.
4. Saarcode prüft Signatur (Moodle-JWKS), Aussteller, Client-ID, Deployment-ID, `nonce` und `state`.
5. Saarcode setzt die Session (signiertes Cookie, 8 h) und leitet auf den Kurs bzw. `pfad` weiter.

Details: [`MOODLE.md`](MOODLE.md). Abgesichert durch `npm run lti:test` (u. a. falsche nonce, gefälschte Signatur, fehlendes state-Cookie).

### 6.2 Frage an den KI-Tutor ✅
Browser schickt Kurs, Kapitel und Verlauf an `/api/tutor` → Server prüft Limits, lädt den
Kapiteltext selbst aus `content/`, baut den Systemprompt → Claude antwortet gestreamt.
Details: [`TUTOR.md`](TUTOR.md).

### 6.3 Übung mit automatischer Prüfung ✅
Der Code der Lernenden läuft in einem `iframe` mit `sandbox="allow-scripts allow-modals allow-forms"`
ohne same-origin-Zugriff. Die Prüfungen der Übung laufen im selben iframe und melden ihr
Ergebnis per `postMessage`. So kann fremder Code weder Cookies noch die App erreichen.

### 6.4 Noten an Moodle zurück ✅ (Branch)
Zwei Wege, je nach Ort der Aktivität:
- **H5P-Buch:** Moodle bewertet selbst. Punkte aus „Kurz gecheckt“-Fragen und Kapitel-Quiz landen im
  Bewertungsbuch, sobald Studierende im Buch „Zusammenfassung & Abgabe“ → „Bericht senden“ wählen.
- **Saarcode-Tool (LTI AGS):** gemeldet werden **gelöste Live-Code-Übungen**, bezogen auf das Kapitel
  oder den Kurs der Aktivität. Endpunkt `/api/uebungen/note`. Das Tool holt per Client-Credentials
  (mit seinem privaten Schlüssel signiert) ein Token bei Moodle und schreibt den Score in die
  Lineitem-Adresse aus dem Launch. Regel: **bester Stand zählt, die Note sinkt nie.**
- Übungen werden im Browser geprüft; das ist fälschbar und als Übungsnote bewusst akzeptiert (E14).
- Abgesichert durch `npm run lti:test` (38 Prüfungen auf dem Branch).
- ✏️ Fehlerfall (Moodle nicht erreichbar) nach dem Merge kurz beschreiben.

### 6.5 Lernstand speichern ✅ (PR #1)
- Ohne Moodle-Login oder ohne Datenbank-Schlüssel: Lernstand im Browser (localStorage), wie bisher.
- Mit Moodle-Login und gesetzten `SUPABASE_URL`/`SUPABASE_SECRET_KEY`: Lernstand in Supabase (Postgres),
  Zuordnung über Moodle-Plattform + Nutzer-ID.
- Fragen tragen `"objective": n`, Übungen `lernziel: n` → Fortschritt **pro Lernziel** im Kapitelkopf;
  Mastery, XP und Badges in `src/lib/mastery.ts`. Die Schwellen (40/70 %) und XP-Werte sind Vorschläge ✏️.
- Details: `docs/LERNSTAND.md` (mit PR #1).

### 6.6 Vom H5P-Buch ins Tool ✅
Jeder `live`- und `uebung`-Block wird im H5P-Buch zu lesbarem Code bzw. Aufgabentext mit Link
„Im Saarcode-Tool ausprobieren“ / „Übung im Saarcode-Tool lösen“. Der Link öffnet dasselbe Kapitel im
Tool; die Tool-Adresse wird beim Export gesetzt (`npm run h5p:export -- --url …`). Details: [`H5P.md`](H5P.md).

## 7. Verteilungssicht ✅ / ✏️

| Teil | Wo | Wie aktualisiert |
|---|---|---|
| Saarcode-Tool | Vercel, <https://saarcode-seven.vercel.app> (vorübergehend) | GitHub-Repo `studiumdscholl-ops/saarcode`, Änderungen per Branch/PR, Build durch Vercel |
| H5P-Bücher | Moodle-Kurs (Datei je Kapitel, `h5p/dist/…`) | nach Inhaltsänderung neu exportieren und in der Moodle-Aktivität ersetzen |
| Datenbank | Supabase, Region EU (Frankfurt) beim Anlegen wählen | – |
| Test-Moodle | lokal per Docker (`moodle-dev/`) | – |

- Geheime Werte (`SESSION_SECRET`, `LTI_PRIVATE_KEY`, später API-Key) nur in den Vercel-Umgebungsvariablen; Liste ohne Werte in `.env.example`
- **Später: htw-Server.** Dann neue Adresse in der Moodle-Tool-Konfiguration eintragen und die H5P-Pakete mit `--url` neu exportieren ✏️
- Anleitung: [`DEPLOYMENT.md`](DEPLOYMENT.md)

## 8. Querschnittliche Konzepte

### 8.1 Sicherheit ✅
- Secrets nur in `.env` bzw. Vercel-Umgebungsvariablen, `.env` nie im Repo
- KI-Aufruf nur serverseitig; Browser kann keinen Systemprompt einschleusen
- LTI: Signaturprüfung über JWKS, `nonce`/`state` gegen Replay und CSRF
- Cookies `httpOnly`, über HTTPS `Secure; SameSite=None; Partitioned` (für Einbettung in Moodle)
- Lernenden-Code isoliert im Sandbox-iframe
- Kostenschutz: Rate-Limits pro Person, IP und Tag, Ausgabenlimit in der Claude-Konsole
- ✏️ Ergebnis eines Sicherheits-Reviews vor der Abgabe eintragen

### 8.2 Datenschutz ✅
Siehe [`DATENSCHUTZ.md`](DATENSCHUTZ.md).

### 8.3 Inhalte und Review-Prozess ✅ / ✏️
- Jede Kapiteldatei und Quizdatei hat `status: draft | review | approved`
- Inhalte KI-unterstützt erstellt, Review durch Dennis und Kommilitonen
- ✏️ Review-Stand zur Abgabe: Tabelle Kapitel × Status × Reviewer

### 8.4 Barrierefreiheit ✏️
Formulare mit Labels, Kontraste (Button-Rot `#d24324` auf Weiß), Tastaturbedienung.
✏️ Prüfung mit Lighthouse/axe und Ergebnis eintragen.

### 8.5 KI-Einsatz in der Entwicklung ✏️
Wichtig für die Präsentation („Wie mit KI gebaut wurde“). Festhalten:
- Werkzeuge (Claude Code), wofür eingesetzt (Code, Inhalte, Tests, Doku)
- was die KI gut konnte, wo sie Fehler machte und wie sie gefunden wurden (Beispiele)
- wie Qualität gesichert wurde: Testskripte, Review der Inhalte, Playwright-Prüfung aller 13 Übungen
- grobe Aufwandsverteilung Mensch/KI

## 9. Entscheidungen ✅
Siehe [`ENTSCHEIDUNGEN.md`](ENTSCHEIDUNGEN.md).

## 10. Qualität und Tests ✅ / ✏️

| Prüfung | Wie | Stand |
|---|---|---|
| Build + TypeScript | `npm run build` | ✅ |
| Lint | `npm run lint` | ✅ |
| LTI-Launch inkl. Angriffsfälle | `npm run lti:test` (12 Prüfungen) | ✅ |
| KI-Tutor (simulierte API) | `npm run tutor:test` (16 Prüfungen) | ✅ |
| Übungen lösbar, Startcode nicht | Playwright, alle 13 Übungen | ✅ (Skript ✏️ ins Repo übernehmen) |
| LTI inkl. AGS und Deep Linking | `npm run lti:test` (38 Prüfungen) | ✅ auf Branch |
| H5P-Pakete laden und werten aus | Export mit `h5p-standalone` im Browser geprüft | ✅ |
| Upload der H5P-Bücher ins htw-Moodle | manuell | ✏️ |
| Probelauf mit echtem Moodle | Test-Moodle per Docker | ✏️ |
| Nutzertest, Leitplankentest | [`EVALUATION.md`](EVALUATION.md) | ✏️ |

## 11. Risiken und technische Schulden ✅
- Tutor-Limits im Serverspeicher (auf Vercel nur ungefähr) → ab M5 in der Datenbank
- localStorage-Schlüssel heißen noch `webwerkstatt.*` (alter Name), Umbenennung braucht Migration
- Plattform-Registrierung in `.env` (nur eine Moodle-Instanz) → später Datenbank
- Kapitel 11 braucht Internet (Open-Meteo-API) bei der Vorführung
- H5P erlaubt keine Tabellen: Tabellen aus dem Markdown werden beim Export zu Listen
- Zwei Wege für das Quiz (H5P und Tool) aus derselben Quelle; fällt das Tool-Quiz später weg, misst der Lernstand nur noch Übungen → M5 anpassen
- Übungsprüfung im Browser ist fälschbar (als Übungsnote akzeptiert)
- Weitere Risiken: [`KONZEPT.md`](KONZEPT.md#9-risiken-und-gegenmaßnahmen)

## 12. Vorgehen und Projektverlauf ✏️
- Meilensteine und Aufwand: [`../ROADMAP.md`](../ROADMAP.md)
- ✏️ Zeiterfassung pro Meilenstein (geplant/tatsächlich) für die Reflexion

## 13. Ergebnisse der Evaluation ✏️
Kennzahlen aus [`EVALUATION.md`](EVALUATION.md#6-ergebnisvorlage-für-doku-und-folien) übernehmen,
plus die drei wichtigsten Verbesserungen, die aus dem Nutzertest umgesetzt wurden.

## 14. Reflexion und Ausblick ✏️
Was hat funktioniert, was nicht, was würde ich anders machen? Ausblick: [`KONZEPT.md`](KONZEPT.md#10-ausblick).

## 15. Glossar ✅

| Begriff | Bedeutung |
|---|---|
| LTI 1.3 | Standard, mit dem ein Lernmanagementsystem (Moodle) externe Tools sicher startet |
| AGS | Assignment and Grade Services: Teil von LTI, mit dem das Tool Noten zurückmeldet |
| Deep Linking | Teil von LTI: Lehrende wählen beim Anlegen der Aktivität ein bestimmtes Kapitel aus |
| H5P | offenes Format für interaktive Lerninhalte, in Moodle eingebaut; „Interaktives Buch“ = mehrseitiges Buch mit Fragen |
| OIDC | OpenID Connect, Anmeldeverfahren, auf dem der LTI-Start aufbaut |
| JWKS | öffentliche Schlüssel zum Prüfen signierter Tokens |
| Leitner-System | Karteikasten mit Fächern; falsch beantwortete Fragen kommen öfter |
| SUS | System Usability Scale, Fragebogen zur Gebrauchstauglichkeit (0–100) |
| Leitplanken | Regeln, die den KI-Tutor auf Hinweise statt Lösungen begrenzen |
