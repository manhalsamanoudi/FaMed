import { describe, expect, it } from "vitest";
import { listCases } from "@/content/cases";
import { aufgabeNachId, baueAlleAufgaben, oeffentlich, waehleRunde } from "./aufgaben";
import { DRILL_IDS, DRILL_KATALOG, RUNDE_GROESSE } from "./katalog";

const alle = baueAlleAufgaben();

describe("Drill-Aufgaben aus den Fällen", () => {
  it("jeder Drill hat genug Aufgaben für mindestens eine volle Runde", () => {
    for (const id of DRILL_IDS) {
      expect(alle[id].length, id).toBeGreaterThanOrEqual(RUNDE_GROESSE);
    }
  });

  it("Aufgaben sind vollständig, gehören zum richtigen Drill und haben eindeutige Ids", () => {
    const ids = new Set<string>();
    const faelle = new Set(listCases().map((c) => c.id));
    for (const id of DRILL_IDS) {
      for (const a of alle[id]) {
        expect(a.drill).toBe(id);
        expect(a.id.startsWith(`${id}:`)).toBe(true);
        expect(ids.has(a.id), a.id).toBe(false);
        ids.add(a.id);
        expect(a.aufgabe.length).toBeGreaterThan(10);
        if (a.caseId) expect(faelle.has(a.caseId)).toBe(true);
        for (const m of [...a.material, ...(a.hilfe ?? [])]) {
          expect(m.label.trim(), a.id).not.toBe("");
          expect(Array.isArray(m.wert) ? m.wert.length : m.wert.trim().length, a.id).toBeGreaterThan(0);
        }
        // Wer sprechen oder schreiben soll, braucht Material oder ein Zitat.
        if (DRILL_KATALOG[id].modus !== "auswahl") expect(a.material.length + (a.zitat ? 1 : 0), a.id).toBeGreaterThan(0);
      }
    }
  });

  it("Auswahl-Aufgaben: vier verschiedene Antworten, genau eine richtig", () => {
    for (const a of alle.fdi) {
      expect(a.optionen).toHaveLength(4);
      expect(new Set(a.optionen).size).toBe(4);
      expect(a.richtig).toBeGreaterThanOrEqual(0);
      expect(a.richtig).toBeLessThan(4);
    }
    const z36 = alle.fdi.find((a) => a.id === "fdi:36:laie")!;
    expect(z36.optionen![z36.richtig!]).toBe("unten links, erster großer Backenzahn");
    const n48 = alle.fdi.find((a) => a.id === "fdi:48:nummer")!;
    expect(n48.optionen![n48.richtig!]).toBe("48");
  });

  it("Medikamente enthalten immer eine Dosierung", () => {
    for (const a of alle.medikamente) expect(a.erwartet[0]).toMatch(/\d/);
  });

  it("öffentliche Aufgaben verraten weder Erwartung noch Muster", () => {
    const a = alle.briefrahmen[0];
    const o = oeffentlich(a) as Record<string, unknown>;
    expect(o.erwartet).toBeUndefined();
    expect(o.referenz).toBeUndefined();
    expect(JSON.stringify(o)).not.toContain("Mit freundlichen");
  });

  it("findet Aufgaben über ihre Id wieder", () => {
    const a = alle.risiken[0];
    expect(aufgabeNachId(a.id)?.erwartet).toEqual(a.erwartet);
    expect(aufgabeNachId("gibt:es:nicht")).toBeUndefined();
  });
});

describe("Drill-Runde", () => {
  it("fünf verschiedene Aufgaben, möglichst aus verschiedenen Fällen", () => {
    for (const z of [0, 0.4, 0.999]) {
      const r = waehleRunde("konjunktiv-vortrag", new Set(), () => z);
      expect(r).toHaveLength(RUNDE_GROESSE);
      expect(new Set(r.map((a) => a.id)).size).toBe(RUNDE_GROESSE);
      expect(new Set(r.map((a) => a.caseId)).size).toBe(RUNDE_GROESSE);
    }
  });

  it("bevorzugt Aufgaben, die noch nicht drankamen", () => {
    const erste = waehleRunde("fachsprache", new Set(), () => 0.3);
    const zweite = waehleRunde("fachsprache", new Set(erste.map((a) => a.id)), () => 0.3);
    expect(zweite.filter((a) => erste.some((b) => b.id === a.id))).toHaveLength(0);
  });
});
