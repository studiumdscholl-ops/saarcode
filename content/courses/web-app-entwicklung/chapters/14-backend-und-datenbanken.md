---
title: Backend, APIs und Datenbanken
summary: Damit Daten auf allen Geräten und für alle Nutzer verfügbar sind, braucht deine App einen Server mit Datenbank. Du lernst, wie Backend, REST-API, SQL und Anmeldung zusammenspielen.
duration: 80
status: draft
objectives:
  - Du erklärst die Aufgaben eines Backends und den Weg einer Anfrage bis zur Datenbank.
  - Du entwirfst eine REST-API mit passenden Methoden und Statuscodes.
  - Du verstehst Tabellen, Beziehungen und einfache SQL-Abfragen.
  - Du kennst die wichtigsten Sicherheitsregeln (Validierung, Anmeldung, Berechtigung, SQL-Injection).
---

## Was ein Backend macht

Bisher lief deine Lernkarten-App komplett im Browser. Das hat Grenzen (Kapitel 10): Die Karten liegen nur auf einem Gerät, niemand kann sie teilen, und alles, was im Browser läuft, kann der Nutzer verändern.

Ein **Backend** ist Code, der auf einem **Server** läuft, den du kontrollierst. Seine Aufgaben:

1. **Daten dauerhaft speichern**, in einer Datenbank, für alle Geräte.
2. **Nutzer erkennen** (Anmeldung) und **Rechte prüfen** (Wer darf was?).
3. **Regeln durchsetzen**, die niemand umgehen darf: Eingaben prüfen, Punkte berechnen, Limits einhalten.
4. **Geheimnisse verwahren**: Datenbank-Passwörter, API-Schlüssel.

Der Weg einer Anfrage:

```
Browser ──HTTP──► Backend (API) ──SQL──► Datenbank
   ▲                   │                     │
   └──── JSON ◄────────┴──── Datensätze ◄────┘
```

## REST-APIs entwerfen

Das Frontend spricht mit dem Backend über eine **API** (Kapitel 11). Der verbreitetste Stil heißt **REST**. Seine Grundidee: Es gibt **Ressourcen** (Karten, Nutzer, Gruppen) mit eigenen URLs, und die **HTTP-Methode** sagt, was passieren soll.

| Methode und URL | Bedeutung | Antwort bei Erfolg |
|---|---|---|
| `GET /api/karten` | alle Karten abrufen | `200` mit Array |
| `GET /api/karten/7` | Karte 7 abrufen | `200` mit Objekt, `404` wenn es sie nicht gibt |
| `POST /api/karten` | neue Karte anlegen (Daten im Body) | `201 Created` mit der neuen Karte |
| `PATCH /api/karten/7` | Karte 7 teilweise ändern | `200` mit geänderter Karte |
| `DELETE /api/karten/7` | Karte 7 löschen | `204 No Content` |

Typische Fehlerantworten:

| Status | Wann |
|---|---|
| `400 Bad Request` | Eingabe ungültig (z. B. leere Frage) |
| `401 Unauthorized` | nicht angemeldet |
| `403 Forbidden` | angemeldet, aber keine Berechtigung (fremde Karte) |
| `404 Not Found` | Ressource gibt es nicht |
| `500 Internal Server Error` | Fehler im Server-Code |

URLs benennen **Dinge** (Substantive im Plural), keine Tätigkeiten: `POST /api/karten`, nicht `/api/neueKarteAnlegen`.

```frage
{
  "id": "rest-loeschen",
  "type": "single",
  "question": "Welche Anfrage löscht nach REST-Stil die Karte mit der ID 12?",
  "options": [
    { "text": "`DELETE /api/karten/12`", "correct": true },
    { "text": "`GET /api/karten/12/loeschen`" },
    { "text": "`POST /api/loescheKarte?id=12`" },
    { "text": "`PUT /api/karten`" }
  ],
  "explanation": "Die URL nennt die Ressource (Karte 12), die Methode `DELETE` sagt, was passieren soll."
}
```

## Wie Server-Code aussieht

Backends kann man in vielen Sprachen schreiben: JavaScript (Node.js), Python, PHP, Java, C#. Mit **Node.js** läuft JavaScript auch auf dem Server, du kannst also bei einer Sprache bleiben. In Next.js (Kapitel 13) legst du dafür eine Datei `route.js` an:

```js
// app/api/karten/route.js  →  erreichbar unter /api/karten
import { db } from "@/lib/db";

export async function GET() {
  const karten = await db.query("SELECT id, frage, antwort FROM karten ORDER BY id");
  return Response.json(karten);
}

export async function POST(request) {
  const { frage, antwort } = await request.json();
  if (typeof frage !== "string" || frage.trim().length < 3) {
    return Response.json({ fehler: "Frage zu kurz" }, { status: 400 });
  }
  const karte = await db.query(
    "INSERT INTO karten (frage, antwort) VALUES ($1, $2) RETURNING *",
    [frage.trim(), antwort ?? ""],
  );
  return Response.json(karte, { status: 201 });
}
```

Genau so ist auch Saarcode gebaut: Der KI-Tutor ist ein `POST`-Endpunkt unter `/api/tutor`, die Moodle-Anmeldung läuft über `/api/lti/…`.

## Übung: Eine Mini-API

Hier gibt es keinen echten Server, aber das Prinzip lässt sich simulieren: Eine Funktion bekommt Methode, Pfad und Daten und liefert Status und Antwort zurück, genau wie ein echter Endpunkt.

```uebung
---
id: mini-api
lernziel: 2
title: REST-Endpunkt für Lernkarten
height: 100
aufgabe: |
  Vervollständige die Funktion `api(methode, pfad, body)`. Sie verwaltet das Array `karten` und gibt immer ein Objekt `{ status, daten }` zurück:

  1. `GET /karten` → Status `200`, `daten` = alle Karten.
  2. `POST /karten` mit `body = { frage }` → legt eine Karte mit neuer `id` an, Status `201`, `daten` = die neue Karte.
     Ist `frage` kein String oder kürzer als 3 Zeichen (nach `trim()`), Status `400` und nichts wird angelegt.
  3. `DELETE /karten/<id>` → löscht die Karte, Status `204`. Gibt es die ID nicht: Status `404`.
  4. Alles andere → Status `404`.

  Teste mit den `console.log`-Aufrufen unten.
hinweise:
  - "Den Pfad zerlegen: `const teile = pfad.split(\"/\").filter(Boolean);` ergibt für `/karten/2` das Array `[\"karten\", \"2\"]`."
  - "Neue ID: `const id = Math.max(0, ...karten.map((k) => k.id)) + 1;`"
  - "Löschen: `const vorher = karten.length; karten = karten.filter((k) => k.id !== Number(teile[1]));` und dann vergleichen."
pruefungen:
  - text: "`GET /karten` liefert 200 und alle Karten."
    test: |
      const r = api("GET", "/karten");
      return r.status === 200 && Array.isArray(r.daten) && r.daten.length === karten.length;
  - text: "`POST /karten` legt eine Karte an und liefert 201 mit neuer ID."
    test: |
      const vorher = karten.length;
      const r = api("POST", "/karten", { frage: "Was ist REST?" });
      return r.status === 201 && r.daten.frage === "Was ist REST?" && typeof r.daten.id === "number"
        && karten.length === vorher + 1 && karten.filter(k => k.id === r.daten.id).length === 1;
  - text: "`POST` mit zu kurzer oder fehlender Frage liefert 400 und ändert nichts."
    test: |
      const vorher = karten.length;
      const a = api("POST", "/karten", { frage: "  a " });
      const b = api("POST", "/karten", {});
      return a.status === 400 && b.status === 400 && karten.length === vorher;
  - text: "`DELETE /karten/<id>` liefert 204 und löscht genau diese Karte."
    test: |
      const neu = api("POST", "/karten", { frage: "Bitte löschen" }).daten;
      const anzahl = karten.length;
      const r = api("DELETE", "/karten/" + neu.id);
      return r.status === 204 && !karten.some(k => k.id === neu.id) && karten.length === anzahl - 1;
  - text: "`DELETE` einer unbekannten ID und unbekannte Pfade liefern 404."
    test: |
      return api("DELETE", "/karten/999").status === 404 && api("GET", "/gibtsnicht").status === 404;
---
=== js ===
let karten = [
  { id: 1, frage: "Was ist ein Backend?" },
  { id: 2, frage: "Was bedeutet 201?" },
];

function api(methode, pfad, body) {
  const teile = pfad.split("/").filter(Boolean);
  // …
  return { status: 404, daten: null };
}

console.log(api("GET", "/karten"));
console.log(api("POST", "/karten", { frage: "Was ist REST?" }));
console.log(api("POST", "/karten", { frage: "x" }));
console.log(api("DELETE", "/karten/1"));
console.log(api("GET", "/karten"));
=== loesung js ===
let karten = [
  { id: 1, frage: "Was ist ein Backend?" },
  { id: 2, frage: "Was bedeutet 201?" },
];

function api(methode, pfad, body) {
  const teile = pfad.split("/").filter(Boolean);
  if (teile[0] !== "karten") return { status: 404, daten: null };

  if (methode === "GET" && teile.length === 1) {
    return { status: 200, daten: karten };
  }

  if (methode === "POST" && teile.length === 1) {
    const frage = body?.frage;
    if (typeof frage !== "string" || frage.trim().length < 3) {
      return { status: 400, daten: { fehler: "Frage zu kurz" } };
    }
    const id = Math.max(0, ...karten.map((k) => k.id)) + 1;
    const karte = { id, frage: frage.trim() };
    karten = [...karten, karte];
    return { status: 201, daten: karte };
  }

  if (methode === "DELETE" && teile.length === 2) {
    const id = Number(teile[1]);
    const vorher = karten.length;
    karten = karten.filter((k) => k.id !== id);
    return karten.length < vorher ? { status: 204, daten: null } : { status: 404, daten: null };
  }

  return { status: 404, daten: null };
}

console.log(api("GET", "/karten"));
console.log(api("POST", "/karten", { frage: "Was ist REST?" }));
console.log(api("POST", "/karten", { frage: "x" }));
console.log(api("DELETE", "/karten/1"));
console.log(api("GET", "/karten"));
```

## Datenbanken

Eine **Datenbank** speichert Daten dauerhaft, sicher und so, dass man sie schnell durchsuchen kann. Die verbreitetste Art sind **relationale Datenbanken** wie PostgreSQL, MySQL oder SQLite. Sie speichern Daten in **Tabellen**:

**Tabelle `nutzer`**

| id | name | email |
|---|---|---|
| 1 | Alex | alex@example.org |
| 2 | Sam | sam@example.org |

**Tabelle `karten`**

| id | nutzer_id | frage | gelernt |
|---|---|---|---|
| 1 | 1 | Was ist HTML? | true |
| 2 | 1 | Was ist CSS? | false |
| 3 | 2 | Was ist SQL? | false |

- Jede Zeile ist ein **Datensatz**, jede Spalte hat einen festen **Typ** (Zahl, Text, Wahrheitswert, Datum).
- Der **Primärschlüssel** `id` identifiziert jede Zeile eindeutig.
- Der **Fremdschlüssel** `nutzer_id` verweist auf eine Zeile in `nutzer`. So entsteht eine **Beziehung**: Ein Nutzer hat viele Karten (1:n).

Warum zwei Tabellen statt den Namen bei jeder Karte zu speichern? Damit jede Information nur **einmal** gespeichert ist. Ändert Alex den Namen, ändert sich eine Zeile, nicht hundert. Das nennt man **Normalisierung**.

## SQL: mit der Datenbank sprechen

Relationale Datenbanken versteht man über **SQL** (*Structured Query Language*). Die vier Grundbefehle entsprechen den vier REST-Methoden:

```sql
-- Lesen (GET)
SELECT frage, gelernt FROM karten WHERE nutzer_id = 1 ORDER BY id;

-- Anlegen (POST)
INSERT INTO karten (nutzer_id, frage, gelernt) VALUES (1, 'Was ist JSON?', false);

-- Ändern (PATCH)
UPDATE karten SET gelernt = true WHERE id = 2;

-- Löschen (DELETE)
DELETE FROM karten WHERE id = 3;
```

Mit einem **JOIN** verbindest du Tabellen über die Beziehung:

```sql
SELECT nutzer.name, karten.frage
FROM karten
JOIN nutzer ON karten.nutzer_id = nutzer.id
WHERE karten.gelernt = false;
```

Und mit **Aggregatfunktionen** rechnest du direkt in der Datenbank:

```sql
SELECT nutzer_id, COUNT(*) AS anzahl
FROM karten
WHERE gelernt = true
GROUP BY nutzer_id;
```

> **Achtung:** `UPDATE` und `DELETE` ohne `WHERE` betreffen **alle** Zeilen der Tabelle.

Neben relationalen gibt es **NoSQL-Datenbanken** (z. B. MongoDB, Firestore), die Daten als JSON-ähnliche Dokumente speichern. Sie sind flexibel, aber Beziehungen und Auswertungen sind schwieriger. Für die meisten Web-Apps ist eine relationale Datenbank eine gute Wahl.

```frage
{
  "id": "sql-where",
  "type": "code",
  "question": "Was bewirkt diese Anweisung?",
  "code": "UPDATE karten SET gelernt = false;",
  "language": "sql",
  "options": [
    { "text": "Sie setzt **alle** Karten aller Nutzer auf nicht gelernt.", "correct": true },
    { "text": "Sie setzt nur die zuletzt geänderte Karte zurück." },
    { "text": "Nichts, ohne `WHERE` ist sie ungültig." },
    { "text": "Sie löscht alle Karten." }
  ],
  "explanation": "Ohne `WHERE` gilt `UPDATE` für jede Zeile der Tabelle. Ein klassischer, teurer Fehler."
}
```

## Anmeldung und Berechtigung

Zwei Fragen muss jedes Backend bei jeder Anfrage beantworten:

1. **Authentifizierung:** *Wer bist du?* (Anmeldung)
2. **Autorisierung:** *Darfst du das?* (Berechtigung)

Nach der Anmeldung bekommt der Browser eine **Sitzung**, meist als Cookie, das bei jeder Anfrage mitgeschickt wird (Kapitel 1: HTTP ist zustandslos). Der Server erkennt daran, wer anfragt.

Regeln für Passwörter, falls du selbst eine Anmeldung baust:

- Passwörter **nie im Klartext** speichern, sondern mit einem speziellen, langsamen **Hash-Verfahren** (z. B. bcrypt oder Argon2).
- Besser noch: Anmeldung **nicht selbst bauen**, sondern einen erprobten Dienst nutzen, oder wie Saarcode die Anmeldung der Hochschule übernehmen: Wer aus **Moodle** kommt, ist dort schon angemeldet (Single Sign-on per LTI).

Und die Berechtigung muss **bei jeder Anfrage auf dem Server** geprüft werden:

```js
// Karte löschen: gehört sie dem angemeldeten Nutzer?
const karte = await db.query("SELECT nutzer_id FROM karten WHERE id = $1", [id]);
if (!karte) return Response.json({ fehler: "Nicht gefunden" }, { status: 404 });
if (karte.nutzer_id !== sitzung.nutzerId) {
  return Response.json({ fehler: "Keine Berechtigung" }, { status: 403 });
}
```

Fehlt diese Prüfung, kann jeder durch Ändern der ID in der URL fremde Daten lesen oder löschen. Diese Lücke ist eine der häufigsten überhaupt.

## Sicherheit: die wichtigsten Regeln

| Regel | Warum |
|---|---|
| **Jede Eingabe auf dem Server prüfen** (Typ, Länge, Format) | Browser-Prüfungen lassen sich umgehen (Kapitel 6). |
| **Platzhalter statt zusammengesetzter SQL-Texte** (`$1`, `?`) | verhindert **SQL-Injection** (siehe unten) |
| **Berechtigung bei jeder Anfrage prüfen** | sonst fremde Daten per geänderter ID |
| **Ausgaben sicher einsetzen** (`textContent`, React) | verhindert **XSS** (Kapitel 9) |
| **Geheimnisse in Umgebungsvariablen** | nie im Code oder Frontend (Kapitel 12) |
| **Nur nötige Daten speichern** | Datenschutz (DSGVO): Datensparsamkeit |

**SQL-Injection** entsteht, wenn Eingaben direkt in SQL-Text eingesetzt werden:

```js
// GEFÄHRLICH: Eingabe wird Teil des SQL-Befehls
db.query(`SELECT * FROM karten WHERE frage = '${eingabe}'`);
// Eingabe: ' OR '1'='1   →  liefert ALLE Karten aller Nutzer

// SICHER: Platzhalter, die Datenbank behandelt die Eingabe immer als Wert
db.query("SELECT * FROM karten WHERE frage = $1", [eingabe]);
```

## Backend as a Service

Ein eigenes Backend mit Datenbank, Anmeldung und Hosting aufzusetzen, ist viel Arbeit. **Backend-as-a-Service**-Anbieter wie **Supabase** oder **Firebase** stellen Datenbank, Anmeldung, Dateispeicher und Echtzeit-Funktionen fertig bereit. Du greifst aus dem Frontend über eine Bibliothek darauf zu und legst **Regeln** fest, wer welche Zeilen lesen und schreiben darf (bei Supabase heißt das *Row Level Security*).

Das spart enorm Zeit. Die Konzepte aus diesem Kapitel (Tabellen, Beziehungen, Berechtigungen, Validierung) brauchst du trotzdem, sonst baust du schnell eine Datenbank, in der jeder alles lesen kann.

## Mit KI bauen

Für Datenbankentwürfe ist KI ein guter Sparringspartner, wenn du nach Begründungen fragst:

```
Ich baue eine Lernkarten-App. Nutzer haben Stapel, Stapel haben Karten, und
pro Nutzer und Karte soll der Lernstand (Box 1–5, nächstes Wiederholdatum)
gespeichert werden. Entwirf die Tabellen für PostgreSQL mit Primär- und
Fremdschlüsseln. Begründe jede Entscheidung und nenne die SQL-Abfrage für
"alle heute fälligen Karten von Nutzer 1".
```

Prüfe den Vorschlag: Ist jede Information nur einmal gespeichert? Gibt es zu jeder Beziehung einen Fremdschlüssel?

## Zusammenfassung

- Das **Backend** speichert Daten dauerhaft, erkennt Nutzer, setzt Regeln durch und verwahrt Geheimnisse.
- **REST:** Ressourcen als URLs, Methoden `GET`/`POST`/`PATCH`/`DELETE`, aussagekräftige **Statuscodes**.
- **Relationale Datenbanken** speichern Tabellen mit Primär- und Fremdschlüsseln. **SQL**: `SELECT`, `INSERT`, `UPDATE`, `DELETE`, `JOIN`.
- **Authentifizierung** (wer?) und **Autorisierung** (darf er?) bei jeder Anfrage auf dem Server.
- Sicherheit: Eingaben serverseitig prüfen, SQL-Platzhalter gegen **Injection**, Passwörter nur gehasht, Datensparsamkeit.
- **Backend as a Service** (z. B. Supabase) spart Arbeit, die Konzepte bleiben dieselben.
