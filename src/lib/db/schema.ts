import type { Db } from "./client";

/** Idempotente Schema-Anweisungen (werden beim ersten Zugriff je Prozess ausgeführt). */
export const SCHEMA_STATEMENTS = [
  `create table if not exists access_codes (
    id uuid primary key default gen_random_uuid(),
    code text not null,
    label text not null,
    kind text not null check (kind in ('nutzer', 'test')),
    duration_hours integer not null check (duration_hours > 0),
    created_at timestamptz not null default now(),
    activated_at timestamptz,
    expires_at timestamptz,
    revoked_at timestamptz,
    session_hash text,
    session_started_at timestamptz,
    last_seen_at timestamptz,
    login_count integer not null default 0
  )`,
  `create unique index if not exists access_codes_code_lower on access_codes (lower(code))`,
  // Nur Ergebnisse – keine Texte, Transkripte oder Aufnahmen. Mit dem Code gelöscht.
  `create table if not exists ergebnisse (
    id uuid primary key default gen_random_uuid(),
    code_id uuid not null references access_codes(id) on delete cascade,
    case_id text not null,
    station text not null,
    erstellt_at timestamptz not null default now(),
    gesamt integer not null,
    bestanden boolean not null,
    abdeckung integer not null,
    textsorte integer not null,
    pragmatik integer not null,
    strukturell integer not null,
    global integer not null,
    fehler_anzahl integer not null,
    hinweise jsonb not null default '[]'::jsonb,
    empfehlungen jsonb not null default '[]'::jsonb
  )`,
  `create index if not exists ergebnisse_code_zeit on ergebnisse (code_id, erstellt_at)`,
  // Zusammengehörige Aufgaben einer Gesamtprüfung; sonst leer.
  // Hieß zuerst „generalprobe_id“ – vorhandene Spalte wird einmalig umbenannt.
  `do $$ begin
    if exists (select 1 from information_schema.columns
               where table_name = 'ergebnisse' and column_name = 'generalprobe_id') then
      alter table ergebnisse rename column generalprobe_id to gesamtpruefung_id;
    end if;
  end $$`,
  `alter table ergebnisse add column if not exists gesamtpruefung_id uuid`,
];

const ready = new WeakMap<Db, Promise<void>>();

export function ensureSchema(db: Db): Promise<void> {
  let p = ready.get(db);
  if (!p) {
    p = (async () => {
      for (const stmt of SCHEMA_STATEMENTS) await db.query(stmt);
    })();
    // Bei Fehler beim nächsten Aufruf erneut versuchen.
    p.catch(() => ready.delete(db));
    ready.set(db, p);
  }
  return p;
}
