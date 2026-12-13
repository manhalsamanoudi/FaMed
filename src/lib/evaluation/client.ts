import { handleUnauthorized } from "@/lib/access/client-events";
import { wavZuMp3 } from "@/lib/audio/mp3";
import { apiFehler, KEINE_VERBINDUNG, NutzerFehler } from "@/lib/fehlertext";
import type { EvaluateResponse } from "./schema";

/** Bei erneutem Versuch nicht noch einmal umwandeln. */
const mp3Cache = new WeakMap<Blob, Blob>();

/** MP3 ist etwa 5-mal kleiner als WAV; schlägt die Umwandlung fehl, geht das WAV raus. */
async function alsMp3(wav: Blob): Promise<Blob> {
  const fertig = mp3Cache.get(wav);
  if (fertig) return fertig;
  const mp3 = (await wavZuMp3(wav)) ?? wav;
  mp3Cache.set(wav, mp3);
  return mp3;
}

/** Was nach einer Station zur Bewertung geht. */
export type Abgabe =
  | { art: "gespraech"; caseId: string; audio: Blob | null; transkript: string }
  | { art: "brief"; caseId: string; brief: string };

/**
 * Schickt eine Abgabe zur Bewertung. Liefert null, wenn die Person abgemeldet wurde
 * (dann leitet handleUnauthorized bereits zur Anmeldung weiter); wirft bei anderen Fehlern.
 */
export async function sendeZurBewertung(a: Abgabe, gesamtpruefungId?: string): Promise<EvaluateResponse | null> {
  // Kurze Aussetzer (WLAN, Server-Neustart) einmal still wiederholen.
  for (let versuch = 1; ; versuch++) {
    let res: Response;
    try {
      res = await sendeEinmal(a, gesamtpruefungId);
    } catch (err) {
      if (err instanceof NutzerFehler) throw err;
      if (versuch < 2) {
        await new Promise((ok) => setTimeout(ok, 4000));
        continue;
      }
      throw new NutzerFehler(KEINE_VERBINDUNG);
    }
    if (await handleUnauthorized(res)) return null;
    if (res.ok) {
      const data = await res.json().catch(() => null);
      if (data) return data as EvaluateResponse;
      throw new NutzerFehler("Die Bewertung kam unvollständig an. Bitte erneut auswerten.");
    }
    const vorbeiGateway = (res.status === 502 || res.status === 504) && !res.headers.get("content-type")?.includes("json");
    if (vorbeiGateway && versuch < 2) {
      await new Promise((ok) => setTimeout(ok, 4000));
      continue;
    }
    throw await apiFehler(res, "Die Bewertung ist fehlgeschlagen. Bitte erneut auswerten.");
  }
}

async function sendeEinmal(a: Abgabe, gesamtpruefungId?: string): Promise<Response> {
  let res: Response;
  if (a.art === "gespraech") {
    if (!a.audio) throw new NutzerFehler("Keine Aufnahme vorhanden.");
    const audio = await alsMp3(a.audio);
    const form = new FormData();
    form.append("audio", audio, audio.type === "audio/mpeg" ? "aufnahme.mp3" : "aufnahme.wav");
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
  return res;
}
