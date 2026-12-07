import { after } from "next/server";
import type { Access } from "@/lib/access/session";
import { getDb, isDatabaseConfigured } from "@/lib/db/client";
import type { EvaluateResponse } from "@/lib/evaluation/schema";
import { speichereErgebnis } from "./store";

/**
 * Merkt sich eine Bewertung für den Report – nur bei persönlichen Codes (nicht Master/offen).
 * Läuft nach dem Senden der Antwort; ein Datenbankfehler darf die Bewertung nie verhindern.
 */
export function merkeErgebnis(access: Access, caseId: string, result: EvaluateResponse): void {
  if (access.role !== "nutzer" || !isDatabaseConfigured()) return;
  after(async () => {
    try {
      await speichereErgebnis(getDb(), access.codeId, caseId, result);
    } catch (err) {
      console.error("Ergebnis konnte nicht gespeichert werden", err);
    }
  });
}
