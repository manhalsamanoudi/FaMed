import { checkAccess } from "@/lib/access/session";
import { getDb, isDatabaseConfigured } from "@/lib/db/client";
import { empfehleDrills } from "@/lib/drills/empfehlung";
import type { DrillUebersicht } from "@/lib/drills/feedback";
import { drillStand, listeDrillRunden } from "@/lib/drills/store";
import { listeErgebnisse } from "@/lib/ergebnisse/store";

/** Wie viele der jüngsten Ergebnisse in die Empfehlung eingehen. */
const LETZTE = 12;

/** Persönliche Empfehlungen und Stand je Drill – aus den gespeicherten Ergebnissen. */
export async function GET(request: Request) {
  const { access, denied } = await checkAccess(request);
  if (denied) return denied;
  const leer: DrillUebersicht = { persoenlich: false, empfehlungen: [], stand: {} };
  if (access.role !== "nutzer" || !isDatabaseConfigured()) return Response.json(leer);
  try {
    const db = getDb();
    const [ergebnisse, runden] = await Promise.all([
      listeErgebnisse(db, access.codeId),
      listeDrillRunden(db, access.codeId),
    ]);
    const stand = drillStand(runden);
    const signale = ergebnisse.slice(-LETZTE).map((e) => ({
      station: e.station,
      punkte: e.gesamt,
      bestanden: e.bestanden,
      texte: [...e.hinweise, ...e.empfehlungen],
    }));
    const antwort: DrillUebersicht = { persoenlich: true, empfehlungen: empfehleDrills(signale, stand), stand };
    return Response.json(antwort);
  } catch (err) {
    // Empfehlungen sind ein Extra – bei einer Störung einfach ohne.
    console.error("Drill-Übersicht fehlgeschlagen", err);
    return Response.json(leer);
  }
}
