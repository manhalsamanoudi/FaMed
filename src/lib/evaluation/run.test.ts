import type { GoogleGenAI } from "@google/genai";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getCase } from "@/content/cases";
import { AllModelsBusyError, isRetryableModelError, mitReserve, RESERVE_BEWERTUNGSMODELLE } from "@/lib/server/env";
import { FLEX_START_MS, InvalidEvaluationError, STILLSTAND_MS, merkeSperre, reihenfolge, runEvaluation, sperrdauerMs, vergissSperren } from "./run";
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

/** Gestreamte Antwort mit Zeitverlauf: nach jeweils nachMs ein Stück (Gedanke oder Text). */
type Verlauf = { stuecke: { nachMs: number; text: string; gedanke?: boolean }[] };

function warte(ms: number, signal?: AbortSignal) {
  return new Promise<void>((ok, fehler) => {
    const t = setTimeout(ok, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(t);
      fehler(Object.assign(new Error("This operation was aborted"), { name: "AbortError" }));
    });
  });
}

/**
 * Nachgebautes Gemini: pro Modell ein Fehler, ein Antworttext oder ein Verlauf. Flex-Aufrufe
 * erscheinen als „modell~flex“ und verhalten sich wie das Modell, außer „modell~flex“ ist eigens angegeben.
 */
function fakeAi(antworten: Record<string, Error | string | Verlauf>) {
  const aufgerufen: string[] = [];
  const ai = {
    models: {
      generateContentStream: vi.fn(
        async ({ model, config }: { model: string; config?: { serviceTier?: string; abortSignal?: AbortSignal } }) => {
          const name = config?.serviceTier === "flex" ? `${model}~flex` : model;
          aufgerufen.push(name);
          const a = antworten[name] ?? antworten[model];
          if (a === undefined) throw Object.assign(new Error("not found"), { status: 404 });
          if (a instanceof Error) throw a;
          const verlauf: Verlauf = typeof a === "string" ? { stuecke: [{ nachMs: 0, text: a }] } : a;
          return (async function* () {
            for (const s of verlauf.stuecke) {
              await warte(s.nachMs, config?.abortSignal);
              yield { candidates: [{ content: { parts: [{ text: s.text, thought: s.gedanke }] } }] };
            }
          })();
        },
      ),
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
    // Kontingent leer bzw. Modell fehlt gilt auch zum normalen Preis: kein zweiter Versuch.
    expect(aufgerufen).toEqual(["a~flex", "b~flex", "c~flex", "d~flex"]);
  });

  it("stellt Modelle mit erschöpftem Kontingent bei der nächsten Bewertung hinten an", async () => {
    const erst = fakeAi({ a: TAGESLIMIT, b: JSON.stringify(GUELTIG) });
    await runEvaluation(erst.ai, ["a", "b"], fall, ["prompt"], brief);
    const dann = fakeAi({ a: TAGESLIMIT, b: JSON.stringify(GUELTIG) });
    await runEvaluation(dann.ai, ["a", "b"], fall, ["prompt"], brief);
    expect(dann.aufgerufen).toEqual(["b~flex"]);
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
    expect(aufgerufen).toEqual(["a~flex", "a"]);
  });
});

describe("Flex zuerst, dann dasselbe Modell zum normalen Preis", () => {
  it("nimmt Flex, wenn es klappt – nur ein Aufruf", async () => {
    const { ai, aufgerufen } = fakeAi({ a: JSON.stringify(GUELTIG) });
    const r = await runEvaluation(ai, ["a", "b"], fall, ["prompt"], brief);
    expect(r.model).toBe("a");
    expect(aufgerufen).toEqual(["a~flex"]);
  });

  it("bei Zeitüberschreitung oder Überlastung von Flex: dasselbe Modell, kein anderes", async () => {
    for (const fehler of [
      Object.assign(new Error("Request timed out"), { name: "AbortError" }),
      Object.assign(new Error("high demand"), { status: 503 }),
    ]) {
      const { ai, aufgerufen } = fakeAi({ "a~flex": fehler, a: JSON.stringify(GUELTIG), b: JSON.stringify(GUELTIG) });
      const r = await runEvaluation(ai, ["a", "b"], fall, ["prompt"], brief);
      expect(r.model).toBe("a");
      expect(aufgerufen).toEqual(["a~flex", "a"]);
    }
  });

  it("fragt Flex gestreamt mit Zwischenständen an; Gedanken landen nicht in der Antwort", async () => {
    const json = JSON.stringify(GUELTIG);
    const { ai } = fakeAi({
      a: { stuecke: [{ nachMs: 0, text: "Ich prüfe die Checkliste …", gedanke: true }, { nachMs: 0, text: json.slice(0, 50) }, { nachMs: 0, text: json.slice(50) }] },
    });
    const r = await runEvaluation(ai, ["a"], fall, ["prompt"], brief);
    expect(r.model).toBe("a");
    const config = vi.mocked(ai.models.generateContentStream).mock.calls[0][0].config!;
    expect(config.serviceTier).toBe("flex");
    expect(config.thinkingConfig?.includeThoughts).toBe(true);
    expect(config.temperature).toBe(0.1);
  });
});

describe("Wartezeiten: arbeitende Bewertungen werden nicht abgebrochen", () => {
  afterEach(() => vi.useRealTimers());

  it("Flex in der Warteschlange (kein Lebenszeichen): nach kurzer Zeit dasselbe Modell normal", async () => {
    vi.useFakeTimers();
    const { ai, aufgerufen } = fakeAi({
      "a~flex": { stuecke: [{ nachMs: 10 * 60_000, text: JSON.stringify(GUELTIG) }] },
      a: JSON.stringify(GUELTIG),
    });
    const lauf = runEvaluation(ai, ["a", "b"], fall, ["prompt"], brief);
    await vi.advanceTimersByTimeAsync(FLEX_START_MS + 1);
    const r = await lauf;
    expect(r.model).toBe("a");
    expect(aufgerufen).toEqual(["a~flex", "a"]);
  });

  it("lange, aber fortschreitende Bewertung (über 2 Minuten) läuft zu Ende – kein Neustart", async () => {
    vi.useFakeTimers();
    const json = JSON.stringify(GUELTIG);
    const stuecke = [
      ...Array.from({ length: 6 }, () => ({ nachMs: 20_000, text: "denke …", gedanke: true })),
      { nachMs: 20_000, text: json },
    ];
    const { ai, aufgerufen } = fakeAi({ a: { stuecke } });
    const lauf = runEvaluation(ai, ["a", "b"], fall, ["prompt"], brief);
    await vi.advanceTimersByTimeAsync(150_000);
    const r = await lauf;
    expect(r.model).toBe("a");
    expect(aufgerufen).toEqual(["a~flex"]);
  });

  it("stockt eine Anfrage mitten drin, geht es zum normalen Tarif bzw. nächsten Modell weiter", async () => {
    vi.useFakeTimers();
    const haengt: Verlauf = { stuecke: [{ nachMs: 1000, text: "denke …", gedanke: true }, { nachMs: 10 * 60_000, text: "{}" }] };
    const { ai, aufgerufen } = fakeAi({ "a~flex": haengt, a: haengt, b: JSON.stringify(GUELTIG) });
    const lauf = runEvaluation(ai, ["a", "b"], fall, ["prompt"], brief);
    await vi.advanceTimersByTimeAsync(3 * (STILLSTAND_MS + 2000));
    const r = await lauf;
    expect(r.model).toBe("b");
    expect(aufgerufen).toEqual(["a~flex", "a", "b~flex"]);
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
