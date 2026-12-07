import { PGlite } from "@electric-sql/pglite";
import { beforeEach, describe, expect, it } from "vitest";
import { createCode, deleteCode } from "@/lib/access/store";
import type { Db } from "@/lib/db/client";
import type { EvaluateResponse } from "@/lib/evaluation/schema";
import { fasseZusammen, tendenz, zaehleGeneralproben } from "./report";
import { listeErgebnisse, speichereErgebnis } from "./store";

let db: Db;

beforeEach(async () => {
  const pg = new PGlite();
  db = { query: async (text, params) => (await pg.query(text, params as unknown[])).rows as never };
});

function antwort(overall: number, station: EvaluateResponse["station"] = "arztbrief"): EvaluateResponse {
  const p = (punkte: number) => ({ punkte, begruendung: "x" });
  return {
    station,
    overall,
    bestanden: overall >= 60,
    coverage: 80,
    hinweise: ["Regel A"],
    evaluation: {
      cluster: { textsorte: p(overall + 4), pragmatik: p(overall), strukturell: p(overall - 10), global: p(overall) },
      fehlerAnzahl: 7,
      empfehlungen: ["Mehr Konjunktiv I", "Fachbegriffe erklären", "Absätze bilden"],
    },
  } as unknown as EvaluateResponse;
}

const T0 = new Date("2026-12-01T10:00:00Z");
const tag = (d: number) => new Date(T0.getTime() + d * 86_400_000);

describe("Ergebnisse speichern", () => {
  it("speichert nur Zahlen und Hinweise und liefert sie älteste zuerst", async () => {
    const c = await createCode(db, { label: "Dr. A", kind: "nutzer", durationHours: 720 });
    await speichereErgebnis(db, c.id, "brief-1", antwort(72), tag(1));
    await speichereErgebnis(db, c.id, "gespraech-1", antwort(48, "anamnese"), tag(0));
    const liste = await listeErgebnisse(db, c.id);
    expect(liste.map((e) => e.gesamt)).toEqual([48, 72]);
    expect(liste[1]).toMatchObject({
      caseId: "brief-1",
      station: "arztbrief",
      bestanden: true,
      abdeckung: 80,
      cluster: { textsorte: 76, pragmatik: 72, strukturell: 62, global: 72 },
      fehlerAnzahl: 7,
      hinweise: ["Regel A"],
      empfehlungen: ["Mehr Konjunktiv I", "Fachbegriffe erklären", "Absätze bilden"],
    });
  });

  it("löscht die Ergebnisse zusammen mit dem Code", async () => {
    const c = await createCode(db, { label: "Dr. B", kind: "test", durationHours: 24 });
    const andere = await createCode(db, { label: "Dr. C", kind: "test", durationHours: 24 });
    await speichereErgebnis(db, c.id, "f", antwort(70), T0);
    await speichereErgebnis(db, andere.id, "f", antwort(70), T0);
    await deleteCode(db, c.id);
    const rest = await listeErgebnisse(db);
    expect(rest.map((e) => e.codeId)).toEqual([andere.id]);
  });
});

describe("Report", () => {
  it("Tendenz erst ab 4 Versuchen, mit 5 Punkten Spielraum", () => {
    expect(tendenz([40, 50, 60])).toBe("offen");
    expect(tendenz([40, 45, 55, 60])).toBe("steigend");
    expect(tendenz([70, 66, 64, 70])).toBe("gleich");
    expect(tendenz([80, 75, 60, 62, 58])).toBe("fallend");
  });

  it("fasst Schnitt, Quote, Stationen und schwächsten Bereich zusammen", async () => {
    const c = await createCode(db, { label: "Dr. D", kind: "nutzer", durationHours: 720 });
    await speichereErgebnis(db, c.id, "a", antwort(50, "anamnese"), tag(0));
    await speichereErgebnis(db, c.id, "a", antwort(65, "anamnese"), tag(1));
    await speichereErgebnis(db, c.id, "b", antwort(80), tag(2));
    const z = fasseZusammen(await listeErgebnisse(db, c.id));
    expect(z).toMatchObject({
      anzahl: 3,
      schnitt: 65,
      bestanden: 2,
      quote: 67,
      bester: 80,
      letzter: 80,
      tendenz: "offen",
      proStation: { anamnese: { anzahl: 2, schnitt: 58, bestanden: 1 }, arztbrief: { anzahl: 1, schnitt: 80, bestanden: 1 } },
      schwaechsterBereich: "strukturell",
    });
    expect(z.zuletzt).toBe(tag(2).toISOString());
  });

  it("zählt nur vollständige Generalproben, bestanden nur mit allen vier Stationen", async () => {
    const c = await createCode(db, { label: "Dr. E", kind: "nutzer", durationHours: 720 });
    const g1 = "00000000-0000-4000-8000-000000000001";
    const g2 = "00000000-0000-4000-8000-000000000002";
    const g3 = "00000000-0000-4000-8000-000000000003";
    const stationen = ["anamnese", "aufklaerung", "vorstellung", "arztbrief"] as const;
    for (const [i, s] of stationen.entries()) {
      await speichereErgebnis(db, c.id, "f", antwort(70, s), tag(i), g1);
      await speichereErgebnis(db, c.id, "f", antwort(s === "arztbrief" ? 50 : 70, s), tag(i), g2);
    }
    await speichereErgebnis(db, c.id, "f", antwort(90, "anamnese"), tag(5), g3); // abgebrochen
    await speichereErgebnis(db, c.id, "f", antwort(90, "anamnese"), tag(6)); // einzeln geübt
    const liste = await listeErgebnisse(db, c.id);
    expect(liste.filter((e) => e.generalprobeId === g1)).toHaveLength(4);
    expect(zaehleGeneralproben(liste)).toEqual({ anzahl: 2, bestanden: 1 });
  });

  it("kommt ohne Versuche aus", () => {
    expect(fasseZusammen([])).toMatchObject({
      anzahl: 0,
      schnitt: null,
      quote: null,
      cluster: null,
      tendenz: "offen",
      generalproben: { anzahl: 0, bestanden: 0 },
    });
  });
});
