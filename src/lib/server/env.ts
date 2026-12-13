import { GoogleGenAI } from "@google/genai";

/**
 * API-Version für alle Gemini-Aufrufe. Das SDK nutzt sonst "v1", das weder
 * Live-Sitzungen noch Ephemeral Tokens unterstützt.
 */
export const GEMINI_API_VERSION = "v1beta";

/** Gemini-Client für Server-Routen. */
export function createServerClient(apiKey: string): GoogleGenAI {
  return new GoogleGenAI({ apiKey, httpOptions: { apiVersion: GEMINI_API_VERSION } });
}

/**
 * Serverseitige Konfiguration. Niemals in Client-Komponenten importieren:
 * der API-Key darf den Server nicht verlassen.
 */
export function getServerEnv() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new MissingApiKeyError();
  }
  return {
    apiKey,
    liveModel: process.env.GEMINI_LIVE_MODEL || "gemini-3.8-live",
    /**
     * Reihenfolge = Priorität. Bei Überlastung wird das nächste Modell versucht.
     * Die Standard- und Reserve-Modelle hängen immer hinten an – auch wenn GEMINI_EVAL_MODELS (z. B. auf
     * Render) eine kürzere Liste vorgibt. Sonst ist nach dem Tageskontingent der Flash-Modelle
     * (je 20 Anfragen) keine Bewertung mehr möglich.
     */
    evalModels: mitReserve(parseModelList(process.env.GEMINI_EVAL_MODELS || STANDARD_BEWERTUNGSMODELLE)),
  };
}

/** Gründliche Modelle zuerst; jedes hat in der Gratisstufe ein eigenes Tageskontingent (20). */
export const STANDARD_BEWERTUNGSMODELLE =
  "gemini-3.8-flash,gemini-3.7-flash,gemini-3.6-flash,gemini-3.5-flash";

/** Lite-Modelle: schnell, großzügiges Kontingent, können Audio und JSON-Schema. */
export const RESERVE_BEWERTUNGSMODELLE = [
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
  "gemini-flash-lite-latest",
  "gemini-3.1-flash-lite-preview",
];

export function mitReserve(models: string[]): string[] {
  const alle = [...new Set([...models, ...parseModelList(STANDARD_BEWERTUNGSMODELLE), ...RESERVE_BEWERTUNGSMODELLE])];
  // Gründliche Modelle immer vor den Lite-Modellen, egal wie die Liste von außen sortiert ist.
  const lite = (m: string) => m.includes("-lite");
  return [...alle.filter((m) => !lite(m)), ...alle.filter(lite)];
}

export function parseModelList(value: string): string[] {
  return value
    .split(",")
    .map((m) => m.trim())
    .filter(Boolean);
}

/**
 * Fehler, bei denen sich ein anderes Modell lohnt: Überlastung (503),
 * Zeitüberschreitung (504), Ratenlimit (429), Serverfehler (500).
 */
export function isRetryableModelError(err: unknown): boolean {
  const status = getStatus(err);
  // 404: Modell gibt es (nicht mehr) – dann eben das nächste.
  if (status !== undefined && [404, 429, 500, 503, 504].includes(status)) return true;
  const msg = err instanceof Error ? `${err.name} ${err.message}` : String(err);
  return /high demand|UNAVAILABLE|DEADLINE_EXCEEDED|RESOURCE_EXHAUSTED|timed? ?out|AbortError/i.test(msg);
}

export class MissingApiKeyError extends Error {
  constructor() {
    super(
      "GEMINI_API_KEY fehlt. Lege die Datei .env.local an (Vorlage: .env.example) und starte den Server neu.",
    );
    this.name = "MissingApiKeyError";
  }
}

export class AllModelsBusyError extends Error {
  constructor(models: string[]) {
    super(
      `Alle Gemini-Modelle sind gerade ausgelastet (${models.join(", ")}). Bitte in ein paar Minuten erneut auswerten. Die Aufnahme bleibt erhalten.`,
    );
    this.name = "AllModelsBusyError";
  }
}

const KONFIG_FEHLER =
  "Die KI-Verbindung ist gerade gestört. Bitte versuchen Sie es später erneut.";

/** Einheitliche Fehlerantwort für Route Handler, ohne interne Details preiszugeben. */
export function errorResponse(err: unknown): Response {
  if (err instanceof MissingApiKeyError) {
    console.error(err.message);
    return Response.json({ error: KONFIG_FEHLER }, { status: 500 });
  }
  const status = getStatus(err);
  if (err instanceof Error && err.message.includes("API_KEY_INVALID")) {
    console.error("Gemini-API-Key ungültig – bitte in Google AI Studio prüfen und neu eintragen.");
    return Response.json({ error: KONFIG_FEHLER }, { status: 500 });
  }
  if (err instanceof Error && err.name === "DatabaseNotConfiguredError") {
    console.error(err.message);
    return Response.json({ error: KONFIG_FEHLER }, { status: 500 });
  }
  if (err instanceof AllModelsBusyError) {
    console.warn(err.message);
    return Response.json(
      {
        error:
          "Die Bewertung ist gerade stark ausgelastet. Bitte in ein paar Minuten erneut auswerten – Ihre Abgabe bleibt erhalten.",
      },
      { status: 503 },
    );
  }
  if (status === 429) {
    return Response.json(
      {
        error:
          "Die Bewertung ist gerade stark ausgelastet. Bitte in einer Minute erneut versuchen.",
      },
      { status: 429 },
    );
  }
  console.error(err);
  return Response.json(
    { error: "Das hat gerade nicht geklappt. Bitte versuchen Sie es in einem Moment erneut." },
    { status: 502 },
  );
}

function getStatus(err: unknown): number | undefined {
  if (typeof err === "object" && err !== null && "status" in err) {
    const s = (err as { status: unknown }).status;
    return typeof s === "number" ? s : undefined;
  }
  return undefined;
}
