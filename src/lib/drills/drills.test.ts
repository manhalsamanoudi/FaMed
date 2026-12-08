import { PGlite } from "@electric-sql/pglite";
import { describe, expect, it, vi } from "vitest";
import { createCode, deleteCode } from "@/lib/access/store";
import type { Db } from "@/lib/db/client";
import { aufgabeNachId, baueAlleAufgaben } from "./aufgaben";
import { baueDrillPrompt, bewerteDrillAntwort, punkteAusKriterien } from "./bewertung";
import { empfehleDrills, type Signal } from "./empfehlung";
import { DRILL_KATALOG } from "./katalog";
import { drillStand, listeDrillRunden, speichereDrillRunde } from "./store";

vi.setConfig({ testTimeout: 30_000 });

const alle = baueAlleAufgaben();

describe("Drill-Bewertung", () => {
  it("Punkte folgen allein den Kriterien", () => {
    expect(punkteAusKriterien(["erfuellt", "erfuellt"])).toBe(100);
    expect(punkteAusKriterien(["erfuellt", "teilweise", "fehlt", "fehlt"])).toBe(38);
    expect(punkteAusKriterien([])).toBe(0);
  });

  it("der Prompt enthält Aufgabe, Unterlagen, Kriterien und die Antwort", () => {
    const a = alle.stichpunkte[0];
    const p = baueDrillPrompt(a, { art: "text", text: "Extraoral war unauffällig." });
    expect(p).toContain(a.aufgabe);
    expect(p).toContain(String(a.material[0].label));
    for (const k of DRILL_KATALOG.stichpunkte.kriterien) expect(p).toContain(k);
    expect(p).toContain("Extraoral war unauffällig.");
    expect(baueDrillPrompt(alle.medikamente[0], { art: "audio" })).toContain("Audioaufnahme");
  });

  const antwort = (json: unknown) =>
    ({ models: { generateContent: vi.fn().mockResolvedValue({ text: JSON.stringify(json) }) } }) as never;

  it("übernimmt genau die Kriterien des Drills und rechnet die Punkte selbst", async () => {
    const a = alle.briefrahmen[0];
    const fb = await bewerteDrillAntwort(
      antwort({
        transkript: "",
        kriterien: [
          { nr: 1, status: "erfuellt", warum: "" },
          { nr: 2, status: "teilweise", warum: "Alter fehlt" },
        ],
        gut: "Anrede korrekt.",
        verbesserung: ["a", "b", "c", "d"],
        korrigiert: "x",
        muster: "y",
      }),
      ["m"],
      a,
      ["prompt"],
      true,
    );
    expect(fb.kriterien.map((k) => k.text)).toEqual(DRILL_KATALOG.briefrahmen.kriterien);
    expect(fb.kriterien.map((k) => k.status)).toEqual(["erfuellt", "teilweise", "fehlt"]); // fehlendes 3. Kriterium
    expect(fb.punkte).toBe(50);
    expect(fb.verbesserung).toHaveLength(3);
  });

  it("ohne verständliche Aufnahme: 0 Punkte, auch wenn das Modell etwas anderes meint", async () => {
    const a = alle.medikamente[0];
    const fb = await bewerteDrillAntwort(
      antwort({
        transkript: "",
        kriterien: DRILL_KATALOG.medikamente.kriterien.map((_, i) => ({ nr: i + 1, status: "erfuellt", warum: "" })),
        gut: "toll",
        verbesserung: [],
        korrigiert: "",
        muster: "Der Patient nehme …",
      }),
      ["m"],
      a,
      ["prompt"],
      false,
    );
    expect(fb.punkte).toBe(0);
    expect(fb.gut).toBe("");
    expect(fb.verbesserung[0]).toMatch(/keine verständliche Antwort/);
  });

  it("Aufgaben werden für die Bewertung über ihre Id gefunden – mit Erwartung", () => {
    const a = aufgabeNachId(alle.risiken[0].id)!;
    expect(a.erwartet.length).toBeGreaterThan(0);
  });
});

describe("Drill-Empfehlungen", () => {
  const signal = (s: Partial<Signal>): Signal => ({ station: "arztbrief", punkte: 50, bestanden: false, texte: [], ...s });

  it("ordnet Hinweise den passenden Drills zu – je nach Situation", () => {
    const r = empfehleDrills([
      signal({ texte: ["Patientenaussagen häufig im Indikativ statt im Konjunktiv I.", "Dosierung von Ramipril falsch übertragen."] }),
    ]);
    expect(r.map((e) => e.drill)).toEqual(expect.arrayContaining(["konjunktiv-schrift", "medikamente"]));
    const v = empfehleDrills([signal({ station: "vorstellung", texte: ["Mehr Konjunktiv I verwenden."] })]);
    expect(v[0].drill).toBe("konjunktiv-vortrag");
  });

  it("häufige und jüngere Probleme stehen oben", () => {
    const r = empfehleDrills([
      signal({ station: "aufklaerung", texte: ["Risiken unvollständig."], bestanden: true, punkte: 70 }),
      signal({ station: "aufklaerung", texte: ["Fachbegriffe nicht laienverständlich erklärt."] }),
      signal({ station: "aufklaerung", texte: ["Fachbegriff Periimplantitis nicht erklärt."] }),
    ]);
    expect(r[0].drill).toBe("laienerklaerung");
    expect(r[0].grund).toMatch(/2 Auswertungen/);
  });

  it("was zuletzt sicher klappte, rückt nach hinten", () => {
    const signale = [signal({ texte: ["Konjunktiv fehlt", "Briefform: Grußformel fehlt"] })];
    expect(empfehleDrills(signale)[0].drill).toBe("konjunktiv-schrift");
    expect(empfehleDrills(signale, { "konjunktiv-schrift": { letzter: 95 } })[0].drill).toBe("briefrahmen");
  });

  it("ohne passende Hinweise: Drill zur schwächsten Situation, ohne Ergebnisse: nichts", () => {
    const r = empfehleDrills([
      signal({ station: "anamnese", punkte: 80, bestanden: true }),
      signal({ station: "vorstellung", punkte: 40 }),
    ]);
    expect(r[0].drill).toBe("konjunktiv-vortrag");
    expect(r[0].grund).toMatch(/40 Punkte/);
    expect(empfehleDrills([])).toEqual([]);
  });
});

describe("Drill-Runden speichern", () => {
  it("speichert nur Drill und Punkte, liefert den Stand je Drill und löscht mit dem Code", async () => {
    const pg = new PGlite();
    const db: Db = { query: async (text, params) => (await pg.query(text, params as unknown[])).rows as never };
    const c = await createCode(db, { label: "A", kind: "nutzer", durationHours: 24 });
    await speichereDrillRunde(db, c.id, "fdi", 60, 5, new Date("2026-12-01T10:00:00Z"));
    await speichereDrillRunde(db, c.id, "fdi", 92.4, 5, new Date("2026-12-02T10:00:00Z"));
    await speichereDrillRunde(db, c.id, "risiken", 40, 3, new Date("2026-12-03T10:00:00Z"));
    const runden = await listeDrillRunden(db, c.id);
    expect(runden.map((r) => [r.drill, r.punkte])).toEqual([
      ["fdi", 60],
      ["fdi", 92],
      ["risiken", 40],
    ]);
    expect(drillStand(runden).fdi).toMatchObject({ runden: 2, letzter: 92, bester: 92 });
    await deleteCode(db, c.id);
    expect(await listeDrillRunden(db)).toEqual([]);
  });
});
