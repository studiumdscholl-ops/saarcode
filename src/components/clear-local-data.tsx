"use client";

import { useState } from "react";
import * as progressStore from "@/lib/progress-store";
import * as quizStore from "@/lib/quiz-store";
import * as exerciseStore from "@/lib/exercise-store";

/**
 * Löscht alles, was Saarcode im Browser gespeichert hat (localStorage-Schlüssel und Tutor-Verlauf),
 * und bei Anmeldung über Moodle auch den Lernstand in der Datenbank.
 */
export function ClearLocalData() {
  const [state, setState] = useState<"bereit" | "loesche" | "geloescht" | "fehler">("bereit");

  async function clear() {
    setState("loesche");
    // Erst auf dem Server löschen, sonst würde der Abgleich den Stand zurückholen.
    // 401/503 heißt: nicht angemeldet bzw. keine Datenbank, dann gibt es dort nichts zu löschen.
    const res = await fetch("/api/lernstand", { method: "DELETE" }).catch(() => null);
    if (!res || (!res.ok && res.status !== 401 && res.status !== 503)) {
      setState("fehler");
      return;
    }
    // Auch die Zwischenspeicher im Speicher leeren, damit nichts erneut gesendet wird.
    progressStore.replaceAll({});
    quizStore.replaceAll({});
    exerciseStore.replaceAll({});
    for (const store of [window.localStorage, window.sessionStorage]) {
      Object.keys(store)
        .filter((k) => k.startsWith("webwerkstatt.") || k.startsWith("saarcode."))
        .forEach((k) => store.removeItem(k));
    }
    setState("geloescht");
  }

  return (
    <p className="clear-data">
      <button type="button" className="button button-secondary" onClick={clear} disabled={state === "loesche" || state === "geloescht"}>
        {state === "geloescht" ? "Gelöscht" : "Meine Lerndaten löschen"}
      </button>
      <span role="status" className="muted">
        {state === "geloescht" && " Dein Lernstand ist gelöscht."}
        {state === "fehler" && " Löschen auf dem Server hat nicht geklappt. Bitte später noch einmal versuchen."}
      </span>
    </p>
  );
}
