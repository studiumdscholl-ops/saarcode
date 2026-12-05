"use client";

import { useEffect, useState } from "react";

type User = { name: string; role: "lehrende" | "studierende"; course: string | null };

/** Zeigt im Kopf, ob man über Moodle angemeldet ist oder den Demo-Zugang nutzt. */
export function SessionBadge() {
  const [user, setUser] = useState<User | null | undefined>(undefined);

  useEffect(() => {
    fetch("/api/session", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { user: User | null }) => setUser(d.user))
      .catch(() => setUser(null));
  }, []);

  if (user === undefined) return null;
  if (!user) {
    return (
      <span className="session-badge session-badge--demo" title="Fortschritt wird nur in diesem Browser gespeichert">
        Demo-Zugang
      </span>
    );
  }

  async function logout() {
    await fetch("/api/session", { method: "DELETE" });
    setUser(null);
  }

  return (
    <span className="session-badge" title={user.course ? `Moodle-Kurs: ${user.course}` : "Über Moodle angemeldet"}>
      <span className="session-badge__dot" aria-hidden="true" />
      {user.name}
      <span className="session-badge__role">{user.role === "lehrende" ? "Lehrende" : "Studierende"} · Moodle</span>
      <button type="button" className="session-badge__logout" onClick={logout}>
        Abmelden
      </button>
    </span>
  );
}
