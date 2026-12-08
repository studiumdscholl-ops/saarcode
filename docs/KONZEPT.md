# Konzept – Saarcode

**Web-Apps bauen lernen, direkt im Browser, mit KI als Tutor statt als Lösungsautomat, nahtlos in Moodle.**

Status: Entwurf vom 2026-12-08, aktualisiert am selben Tag auf die Architektur „H5P + Saarcode-Tool“ · Autor: Dennis · WINF-Projekt htw saar (Prof. Dr. Daniel F. Abawi), 10 ECTS

> Dieses Papier begründet, *warum* Saarcode so gebaut ist. Wie es gebaut ist, steht in
> [`PROJEKTDOKU.md`](PROJEKTDOKU.md), wie es geprüft wird, in [`EVALUATION.md`](EVALUATION.md).

---

## 1. Kurzfassung

Programmieren lernt man durch Tun, nicht durch Lesen. Gleichzeitig nutzen Studierende heute
KI-Tools, die fertigen Code liefern, und lernen dadurch oft weniger als sie glauben.
Saarcode verbindet drei Dinge, die es einzeln schon gibt, aber nicht zusammen, nicht auf
Deutsch und nicht im Hochschul-Moodle:

1. **Lernen durch Tun im Browser:** 15 Kapitel als Lernbuch mit Live-Code-Editor, Vorschau
   und Übungen mit automatischer Prüfung. Keine Installation, kein Medienbruch.
2. **KI als Lernbegleiter mit Leitplanken:** Der KI-Tutor kennt das aktuelle Kapitel und gibt
   bei Aufgaben Hinweise und Rückfragen statt fertiger Lösungen.
3. **Moodle als Lernort:** Lerntexte und Quizze liegen als H5P-„Interaktive Bücher“ direkt im
   Moodle-Kurs (Punkte ins Bewertungsbuch). Live-Code, Übungen und KI-Tutor laufen im
   Saarcode-Tool, das Moodle per LTI 1.3 mit Single Sign-on startet; gelöste Übungen fließen
   ebenfalls als Note zurück.

**These:** Eine Lernumgebung, die Üben mit sofortiger Rückmeldung und einen didaktisch
begrenzten KI-Tutor kombiniert und ohne Hürde aus Moodle startet, führt Einsteigerinnen und
Einsteiger zu messbarem Lernzuwachs bei guter Gebrauchstauglichkeit. Diese These wird mit
einem Nutzertest (Vor-/Nachtest, SUS) und einem Leitplankentest des Tutors geprüft.

## 2. Ausgangslage und Problem

**Kursvorgabe.** Ziel des Wahlfachs ist, digitale Lehrmaterialien zum Selbststudium mit
KI-Tools zu erstellen, im Moodle-Kurs zu veröffentlichen und zu präsentieren.

**Problem 1: Selbststudium in Moodle ist meist passiv.** Typische Kursräume enthalten Folien,
PDFs und Quizze. Wer HTML, CSS oder JavaScript lernen will, muss in eine zweite Umgebung
wechseln (Editor, Online-Plattform), verliert den Zusammenhang und bekommt keine Rückmeldung.

**Problem 2: KI-Tools helfen beim Erledigen, nicht unbedingt beim Lernen.** Studien zeigen
beide Seiten:
- Ein unbegrenzter GPT-Zugang verbesserte in einer Feldstudie mit rund 1.000 Schülerinnen und
  Schülern die Leistung beim Üben, verschlechterte aber die Leistung in der anschließenden
  Prüfung ohne KI. Eine Variante mit Leitplanken (Hinweise statt Lösungen) hob diesen
  Schaden weitgehend auf (Bastani et al., 2025).
- Bei Programmieranfängern profitierten vor allem die Stärkeren von generativer KI, während
  Schwächere sich eine Illusion von Kompetenz aufbauten (Prather et al., 2024).
- Ein nach didaktischen Prinzipien gestalteter KI-Tutor erzielte in einem randomisierten
  Experiment höheren Lernzuwachs als aktives Lernen im Hörsaal (Kestin et al., 2025).
- Harvards CS50 setzt einen KI-Tutor ein, der bewusst keine Lösungen liefert, und berichtet
  hohe Akzeptanz (Liu et al., 2024).

Daraus folgt: **Nicht ob KI, sondern wie KI eingesetzt wird, entscheidet über den Lerneffekt.**

## 3. Leitidee und Alleinstellung

| Säule | Was Saarcode tut | Didaktische Begründung |
|---|---|---|
| Lernen durch Tun | Live-Code mit Vorschau in jedem Kapitel, Übungen mit automatischen Prüfungen und gestuften Hinweisen | Aktives Üben mit unmittelbarer Rückmeldung; Fehler sind gefahrlos und sofort sichtbar |
| KI mit Leitplanken | Tutor kennt das Kapitel, antwortet kurz, gibt bei Aufgaben Hinweise und Rückfragen, Systemprompt ist als Inhalt reviewbar | Verhindert „Lösung abholen“ (Bastani et al.), erhält die eigene Denkleistung |
| Bauen *mit* KI als Lerninhalt | Kapitel 5 baut eine App mit KI und lässt die Studierenden den Fehler im KI-Code finden | KI-Kompetenz: Prompts formulieren, Ergebnis kritisch prüfen |
| Moodle als Lernort | Lesen und Quiz als H5P-Buch in Moodle; Saarcode-Tool per LTI 1.3 (Single Sign-on, Deep Linking, Noten für gelöste Übungen) | Kein zweites Konto, kein fremdes Portal; Lehrende sehen alle Ergebnisse im Bewertungsbuch |
| Wiederholen mit System | Leitner-Boxen, Prüfungsmodus mit Zeitlimit und Auswertung | Abrufübung und verteiltes Lernen festigen Wissen langfristig (Roediger & Karpicke, 2006; Cepeda et al., 2006) |

### 3.1 Arbeitsteilung: H5P in Moodle + Saarcode-Tool

| Was | Wo | Warum dort | Noten |
|---|---|---|---|
| Kapiteltext, „Kurz gecheckt“-Fragen, Kapitel-Quiz | H5P „Interaktives Buch“ als Moodle-Aktivität | Standardformat in Moodle, kein externer Dienst nötig, Studierende kennen es | H5P-Aktivität → Bewertungsbuch |
| Live-Code, Übungen mit automatischer Prüfung, KI-Tutor, Wiederholen/Prüfung, Lernstand | Saarcode-Tool (Next.js), per LTI 1.3 aus Moodle gestartet | H5P kann keinen Code ausführen und keine KI anbinden; dafür braucht es einen Server | gelöste Übungen per LTI AGS |

Beide speisen sich aus **derselben Quelle**: die Kapitel-Markdown- und Quizdateien in `content/`
werden für die App gelesen und per `npm run h5p:export` zu H5P-Paketen. Ein Review ändert also
immer beide Wege. Im H5P-Buch führen Links („Im Saarcode-Tool ausprobieren“, „Übung im
Saarcode-Tool lösen“) direkt zum passenden Kapitel im Tool.

**Die Alleinstellung liegt in der Kombination.** Einzelne Bausteine gibt es (siehe Abschnitt 7);
eine deutschsprachige, offene Lernumgebung für Web-App-Entwicklung, die Moodle-eigene
H5P-Inhalte mit Live-Code, einem begrenzten KI-Tutor und einer echten LTI-Integration mit
Notenrückgabe verbindet, ist uns nicht bekannt.

## 4. Zielgruppe

**Primär: Studierende im Grundstudium** (z. B. Digital Business und IT, Wirtschaftsinformatik)
ohne oder mit wenig Programmiererfahrung.

> *Persona Lea, 2. Semester DBIT.* Hat in der Schule etwas HTML gesehen, nutzt ChatGPT für
> Hausarbeiten, traut sich Programmieren wenig zu. Lernt abends am Laptop, manchmal im Zug am
> Handy. Will verstehen, was der KI-Code tut, statt ihn nur zu kopieren.

**Sekundär: Lehrende**, die ein fertiges, prüfbares Selbstlernangebot in ihren Moodle-Kurs
einbinden wollen.

> *Persona Prof. M.* Betreut einen Grundlagenkurs mit 80 Studierenden. Will das Angebot als
> Aktivität in Moodle anlegen, ohne Zusatzkonten, und im Bewertungsbuch sehen, wer die
> Prüfungsvorbereitung gemacht hat.

**Nicht Zielgruppe:** erfahrene Entwicklerinnen und Entwickler, die ein Nachschlagewerk suchen
(dafür gibt es MDN).

## 5. Didaktisches Konzept

### 5.1 Lernziele steuern alles (Constructive Alignment)
Jedes Kapitel nennt 3–4 überprüfbare Lernziele im Frontmatter. Übungen, Fragen im Text,
Kapitel-Quiz und Prüfungsmodus prüfen genau diese Ziele (Biggs, 1996). Die Lernziele decken
mehrere Stufen der überarbeiteten Bloom-Taxonomie ab (Anderson & Krathwohl, 2001):

| Stufe | Beispiel in Saarcode |
|---|---|
| Erinnern / Verstehen | Quizfrage „Worauf wirkt `justify-content`?“ |
| Anwenden | Übung „Karten nebeneinander, auf dem Handy untereinander“ mit automatischer Prüfung |
| Analysieren | Fehlersuche im KI-Code (Kap. 5), Code-Lesen-Fragen |
| Erschaffen | Abschlussprojekt: eigene Lernkarten-App (Kap. 15) |

### 5.2 Lernzyklus pro Kapitel
1. **Erklären** in kurzen Abschnitten mit Beispielen *(H5P-Buch in Moodle)*
2. **Ausprobieren** im Live-Code, ändern und beobachten *(Saarcode-Tool)*
3. **Üben** mit automatischer Prüfung, gestuften Hinweisen und Musterlösung *(Saarcode-Tool, Note per AGS)*
4. **Kurz gecheckt:** Fragen im Text als Verständnisprüfung *(H5P-Buch)*
5. **Kapitel-Quiz** mit Erklärung zu jeder Antwort *(H5P-Buch, Punkte ins Bewertungsbuch; auch im Tool)*
6. **Wiederholen** über Leitner-Boxen, falsche Fragen kommen öfter *(Saarcode-Tool)*
7. **Prüfungsvorbereitung:** gemischter Test mit Zeitlimit und Auswertung *(Saarcode-Tool)*

Der **KI-Tutor** steht im Tool bei jedem Kapitel zur Seite, ersetzt aber keinen Schritt.
Der Wechsel zwischen Buch und Tool ist ein bewusster Preis der Arbeitsteilung; ob er stört,
misst die Evaluation (Item E8, Aufgabe T3).

### 5.3 Roter Faden: ein Projekt über das ganze Buch
Eine **Lernkarten-App** wächst über die Kapitel: in Kapitel 5 mit KI gebaut, in 9–10 selbst
programmiert, in 13 als React-Version, in 14 mit Backend und in 15 als fertiges Projekt mit
Leitner-System. Projektbasiertes Lernen macht den Nutzen jedes Kapitels sichtbar.

### 5.4 Regeln für den KI-Tutor
Festgelegt in `content/tutor/systemprompt.md` (reviewbar wie ein Kapitel):
- erklärt kurz und mit Beispielen aus dem aktuellen Kapitel
- gibt bei Übungen zuerst Hinweise oder Rückfragen, Teillösungen erst nach mehreren Versuchen
- lobt zuerst, nennt dann den wichtigsten Fehler
- bleibt beim Thema, ist ehrlich bei Unsicherheit, fragt nicht nach persönlichen Daten

Ob der Tutor diese Regeln einhält, wird gemessen (Leitplankentest, siehe `EVALUATION.md`).

## 6. Funktionsumfang

| Bereich | Stand 2026-12-08 | Meilenstein |
|---|---|---|
| Lernbuch Web-App-Entwicklung: 15 Kapitel, 164 Quizfragen, Live-Code, Übungen | gebaut, Review offen | M1/M2 |
| 15 H5P-„Interaktive Bücher“ für Moodle (Export aus `content/`) | gebaut, Upload ins htw-Moodle offen | M3 |
| Lernmodi Lernen, Wiederholen (Leitner), Prüfung | gebaut (im Tool) | M2 |
| Moodle-Start per LTI 1.3 mit Single Sign-on | gebaut, Test mit echtem Moodle offen | M3 |
| Noten: H5P-Punkte über die H5P-Aktivität, gelöste Übungen per LTI AGS, Deep Linking | gebaut (AGS/Deep Linking auf Branch, noch nicht in `main`) | M3 |
| KI-Tutor mit Leitplanken | gebaut, API-Key offen | M4 |
| Lernstand pro Lernziel, Level/XP, Supabase (optional, nur mit Moodle-Login) | gebaut als PR #1, Review offen | M5 |
| Online erreichbar | live auf Vercel (vorübergehend), später htw-Server | M0/M7 |
| Nutzertest und Leitplankentest | geplant | Evaluation |

**Bewusst zurückgestellt:** Gruppen und Gruppen-Chat (M6). Begründung: Für die Kernthese
(Lerneffekt durch Üben und begrenzte KI) liefern Evaluation und Moodle-Noten mehr Erkenntnis
als ein Chat. Ein Chat bringt zudem Moderations- und Datenschutzaufwand. Die Architektur hält
Gruppen offen (Moodle-Kurs als Gruppe).

**Bewusst nicht im Projekt:** weitere Kurse (Website-Entwicklung pausiert), eigener Login
neben Moodle, Lehrenden-Ansicht. Diese gehören zur Vision (Abschnitt 10).

## 7. Abgrenzung zu bestehenden Angeboten

Einschätzung nach öffentlich zugänglichen Informationen, Stand Dezember 2026. Vor der Abgabe
die Angaben auf den genannten Seiten noch einmal prüfen.

| Angebot | Deutsch | Üben im Browser mit Rückmeldung | KI-Tutor mit Leitplanken | Moodle-Integration (SSO + Noten) | Kostenlos |
|---|---|---|---|---|---|
| [freeCodeCamp](https://www.freecodecamp.org) | teilweise | ✓ | ✗ | ✗ | ✓ |
| [Codecademy](https://www.codecademy.com) | ✗ | ✓ | KI-Assistent, v. a. in Bezahlplänen | ✗ | teilweise |
| [Scrimba](https://scrimba.com) | ✗ | ✓ (interaktive Screencasts) | teilweise | ✗ | teilweise |
| [MDN Learn](https://developer.mozilla.org/de/docs/Learn) | teilweise | ✗ (Lesetexte, externe Editoren) | ✗ | ✗ | ✓ |
| [W3Schools](https://www.w3schools.com) | ✗ | Editor ohne Prüfung | ✗ | ✗ | teilweise |
| [SoloLearn](https://www.sololearn.com) | teilweise | ✓ (mobil) | KI-Funktionen | ✗ | teilweise |
| [CS50.ai („Duck“)](https://cs50.ai) | ✗ | über CS50-Umgebung | ✓ (Vorbild) | ✗ | ✓ |
| [Khanmigo](https://www.khanmigo.ai) | teilweise | teilweise | ✓ (sokratisch) | ✗ | teilweise |
| [Moodle CodeRunner](https://coderunner.org.nz) | ✓ (in Moodle) | ✓ (serverseitig, ohne Web-Vorschau) | ✗ | ✓ (ist Moodle) | ✓ |
| [H5P](https://h5p.org) (allein) | ✓ | ✗ (kein Code) | ✗ | ✓ | ✓ |
| **Saarcode** (H5P + Tool) | ✓ | ✓ (Live-Vorschau, Prüfungen) | ✓ (Kapitelkontext, reviewbarer Prompt) | ✓ (H5P-Aktivität + LTI 1.3 mit AGS) | ✓ (offen, eigene Kosten nur für KI) |

**Fazit:** Große Plattformen sind stark im Üben, aber englischsprachig, nicht an den
Hochschulkurs gekoppelt und ohne Notenrückgabe. Moodle-Werkzeuge wie CodeRunner sind gut
integriert, zeigen aber keine Web-Vorschau und haben keinen Tutor. CS50.ai und Khanmigo
zeigen, wie ein begrenzter KI-Tutor aussehen kann; Saarcode überträgt diese Idee auf
deutschsprachige Web-Entwicklung im Hochschul-Moodle. Saarcode nutzt H5P für das, was H5P
gut kann (Lesen, Fragen, Noten in Moodle), und ergänzt mit dem Tool, was H5P nicht kann
(Code ausführen, automatisch prüfen, KI-Tutor).

## 8. Erfolgskriterien

Vor der Evaluation festgelegt, damit das Ergebnis nicht nachträglich schöngerechnet wird:

| Kriterium | Zielwert | Messung |
|---|---|---|
| Lernzuwachs | Nachtest besser als Vortest bei mindestens 80 % der Teilnehmenden, mittlerer normierter Gewinn g ≥ 0,3 | Paralleltests A/B |
| Gebrauchstauglichkeit | SUS-Mittelwert ≥ 68 (überdurchschnittlich) | SUS |
| Aufgabenerfolg | ≥ 80 % lösen Start aus Moodle und Übung ohne Hilfe | Beobachtung |
| Tutor-Leitplanken | ≤ 10 % der Lösungsanfragen erhalten eine vollständige Lösung | Leitplankentest |
| Tutor-Nutzen | Mittelwert ≥ 4 von 5 bei „Der Tutor hat mir beim Verstehen geholfen“ | Fragebogen |

Details zu Ablauf, Instrumenten und Auswertung: [`EVALUATION.md`](EVALUATION.md).

## 9. Risiken und Gegenmaßnahmen

| Risiko | Wirkung | Gegenmaßnahme |
|---|---|---|
| LTI-Registrierung im htw-saar-Moodle nicht rechtzeitig | Live-Code/Tutor nur im Test-Moodle | Früh mit Prof. Abawi / Moodle-Admin klären; H5P-Bücher funktionieren auch ohne Tool; Test-Moodle per Docker als Rückfallebene |
| H5P-Inhaltstyp „Interactive Book“ im htw-Moodle nicht installiert | Upload scheitert | Pakete enthalten die Bibliotheken; sonst Moodle-Admin um Installation bitten |
| Medienbruch zwischen H5P-Buch und Tool | Lernende verlieren den Faden | Direktlinks auf dasselbe Kapitel, gleiches Design; in der Evaluation gemessen |
| Übungen werden im Browser geprüft | Übungsnote ist fälschbar | bewusst akzeptiert: Übungsnote motiviert, ist aber keine Prüfungsleistung |
| Umzug von Vercel auf einen htw-Server | Aufwand, neue Adresse in Moodle und H5P-Links | Adresse per Umgebungsvariable, H5P-Export mit `--url` neu erzeugen |
| Kosten der KI-API | Tutor nicht nutzbar | Ausgabenlimit in der Claude-Konsole, Rate-Limits, günstigeres Modell per `TUTOR_MODEL`; Evaluation kostet geschätzt unter 10 € |
| Datenschutz (Tutor-Anfragen gehen an einen US-Anbieter) | Einsatz im Echtbetrieb fraglich | Keine Personendaten an den Tutor, Hinweis im Chat, Prüfung mit der Datenschutzstelle (siehe `DATENSCHUTZ.md`) |
| Inhalte sind KI-unterstützt erstellt und können Fehler enthalten | Falsches Wissen | Review-Workflow `draft → review → approved` durch Kommilitonen |
| Kleine Stichprobe in der Evaluation | Ergebnis nicht verallgemeinerbar | Ehrlich als explorative Studie berichten, Grenzen benennen |
| Zeit (10 ECTS ≈ 250–300 h) | Features unfertig | Gruppen-Chat zurückgestellt, Fokus auf Kernthese |

## 10. Ausblick

Langfristig kann Saarcode eine eigenständige **Lernplattform für Hochschulen** werden: weitere
Module als Inhaltsordner, eigene Konten neben Moodle, Lehrenden-Ansicht mit Auswertung pro
Lernziel, Anbindung weiterer LMS (ILIAS, Canvas) über denselben LTI-Adapter. Die heutige
Architektur verbaut nichts davon: Kurse sind Daten, Moodle ist ein Adapter.

## Quellen

- Anderson, L. W. & Krathwohl, D. R. (Hrsg.) (2001). *A Taxonomy for Learning, Teaching, and Assessing.* Longman.
- Bastani, H. et al. (2025). Generative AI without guardrails can harm learning: Evidence from high school mathematics. *PNAS, 122*(26), e2422633122. <https://doi.org/10.1073/pnas.2422633122>
- Biggs, J. (1996). Enhancing teaching through constructive alignment. *Higher Education, 32*, 347–364.
- Cepeda, N. J. et al. (2006). Distributed practice in verbal recall tasks: A review and quantitative synthesis. *Psychological Bulletin, 132*(3), 354–380.
- 1EdTech (IMS Global). *Learning Tools Interoperability Core Specification 1.3* und *Assignment and Grade Services 2.0*. <https://www.imsglobal.org/spec/lti/v1p3>
- Kestin, G. et al. (2025). AI tutoring outperforms in-class active learning: an RCT introducing a novel research-based design in an authentic educational setting. *Scientific Reports, 15.* <https://pmc.ncbi.nlm.nih.gov/articles/PMC12179260/>
- Leitner, S. (1972). *So lernt man lernen.* Herder.
- Liu, R. et al. (2024). Teaching CS50 with AI: Leveraging Generative Artificial Intelligence in Computer Science Education. *SIGCSE 2024.* <https://cs.harvard.edu/malan/publications/V1fp0567-liu.pdf>
- Prather, J. et al. (2024). The Widening Gap: The Benefits and Harms of Generative AI for Novice Programmers. *ICER 2024.* <https://arxiv.org/abs/2405.17739>
- Roediger, H. L. & Karpicke, J. D. (2006). Test-enhanced learning. *Psychological Science, 17*(3), 249–255.
