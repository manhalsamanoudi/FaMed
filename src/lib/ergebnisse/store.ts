import type { Db } from "@/lib/db/client";
import { ensureSchema } from "@/lib/db/schema";
import type { EvaluateResponse } from "@/lib/evaluation/schema";
import type { StationType } from "@/lib/cases/schema";

/**
 * Ergebnisse der Teilnehmer:innen für den Report in der Verwaltung.
 * Gespeichert werden nur Zahlen und Hinweise – keine Briefe, Transkripte oder Aufnahmen.
 */

export type Ergebnis = {
  id: string;
  codeId: string;
  caseId: string;
  station: StationType;
  erstellt: string;
  gesamt: number;
  bestanden: boolean;
  abdeckung: number;
  cluster: { textsorte: number; pragmatik: number; strukturell: number; global: number };
  fehlerAnzahl: number;
  hinweise: string[];
  empfehlungen: string[];
  /** gesetzt, wenn der Versuch Teil einer Gesamtprüfung war */
  gesamtpruefungId: string | null;
};

type Row = {
  id: string;
  code_id: string;
  case_id: string;
  station: StationType;
  erstellt_at: Date | string;
  gesamt: number;
  bestanden: boolean;
  abdeckung: number;
  textsorte: number;
  pragmatik: number;
  strukturell: number;
  global: number;
  fehler_anzahl: number;
  hinweise: unknown;
  empfehlungen: unknown;
  gesamtpruefung_id: string | null;
};

const COLUMNS = `id, code_id, case_id, station, erstellt_at, gesamt, bestanden, abdeckung,
  textsorte, pragmatik, strukturell, global, fehler_anzahl, hinweise, empfehlungen, gesamtpruefung_id`;

/** jsonb kommt je nach Treiber als Objekt oder als Text an. */
function texte(v: unknown): string[] {
  const wert = typeof v === "string" ? JSON.parse(v) : v;
  return Array.isArray(wert) ? wert.filter((x): x is string => typeof x === "string") : [];
}

function toErgebnis(r: Row): Ergebnis {
  return {
    id: r.id,
    codeId: r.code_id,
    caseId: r.case_id,
    station: r.station,
    erstellt: (r.erstellt_at instanceof Date ? r.erstellt_at : new Date(r.erstellt_at)).toISOString(),
    gesamt: Number(r.gesamt),
    bestanden: Boolean(r.bestanden),
    abdeckung: Number(r.abdeckung),
    cluster: {
      textsorte: Number(r.textsorte),
      pragmatik: Number(r.pragmatik),
      strukturell: Number(r.strukturell),
      global: Number(r.global),
    },
    fehlerAnzahl: Number(r.fehler_anzahl),
    hinweise: texte(r.hinweise),
    empfehlungen: texte(r.empfehlungen),
    gesamtpruefungId: r.gesamtpruefung_id ?? null,
  };
}

export async function speichereErgebnis(
  db: Db,
  codeId: string,
  caseId: string,
  r: EvaluateResponse,
  now = new Date(),
  gesamtpruefungId: string | null = null,
): Promise<void> {
  await ensureSchema(db);
  const c = r.evaluation.cluster;
  await db.query(
    `insert into ergebnisse (code_id, case_id, station, erstellt_at, gesamt, bestanden, abdeckung,
       textsorte, pragmatik, strukturell, global, fehler_anzahl, hinweise, empfehlungen, gesamtpruefung_id)
     values ($1, $2, $3, $4::timestamptz, $5, $6, $7, $8, $9, $10, $11, $12, $13::jsonb, $14::jsonb, $15::uuid)`,
    [
      codeId,
      caseId,
      r.station,
      now.toISOString(),
      Math.round(r.overall),
      r.bestanden,
      Math.round(r.coverage),
      Math.round(c.textsorte.punkte),
      Math.round(c.pragmatik.punkte),
      Math.round(c.strukturell.punkte),
      Math.round(c.global.punkte),
      Math.round(r.evaluation.fehlerAnzahl),
      JSON.stringify(r.hinweise.slice(0, 10)),
      JSON.stringify(r.evaluation.empfehlungen.slice(0, 5)),
      gesamtpruefungId,
    ],
  );
}

/** Alle Ergebnisse, älteste zuerst (für Verlauf und Tendenz). */
export async function listeErgebnisse(db: Db, codeId?: string): Promise<Ergebnis[]> {
  await ensureSchema(db);
  const rows = codeId
    ? await db.query<Row>(`select ${COLUMNS} from ergebnisse where code_id = $1 order by erstellt_at`, [codeId])
    : await db.query<Row>(`select ${COLUMNS} from ergebnisse order by erstellt_at`);
  return rows.map(toErgebnis);
}
