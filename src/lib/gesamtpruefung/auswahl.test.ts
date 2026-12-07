import { describe, expect, it } from "vitest";
import { listCases } from "@/content/cases";
import { mischeReihenfolge, waehleFaelle } from "./auswahl";

const sortiert = (a: string[]) => [...a].sort();

describe("Gesamtprüfung: Reihenfolge", () => {
  it("fünf Aufgaben: je eine Anamnese und Aufklärung, zwei Patientenvorstellungen, Arztbrief immer zuletzt", () => {
    for (const z of [0, 0.2, 0.5, 0.8, 0.999]) {
      const r = mischeReihenfolge(() => z);
      expect(r).toHaveLength(5);
      expect(r[4]).toBe("arztbrief");
      expect(sortiert(r.slice(0, 4))).toEqual(["anamnese", "aufklaerung", "vorstellung", "vorstellung"]);
    }
  });

  it("die zwei Patientenvorstellungen kommen immer direkt hintereinander", () => {
    let n = 0;
    const zufall = () => ((n = (n * 7 + 3) % 11) / 11);
    const reihenfolgen = new Set<string>();
    for (let k = 0; k < 60; k++) {
      for (const letzte of [undefined, "anamnese", "aufklaerung", "vorstellung"] as const) {
        const r = mischeReihenfolge(zufall, letzte);
        const erste = r.indexOf("vorstellung");
        expect(r[erste + 1]).toBe("vorstellung");
        reihenfolgen.add(r.join(","));
      }
    }
    expect(reihenfolgen.size).toBe(6); // alle Anordnungen der drei Blöcke kommen vor
  });

  it("beginnt mal mit der einen, mal mit der anderen Situation", () => {
    let n = 0;
    const zufall = () => ((n = (n * 7 + 3) % 11) / 11);
    const anfaenge = new Set(Array.from({ length: 40 }, () => mischeReihenfolge(zufall)[0]));
    expect(anfaenge).toEqual(new Set(["anamnese", "aufklaerung", "vorstellung"]));
  });

  it("beginnt nicht mit derselben Situation wie beim letzten Mal", () => {
    for (const z of [0, 0.3, 0.6, 0.999]) {
      for (const letzte of ["anamnese", "aufklaerung", "vorstellung"] as const) {
        expect(mischeReihenfolge(() => z, letzte)[0]).not.toBe(letzte);
      }
    }
  });
});

describe("Gesamtprüfung: Fallauswahl", () => {
  const faelle = listCases();
  const reihenfolge = ["vorstellung", "anamnese", "vorstellung", "aufklaerung", "arztbrief"] as const;

  it("wählt je Aufgabe einen spielbaren Fall in der vorgegebenen Reihenfolge, ohne Doppelung", () => {
    for (const z of [0, 0.5, 0.999]) {
      const gewaehlt = waehleFaelle(faelle, [...reihenfolge], new Map(), () => z);
      expect(gewaehlt.map((c) => c.stationType)).toEqual(reihenfolge);
      expect(new Set(gewaehlt.map((c) => c.id)).size).toBe(5);
      for (const c of gewaehlt) {
        if (c.stationType === "arztbrief") expect(c.arztbrief?.audioSrc).toBeTruthy();
        else expect(c.actorCard).toBeTruthy();
      }
    }
  });

  it("bevorzugt Fälle, die noch nicht geübt wurden", () => {
    const anamnese = faelle.filter((c) => c.stationType === "anamnese");
    const geuebt = new Map(anamnese.slice(0, -1).map((c) => [c.id, 2]));
    for (const z of [0, 0.5, 0.99]) {
      expect(waehleFaelle(faelle, ["anamnese"], geuebt, () => z)[0].id).toBe(anamnese[anamnese.length - 1].id);
    }
  });
});
