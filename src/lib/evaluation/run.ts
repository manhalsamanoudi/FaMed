import { ServiceTier, type GenerateContentResponseUsageMetadata, type GoogleGenAI, type PartUnion } from "@google/genai";
import { z } from "zod";
import type { Case } from "@/lib/cases/schema";
import { AllModelsBusyError, isRetryableModelError } from "@/lib/server/env";
import { belegteFachbegriffe, belegteFaktenfehler, briefKennzahlen, gespraechsKennzahlen, wendeRegelnAn, zaehleWoerter } from "./regeln";
import { checklistCoverage, evaluationSchema, type EvaluateResponse, type Kennzahlen } from "./schema";

/** Höchstwartezeit für die ganze Ausweichkette (danach lieber eine klare Fehlermeldung). */
const GESAMT_BUDGET_MS = 240_000;
/** Mit weniger Restzeit lohnt kein weiteres Modell. */
const MIN_RESTZEIT_MS = 15_000;
/*
 * Wartezeiten. Die Antwort kommt gestreamt, mit Zwischenständen des Modells („Gedanken“) nach
 * wenigen Sekunden. So ist erkennbar, ob eine Anfrage noch wartet oder schon bearbeitet wird:
 * Eine arbeitende Bewertung darf fertig werden – früher brach ein starres Zeitlimit lange
 * Bewertungen (9 Minuten Audio) kurz vor dem Ziel ab und begann von vorn.
 */
/** Flex (halber Preis, nachrangig): ohne jedes Lebenszeichen so lange → Warteschlange → normaler Tarif. */
export const FLEX_START_MS = 30_000;
/** Normaler Tarif: so lange auf das erste Lebenszeichen, sonst gilt das Modell als überlastet. */
export const START_MS = 60_000;
/** Kommt während der Bearbeitung so lange nichts mehr, hängt die Anfrage. */
export const STILLSTAND_MS = 45_000;

/** Wartezeit überschritten (wird wie eine Zeitüberschreitung behandelt: anderer Tarif bzw. Modell). */
class WartezeitError extends Error {
  constructor(grund: string) {
    super(`timed out: ${grund}`);
    this.name = "TimeoutError";
  }
}

/**
 * Modelle mit erschöpftem Kontingent: bis wann sie nach hinten rücken. Gilt für den ganzen
 * Server-Prozess, damit nicht jede Bewertung erst an denselben leeren Modellen anklopft.
 */
const gesperrtBis = new Map<string, number>();

/** Freie Modelle in der gewünschten Reihenfolge, gesperrte als letzte Möglichkeit dahinter. */
export function reihenfolge(models: string[], jetzt = Date.now()): string[] {
  const frei = models.filter((m) => (gesperrtBis.get(m) ?? 0) <= jetzt);
  return [...frei, ...models.filter((m) => !frei.includes(m))];
}

/** Wie lange ein Modell nach diesem Fehler nach hinten rückt (0 = gar nicht). */
export function sperrdauerMs(err: unknown): number {
  const status =
    typeof err === "object" && err !== null && "status" in err ? (err as { status: unknown }).status : undefined;
  const text = err instanceof Error ? err.message : String(err);
  if (status === 404) return 6 * 60 * 60_000;
  if (status !== 429 && !/RESOURCE_EXHAUSTED/.test(text)) return 0;
  const sekunden = Number(/"retryDelay":\s*"(\d+(?:\.\d+)?)s"/.exec(text)?.[1]);
  if (Number.isFinite(sekunden) && sekunden > 0) return Math.min(sekunden * 1000, 24 * 60 * 60_000);
  return /PerDay/i.test(text) ? 60 * 60_000 : 60_000;
}

export function merkeSperre(model: string, err: unknown, jetzt = Date.now()) {
  const dauer = sperrdauerMs(err);
  if (dauer > 0) gesperrtBis.set(model, jetzt + dauer);
}

/** Nur für Tests. */
export function vergissSperren() {
  gesperrtBis.clear();
}

function parseJson(text: string | undefined): unknown {
  try {
    return JSON.parse(text ?? "null");
  } catch {
    return null;
  }
}

function kurz(err: unknown): string {
  const text = err instanceof Error ? err.message : String(err);
  const status =
    typeof err === "object" && err !== null && "status" in err ? String((err as { status: unknown }).status) : "";
  if (/PerDay/i.test(text)) return `${status} Tageskontingent erschöpft`;
  if (/PerMinute/i.test(text)) return `${status} Minutenlimit erreicht`;
  return `${status} ${text.replace(/\s+/g, " ").slice(0, 160)}`.trim();
}

export class InvalidEvaluationError extends Error {
  constructor() {
    super("Die Bewertung hatte ein unerwartetes Format. Bitte erneut versuchen.");
    this.name = "InvalidEvaluationError";
  }
}

/** Was der Prüfling abgegeben hat: Gespräch (Live-Transkript) oder Brief. */
export type Abgabe = { art: "gespraech"; transkript: string } | { art: "brief"; brief: string };

/**
 * Ruft Gemini mit Ausweichkette auf (bei Überlastung nächstes Modell),
 * prüft die JSON-Antwort, wendet die festen Prüfungsregeln an und baut die
 * Antwort für den Browser.
 */
export async function runEvaluation(
  ai: GoogleGenAI,
  models: string[],
  c: Case,
  contents: PartUnion[],
  abgabe: Abgabe,
): Promise<EvaluateResponse> {
  const jsonSchema = z.toJSONSchema(evaluationSchema);
  const start = Date.now();
  const deadline = start + GESAMT_BUDGET_MS;
  const sek = (t: number) => `${Math.round((Date.now() - t) / 100) / 10} s`;
  let roh: z.infer<typeof evaluationSchema> | null = null;
  let usedModel = "";
  let ungueltig = 0;
  /** Eine Anfrage, gestreamt und überwacht (siehe Wartezeiten oben). */
  const anfrage = async (model: string, flex: boolean, startMs: number, bisMs: number) => {
    const abbruch = new AbortController();
    let grund = "";
    let wecker: ReturnType<typeof setTimeout> | undefined;
    const stelleWecker = (ms: number, warum: string) => {
      clearTimeout(wecker);
      wecker = setTimeout(() => {
        grund = warum;
        abbruch.abort();
      }, ms);
    };
    const ende = setTimeout(() => {
      grund = "Zeitbudget aufgebraucht";
      abbruch.abort();
    }, bisMs);
    stelleWecker(Math.min(startMs, bisMs), `kein Lebenszeichen nach ${startMs / 1000} s`);
    try {
      const stream = await ai.models.generateContentStream({
        model,
        contents,
        config: {
          responseMimeType: "application/json",
          responseJsonSchema: jsonSchema,
          temperature: 0.1,
          // Nur, damit Zwischenstände mitkommen; am Denken selbst ändert das nichts.
          thinkingConfig: { includeThoughts: true },
          ...(flex ? { serviceTier: ServiceTier.FLEX } : {}),
          abortSignal: abbruch.signal,
        },
      });
      let text = "";
      let usage: GenerateContentResponseUsageMetadata | undefined;
      for await (const stueck of stream) {
        stelleWecker(STILLSTAND_MS, `${STILLSTAND_MS / 1000} s Stillstand`);
        for (const teil of stueck.candidates?.[0]?.content?.parts ?? []) {
          if (!teil.thought && teil.text) text += teil.text;
        }
        if (stueck.usageMetadata) usage = stueck.usageMetadata;
      }
      return { text, usage };
    } catch (err) {
      if (grund) throw new WartezeitError(grund);
      throw err;
    } finally {
      clearTimeout(wecker);
      clearTimeout(ende);
    }
  };

  for (const model of reihenfolge(models)) {
    let rest = deadline - Date.now();
    if (rest < MIN_RESTZEIT_MS) break;
    let response: Awaited<ReturnType<typeof anfrage>> | null = null;
    let tarif = "Flex";
    let versuchStart = Date.now();

    // 1. Flex – nur, wenn danach noch Zeit für denselben Versuch zum normalen Preis bleibt.
    if (rest >= FLEX_START_MS + START_MS) {
      try {
        response = await anfrage(model, true, FLEX_START_MS, rest - MIN_RESTZEIT_MS);
      } catch (err) {
        if (sperrdauerMs(err) > 0) {
          // Kontingent erschöpft bzw. Modell fehlt: gilt auch zum normalen Preis → nächstes Modell.
          merkeSperre(model, err);
          console.warn(`Bewertungsmodell ${model} nicht verfügbar, versuche nächstes: ${kurz(err)}`);
          continue;
        }
        console.warn(`Flex für ${model} nicht rechtzeitig (${sek(versuchStart)}), nehme normalen Tarif: ${kurz(err)}`);
      }
    }

    // 2. Dasselbe Modell zum normalen Preis.
    if (!response) {
      tarif = "normal";
      versuchStart = Date.now();
      rest = deadline - Date.now();
      if (rest < MIN_RESTZEIT_MS) break;
      try {
        response = await anfrage(model, false, START_MS, rest);
      } catch (err) {
        if (!isRetryableModelError(err)) throw err;
        merkeSperre(model, err);
        console.warn(`Bewertungsmodell ${model} nicht verfügbar, versuche nächstes: ${kurz(err)}`);
        continue;
      }
    }
    const parsed = evaluationSchema.safeParse(parseJson(response.text));
    if (!parsed.success) {
      // Abgeschnittene oder fehlerhafte Antwort: nicht aufgeben, das nächste Modell versuchen.
      ungueltig++;
      console.error(`Ungültige Bewertung von ${model}, versuche nächstes.`, parsed.error.issues.slice(0, 3));
      continue;
    }
    roh = parsed.data;
    usedModel = model;
    const u = response.usage;
    console.info(
      `Bewertung mit ${model}, Tarif ${tarif}: ${sek(versuchStart)} (gesamt ${sek(start)}; Denken ${u?.thoughtsTokenCount ?? "?"}, Ausgabe ${u?.candidatesTokenCount ?? "?"} Token)`,
    );
    break;
  }
  if (!roh) {
    if (ungueltig > 0 && ungueltig === models.length) throw new InvalidEvaluationError();
    throw new AllModelsBusyError(models);
  }

  let kennzahlen: Kennzahlen;
  if (abgabe.art === "brief") {
    // Nur Faktenfehler, die wörtlich im Brief stehen (gegen Fehlalarme des Modells).
    roh.faktenfehler = belegteFaktenfehler(roh, abgabe.brief);
    kennzahlen = briefKennzahlen(abgabe.brief);
  } else {
    // Nur was der Prüfling gesagt hat (Live-Transkript ohne die Rolle + Audio-Transkript).
    const eigene = abgabe.transkript
      .split(/\r?\n/)
      .filter((z) => z.startsWith("Zahnarzt:"))
      .join("\n");
    roh.faktenfehler = belegteFaktenfehler(roh, eigene, roh.wortgetreuesTranskript);
    roh.nichtErklaerteFachbegriffe = belegteFachbegriffe(roh, eigene, roh.wortgetreuesTranskript);
    kennzahlen = gespraechsKennzahlen(abgabe.transkript, roh.wortgetreuesTranskript);
  }

  const weights = Object.fromEntries(c.rubric.checklist.map((i) => [i.id, i.weight]));
  const coverage = checklistCoverage(roh, weights);
  const regel = wendeRegelnAn(roh, {
    station: c.stationType,
    coverage,
    kennzahlen,
    musterWoerter: c.arztbrief ? zaehleWoerter(c.arztbrief.musterbrief) : undefined,
  });

  return {
    evaluation: regel.evaluation,
    station: c.stationType,
    overall: regel.overall,
    bestanden: regel.bestanden,
    coverage,
    hinweise: regel.hinweise,
    kennzahlen,
    checklistLabels: Object.fromEntries(c.rubric.checklist.map((i) => [i.id, i.label])),
    model: usedModel,
    beispiele: c.beispiele,
    musterbrief: c.arztbrief?.musterbrief,
  };
}
