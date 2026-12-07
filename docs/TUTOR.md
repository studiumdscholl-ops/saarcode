# KI-Tutor

Der KI-Tutor beantwortet Fragen zum Kapitel, das man gerade liest. Er erscheint als Knopf
**„KI-Tutor fragen“** unten rechts auf jeder Kapitelseite.

## So funktioniert es

```
Browser (Chatfenster)  →  POST /api/tutor  →  Claude-API (Anthropic)
   Kurs, Kapitel,           lädt Kapiteltext,      Antwort wird
   Chatverlauf              prüft Limits,          Stück für Stück
                            setzt API-Key          zurückgestreamt
```

- **Kontext:** Der Server lädt den Kapiteltext selbst aus `content/` und schickt ihn mit dem
  Systemprompt an Claude. Der Browser kann keinen eigenen Systemprompt einschleusen.
- **Didaktik:** Die Regeln stehen in [`content/tutor/systemprompt.md`](../content/tutor/systemprompt.md)
  und können wie ein Kapitel ohne Code-Kenntnisse reviewt werden. Kern: kurz erklären,
  bei Aufgaben Hinweise statt fertiger Lösungen, ehrlich bei Unsicherheit.
- **Verlauf:** Der Chat bleibt nur im geöffneten Browser-Tab (sessionStorage) und wird
  nirgends gespeichert. Mitgeschickt werden höchstens die letzten 12 Nachrichten.
- **Hinweis:** Unter dem Eingabefeld steht, dass KI-Antworten falsch sein können.

## Einrichten

1. API-Key in der Claude-Konsole anlegen: <https://platform.claude.com> → *API Keys*.
   Am besten ein eigenes Projekt/Workspace „Saarcode“ mit monatlichem Ausgabenlimit (z. B. 10 €).
2. In `.env` eintragen (lokal) bzw. auf Vercel unter *Settings → Environment Variables*:
   ```
   ANTHROPIC_API_KEY=sk-ant-...
   ```
3. Optional: `TUTOR_MODEL`, `TUTOR_LIMIT_PER_HOUR`, `TUTOR_LIMIT_PER_DAY` (siehe `.env.example`).

Ohne Key zeigt das Chatfenster „noch nicht eingerichtet“, der Rest der App läuft normal.

## Modell und Kosten

| Modell (`TUTOR_MODEL`) | ca. Kosten pro Frage | 1.000 Fragen |
|---|---|---|
| `claude-opus-5-5` (Standard) | 2–3 Cent | 20–30 € |
| `claude-sonnet-5-5` | ca. 1 Cent | ca. 10 € |
| `claude-haiku-5-5` | unter 0,1 Cent | unter 1 € |

Schätzung für ein Kapitel (~2.500 Token Kontext) und eine kurze Antwort. Kapitel und
Systemprompt werden zwischengespeichert (Prompt-Caching), Folgefragen werden dadurch billiger.
Die Antwortlänge ist begrenzt (`TUTOR_MAX_TOKENS`, Standard 4.000 inkl. Nachdenken).

## Kostenschutz

| Grenze | Standard | Schlüssel |
|---|---|---|
| Pro Person und Stunde | 20 Fragen | Moodle-Nutzer (LTI-Session) bzw. anonyme Demo-ID im Cookie |
| Pro IP-Adresse und Stunde | 200 Fragen | gegen Umgehen durch Cookie-Löschen |
| Alle zusammen pro Tag | 500 Fragen | – |

Die Zähler liegen im Speicher des Servers. Auf Vercel hat jede Instanz eigene Zähler, das Limit
ist also nur ungefähr. Die harte Grenze ist das Ausgabenlimit in der Claude-Konsole.
Ab M5 (Supabase) können die Zähler in die Datenbank wandern.

## Testen

```bash
# App mit simulierter Claude-API starten (kostet nichts):
ANTHROPIC_BASE_URL=http://localhost:8098 ANTHROPIC_API_KEY=test TUTOR_LIMIT_PER_HOUR=4 npm run dev
# in zweitem Terminal:
npm run tutor:test
```

Geprüft werden u. a.: Kapitel als Kontext, Systemprompt, Streaming, Folgefragen, Ablehnungen,
ungültige Eingaben und das Rate-Limit.
