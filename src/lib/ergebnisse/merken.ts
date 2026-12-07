import { after } from "next/server";
import type { Access } from "@/lib/access/session";
import { getDb, isDatabaseConfigured } from "@/lib/db/client";
import type { EvaluateResponse } from "@/lib/evaluation/schema";
import { speichereErgebnis } from "./store";

/** Nur eine echte UUID wird übernommen – alles andere gilt als „keine Gesamtprüfung“. */
export function gueltigeGesamtpruefungId(v: unknown): string | null {
  return typeof v === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v) ? v : null;
}

/**
 * Merkt sich eine Bewertung für den Report – nur bei persönlichen Codes (nicht Master/offen).
 * Läuft nach dem Senden der Antwort; ein Datenbankfehler darf die Bewertung nie verhindern.
 */
export function merkeErgebnis(
  access: Access,
  caseId: string,
  result: EvaluateResponse,
  gesamtpruefungId: string | null = null,
): void {
  if (access.role !== "nutzer" || !isDatabaseConfigured()) return;
  after(async () => {
    try {
      await speichereErgebnis(getDb(), access.codeId, caseId, result, new Date(), gesamtpruefungId);
    } catch (err) {
      console.error("Ergebnis konnte nicht gespeichert werden", err);
    }
  });
}
