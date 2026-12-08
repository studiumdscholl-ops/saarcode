# Lernstand, Lernziele, Level (M5)

**Ziel:** Saarcode zeigt, was jemand wirklich *kann*, nicht wie oft geklickt wurde.
Stand: 2026-12-08. Datenbank: Supabase (Postgres), Entscheidung Dennis 2026-12-08.

## Lernziele als Messpunkte
- Jedes Kapitel hat 3–4 Lernziele im Kopf (`objectives`).
- Jede Quizfrage (`"objective": n` in `*.quiz.json`) und jede Übung (`lernziel: n` im ` ```uebung `-Block)
  ist einem Lernziel zugeordnet. 164 Fragen und 13 Übungen sind zugeordnet (Entwurf, Review offen).
  Kapitel 12 hat keine Übung, Kapitel 1 auch nicht.
- Der Build bricht ab, wenn eine Nummer auf ein Lernziel zeigt, das es nicht gibt.

## Wann gilt ein Lernziel als gekonnt?
| Prüfpunkt | Wert |
|---|---|
| Frage in Leitner-Box 1 / 2 / 3 / 4 / 5 | 10 / 40 / 70 / 90 / 100 % |
| Übung mit automatischer Prüfung gelöst | 100 % |
| noch nie bearbeitet | 0 % |

Stand eines Lernziels = Durchschnitt seiner Prüfpunkte. Stufen: **Noch nicht geübt** (nichts bearbeitet),
**Begonnen** (< 40 %), **Gefestigt** (ab 40 %), **Sicher** (ab 70 %).

**Verteilte Wiederholung statt Pauken:** Eine Frage steigt nur dann eine Box höher, wenn sie fällig ist
(`src/lib/quiz-store.ts`). Box 3 erreicht man also frühestens am Tag nach der ersten richtigen Antwort.
„Sicher“ bedeutet damit: an mindestens zwei verschiedenen Tagen richtig beantwortet (Spacing-Effekt).
Ein Kapitel-Quiz zweimal hintereinander zählt nicht doppelt.

Die Seite **Mein Lernstand** (`/kurse/<kurs>/lernstand`) zeigt die Stufen pro Lernziel, schlägt die drei
schwächsten Lernziele zum Üben vor (zuerst die mit zuletzt falsch beantworteten Fragen) und erklärt die
Berechnung. Im Kapitel stehen die Stufen direkt an den Lernzielen.

## XP, Level, Abzeichen
XP kommen nur aus Lernnachweisen (`src/lib/mastery.ts`, Werte in `XP_RULES`):
100 je sicheres Lernziel · 5 je erreichte Box einer Frage (höchste je erreichte Box, XP fallen nach einem Fehler
nicht) · 30 je Übung · 20 je Kapitel · bis 60 für die beste bestandene Prüfung. 10 Level von „Hello World“
(0 XP) bis „Saarcode-Profi“ (6500 XP). Gesamt sind gut 10 000 XP möglich.

9 Abzeichen, jedes an einen Lernnachweis gebunden: Erster Schritt, Erstes Lernziel sicher, Kapitel gemeistert,
Aus Fehlern gelernt, Langzeitgedächtnis (Box 5), Tüftler:in (5 Übungen), Solides Fundament (Kap. 1–5 gefestigt),
Prüfungsreif (≥ 80 %), Lernbuch durchgearbeitet.

## Speicherung
- **Immer:** im Browser (localStorage), wie bisher. Demo-Zugang ohne Moodle bleibt rein lokal.
- **Mit Moodle-Anmeldung und eingerichteter Datenbank:** zusätzlich in Supabase, damit der Lernstand auf
  allen Geräten da ist. Abgleich in `src/components/lernstand-sync-client.tsx`, API `src/app/api/lernstand/route.ts`.
  Beide Seiten schicken immer den ganzen Stand, zusammengeführt wird nach festen Regeln
  (`src/lib/lernstand-sync.ts`: Kapitel und Übungen vereinigen, bei Fragen gewinnt die Karte mit mehr Antworten).
  Dadurch gibt es keine Konflikte zwischen Geräten und nichts geht verloren, wenn eine Übertragung ausfällt.
- **Gespeichert in der Datenbank:** Moodle-Plattform + Moodle-Nutzer-ID, Lernstand. Kein Name, keine E-Mail,
  kein Übungscode. Löschen: Knopf auf `/datenschutz` (löscht Browser und Datenbank).
- Der Zugriff läuft nur über den Saarcode-Server mit dem Secret Key, per REST (PostgREST) ohne zusätzliche
  Bibliothek. Row Level Security ist an, ohne Policies: mit dem öffentlichen Schlüssel geht nichts.
- Unabhängig vom Hosting: funktioniert auf jedem Node-Server, solange er Supabase erreicht.

### Supabase einrichten (Dennis, einmalig)
1. Auf supabase.com ein kostenloses Projekt anlegen, **Region: Central EU (Frankfurt)** (die Datenschutzseite
   sagt „Rechenzentrum in der EU“).
2. Im Dashboard → *SQL Editor* den Inhalt von `supabase/migrations/20261208120000_lernstand.sql` ausführen.
3. *Project Settings → API Keys*: Projekt-URL und **Secret key** (`sb_secret_…`) als `SUPABASE_URL` und
   `SUPABASE_SECRET_KEY` in `.env` bzw. beim Hosting eintragen. Nie mit `NEXT_PUBLIC_` versehen.
4. Ohne diese Werte läuft alles weiter, nur eben lokal im Browser.

### Testen ohne Supabase
```bash
# App mit simulierter Datenbank starten
SUPABASE_URL=http://localhost:8099 SUPABASE_SECRET_KEY=sb_secret_test SESSION_SECRET=… npm run start
SESSION_SECRET=… npm run lernstand:test   # 13 Prüfungen: Rechte, Zusammenführen, Validierung, Löschen
```

### Auswertung für die Evaluation
Die Tabellen erlauben anonyme Auswertungen (z. B. wie viele Lernziele im Schnitt „sicher“ sind), ohne Namen.
Eine Lehrenden-Ansicht gibt es bewusst nicht.

## Offen
- Review der Zuordnung Frage → Lernziel durch Dennis/Kommilitonen.
- Schwellenwerte (40 %/70 %, Box-Werte, XP) sind Vorschläge, änderbar in `src/lib/mastery.ts`.
- Tutor-Limits in die Datenbank (bisher im Speicher), falls nötig.
