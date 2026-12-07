import { handleUnauthorized } from "@/lib/access/client-events";
import type { EvaluateResponse } from "./schema";

/** Was nach einer Station zur Bewertung geht. */
export type Abgabe =
  | { art: "gespraech"; caseId: string; audio: Blob | null; transkript: string }
  | { art: "brief"; caseId: string; brief: string };

/**
 * Schickt eine Abgabe zur Bewertung. Liefert null, wenn die Person abgemeldet wurde
 * (dann leitet handleUnauthorized bereits zur Anmeldung weiter); wirft bei anderen Fehlern.
 */
export async function sendeZurBewertung(a: Abgabe, gesamtpruefungId?: string): Promise<EvaluateResponse | null> {
  let res: Response;
  if (a.art === "gespraech") {
    if (!a.audio) throw new Error("Keine Aufnahme vorhanden.");
    const form = new FormData();
    form.append("audio", a.audio, "aufnahme.wav");
    form.append("caseId", a.caseId);
    form.append("transcript", a.transkript);
    if (gesamtpruefungId) form.append("gesamtpruefungId", gesamtpruefungId);
    res = await fetch("/api/evaluate", { method: "POST", body: form });
  } else {
    res = await fetch("/api/evaluate-letter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ caseId: a.caseId, brief: a.brief, gesamtpruefungId }),
    });
  }
  if (await handleUnauthorized(res)) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error ?? `Fehler ${res.status}`);
  return data as EvaluateResponse;
}
