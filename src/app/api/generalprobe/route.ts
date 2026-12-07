import { listCases } from "@/content/cases";
import { checkAccess } from "@/lib/access/session";
import { toPublicCase } from "@/lib/cases/schema";
import { getDb, isDatabaseConfigured } from "@/lib/db/client";
import { listeErgebnisse } from "@/lib/ergebnisse/store";
import { waehleFaelle } from "@/lib/generalprobe/auswahl";
import { errorResponse } from "@/lib/server/env";

/** Stellt eine Generalprobe zusammen: vier Fälle (einer je Station) und eine Kennung für den Report. */
export async function POST(request: Request) {
  const { access, denied } = await checkAccess(request);
  if (denied) return denied;
  try {
    const geuebt = new Map<string, number>();
    if (access.role === "nutzer" && isDatabaseConfigured()) {
      try {
        for (const e of await listeErgebnisse(getDb(), access.codeId)) {
          geuebt.set(e.caseId, (geuebt.get(e.caseId) ?? 0) + 1);
        }
      } catch (err) {
        // Ohne Verlauf einfach zufällig wählen – die Generalprobe soll daran nicht scheitern.
        console.error("Übungsverlauf nicht lesbar", err);
      }
    }
    const faelle = waehleFaelle(listCases(), geuebt).map(toPublicCase);
    return Response.json({ id: crypto.randomUUID(), faelle });
  } catch (err) {
    return errorResponse(err);
  }
}
