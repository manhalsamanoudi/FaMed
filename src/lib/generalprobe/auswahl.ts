import type { Case, StationType } from "@/lib/cases/schema";

/** Reihenfolge der Generalprobe – wie am Prüfungstag. */
export const GENERALPROBE_STATIONEN: StationType[] = ["anamnese", "aufklaerung", "vorstellung", "arztbrief"];

/** Kann der Fall in der Generalprobe laufen? Gespräche brauchen eine Rolle, der Brief eine Aufnahme. */
function spielbar(c: Case): boolean {
  return c.stationType === "arztbrief" ? Boolean(c.arztbrief?.audioSrc) : Boolean(c.actorCard);
}

/**
 * Wählt je Station einen Fall: zufällig unter den Fällen, die die Person am seltensten geübt hat –
 * so kommt in der Generalprobe möglichst ein unbekannter Fall, wie in der echten Prüfung.
 */
export function waehleFaelle(
  faelle: Case[],
  geuebt: ReadonlyMap<string, number>,
  zufall: () => number = Math.random,
): Case[] {
  return GENERALPROBE_STATIONEN.map((station) => {
    const kandidaten = faelle.filter((c) => c.stationType === station && spielbar(c));
    if (kandidaten.length === 0) throw new Error(`Keine Fälle für ${station}.`);
    const wenigste = Math.min(...kandidaten.map((c) => geuebt.get(c.id) ?? 0));
    const pool = kandidaten.filter((c) => (geuebt.get(c.id) ?? 0) === wenigste);
    return pool[Math.min(pool.length - 1, Math.floor(zufall() * pool.length))];
  });
}
