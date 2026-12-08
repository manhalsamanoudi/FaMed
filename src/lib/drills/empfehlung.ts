import { STATIONS, type StationType } from "@/lib/cases/schema";
import type { EvaluateResponse } from "@/lib/evaluation/schema";
import type { DrillId } from "./katalog";

/**
 * Welche Drills helfen jetzt am meisten? Liest die Rückmeldungen der ganzen Aufgaben
 * (Hinweise, Empfehlungen, Faktenfehler) und ordnet sie den Teilfertigkeiten zu.
 * Client-sicher und ohne KI – dieselbe Logik für Startseite und Auswertung.
 */

export type Signal = {
  station: StationType;
  punkte: number;
  bestanden: boolean;
  /** Hinweise, Empfehlungen usw. – älteste Ergebnisse zuerst übergeben */
  texte: string[];
};

export type Empfehlung = { drill: DrillId; grund: string };

type Regel = { muster: RegExp; drill: DrillId | ((s: StationType) => DrillId | null); thema: string };

const REGELN: Regel[] = [
  {
    muster: /konjunktiv|indirekte[nr]? rede|distanz/,
    drill: (s) => (s === "arztbrief" ? "konjunktiv-schrift" : "konjunktiv-vortrag"),
    thema: "Konjunktiv bei Patientenaussagen",
  },
  { muster: /stichpunkt|ganze[nm]? sätze|ausformul|präteritum|passiv|indikativ/, drill: "stichpunkte", thema: "Befunde in ganzen Sätzen" },
  { muster: /anrede|einleitungssatz|grußformel|briefform/, drill: "briefrahmen", thema: "Briefform" },
  { muster: /dosierung|medikament|medikation|\bmg\b|milligramm/, drill: "medikamente", thema: "Medikamente und Dosierungen" },
  { muster: /fdi|zahnschema|zahnangabe|zahnbezeichnung|quadrant|falsche[nr]? zahn/, drill: "fdi", thema: "Zahnangaben" },
  {
    muster: /umgangssprach|fachsprach|dialekt|fachterminolog/,
    drill: (s) => (s === "vorstellung" || s === "arztbrief" ? "fachsprache" : null),
    thema: "Fachsprache",
  },
  {
    muster: /laienverständlich|fachbegriff|nicht erklärt|einfache[nr]? wörter/,
    drill: (s) => (s === "anamnese" || s === "aufklaerung" ? "laienerklaerung" : null),
    thema: "Fachbegriffe laienverständlich erklären",
  },
  { muster: /risik|komplikation/, drill: (s) => (s === "aufklaerung" ? "risiken" : null), thema: "Risiken erklären" },
  {
    muster: /verhaltensregel|verhalten (vor|nach)|postoperativ|präoperativ|nach dem eingriff|nachsorge/,
    drill: (s) => (s === "aufklaerung" ? "verhalten" : null),
    thema: "Verhalten vor und nach dem Eingriff",
  },
  {
    muster: /sorge|angst|empath|beruhig|rückfrage|nachfrage/,
    drill: (s) => (s === "vorstellung" ? "rueckfragen" : s === "arztbrief" ? null : "sorge"),
    thema: "Auf Fragen und Sorgen eingehen",
  },
  {
    muster: /röntgen|verdachtsdiagnose|\bopg\b/,
    drill: (s) => (s === "anamnese" ? "roentgen" : null),
    thema: "Röntgenbefund und Verdachtsdiagnose",
  },
  {
    muster: /allergi|vorerkrank|blutverdünn|antikoag|nikotin|rauch|alkohol|allgemeinanamnese|dauermedikation/,
    drill: (s) => (s === "anamnese" ? "allgemeinanamnese" : null),
    thema: "Allgemeinanamnese",
  },
  {
    muster: /schmerzanamnese|schmerzcharakter|lokalisation|ausstrahl|begleitsymptom|auslöser/,
    drill: (s) => (s === "anamnese" ? "schmerzanamnese" : null),
    thema: "Schmerzanamnese",
  },
  {
    muster: /einstieg|patientendaten|vorstellungsanlass|anlass der vorstellung/,
    drill: (s) => (s === "vorstellung" ? "einstieg" : null),
    thema: "Einstieg in die Vorstellung",
  },
];

/** Wenn die Texte nichts Eindeutiges hergeben: der wichtigste Drill der schwächsten Situation. */
const GRUND_DRILL: Record<StationType, DrillId> = {
  anamnese: "schmerzanamnese",
  aufklaerung: "risiken",
  vorstellung: "konjunktiv-vortrag",
  arztbrief: "konjunktiv-schrift",
};

/** Texte aus einer Bewertung, die für Empfehlungen zählen. */
export function signalAusBewertung(r: EvaluateResponse): Signal {
  const e = r.evaluation;
  const fakten = e.faktenfehler.flatMap((f) => {
    const t = `${f.zitat} ${f.richtig}`;
    return [
      /\b[1-4][1-8]\b/.test(t) ? "falscher Zahn (Zahnangabe)" : "",
      /\d\s*(mg|%)|dosier/i.test(t) ? "falsche Dosierung" : "",
    ].filter(Boolean);
  });
  const fehlend = e.checkliste
    .filter((c) => c.status !== "erfuellt")
    .map((c) => r.checklistLabels[c.id] ?? "")
    .filter(Boolean);
  return {
    station: r.station,
    punkte: r.overall,
    bestanden: r.bestanden,
    texte: [...r.hinweise, ...e.empfehlungen, ...fakten, ...fehlend],
  };
}

export function empfehleDrills(
  signale: Signal[],
  stand: Partial<Record<DrillId, { letzter: number }>> = {},
  max = 3,
): Empfehlung[] {
  const gewicht = new Map<DrillId, { wert: number; thema: string; anzahl: number }>();
  signale.forEach((s, i) => {
    // Jüngere und nicht bestandene Ergebnisse zählen mehr.
    const g = (0.5 + (i + 1) / signale.length) * (s.bestanden ? 1 : 1.5);
    const getroffen = new Set<DrillId>();
    for (const text of s.texte) {
      const t = text.toLowerCase();
      for (const r of REGELN) {
        if (!r.muster.test(t)) continue;
        const drill = typeof r.drill === "function" ? r.drill(s.station) : r.drill;
        if (!drill || getroffen.has(drill)) continue;
        getroffen.add(drill);
        const alt = gewicht.get(drill) ?? { wert: 0, thema: r.thema, anzahl: 0 };
        gewicht.set(drill, { wert: alt.wert + g, thema: alt.thema, anzahl: alt.anzahl + 1 });
      }
    }
  });

  // Was zuletzt schon sicher klappte, rückt nach hinten.
  for (const [drill, w] of gewicht) if ((stand[drill]?.letzter ?? 0) >= 85) w.wert *= 0.4;

  const liste: Empfehlung[] = [...gewicht.entries()]
    .sort((a, b) => b[1].wert - a[1].wert)
    .slice(0, max)
    .map(([drill, w]) => ({
      drill,
      grund: w.anzahl > 1 ? `${w.thema}: in ${w.anzahl} Auswertungen angemerkt` : `${w.thema}: in Ihrer Auswertung angemerkt`,
    }));

  // Auffüllen mit der schwächsten Situation.
  if (liste.length < max && signale.length) {
    const schnitt = new Map<StationType, { summe: number; n: number }>();
    for (const s of signale) {
      const x = schnitt.get(s.station) ?? { summe: 0, n: 0 };
      schnitt.set(s.station, { summe: x.summe + s.punkte, n: x.n + 1 });
    }
    const sortiert = [...schnitt.entries()].sort((a, b) => a[1].summe / a[1].n - b[1].summe / b[1].n);
    for (const [station, x] of sortiert) {
      if (liste.length >= max) break;
      const drill = GRUND_DRILL[station];
      if (liste.some((e) => e.drill === drill)) continue;
      liste.push({
        drill,
        grund: `${STATIONS[station].label}: im Schnitt ${Math.round(x.summe / x.n)} Punkte`,
      });
    }
  }
  return liste;
}
