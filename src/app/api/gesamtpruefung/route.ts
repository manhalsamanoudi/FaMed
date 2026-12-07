import { listCases } from "@/content/cases";
import { checkAccess } from "@/lib/access/session";
import { stationTypeSchema, toPublicCase } from "@/lib/cases/schema";
import { getDb, isDatabaseConfigured } from "@/lib/db/client";
import { listeErgebnisse } from "@/lib/ergebnisse/store";
import { mischeReihenfolge, waehleFaelle } from "@/lib/gesamtpruefung/auswahl";
import { errorResponse } from "@/lib/server/env";

/**
 * Stellt eine Gesamtprüfung zusammen: fünf Aufgaben in zufälliger Reihenfolge (Arztbrief zuletzt)
 * und eine Kennung für den Report. Optional { nichtZuerst }: Situation, mit der die letzte Prüfung begann.
 */
export async function POST(request: Request) {
  const { access, denied } = await checkAccess(request);
  if (denied) return denied;
  const body = (await request.json().catch(() => null)) as { nichtZuerst?: unknown } | null;
  const nichtZuerst = stationTypeSchema.safeParse(body?.nichtZuerst).data;
  try {
    const geuebt = new Map<string, number>();
    if (access.role === "nutzer" && isDatabaseConfigured()) {
      try {
        for (const e of await listeErgebnisse(getDb(), access.codeId)) {
          geuebt.set(e.caseId, (geuebt.get(e.caseId) ?? 0) + 1);
        }
      } catch (err) {
        // Ohne Verlauf einfach zufällig wählen – die Gesamtprüfung soll daran nicht scheitern.
        console.error("Übungsverlauf nicht lesbar", err);
      }
    }
    const faelle = waehleFaelle(listCases(), mischeReihenfolge(Math.random, nichtZuerst), geuebt).map(toPublicCase);
    return Response.json({ id: crypto.randomUUID(), faelle });
  } catch (err) {
    return errorResponse(err);
  }
}
