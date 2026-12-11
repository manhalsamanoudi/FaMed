import type { GoogleGenAI } from "@google/genai";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getCase } from "@/content/cases";
import { AllModelsBusyError, isRetryableModelError, mitReserve, RESERVE_BEWERTUNGSMODELLE } from "@/lib/server/env";
import { InvalidEvaluationError, merkeSperre, reihenfolge, runEvaluation, sperrdauerMs, vergissSperren } from "./run";
import type { Evaluation } from "./schema";

const GUELTIG: Evaluation = {
  wortgetreuesTranskript: "",
  bewertungsbogen: { aufgabenerfuellung: "", klarheit: "", angemessenheit: "", fehler: "", gesamteindruck: "" },
  cluster: {
    textsorte: { punkte: 70, begruendung: "" },
    pragmatik: { punkte: 70, begruendung: "" },
    strukturell: { punkte: 70, begruendung: "" },
    global: { punkte: 70, begruendung: "" },
  },
  checkliste: [],
  faktenfehler: [],
  fehler: [],
  nichtErklaerteFachbegriffe: [],
  ausspracheHinweise: [],
  fluessigkeit: "",
  empfehlungen: [],
  fehlerAnzahl: 0,
};

const TAGESLIMIT = Object.assign(
  new Error(
    '{"error":{"code":429,"message":"Quota exceeded … limit: 20","status":"RESOURCE_EXHAUSTED","details":[{"quotaId":"GenerateRequestsPerDayPerProjectPerModel-FreeTier"},{"retryDelay":"48645s"}]}}',
  ),
  { status: 429 },
);

/** Nachgebautes Gemini: pro Modell ein Fehler oder ein Antworttext. */
function fakeAi(antworten: Record<string, Error | string>) {
  const aufgerufen: string[] = [];
  const ai = {
    models: {
      generateContent: vi.fn(async ({ model }: { model: string }) => {
        aufgerufen.push(model);
        const a = antworten[model];
        if (a === undefined) throw Object.assign(new Error("not found"), { status: 404 });
        if (a instanceof Error) throw a;
        return { text: a };
      }),
    },
  } as unknown as GoogleGenAI;
  return { ai, aufgerufen };
}

const fall = getCase("arztbrief-hoeckerfraktur-46")!;
const brief = { art: "brief" as const, brief: "Sehr geehrte Kolleginnen und Kollegen, die Patientin berichtete …" };

afterEach(() => vergissSperren());

describe("Bewertungs-Ausweichkette", () => {
  it("weicht bei Tageslimit, fehlendem Modell und kaputter Antwort auf das nächste Modell aus", async () => {
    const { ai, aufgerufen } = fakeAi({
      a: TAGESLIMIT,
      // b fehlt → 404
      c: '{"abgeschnitten": ',
      d: JSON.stringify(GUELTIG),
    });
    const r = await runEvaluation(ai, ["a", "b", "c", "d"], fall, ["prompt"], brief);
    expect(r.model).toBe("d");
    expect(aufgerufen).toEqual(["a", "b", "c", "d"]);
  });

  it("stellt Modelle mit erschöpftem Kontingent bei der nächsten Bewertung hinten an", async () => {
    const erst = fakeAi({ a: TAGESLIMIT, b: JSON.stringify(GUELTIG) });
    await runEvaluation(erst.ai, ["a", "b"], fall, ["prompt"], brief);
    const dann = fakeAi({ a: TAGESLIMIT, b: JSON.stringify(GUELTIG) });
    await runEvaluation(dann.ai, ["a", "b"], fall, ["prompt"], brief);
    expect(dann.aufgerufen).toEqual(["b"]);
  });

  it("meldet „ausgelastet“, wenn kein Modell antwortet, und „ungültig“ nur, wenn alle Unsinn liefern", async () => {
    const leer = fakeAi({ a: TAGESLIMIT, b: TAGESLIMIT });
    await expect(runEvaluation(leer.ai, ["a", "b"], fall, ["prompt"], brief)).rejects.toBeInstanceOf(AllModelsBusyError);
    const kaputt = fakeAi({ x: "kein json", y: "{}" });
    await expect(runEvaluation(kaputt.ai, ["x", "y"], fall, ["prompt"], brief)).rejects.toBeInstanceOf(
      InvalidEvaluationError,
    );
  });

  it("bricht bei echten Fehlern (z. B. ungültiger Key) sofort ab", async () => {
    const { ai, aufgerufen } = fakeAi({ a: Object.assign(new Error("API_KEY_INVALID"), { status: 400 }), b: "{}" });
    await expect(runEvaluation(ai, ["a", "b"], fall, ["prompt"], brief)).rejects.toThrow("API_KEY_INVALID");
    expect(aufgerufen).toEqual(["a"]);
  });
});

describe("Sperren und Reserve", () => {
  it("liest die Wartezeit aus der Fehlermeldung", () => {
    expect(sperrdauerMs(TAGESLIMIT)).toBe(48_645_000);
    expect(sperrdauerMs({ status: 429 })).toBe(60_000);
    expect(sperrdauerMs({ status: 503 })).toBe(0);
    expect(sperrdauerMs({ status: 404 })).toBeGreaterThan(60 * 60_000);
  });

  it("gesperrte Modelle bleiben als letzte Möglichkeit erhalten", () => {
    merkeSperre("a", TAGESLIMIT, 0);
    expect(reihenfolge(["a", "b", "c"], 1000)).toEqual(["b", "c", "a"]);
    expect(reihenfolge(["a", "b", "c"], 49_000_000)).toEqual(["a", "b", "c"]);
  });

  it("hängt Standard- und Lite-Modelle immer an, Lite zuletzt, ohne Doppelte", () => {
    // So stand es zuletzt auf Render: Lite-Modell vor den weiteren Flash-Modellen.
    const kette = mitReserve(["gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.5-flash-lite"]);
    expect(kette.slice(0, 4)).toEqual(["gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.7-flash", "gemini-3.5-flash"]);
    expect(kette[4]).toBe("gemini-3.5-flash-lite");
    expect(kette.filter((m) => m === "gemini-3.5-flash-lite")).toHaveLength(1);
    for (const m of RESERVE_BEWERTUNGSMODELLE) expect(kette).toContain(m);
  });

  it("404 (Modell abgeschaltet) führt zum nächsten Modell", () => {
    expect(isRetryableModelError({ status: 404 })).toBe(true);
  });
});
