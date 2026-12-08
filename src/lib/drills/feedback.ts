/** Rückmeldung auf eine Drill-Antwort (Antwort von POST /api/drill/bewerten). Client-sicher. */

export type KriteriumStatus = "erfuellt" | "teilweise" | "fehlt";

export type DrillFeedback = {
  /** 0–100, allein aus den Kriterien berechnet */
  punkte: number;
  kriterien: { text: string; status: KriteriumStatus; warum: string }[];
  gut: string;
  verbesserung: string[];
  korrigiert: string;
  muster: string;
  /** nur mündlich */
  transkript: string;
};

/** Ab hier gilt eine Antwort als sicher. */
export const DRILL_SICHER = 80;

/** Antwort von GET /api/drill/uebersicht */
export type DrillUebersicht = {
  /** false bei Master/offen: nichts gespeichert, also auch keine persönlichen Empfehlungen */
  persoenlich: boolean;
  empfehlungen: import("./empfehlung").Empfehlung[];
  stand: Partial<Record<import("./katalog").DrillId, import("./store").DrillStand>>;
};
