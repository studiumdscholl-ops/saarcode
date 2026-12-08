"use client";

import { useState } from "react";

/** Löscht alles, was Saarcode im Browser gespeichert hat (localStorage-Schlüssel und Tutor-Verlauf). */
export function ClearLocalData() {
  const [done, setDone] = useState(false);
  function clear() {
    for (const store of [window.localStorage, window.sessionStorage]) {
      Object.keys(store)
        .filter((k) => k.startsWith("webwerkstatt.") || k.startsWith("saarcode."))
        .forEach((k) => store.removeItem(k));
    }
    setDone(true);
    // Stores keep a cache in memory: reload so every page starts empty.
    window.setTimeout(() => window.location.reload(), 800);
  }
  return (
    <p>
      <button type="button" className="button button-secondary" onClick={clear} disabled={done}>
        {done ? "Gelöscht" : "Meine Lerndaten in diesem Browser löschen"}
      </button>
    </p>
  );
}
