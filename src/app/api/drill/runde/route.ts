import { z } from "zod";
import { checkAccess } from "@/lib/access/session";
import { oeffentlich, waehleRunde } from "@/lib/drills/aufgaben";
import { istDrillId } from "@/lib/drills/katalog";

const bodySchema = z.object({
  drill: z.string(),
  /** Aufgaben, die dieses Gerät schon hatte – werden nach hinten gestellt */
  bekannt: z.array(z.string().max(200)).max(300).default([]),
});

/** Stellt eine neue Drill-Runde zusammen (ohne Lösungen). */
export async function POST(request: Request) {
  const { denied } = await checkAccess(request);
  if (denied) return denied;
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success || !istDrillId(parsed.data.drill)) {
    return Response.json({ error: "Unbekannter Drill." }, { status: 400 });
  }
  const runde = waehleRunde(parsed.data.drill, new Set(parsed.data.bekannt));
  return Response.json({ aufgaben: runde.map(oeffentlich) });
}
