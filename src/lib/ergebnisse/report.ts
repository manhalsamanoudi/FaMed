import type { CodeKind, CodeStatus } from "@/lib/access/codes";
import type { StationType } from "@/lib/cases/schema";
import { GESAMTPRUEFUNG_AUFGABEN } from "@/lib/gesamtpruefung/auswahl";
import { CLUSTERS, type ClusterKey } from "@/lib/evaluation/schema";
import type { DrillId } from "@/lib/drills/katalog";
import type { Ergebnis } from "./store";

/** Ein Versuch, wie ihn die Verwaltung sieht. */
export type ReportVersuch = Omit<Ergebnis, "codeId"> & { fall: string };

/** Antwort von GET /api/admin/report: alle Codes mit ihren Ergebnissen. */
export type ReportTeilnehmer = {
  id: string;
  name: string;
  /** Zugangscode – zum Suchen */
  code: string;
  art: CodeKind;
  status: CodeStatus;
  zusammenfassung: Zusammenfassung;
  /** älteste zuerst */
  versuche: ReportVersuch[];
  /** Trainings-Drills je Drill, zuletzt geübte zuerst */
  drills: ReportDrill[];
};

export type ReportDrill = { drill: DrillId; titel: string; runden: number; schnitt: number; letzter: number; zuletzt: string };

/** Fasst die Drill-Runden einer Person je Drill zusammen (Runden älteste zuerst). */
export function fasseDrillsZusammen(
  runden: { drill: DrillId; punkte: number; erstellt: string }[],
  titel: (d: DrillId) => string,
): ReportDrill[] {
  const proDrill = new Map<DrillId, number[]>();
  const zuletzt = new Map<DrillId, string>();
  for (const r of runden) {
    proDrill.set(r.drill, [...(proDrill.get(r.drill) ?? []), r.punkte]);
    zuletzt.set(r.drill, r.erstellt);
  }
  return [...proDrill.entries()]
    .map(([drill, p]) => ({
      drill,
      titel: titel(drill),
      runden: p.length,
      schnitt: Math.round(schnitt(p)),
      letzter: p[p.length - 1],
      zuletzt: zuletzt.get(drill)!,
    }))
    .sort((a, b) => b.zuletzt.localeCompare(a.zuletzt));
}

export type Tendenz ="steigend" | "gleich" | "fallend" | "offen";

/** Ab so vielen Punkten Unterschied gilt eine Entwicklung als echte Veränderung. */
const SCHWELLE = 5;
/** Erst ab so vielen Versuchen ist eine Tendenz aussagekräftig. */
const MIN_FUER_TENDENZ = 4;

/** Vergleicht den Schnitt der jüngeren mit dem der älteren Hälfte der Versuche. */
export function tendenz(werte: number[]): Tendenz {
  if (werte.length < MIN_FUER_TENDENZ) return "offen";
  const haelfte = Math.floor(werte.length / 2);
  const diff = schnitt(werte.slice(-haelfte)) - schnitt(werte.slice(0, haelfte));
  if (diff >= SCHWELLE) return "steigend";
  if (diff <= -SCHWELLE) return "fallend";
  return "gleich";
}

function schnitt(werte: number[]): number {
  return werte.length ? werte.reduce((a, b) => a + b, 0) / werte.length : 0;
}

export type StationsWert = { anzahl: number; schnitt: number; bestanden: number };

export type Zusammenfassung = {
  anzahl: number;
  /** gerundet; null ohne Versuche */
  schnitt: number | null;
  bestanden: number;
  /** 0–100 */
  quote: number | null;
  bester: number | null;
  letzter: number | null;
  zuletzt: string | null;
  tendenz: Tendenz;
  proStation: Partial<Record<StationType, StationsWert>>;
  cluster: Record<ClusterKey, number> | null;
  /** Bereich mit dem niedrigsten Schnitt – dort lohnt sich Üben am meisten */
  schwaechsterBereich: ClusterKey | null;
  /** Vollständige Gesamtprüfungen (alle fünf Aufgaben); bestanden = jede Aufgabe bestanden */
  gesamtpruefungen: { anzahl: number; bestanden: number };
};

/** Zählt bis zum Ende durchgezogene Gesamtprüfungen – abgebrochene zählen nicht. */
export function zaehleGesamtpruefungen(ergebnisse: Ergebnis[]): Zusammenfassung["gesamtpruefungen"] {
  const proben = new Map<string, Ergebnis[]>();
  for (const e of ergebnisse) {
    if (!e.gesamtpruefungId) continue;
    proben.set(e.gesamtpruefungId, [...(proben.get(e.gesamtpruefungId) ?? []), e]);
  }
  // Bis zum Ende durchgezogen = der Arztbrief (immer die letzte Aufgabe) wurde bewertet.
  const vollstaendig = [...proben.values()].filter((p) => p.some((e) => e.station === "arztbrief"));
  return {
    anzahl: vollstaendig.length,
    // Bestanden nur mit allen fünf bewerteten Aufgaben – eine leere Abgabe wird nicht gespeichert.
    bestanden: vollstaendig.filter((p) => p.length >= GESAMTPRUEFUNG_AUFGABEN.length && p.every((e) => e.bestanden))
      .length,
  };
}

/** Kennzahlen für eine Person; erwartet die Ergebnisse älteste zuerst. */
export function fasseZusammen(ergebnisse: Ergebnis[]): Zusammenfassung {
  const punkte = ergebnisse.map((e) => e.gesamt);
  const bestanden = ergebnisse.filter((e) => e.bestanden).length;
  const proStation: Zusammenfassung["proStation"] = {};
  for (const e of ergebnisse) {
    const s = (proStation[e.station] ??= { anzahl: 0, schnitt: 0, bestanden: 0 });
    // laufender Schnitt, am Ende gerundet
    s.schnitt = (s.schnitt * s.anzahl + e.gesamt) / (s.anzahl + 1);
    s.anzahl += 1;
    if (e.bestanden) s.bestanden += 1;
  }
  for (const s of Object.values(proStation)) s.schnitt = Math.round(s.schnitt);

  const keys = Object.keys(CLUSTERS) as ClusterKey[];
  const cluster = ergebnisse.length
    ? (Object.fromEntries(
        keys.map((k) => [k, Math.round(schnitt(ergebnisse.map((e) => e.cluster[k])))]),
      ) as Record<ClusterKey, number>)
    : null;
  const schwaechsterBereich = cluster
    ? keys.reduce((min, k) => (cluster[k] < cluster[min] ? k : min), keys[0])
    : null;

  return {
    anzahl: ergebnisse.length,
    schnitt: punkte.length ? Math.round(schnitt(punkte)) : null,
    bestanden,
    quote: punkte.length ? Math.round((bestanden / punkte.length) * 100) : null,
    bester: punkte.length ? Math.max(...punkte) : null,
    letzter: punkte.length ? punkte[punkte.length - 1] : null,
    zuletzt: ergebnisse.length ? ergebnisse[ergebnisse.length - 1].erstellt : null,
    tendenz: tendenz(punkte),
    proStation,
    cluster,
    schwaechsterBereich,
    gesamtpruefungen: zaehleGesamtpruefungen(ergebnisse),
  };
}
