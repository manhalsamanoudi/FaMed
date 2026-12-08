import type { GenerateContentResponse, GoogleGenAI, PartUnion } from "@google/genai";
import { z } from "zod";
import { AllModelsBusyError, isRetryableModelError } from "@/lib/server/env";
import type { DrillAufgabe, Eintrag } from "./aufgaben";
import { DRILL_KATALOG } from "./katalog";
import type { DrillFeedback, KriteriumStatus } from "./feedback";

/** Kurze Antworten – kurze Wartezeit pro Modell. */
const MODEL_TIMEOUT_MS = 45_000;

const status = z.enum(["erfuellt", "teilweise", "fehlt"]);

export const drillAntwortSchema = z.object({
  transkript: z
    .string()
    .describe("Mündlich: wortgetreues Transkript der Aufnahme, nichts korrigieren. Schriftlich: leer lassen."),
  kriterien: z
    .array(z.object({ nr: z.number().describe("Nummer des Kriteriums"), status, warum: z.string().describe("ein kurzer Satz") }))
    .describe("jedes vorgegebene Kriterium genau einmal, in der vorgegebenen Reihenfolge"),
  gut: z.string().describe("ein Satz: was konkret gut war; leer, wenn nichts"),
  verbesserung: z.array(z.string()).describe("höchstens 3 konkrete Verbesserungen mit Beispiel, wichtigste zuerst"),
  korrigiert: z
    .string()
    .describe("die Antwort des Prüflings, sprachlich und fachlich korrigiert, so nah wie möglich am Original"),
  muster: z.string().describe("eine kurze Musterantwort, wie sie ein sehr guter Prüfling geben würde"),
});

export class UngueltigeDrillAntwortError extends Error {
  constructor() {
    super("Die Rückmeldung hatte ein unerwartetes Format. Bitte noch einmal senden.");
    this.name = "UngueltigeDrillAntwortError";
  }
}

const WERT: Record<KriteriumStatus, number> = { erfuellt: 1, teilweise: 0.5, fehlt: 0 };

/**
 * Punkte allein aus den Kriterien – damit sie immer zur Liste passen und nicht vom Modell geraten werden.
 * Ohne erkennbare Antwort gibt es 0 Punkte.
 */
export function punkteAusKriterien(stati: KriteriumStatus[]): number {
  if (!stati.length) return 0;
  return Math.round((stati.reduce((n, s) => n + WERT[s], 0) / stati.length) * 100);
}

function zeile(e: Eintrag): string {
  return Array.isArray(e.wert) ? `${e.label}:\n${e.wert.map((w) => `  - ${w}`).join("\n")}` : `${e.label}: ${e.wert}`;
}

/** Besondere Maßstäbe je Drill – knapp, damit das Modell weiß, wo es streng sein muss. */
const MASSSTAB: Partial<Record<DrillAufgabe["drill"], string>> = {
  medikamente:
    "Wirkstoff, Stärke und Schema müssen exakt mit den Unterlagen übereinstimmen. Eine falsche Zahl oder Einheit = Kriterium „fehlt“. Achte auf die Aussprache des Wirkstoffs.",
  schmerzanamnese:
    "Der Prüfling soll Fragen stellen, keine Diagnose. Zähle, welche Bereiche abgedeckt sind. Geschlossene Suggestivfragen sind schwächer als offene Fragen. Die Musterantwort ist eine Folge kurzer, höflicher Fragen in Laiensprache.",
  allgemeinanamnese:
    "Der Prüfling soll Fragen stellen. Blutverdünner und Allergien müssen ausdrücklich erfragt werden. Die Musterantwort ist eine Folge kurzer, höflicher Fragen in Laiensprache.",
  roentgen:
    "Der Prüfling spricht mit dem Patienten: Fachbegriffe ohne Erklärung sind ein Mangel. Der Befund muss zum richtigen Zahn passen.",
  laienerklaerung: "Die Erklärung muss fachlich stimmen und darf keine neuen, unerklärten Fachbegriffe enthalten.",
  risiken: "Jedes spezielle Risiko aus den erwarteten Inhalten muss vorkommen; fehlt eines, ist das Kriterium höchstens „teilweise“.",
  verhalten: "Jede Verhaltensregel aus den erwarteten Inhalten muss vorkommen; fehlen mehrere, ist das Kriterium „fehlt“.",
  sorge: "Die Antwort muss zur Sorge und zu den Falldaten passen (z. B. Allergien, Vorerkrankungen). Falsche Fachaussagen sind ein schwerer Mangel.",
  einstieg: "Kollegiales Register, Fachsprache. Name, Alter und Grund müssen exakt stimmen.",
  "konjunktiv-vortrag":
    "Patientenaussagen im Konjunktiv I (habe, sei, bestehe, leide); Ersatzform Konjunktiv II nur, wenn Konjunktiv I gleich dem Indikativ ist. Indikativ bei Patientenaussagen = Mangel. Das einleitende Verb bleibt im Indikativ: „Der Patient berichtet, er habe …“ (nicht „berichte“).",
  fachsprache: "Umgangssprachliche Wörter müssen durch passende Fachbegriffe ersetzt werden; der Inhalt muss erhalten bleiben.",
  rueckfragen: "Antwort nur mit Fakten aus den Unterlagen; erfundene oder falsche Angaben sind ein schwerer Mangel.",
  "konjunktiv-schrift":
    "Alles, was der Patient sagt, in indirekter Rede (Konjunktiv I) und Fachsprache, ohne Dialekt; das Einleitungsverb im Indikativ Präteritum („Der Patient berichtete, er habe …“). Fakten (Zeit, Seite, Zahn, Zahlen) müssen stimmen. Orthografie zählt.",
  stichpunkte:
    "Eigene Befunde und Maßnahmen im Indikativ Präteritum, gern Passiv („zeigte sich“, „wurde … inzidiert“); Procedere im Präsens oder Futur („ist geplant“). Konjunktiv hier ist ein Fehler. Keine Stichpunkte. Orthografie zählt.",
  briefrahmen:
    "Anrede „Sehr geehrte Kolleginnen und Kollegen,“, ein vollständiger Einleitungssatz mit Name, Alter und Vorstellungsgrund, Grußformel „Mit freundlichen kollegialen Grüßen“. Orthografie zählt.",
};

export function baueDrillPrompt(a: DrillAufgabe, antwort: { art: "text"; text: string } | { art: "audio" }): string {
  const d = DRILL_KATALOG[a.drill];
  const teile = [
    `Du bist Prüfer:in für die FaMed Zahnmedizin (Fachsprachprüfung, Niveau C1 Medizin). Ein Prüfling mit Deutsch als Fremdsprache übt eine kurze Teilaufgabe („Drill“). Gib eine ehrliche, strenge, aber ermutigende Rückmeldung auf Deutsch, in einfachen, klaren Sätzen. Sprich den Prüfling mit „Sie“ an.`,
    `## Drill\n${d.titel} – ${d.wozu}`,
    `## Aufgabe\n${a.aufgabe}`,
  ];
  if (a.zitat) teile.push(`## ${a.zitat.wer} sagt\n„${a.zitat.text}“`);
  if (a.material.length) teile.push(`## Unterlagen des Prüflings\n${a.material.map(zeile).join("\n")}`);
  if (a.erwartet.length) teile.push(`## Erwartete Inhalte\n${a.erwartet.map((e) => `- ${e}`).join("\n")}`);
  if (a.referenz.length) {
    teile.push(
      `## Hintergrund aus dem Fall (nur für dich; die Antwort muss nicht wörtlich passen)\n${a.referenz.join("\n").slice(0, 6000)}`,
    );
  }
  teile.push(`## Kriterien (bewerte jedes genau einmal)\n${d.kriterien.map((k, i) => `${i + 1}. ${k}`).join("\n")}`);
  teile.push(
    `## Maßstab
- erfuellt = vollständig und richtig; teilweise = erkennbar, aber lückenhaft oder mit Fehlern; fehlt = nicht vorhanden oder falsch.
- Streng wie in der Prüfung. Falsche Fakten (Zahn, Seite, Dosierung, Allergie, Zeitangabe) machen das betroffene Kriterium zu „fehlt“ und gehören in die Verbesserungen.
${MASSSTAB[a.drill] ? `- ${MASSSTAB[a.drill]}\n` : ""}- verbesserung: höchstens 3 Punkte, konkret, jeweils mit einer besseren Formulierung.
- korrigiert: die Antwort des Prüflings mit allen Korrekturen; nichts hinzuerfinden, was der Prüfling nicht gesagt hat. Passt die Antwort gar nicht zur Aufgabe, lass korrigiert leer.
- muster: höchstens 5 Sätze, natürlich und prüfungstauglich, mit den Angaben aus den Unterlagen.`,
  );
  if (antwort.art === "audio") {
    teile.push(
      `## Antwort des Prüflings\nSiehe Audioaufnahme (mündlich). Schreibe zuerst ein wortgetreues Transkript. Enthält die Aufnahme keine verständliche Antwort, setze alle Kriterien auf „fehlt“, lass gut, korrigiert und transkript leer und schreibe in verbesserung, dass nichts zu verstehen war.`,
    );
  } else {
    teile.push(`## Antwort des Prüflings (schriftlich)\n"""\n${antwort.text}\n"""`);
  }
  return teile.join("\n\n");
}

export async function bewerteDrillAntwort(
  ai: GoogleGenAI,
  models: string[],
  a: DrillAufgabe,
  contents: PartUnion[],
  schriftlich: boolean,
): Promise<DrillFeedback> {
  const d = DRILL_KATALOG[a.drill];
  const jsonSchema = z.toJSONSchema(drillAntwortSchema);
  let response: GenerateContentResponse | null = null;
  for (const model of models) {
    try {
      response = await ai.models.generateContent({
        model,
        contents,
        config: {
          responseMimeType: "application/json",
          responseJsonSchema: jsonSchema,
          temperature: 0.1,
          httpOptions: { timeout: MODEL_TIMEOUT_MS },
        },
      });
      break;
    } catch (err) {
      if (!isRetryableModelError(err)) throw err;
      console.warn(`Drill-Modell ${model} nicht verfügbar, versuche nächstes.`, err);
    }
  }
  if (!response) throw new AllModelsBusyError(models);

  let json: unknown = null;
  try {
    json = JSON.parse(response.text ?? "null");
  } catch {
    // unten als ungültig behandelt
  }
  const parsed = drillAntwortSchema.safeParse(json);
  if (!parsed.success) {
    console.error("Ungültige Drill-Rückmeldung", parsed.error, response.text);
    throw new UngueltigeDrillAntwortError();
  }
  const r = parsed.data;

  // Genau die vorgegebenen Kriterien – fehlende Bewertungen zählen als „fehlt“.
  const kriterien = d.kriterien.map((text, i) => {
    const k = r.kriterien.find((x) => x.nr === i + 1) ?? r.kriterien[i];
    return { text, status: k?.status ?? ("fehlt" as const), warum: k?.warum ?? "" };
  });
  const nichtsGesagt = !schriftlich && r.transkript.trim().length < 3;
  const stati = nichtsGesagt ? kriterien.map(() => "fehlt" as const) : kriterien.map((k) => k.status);

  return {
    punkte: punkteAusKriterien(stati),
    kriterien: kriterien.map((k, i) => ({ ...k, status: stati[i] })),
    gut: nichtsGesagt ? "" : r.gut.trim(),
    verbesserung: (nichtsGesagt
      ? ["In der Aufnahme war keine verständliche Antwort zu hören. Bitte näher am Mikrofon und etwas lauter sprechen."]
      : r.verbesserung
    )
      .map((v) => v.trim())
      .filter(Boolean)
      .slice(0, 3),
    korrigiert: nichtsGesagt ? "" : r.korrigiert.trim(),
    muster: r.muster.trim(),
    transkript: schriftlich ? "" : r.transkript.trim(),
  };
}
