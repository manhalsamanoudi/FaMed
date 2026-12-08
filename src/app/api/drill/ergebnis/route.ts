import { after } from "next/server";
import { z } from "zod";
import { checkAccess } from "@/lib/access/session";
import { getDb, isDatabaseConfigured } from "@/lib/db/client";
import { istDrillId } from "@/lib/drills/katalog";
import { speichereDrillRunde } from "@/lib/drills/store";

const bodySchema = z.object({
  drill: z.string(),
  punkte: z.array(z.number().min(0).max(100)).min(1).max(20),
});

/** Merkt sich eine abgeschlossene Runde für Empfehlungen und Report – nur bei persönlichen Codes. */
export async function POST(request: Request) {
  const { access, denied } = await checkAccess(request);
  if (denied) return denied;
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success || !istDrillId(parsed.data.drill)) {
    return Response.json({ error: "Ungültige Anfrage." }, { status: 400 });
  }
  if (access.role === "nutzer" && isDatabaseConfigured()) {
    const { drill, punkte } = parsed.data;
    const schnitt = punkte.reduce((a, b) => a + b, 0) / punkte.length;
    after(async () => {
      try {
        await speichereDrillRunde(getDb(), access.codeId, drill, schnitt, punkte.length);
      } catch (err) {
        console.error("Drill-Runde konnte nicht gespeichert werden", err);
      }
    });
  }
  return Response.json({ ok: true });
}
