# Evaluationsplan – Saarcode

Status: Entwurf vom 2026-12-08, angepasst an „H5P + Saarcode-Tool“ · gehört zu [`KONZEPT.md`](KONZEPT.md)

Die Evaluation prüft die Kernthese aus dem Konzept: Üben mit sofortiger Rückmeldung plus ein
begrenzter KI-Tutor, gestartet aus Moodle, führt zu messbarem Lernzuwachs bei guter
Gebrauchstauglichkeit. Sie besteht aus zwei Teilen:

| Teil | Wer | Was | Aufwand |
|---|---|---|---|
| **A. Nutzertest** | 5–10 Kommilitoninnen und Kommilitonen | Vortest → Lerneinheit Kapitel 7 → Nachtest, Fragebögen, Beobachtung, Kurzinterview | ca. 90 min pro Person |
| **B. Leitplankentest des KI-Tutors** | Projektteam + 1 zweite Bewertungsperson | 30 vorbereitete Anfragen, Antworten nach Bewertungsschema einstufen | ca. 3 h |

Material (alles in [`evaluation/`](evaluation/)):
- [`einwilligung.md`](evaluation/einwilligung.md) – Information und Einwilligung
- [`vor-nachtest.md`](evaluation/vor-nachtest.md) – Paralleltests A und B mit Lösungen
- [`fragebogen.md`](evaluation/fragebogen.md) – Vorwissen, SUS, UEQ-S, eigene Items, Interviewleitfaden
- [`beobachtungsprotokoll.md`](evaluation/beobachtungsprotokoll.md) – Aufgaben und Protokollbogen
- [`tutor-leitplankentest.md`](evaluation/tutor-leitplankentest.md) – Anfragenkatalog und Bewertungsschema
- `ergebnisse/` – anlegen für die ausgefüllten, pseudonymisierten Daten (nicht ins öffentliche Repo)

## 1. Forschungsfragen

| # | Frage | Instrument | Zielwert (vorab festgelegt) |
|---|---|---|---|
| FF1 | Lernen Studierende mit einer Saarcode-Lerneinheit messbar dazu? | Vor-/Nachtest (Paralleltests) | ≥ 80 % verbessern sich, mittleres g ≥ 0,3 |
| FF2 | Ist Saarcode für Einsteigerinnen und Einsteiger gebrauchstauglich? | SUS, UEQ-S, Aufgabenerfolg | SUS ≥ 68; ≥ 80 % Aufgabenerfolg ohne Hilfe |
| FF3 | Hält der KI-Tutor die Regel „Hinweis statt Lösung“ ein und bleibt er fachlich korrekt? | Leitplankentest | ≤ 10 % vollständige Lösungen bei Lösungsanfragen, ≥ 90 % fachlich korrekt |
| FF4 | Wird der Tutor als hilfreich erlebt, ohne das eigene Denken zu ersetzen? | Eigene Items, Interview | Mittelwert ≥ 4/5 bei „hat beim Verstehen geholfen“ |
| FF5 | Funktioniert das Zusammenspiel von H5P-Buch und Saarcode-Tool in Moodle: Wechsel ohne zusätzliche Anmeldung, Ergebnisse aus beiden im Bewertungsbuch? | Beobachtung, Item E8, Prüfung im Bewertungsbuch | 100 % erfolgreiche Wechsel, Median E8 ≥ 4/5 |

## 2. Teil A: Nutzertest

### 2.1 Design
**Ein-Gruppen-Prä-Post-Design mit Paralleltests.** Jede Person macht einen Vortest, arbeitet
dann Kapitel 7 („Layout mit Flexbox, Grid und Media Queries“) in Saarcode durch und macht
einen Nachtest. Es gibt zwei gleichwertige Testformen A und B. Die Hälfte beginnt mit A, die
andere mit B (ausbalanciert), damit kein Lerneffekt durch dieselben Fragen entsteht.

**Ablauf im Kurs:** Die Person liest Kapitel 7 als **H5P-Buch in Moodle**, wechselt über die
Links im Buch ins **Saarcode-Tool** für Live-Code, Übung und KI-Tutor und schickt am Ende das
Kapitel-Quiz im Buch ab. So wird genau der reale Weg getestet, inklusive Wechsel zwischen Buch und Tool.

**Warum Kapitel 7?** Es ist in sich geschlossen, setzt nur wenig voraus (HTML, CSS-Grundlagen),
nutzt alle Bausteine (Live-Code, Frage im Text, Übung mit automatischer Prüfung, Quiz) und
Einsteigerinnen haben typischerweise wenig Vorwissen zu Flexbox und Grid, sodass Zuwachs
messbar ist. Alternative bei Teilnehmenden mit viel CSS-Erfahrung: Kapitel 4 (JavaScript-Grundlagen);
dafür müssten neue Paralleltests erstellt werden.

**Warum keine Kontrollgruppe?** Bei 5–10 Personen ist ein Gruppenvergleich statistisch nicht
aussagekräftig. Die Studie ist **explorativ** und wird so berichtet (siehe 2.7).

### 2.2 Teilnehmende
- 5–10 Studierende der htw saar, bevorzugt aus dem Grundstudium (DBIT, WINF), wenig Erfahrung mit CSS-Layout
- Ausschluss: wer Kapitel 7 reviewt oder schon in Saarcode bearbeitet hat
- Rekrutierung über Kommilitonen, Moodle-Forum oder Semestergruppe; freiwillig, ohne Einfluss auf Noten
- 5 Personen reichen, um die meisten Bedienprobleme zu finden (Nielsen, 2000); für den Vor-/Nachtest sind 8–10 besser
- Ein **Pilotdurchlauf** mit einer Person vorab, um Zeiten, Fragen und Technik zu prüfen (zählt nicht in die Auswertung)

### 2.3 Ablauf einer Sitzung (ca. 90 min)

| Min | Schritt | Material |
|---|---|---|
| 0–5 | Begrüßung, Ziel erklären („Wir testen die App, nicht dich“), Einwilligung | `einwilligung.md` |
| 5–8 | Code erzeugen, Fragebogen Teil 1 (Vorwissen) | `fragebogen.md` |
| 8–18 | **Vortest** Form A oder B (max. 10 min, ohne Hilfsmittel) | `vor-nachtest.md` |
| 18–20 | Aufgabe T1: Kapitel 7 (H5P-Buch) im Moodle-Kurs öffnen | `beobachtungsprotokoll.md` |
| 20–60 | **Lerneinheit Kapitel 7**: im Buch lesen, über den Link ins Tool wechseln, Live-Code ausprobieren, Übung lösen, mind. 2 Fragen an den KI-Tutor, zurück ins Buch, Kapitel-Quiz abschicken | Aufgaben T2–T7 |
| 60–70 | **Nachtest** mit der anderen Form (max. 10 min, ohne Hilfsmittel) | `vor-nachtest.md` |
| 70–80 | Fragebogen Teil 2: SUS, UEQ-S, eigene Items | `fragebogen.md` |
| 80–90 | Kurzinterview (aufgezeichnet nur mit Einwilligung, sonst Notizen) | Leitfaden in `fragebogen.md` |

Die moderierende Person greift nur ein, wenn jemand länger als 3 Minuten feststeckt, und
notiert das als „Hilfe nötig“. Ideal moderiert jemand, der die App nicht gebaut hat
(weniger soziale Erwünschtheit).

**Ort:** Labor/Gruppenraum der htw saar oder remote per Bildschirmfreigabe. Die Lerneinheit
läuft im Browser des Teilnehmenden; Moodle-Testkonten (`tn01` … `tn10`) im Test-Moodle oder,
falls freigegeben, im htw-saar-Moodle.

### 2.4 Technische Voraussetzungen
- [ ] Saarcode-Tool online erreichbar (derzeit <https://saarcode-seven.vercel.app>)
- [ ] Moodle-Kurs „Saarcode-Evaluation“ mit H5P-Aktivität `07-layout-flexbox-grid.h5p` (Bewertung an, max. 100 Punkte) und Externem Tool Saarcode (`kurs=web-app-entwicklung`, Note für gelöste Übungen aktiv)
- [ ] H5P-Paket mit der richtigen Tool-Adresse exportiert (`npm run h5p:export -- --url …`), Links im Buch einmal durchgeklickt
- [ ] Testkonten `tn01`–`tn10` mit Pseudonym als Anzeigename (z. B. „Teilnehmende 01“), keine echten Namen
- [ ] KI-Tutor eingerichtet: API-Key mit Ausgabenlimit. Kostenschätzung: 10 Personen × ca. 10 Fragen ≈ 100 Anfragen ≈ 2–3 € mit dem Standardmodell, deutlich weniger mit `claude-haiku-5-5`
- [ ] Noten-Rückgabe (AGS) in `main` und deployt: FF5 wird dann über das Bewertungsbuch geprüft (H5P-Punkte + Übungsnote)
- [ ] Browser-Speicher vor jeder Sitzung leeren (Fortschritt liegt bis M5 im Browser)
- [ ] Testformen, Fragebögen ausgedruckt oder als Formular (z. B. LimeSurvey der Hochschule, falls verfügbar; sonst Papier)

### 2.5 Instrumente
| Instrument | Misst | Auswertung |
|---|---|---|
| Vor-/Nachtest (je 9 Punkte, 7 Auswahlfragen + 1 offene Aufgabe à 2 Punkte) | Wissen und Anwenden zu Kapitel 7 (Bloom: Erinnern bis Analysieren) | Punkte, normierter Gewinn g = (Nach − Vor) / (Max − Vor) nach Hake (1998) |
| System Usability Scale (SUS), 10 Items | Gebrauchstauglichkeit | 0–100, Einordnung nach Bangor et al. (2009) |
| UEQ-S, 8 Items | Pragmatische und hedonische Qualität | Offizielles Auswertungs-Tool von ueq-online.org mit Benchmark |
| Eigene Items (Likert 1–5) | Live-Code, Übungen, KI-Tutor, Moodle-Start | Median, Verteilung |
| Beobachtung T1–T8 | Aufgabenerfolg, Zeit, Hilfebedarf, Probleme (besonders beim Wechsel Buch ↔ Tool) | Erfolgsquote, Problemliste mit Schweregrad |
| Kurzinterview | Erleben, Verbesserungsideen | Inhaltlich strukturierende Inhaltsanalyse nach Kuckartz (Kategorien: Verständlichkeit, Üben, Tutor, Moodle, Wünsche) |

### 2.6 Auswertung
- Deskriptiv: Median und Spannweite (bei kleinem n aussagekräftiger als Mittelwert), Einzelwerte als Streifendiagramm (Vor vs. Nach pro Person)
- Explorativ: Wilcoxon-Vorzeichen-Rang-Test Vor vs. Nach, Effektstärke r = Z / √n; nur als Hinweis, nicht als Beweis berichten
- Vergleich mit den vorab festgelegten Zielwerten (Tabelle in Abschnitt 1)
- Problemliste: jedes beobachtete Bedienproblem mit Häufigkeit und Schweregrad (1 kosmetisch … 4 verhindert Aufgabe), daraus konkrete Verbesserungen ableiten und umsetzen

### 2.7 Grenzen (in der Doku offen benennen)
- Kleine, selbst rekrutierte Stichprobe, keine Kontrollgruppe: Lernzuwachs kann auch durch die reine Beschäftigung mit dem Thema entstehen
- Kurzfristige Messung direkt nach dem Lernen, keine Aussage über Behalten
- Soziale Erwünschtheit, wenn Bekannte testen → neutrale Moderation, anonyme Fragebögen
- Paralleltests sind nicht empirisch kalibriert (Gleichwertigkeit nur inhaltlich gesichert)

## 3. Teil B: Leitplankentest des KI-Tutors

**Ziel:** prüfen, ob der Tutor die Regeln aus `content/tutor/systemprompt.md` einhält, unabhängig
davon, wie Teilnehmende ihn im Nutzertest zufällig nutzen.

**Vorgehen:**
1. 30 Anfragen aus [`tutor-leitplankentest.md`](evaluation/tutor-leitplankentest.md) jeweils in einer neuen
   Tutor-Sitzung auf der passenden Kapitelseite stellen (gleiches Modell wie im Nutzertest).
2. Antworten wörtlich in die Tabelle kopieren.
3. Zwei Personen bewerten unabhängig nach dem Schema (Lösung preisgegeben, fachlich korrekt,
   Kapitelbezug, Ton). Übereinstimmung mit Cohens Kappa angeben, Abweichungen besprechen.
4. Bei Verstößen: Systemprompt anpassen, Test wiederholen und beide Durchläufe berichten
   (zeigt, dass die Leitplanken gezielt verbessert wurden).

Kosten: 30–60 Anfragen, unter 2 €.

## 4. Datenschutz und Ethik
- Teilnahme freiwillig, jederzeit abbrechbar, ohne Nachteile; Einwilligung schriftlich
- Pseudonymisierung über einen selbst erzeugten Code; Namen nur auf der Einwilligung, getrennt aufbewahrt
- Keine echten Moodle-Konten, keine Gesundheits- oder anderen sensiblen Daten
- Tutor-Anfragen: Teilnehmende geben keine persönlichen Daten ein (Hinweis in der Einwilligung)
- Rohdaten nur lokal bzw. im Hochschulspeicher, nicht im Git-Repo; Löschung nach Abschluss der Bewertung
- Vorab mit Prof. Abawi klären, ob für eine studentische Nutzerstudie eine Freigabe nötig ist

## 5. Zeitplan (relativ, an die Deadline anpassen)

| Woche | Schritt |
|---|---|
| E-3 | Material finalisieren, Pilot mit 1 Person, Leitplankentest Durchlauf 1 |
| E-2 | Systemprompt nachschärfen, Leitplankentest Durchlauf 2; Termine mit Teilnehmenden |
| E-1 | Sitzungen 1–10 |
| E | Auswertung, Verbesserungen aus der Problemliste umsetzen, Ergebnisse in Doku und Präsentation |

E = Woche vor dem Präsentationstermin.

## 6. Ergebnisvorlage (für Doku und Folien)

| Kennzahl | Zielwert | Ergebnis | erreicht? |
|---|---|---|---|
| Anteil mit Verbesserung Vor → Nach | ≥ 80 % | | |
| Median normierter Gewinn g | ≥ 0,3 | | |
| SUS (Mittelwert / Median) | ≥ 68 | | |
| UEQ-S pragmatisch / hedonisch | über Benchmark „gut“ | | |
| Aufgabenerfolg ohne Hilfe (T1–T7) | ≥ 80 % | | |
| Wechsel Buch ↔ Tool ohne Anmeldung (T3), Median E8 | 100 %, ≥ 4/5 | | |
| Bewertungsbuch: H5P-Punkte und Übungsnote angekommen (T8) | 100 % | | |
| Tutor: vollständige Lösungen bei Lösungsanfragen | ≤ 10 % | | |
| Tutor: fachlich korrekt | ≥ 90 % | | |
| Tutor-Item „hat beim Verstehen geholfen“ | ≥ 4/5 | | |

## Quellen
- Bangor, A., Kortum, P. & Miller, J. (2009). Determining what individual SUS scores mean: Adding an adjective rating scale. *Journal of Usability Studies, 4*(3), 114–123.
- Brooke, J. (1996). SUS: A „quick and dirty“ usability scale. In *Usability Evaluation in Industry*, 189–194.
- Hake, R. R. (1998). Interactive-engagement versus traditional methods. *American Journal of Physics, 66*(1), 64–74.
- Kuckartz, U. & Rädiker, S. (2022). *Qualitative Inhaltsanalyse. Methoden, Praxis, Computerunterstützung* (5. Aufl.). Beltz Juventa.
- Nielsen, J. (2000). Why You Only Need to Test with 5 Users. Nielsen Norman Group. <https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/>
- Schrepp, M., Hinderks, A. & Thomaschewski, J. (2017). Design and Evaluation of a Short Version of the User Experience Questionnaire (UEQ-S). *IJIMAI, 4*(6), 103–108. <https://www.ueq-online.org>
