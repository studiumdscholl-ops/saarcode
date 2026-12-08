import type { Metadata } from "next";
import Link from "next/link";
import { ClearLocalData } from "@/components/clear-local-data";

export const metadata: Metadata = { title: "Datenschutz" };

/**
 * Kurze Datenschutzinfo (Entwurf, M5). Beschreibt den tatsächlichen Stand des Codes;
 * bei Änderungen an Speicherung, Cookies oder KI-Tutor bitte hier mitpflegen.
 */
export default function DatenschutzPage() {
  return (
    <article className="prose-page">
      <nav className="breadcrumb" aria-label="Brotkrumen">
        <Link href="/">Startseite</Link> / <span>Datenschutz</span>
      </nav>
      <header className="course-header">
        <h1>Datenschutz bei Saarcode</h1>
        <p className="lead">
          Kurz und ehrlich: welche Daten Saarcode verarbeitet, wo sie liegen und wie du sie löschst.
        </p>
      </header>

      <div className="rainbow-box">
        <p>
          <strong>Grundsatz:</strong> so wenig Daten wie möglich. Kein Tracking, keine Werbung, keine Analyse-Dienste.
          Saarcode ist ein Studienprojekt an der htw saar (Wirtschaftsinformatik-Projekt) und noch in Entwicklung.
        </p>
      </div>

      <h2>Dein Lernstand: nur in deinem Browser</h2>
      <p>
        Abgeschlossene Kapitel, Quiz-Antworten (Leitner-Boxen), Prüfungsergebnisse und gelöste Übungen speichert
        Saarcode im <em>localStorage</em> deines Browsers. Diese Daten verlassen dein Gerät nicht und sind für
        Lehrende nicht sichtbar. Wechselst du den Browser oder das Gerät, beginnst du dort neu.
      </p>
      <ClearLocalData />

      <h2>Anmeldung über Moodle</h2>
      <p>
        Startest du Saarcode aus Moodle, übermittelt Moodle per LTI 1.3 deine Moodle-Nutzerkennung, deinen Namen,
        deine Rolle (Studierende oder Lehrende) und den Moodle-Kurs. Saarcode legt daraus ein signiertes
        Sitzungs-Cookie an, das nach 8 Stunden abläuft. Eine E-Mail-Adresse wird nicht gespeichert.
      </p>

      <h2>KI-Tutor</h2>
      <p>
        Wenn du dem KI-Tutor eine Frage stellst, schickt der Saarcode-Server deine Frage, den bisherigen Verlauf
        dieses Gesprächs und den Text des aktuellen Kapitels an die Claude-API von Anthropic. Dein Name und deine
        Moodle-Kennung werden dabei nicht übermittelt. Schreib bitte keine persönlichen Daten in den Chat. Der
        Verlauf liegt nur in diesem Browser-Tab und ist weg, sobald du ihn schließt.
      </p>
      <p>
        Gegen zu hohe Kosten zählt der Server Anfragen pro Person (Moodle-Kennung oder ein zufälliges
        Demo-Cookie, 180 Tage gültig) und pro IP-Adresse. Diese Zähler liegen nur im Arbeitsspeicher des
        Servers und werden nicht dauerhaft gespeichert.
      </p>

      <h2>Hosting</h2>
      <p>
        Beim Aufruf jeder Website verarbeitet der Hosting-Anbieter technisch nötige Daten wie IP-Adresse und
        Zeitpunkt in Server-Logs. Welcher Anbieter das ist und wie lange er Logs aufbewahrt, steht hier, sobald
        Saarcode öffentlich erreichbar ist.
      </p>

      <h2>Später: Speicherung auf dem Server</h2>
      <p>
        Geplant ist, den Lernstand für Moodle-Nutzer:innen auch auf dem Server zu speichern, damit er
        geräteübergreifend erhalten bleibt. Gespeichert würden dann nur Moodle-Kennung und Lernstand, kein Name.
        Diese Seite wird vorher angepasst.
      </p>

      <p className="muted">Stand: Dezember 2026 · Entwurf, wird vor dem Einsatz im Kurs mit der Hochschule abgestimmt.</p>
    </article>
  );
}
