import { codeStatus } from "@/lib/access/codes";
import { requireMaster } from "@/lib/access/session";
import { listCodes } from "@/lib/access/store";
import { getCase } from "@/content/cases";
import { getDb } from "@/lib/db/client";
import { DRILL_KATALOG } from "@/lib/drills/katalog";
import { listeDrillRunden, type DrillRunde } from "@/lib/drills/store";
import { fasseDrillsZusammen, fasseZusammen, type ReportTeilnehmer } from "@/lib/ergebnisse/report";
import { listeErgebnisse, type Ergebnis } from "@/lib/ergebnisse/store";
import { errorResponse } from "@/lib/server/env";

/** Teilnehmer-Report: alle Codes mit Kennzahlen und Versuchen (nur Master). */
export async function GET(request: Request) {
  const denied = await requireMaster(request);
  if (denied) return denied;
  try {
    const db = getDb();
    const [codes, ergebnisse, drillRunden] = await Promise.all([listCodes(db), listeErgebnisse(db), listeDrillRunden(db)]);
    const proCode = new Map<string, Ergebnis[]>();
    for (const e of ergebnisse) {
      const liste = proCode.get(e.codeId);
      if (liste) liste.push(e);
      else proCode.set(e.codeId, [e]);
    }
    const drillsProCode = new Map<string, DrillRunde[]>();
    for (const r of drillRunden) drillsProCode.set(r.codeId, [...(drillsProCode.get(r.codeId) ?? []), r]);
    const now = new Date();
    const teilnehmer: ReportTeilnehmer[] = codes.map((c) => {
      const eigene = proCode.get(c.id) ?? [];
      return {
        id: c.id,
        name: c.label,
        code: c.code,
        art: c.kind,
        status: codeStatus(c, now),
        zusammenfassung: fasseZusammen(eigene),
        versuche: eigene.map((e) => ({
          id: e.id,
          caseId: e.caseId,
          station: e.station,
          erstellt: e.erstellt,
          gesamt: e.gesamt,
          bestanden: e.bestanden,
          abdeckung: e.abdeckung,
          cluster: e.cluster,
          fehlerAnzahl: e.fehlerAnzahl,
          hinweise: e.hinweise,
          empfehlungen: e.empfehlungen,
          gesamtpruefungId: e.gesamtpruefungId,
          fall: getCase(e.caseId)?.title ?? "Fall",
        })),
        drills: fasseDrillsZusammen(drillsProCode.get(c.id) ?? [], (d) => DRILL_KATALOG[d].titel),
      };
    });
    return Response.json({ teilnehmer });
  } catch (err) {
    return errorResponse(err);
  }
}
