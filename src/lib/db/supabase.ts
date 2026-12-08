import "server-only";

/**
 * Schlanker Zugriff auf Supabase (Postgres) über die REST-Schnittstelle (PostgREST), ohne
 * zusätzliche Bibliothek. Nur auf dem Server: der geheime Schlüssel umgeht Row Level Security
 * und darf nie in den Browser. Tabellen: supabase/migrations/.
 */

function env(name: string) {
  const v = process.env[name]?.trim();
  return v ? v : undefined;
}

export function supabaseConfig() {
  const url = env("SUPABASE_URL") ?? env("NEXT_PUBLIC_SUPABASE_URL");
  // Neuer Secret Key (sb_secret_…) oder alter service_role-Key (JWT).
  const key = env("SUPABASE_SECRET_KEY") ?? env("SUPABASE_SERVICE_ROLE_KEY");
  return url && key ? { url: url.replace(/\/$/, ""), key } : null;
}

export class DbError extends Error {}

export async function rest<T>(
  path: string,
  init: { method?: string; body?: unknown; prefer?: string } = {},
): Promise<T> {
  const cfg = supabaseConfig();
  if (!cfg) throw new DbError("Datenbank nicht eingerichtet");
  const headers: Record<string, string> = { apikey: cfg.key, "content-type": "application/json" };
  // Secret Keys gehören nur in den apikey-Header; alte JWT-Keys zusätzlich als Bearer.
  if (cfg.key.startsWith("eyJ")) headers.authorization = `Bearer ${cfg.key}`;
  if (init.prefer) headers.prefer = init.prefer;
  const res = await fetch(`${cfg.url}/rest/v1/${path}`, {
    method: init.method ?? "GET",
    headers,
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    // Details nur ins Server-Log, nicht an den Browser.
    console.error(`[supabase] ${init.method ?? "GET"} ${path.split("?")[0]} → ${res.status} ${await res.text().catch(() => "")}`);
    throw new DbError(`Datenbankfehler (${res.status})`);
  }
  // return=minimal liefert 201/204 ohne Inhalt.
  const text = await res.text();
  return (text ? JSON.parse(text) : null) as T;
}
