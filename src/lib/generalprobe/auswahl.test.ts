import { describe, expect, it } from "vitest";
import { listCases } from "@/content/cases";
import { GENERALPROBE_STATIONEN, waehleFaelle } from "./auswahl";

describe("Generalprobe: Fallauswahl", () => {
  const faelle = listCases();

  it("wählt je Station genau einen spielbaren Fall, in Prüfungsreihenfolge", () => {
    const gewaehlt = waehleFaelle(faelle, new Map());
    expect(gewaehlt.map((c) => c.stationType)).toEqual(GENERALPROBE_STATIONEN);
    for (const c of gewaehlt) {
      if (c.stationType === "arztbrief") expect(c.arztbrief?.audioSrc).toBeTruthy();
      else expect(c.actorCard).toBeTruthy();
    }
  });

  it("bevorzugt Fälle, die noch nicht geübt wurden", () => {
    const anamnese = faelle.filter((c) => c.stationType === "anamnese");
    // Alle Anamnese-Fälle bis auf den letzten sind schon geübt.
    const geuebt = new Map(anamnese.slice(0, -1).map((c) => [c.id, 2]));
    for (const z of [0, 0.5, 0.99]) {
      expect(waehleFaelle(faelle, geuebt, () => z)[0].id).toBe(anamnese[anamnese.length - 1].id);
    }
  });

  it("verteilt sonst zufällig", () => {
    const ids = new Set([0, 0.3, 0.6, 0.99].map((z) => waehleFaelle(faelle, new Map(), () => z)[0].id));
    expect(ids.size).toBeGreaterThan(1);
  });
});
