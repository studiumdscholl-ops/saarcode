# ROADMAP – Saarcode

Umfang: **10 ECTS ≈ 250–300 Stunden**. Die Wochenangaben sind relativ und werden
an die Deadline angepasst, sobald der Präsentationstermin feststeht.

Leitlinie: **Erst ein vorführbares MVP, dann Features in der Reihenfolge ihres
Präsentationswerts.** Jeder Meilenstein endet mit einer lauffähigen, deployten Version.

| # | Meilenstein | Ergebnis | Aufwand (ca.) |
|---|-------------|----------|---------------|
| M0 | Setup | Repo, CLAUDE.md, Stack entschieden, Hosting läuft | 10 h |
| M1 | **MVP** | 1 Kurs, 3–5 Kapitel, Modus „Lernen“, Fortschritt | 50 h |
| M2 | Lernmodi & Inhalte | Wiederholen + Prüfung, Lernbuch wächst, Review-Prozess | 60 h |
| M3 | **Moodle (LTI 1.3)** | Start aus Moodle mit Single Sign-on, Test-Moodle per Docker, später Noten (AGS) | 40 h |
| M4 | KI-Tutor | Tutor zum aktuellen Kapitel, serverseitig angebunden | 35 h |
| M5 | Fortschritt & Level | Fortschritt in der Datenbank (Moodle-Nutzer), Level/XP | 25 h |
| M6 | Gruppen & Chat | Lerngruppen, Gruppen-Chat | 40 h |
| M7 | Präsentation | Registrierung im htw-saar-Moodle, Demo, Folien, Doku | 25 h |
| | Puffer | Bugs, Feedback, Unvorhergesehenes | 20–40 h |

**Umstellung 2026-12-05:** Die Moodle-Anbindung ist Pflicht (Entscheidung Dennis) und rückt
deshalb vor KI-Tutor, Konten und Gruppen. Moodle *startet* die App per LTI 1.3 und liefert
die Identität (Single Sign-on). Ein eigener Login (früher M4) entfällt vorerst. Saarcode
bleibt eigenständig gehostet (Vercel); ein Demo-Zugang ohne Moodle bleibt für die Präsentation.

---|-------------|----------|---------------|
| M0 | Setup | Repo, CLAUDE.md, Stack entschieden, Hosting läuft | 10 h |
| M1 | **MVP** | 1 Kurs, 3–5 Kapitel, Modus „Lernen“, Fortschritt | 50 h |
| M2 | Lernmodi & Inhalte | Wiederholen + Prüfung, Lernbuch wächst, Review-Prozess | 60 h |
| M3 | KI-Tutor | Tutor zum aktuellen Kapitel, serverseitig angebunden | 35 h |
| M4 | Konten & Level | Login, Fortschritt geräteübergreifend, Level/XP | 35 h |
| M5 | Gruppen & Chat | Lerngruppen, Gruppen-Chat | 40 h |
| M6 | Moodle & Präsentation | LTI-1.3-Anbindung (SSO, Noten), Demo, Folien, Doku | 45 h |
| | Puffer | Bugs, Feedback, Unvorhergesehenes | 20–40 h |

---

## M0 – Setup
- [x] Git-Repo, `.gitignore`, `.env.example`
- [x] `CLAUDE.md` mit Projektkontext
- [x] `ROADMAP.md`
- [x] Stack entscheiden (`docs/STACK.md`)
- [ ] GitHub-Repo unter `studiumdscholl-ops`
- [x] Projektgerüst (Next.js)
- [ ] Erstes Deployment („Hello Saarcode“ online)
- [x] Design-Tokens mit htw-saar-Moodle-Farben, Name Saarcode, Logo (2026-12-05)
- [ ] **Früh klären:** Darf Saarcode als LTI-Tool im htw-saar-Moodle registriert werden? (Prof. Abawi / Moodle-Admin) → siehe M3

## M1 – MVP (vorführbar)
Ziel: Man kann einen Kurs öffnen, Kapitel lesen und sieht den eigenen Fortschritt.
- [x] Content-Format festlegen (Markdown + Frontmatter, `course.json`) und Loader bauen
- [x] Kurs **Web-App-Entwicklung**: 5 Grundlagenkapitel als Entwurf (Wie das Web funktioniert,
      HTML, CSS, JavaScript, Erste Web-App mit KI)
- [ ] Review der 5 Kapitel durch Dennis/Kommilitonen
- [x] Kursübersicht → Kapitelansicht (Markdown-Rendering, Code-Beispiele mit Highlighting)
- [x] Modus **Lernen**: Kapitel durcharbeiten, „Abgeschlossen“ markieren
- [x] **Fortschritt** pro Kurs (vorerst lokal im Browser gespeichert)
- [x] Responsives Layout im Moodle-Look

## M2 – Lernmodi & Inhalte
- [x] Quizformat (`*.quiz.json`): Single/Multiple Choice, Lückentext, Code-Lesen
- [x] Quizfragen für die 5 Grundlagenkapitel (43 Fragen, Entwurf)
- [ ] Review der Quizfragen durch Dennis/Kommilitonen
- [x] Modus **Wiederholen**: Fragen zu abgeschlossenen Kapiteln, falsche öfter (Leitner-Boxen) + Kapitel-Quiz
- [x] Modus **Prüfungsvorbereitung**: gemischter Test mit Zeitlimit und Auswertung
- [x] Lernbuch Web-App-Entwicklung ausbauen: 15 Kapitel bis zur fertigen Lernkarten-App, 164 Quizfragen (2026-12-07, Entwurf)
- [x] Interaktive Lernelemente: Live-Code-Editor mit Vorschau, Übungen mit automatischer Prüfung, Fragen im Text
- [ ] Review der Kapitel 6–15 und der neuen Quizfragen durch Dennis/Kommilitonen
- [ ] ⏸ Kurs **Website-Entwicklung** (vorerst entfernt, 2026-12-05)
- [ ] Review-Workflow: Kapitelstatus `draft → review → approved`, Review per Pull Request
      durch Kommilitonen, Übersicht über den Review-Stand

## M3 – Moodle-Anbindung (LTI 1.3)
- [x] Test-Moodle lokal per Docker Compose (`moodle-dev/`), Anleitung in `docs/MOODLE.md` (Probelauf durch Dennis offen)
- [x] LTI-Endpunkte: Login-Initiierung (OIDC), Launch (`id_token` prüfen), JWKS
- [x] Session nach dem Launch (signiertes Cookie): Name, Rolle, Moodle-Kurs
- [x] Anzeige „angemeldet über Moodle“, Demo-Zugang ohne Moodle bleibt
- [x] Einbettung in Moodle (neues Fenster empfohlen; iframe mit `SameSite=None; Partitioned`-Cookies über HTTPS, `frame-ancestors` nur für das registrierte Moodle)
- [x] Mehrere Kurse/Module: Moodle-Kurs → Saarcode-Kurs per Custom-Parameter `kurs`
- [x] Noten an das Moodle-Bewertungsbuch zurückmelden (AGS): gelöste Live-Code-Übungen pro Kapitel oder Kurs, Note sinkt nie (Quiz-Noten kommen aus H5P)
- [x] Deep Linking (Lehrende wählen Kurs, Kapitel, Wiederholen oder Prüfungsvorbereitung als Aktivität)
- [ ] Probelauf Noten + Deep Linking mit dem Docker-Moodle (Dennis)
- [ ] **Früh klären:** Registrierung als externes Tool im htw-saar-Moodle (Prof. Abawi / Moodle-Admin)

## M4 – KI-Tutor
- [x] Serverseitiger Endpunkt `/api/tutor`, API-Key nur als Umgebungsvariable (Claude, offizielles Anthropic-SDK)
- [x] Tutor kennt das aktuelle Kapitel (Kapiteltext als Kontext, vom Server geladen)
- [x] Didaktischer Systemprompt: erklärt und gibt Hinweise statt fertiger Lösungen (`content/tutor/systemprompt.md`, reviewbar)
- [x] Rate-Limit / Kostenschutz: pro Moodle-Nutzer bzw. Demo-ID, pro IP, Tageslimit (vorerst im Serverspeicher)
- [x] Hinweis zum Umgang mit KI-Antworten (können falsch sein)
- [ ] Echter API-Key in `.env` / Vercel eintragen und mit echten Fragen ausprobieren (Dennis)
- [ ] Review des Systemprompts durch Dennis/Kommilitonen
- [ ] Ab M5: Limits in der Datenbank statt im Serverspeicher

## M5 – Fortschritt & Level (2026-12-08, Details: `docs/LERNSTAND.md`)
- [x] Lernziele als Messpunkte: alle 164 Fragen und 13 Übungen einem Lernziel zugeordnet (Review offen)
- [x] „Mein Lernstand“: Stand pro Lernziel (Noch nicht geübt → Begonnen → Gefestigt → Sicher), Als-Nächstes-üben
- [x] Leitner-Box steigt nur bei fälligen Fragen (verteilte Wiederholung, kein Hochpauken)
- [x] XP, 10 Level und 9 Abzeichen, alle an Lernnachweise gebunden
- [x] Datenbank Supabase (Entscheidung Dennis 2026-12-08): Tabellen, API, Abgleich für Moodle-Personen
- [ ] Supabase-Projekt anlegen (EU), SQL ausführen, Keys eintragen (Dennis)
- [x] Datenschutzinfo `/datenschutz` mit Löschknopf (Entwurf, mit Hochschule abstimmen)
- [ ] Review der Lernziel-Zuordnung und der Schwellenwerte

## M6 – Gruppen & Chat
- [ ] Gruppen anlegen / per Einladungslink beitreten (ggf. Moodle-Kurs als Gruppe nutzen)
- [ ] Gruppenfortschritt (wer ist wo)
- [ ] Gruppen-Chat in Echtzeit
- [ ] Moderation light (Nachricht löschen, Gruppe verlassen)

## M7 – Präsentation
- [ ] Saarcode im htw-saar-Moodle-Kurs registrieren (oder Test-Moodle für die Demo)
- [ ] Demo-Konto und Demo-Daten für die Vorführung
- [ ] Präsentation: Problem → Lösung → Live-Demo → Wie mit KI gebaut wurde → Learnings
- [ ] Projektdoku (Architektur, Content-Prozess, KI-Einsatz) für die Bewertung

## Bewusst später (Vision „Hochschul-Lernplattform“)
Weitere Module, kreativere Lernformate, Unabhängigkeit von Moodle, Lehrenden-Ansicht.
Nicht Teil dieses Projekts – die Architektur hält es aber offen (Kurse sind Daten).

## Gestrichen
Recht, Mathe 2, Informatik 2 – nicht wieder aufnehmen.
