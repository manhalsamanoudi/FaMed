import { createPartFromBase64 } from "@google/genai";
import { checkAccess } from "@/lib/access/session";
import { aufgabeNachId } from "@/lib/drills/aufgaben";
import { UngueltigeDrillAntwortError, baueDrillPrompt, bewerteDrillAntwort } from "@/lib/drills/bewertung";
import { DRILL_KATALOG } from "@/lib/drills/katalog";
import { createServerClient, errorResponse, getServerEnv } from "@/lib/server/env";

export const maxDuration = 120;

/** 16 kHz, 16 Bit mono: gut 2 Minuten – mehr braucht keine Drill-Antwort. */
const MAX_AUDIO_BYTES = 4 * 1024 * 1024;
const MAX_TEXT = 4000;

/**
 * Bewertet eine einzelne Drill-Antwort: Aufnahme (mündlich) oder Text (schriftlich).
 * Die Aufnahme geht direkt im Aufruf mit und wird nirgends gespeichert.
 */
export async function POST(request: Request) {
  const { denied } = await checkAccess(request);
  if (denied) return denied;

  const form = await request.formData().catch(() => null);
  const aufgabeId = form?.get("aufgabeId");
  const a = typeof aufgabeId === "string" ? aufgabeNachId(aufgabeId) : undefined;
  if (!a) return Response.json({ error: "Aufgabe nicht gefunden. Bitte eine neue Runde starten." }, { status: 404 });

  const modus = DRILL_KATALOG[a.drill].modus;
  if (modus === "auswahl") return Response.json({ error: "Diese Aufgabe braucht keine Bewertung." }, { status: 400 });

  try {
    if (modus === "schreiben") {
      const text = form?.get("text");
      if (typeof text !== "string" || text.trim().length < 5) {
        return Response.json({ error: "Bitte zuerst eine Antwort schreiben." }, { status: 400 });
      }
      const env = getServerEnv();
      const antwort = text.trim().slice(0, MAX_TEXT);
      const feedback = await bewerteDrillAntwort(
        createServerClient(env.apiKey),
        env.drillModels,
        a,
        [baueDrillPrompt(a, { art: "text", text: antwort })],
        true,
      );
      return Response.json(feedback);
    }

    const audio = form?.get("audio");
    if (!(audio instanceof Blob) || audio.size < 1000) {
      return Response.json({ error: "Die Aufnahme ist leer. Bitte noch einmal aufnehmen." }, { status: 400 });
    }
    if (audio.size > MAX_AUDIO_BYTES) {
      return Response.json({ error: "Die Aufnahme ist zu lang. Bitte kürzer antworten." }, { status: 400 });
    }
    const env = getServerEnv();
    const base64 = Buffer.from(await audio.arrayBuffer()).toString("base64");
    const feedback = await bewerteDrillAntwort(
      createServerClient(env.apiKey),
      env.drillModels,
      a,
      [createPartFromBase64(base64, "audio/wav"), baueDrillPrompt(a, { art: "audio" })],
      false,
    );
    return Response.json(feedback);
  } catch (err) {
    if (err instanceof UngueltigeDrillAntwortError) return Response.json({ error: err.message }, { status: 502 });
    return errorResponse(err);
  }
}
