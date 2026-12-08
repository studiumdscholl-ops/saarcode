# Datenschutz – Saarcode

Status: Entwurf vom 2026-12-08 (Architektur „H5P + Saarcode-Tool“), **keine Rechtsberatung**. Vor einem Einsatz im echten
htw-saar-Moodle mit der/dem Datenschutzbeauftragten der htw saar abstimmen.
Abschnitte mit ✏️ nach dem Merge von PR #1 (Datenbank) und dem Umzug auf den htw-Server ergänzen.

**Zwei Orte, zwei Verantwortlichkeiten:** Was in den **H5P-Büchern** passiert (Lesen, Fragen,
Quiz, Punkte), verarbeitet **Moodle selbst**; dafür gelten die Datenschutzregeln der htw saar.
Saarcode betrifft nur das **Tool** (Live-Code, Übungen, Tutor, Lernstand).

## 1. Grundsätze
- **Datensparsamkeit:** nur, was für Anmeldung, Lernstand und Notenrückgabe nötig ist
- **Keine E-Mail-Adresse:** in Moodle ist „Share launcher's email“ auf *Never* gestellt
- **Kein Tracking, keine Werbung, keine Analyse-Dienste**
- **KI-Tutor ohne Personendaten:** Hinweis im Chat, Verlauf wird von Saarcode nicht gespeichert

## 2. Verarbeitungsübersicht

| Daten | Herkunft | Zweck | Speicherort | Dauer |
|---|---|---|---|---|
| Moodle-Nutzer-ID (`sub`), Plattform (`iss`) | LTI-Launch | Zuordnung, Notenrückgabe | Session-Cookie `saarcode_session` (signiert, httpOnly) | 8 Stunden |
| Anzeigename, Rolle (Lehrende/Studierende) | LTI-Launch | Anzeige im Kopf, Rechte | Session-Cookie | 8 Stunden |
| Moodle-Kurs (ID, Titel), Lineitem-URL | LTI-Launch | Kurszuordnung, Notenrückgabe | Session-Cookie | 8 Stunden |
| `state`, `nonce` | Saarcode | Schutz des Anmeldevorgangs | Cookie `saarcode_lti_<state>` | 10 Minuten, danach gelöscht |
| Zufällige Demo-ID | Saarcode | Rate-Limit des Tutors ohne Moodle | Cookie `saarcode_tutor_id` | 180 Tage |
| Kapitel-Fortschritt, Quiz-Lernstand, Prüfungsergebnisse, Übungsstand | Nutzung | Lernfortschritt anzeigen | localStorage im Browser (`webwerkstatt.*`) | bis zum Löschen durch die Person |
| Fragen an den KI-Tutor + Chatverlauf (max. 12 Nachrichten) | Eingabe | Antwort erzeugen | nur im Browser-Tab (sessionStorage); zur Beantwortung an Anthropic übertragen | Tab-Ende; bei Anthropic gemäß deren API-Bedingungen ✏️ |
| Zähler für Rate-Limits (Person/IP) | Saarcode | Kostenschutz | Arbeitsspeicher des Servers | bis Neustart, höchstens 1 Tag |
| Punkte aus H5P-Büchern (Fragen, Quiz) | Nutzung in Moodle | Bewertung | nur Moodle (Saarcode sieht sie nicht) | nach Moodle-Regeln der htw saar |
| Note für gelöste Übungen | Saarcode-Tool | Rückmeldung ins Moodle-Bewertungsbuch (LTI AGS) | Moodle; im Tool nur der Übungsstand | nach Moodle-Regeln |
| Lernstand pro Lernziel, XP, Badges | Nutzung des Tools | geräteübergreifender Lernstand | Supabase, nur mit Moodle-Login und gesetzten Schlüsseln (Region EU/Frankfurt wählen); sonst nur im Browser | ✏️ Löschkonzept |
| Server-Logs (IP, Zeit, Pfad) | Hosting | Betrieb, Fehlersuche | Vercel (vorübergehend), später htw-Server | ✏️ laut Vercel-Plan bzw. htw-Rechenzentrum |

## 3. Cookies und Endgerätespeicher
Alle Cookies sind **technisch notwendig** (Anmeldung, Sicherheit, Missbrauchsschutz). Der
localStorage dient allein der vom Nutzer gewünschten Funktion (Lernstand). Nach § 25 Abs. 2
TDDDG ist dafür keine Einwilligung nötig; ein Hinweis in der Datenschutzinformation genügt. ✏️ prüfen lassen.

## 4. Rechtsgrundlage ✏️
Zu klären mit der Hochschule:
- **Einsatz als Lehrangebot der htw saar:** Art. 6 Abs. 1 lit. e DSGVO (Aufgabe im öffentlichen Interesse) in Verbindung mit dem Saarländischen Hochschulgesetz
- **Studentisches Projekt / Testbetrieb:** Einwilligung nach Art. 6 Abs. 1 lit. a DSGVO (z. B. beim Nutzertest, siehe [`evaluation/einwilligung.md`](evaluation/einwilligung.md))

## 5. Dienstleister und Drittlandübermittlung

| Dienst | Rolle | Sitz | Was zu prüfen ist ✏️ |
|---|---|---|---|
| Vercel (Hosting, **vorübergehend**) | Auftragsverarbeiter | USA, Funktionen in EU-Region möglich | Region der Functions (z. B. Frankfurt), Auftragsverarbeitungsvertrag (DPA), Übermittlungsgrundlage; entfällt mit dem Umzug auf den htw-Server |
| htw-Server (später) | Hochschule selbst | Deutschland | Betrieb durch das Rechenzentrum klären ✏️ |
| Anthropic (Claude-API, KI-Tutor) | Auftragsverarbeiter | USA | DPA und Übermittlungsgrundlage (z. B. Standardvertragsklauseln), Speicherdauer und Nutzung der API-Daten laut aktuellen kommerziellen Bedingungen |
| Supabase (Datenbank, ab M5) | Auftragsverarbeiter | Projekt in EU-Region anlegbar | Region EU, DPA |
| Moodle der htw saar (inkl. H5P) | Verantwortliche Stelle (Hochschule) | Deutschland | Freigabe des Tools durch Moodle-Admin; H5P läuft ohne Saarcode-Server |

**Maßnahme für den KI-Tutor:** Saarcode schickt keine Namen oder IDs an Anthropic, nur
Kapiteltext und die Fragen. Was Studierende selbst in den Chat schreiben, ist das Risiko;
deshalb der Hinweis im Chatfenster und in der Datenschutzinformation.

## 6. Rechte der Betroffenen ✏️
Auskunft, Löschung, Widerspruch: Kontakt ✏️. Lernstand im Browser kann jede Person selbst
löschen (Browserdaten). Für Daten in Supabase ✏️ Löschweg beschreiben.

## 7. Technische und organisatorische Maßnahmen (Auszug) ✅
- Übertragung nur per HTTPS; Cookies `httpOnly`, `Secure`, `SameSite`
- Signierte Session- und State-Cookies, Signaturprüfung der Moodle-Tokens
- Secrets nur in Umgebungsvariablen, nie im Repo oder Browser
- Lernenden-Code im Sandbox-iframe ohne Zugriff auf Cookies oder App
- Rate-Limits gegen Missbrauch des Tutors

## 8. Kurze Datenschutzinformation für die App ✏️
PR #1 bringt eine Seite `/datenschutz` mit. Nach dem Merge mit diesem Entwurf abgleichen:

> Saarcode speichert so wenig wie möglich. Wenn du Saarcode aus Moodle startest, übermittelt
> Moodle deinen Namen, deine Rolle und den Kurs. Daraus wird für 8 Stunden ein Anmelde-Cookie.
> Deinen Lernstand speichert dein Browser [ab M5: und unsere Datenbank in der EU]. Fragen an den
> KI-Tutor werden zur Beantwortung an Anthropic (USA) gesendet, ohne deinen Namen. Bitte schreib
> keine persönlichen Daten in den Chat. Gelöste Übungen meldet Saarcode als Note an deinen
> Moodle-Kurs. Was du in den Kapitel-Büchern (H5P) in Moodle machst, verarbeitet nur Moodle.
> Es gibt kein Tracking und keine Werbung.
> Verantwortlich: ✏️ · Kontakt: ✏️
