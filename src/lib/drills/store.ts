import type { Db } from "@/lib/db/client";
import { ensureSchema } from "@/lib/db/schema";
import { istDrillId, type DrillId } from "./katalog";

/** Eine abgeschlossene Drill-Runde – nur Ergebnis, keine Antworten. */
export type DrillRunde = { codeId: string; drill: DrillId; erstellt: string; punkte: number; aufgaben: number };

type Row = { code_id: string; drill_id: string; erstellt_at: Date | string; punkte: number; aufgaben: number };

export async function speichereDrillRunde(
  db: Db,
  codeId: string,
  drill: DrillId,
  punkte: number,
  aufgaben: number,
  now = new Date(),
): Promise<void> {
  await ensureSchema(db);
  await db.query(
    `insert into drill_ergebnisse (code_id, drill_id, erstellt_at, punkte, aufgaben) values ($1, $2, $3::timestamptz, $4, $5)`,
    [codeId, drill, now.toISOString(), Math.round(punkte), Math.round(aufgaben)],
  );
}

/** Älteste zuerst; unbekannte (z. B. später umbenannte) Drills werden übersprungen. */
export async function listeDrillRunden(db: Db, codeId?: string): Promise<DrillRunde[]> {
  await ensureSchema(db);
  const sql = `select code_id, drill_id, erstellt_at, punkte, aufgaben from drill_ergebnisse`;
  const rows = codeId
    ? await db.query<Row>(`${sql} where code_id = $1 order by erstellt_at`, [codeId])
    : await db.query<Row>(`${sql} order by erstellt_at`);
  return rows
    .filter((r) => istDrillId(r.drill_id))
    .map((r) => ({
      codeId: r.code_id,
      drill: r.drill_id as DrillId,
      erstellt: (r.erstellt_at instanceof Date ? r.erstellt_at : new Date(r.erstellt_at)).toISOString(),
      punkte: Number(r.punkte),
      aufgaben: Number(r.aufgaben),
    }));
}

export type DrillStand = { runden: number; letzter: number; bester: number; zuletzt: string };

/** Je Drill: Anzahl Runden, letztes und bestes Ergebnis. */
export function drillStand(runden: Pick<DrillRunde, "drill" | "punkte" | "erstellt">[]): Partial<Record<DrillId, DrillStand>> {
  const stand: Partial<Record<DrillId, DrillStand>> = {};
  for (const r of runden) {
    const s = stand[r.drill];
    stand[r.drill] = s
      ? { runden: s.runden + 1, letzter: r.punkte, bester: Math.max(s.bester, r.punkte), zuletzt: r.erstellt }
      : { runden: 1, letzter: r.punkte, bester: r.punkte, zuletzt: r.erstellt };
  }
  return stand;
}
