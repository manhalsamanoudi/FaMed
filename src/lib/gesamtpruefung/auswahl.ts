import type { Case, StationType } from "@/lib/cases/schema";

/** Die fünf Aufgaben der Prüfung – zwei davon Patientenvorstellungen. */
export const GESAMTPRUEFUNG_AUFGABEN: StationType[] = [
  "anamnese",
  "aufklaerung",
  "vorstellung",
  "vorstellung",
  "arztbrief",
];

/** Kann der Fall in der Gesamtprüfung laufen? Gespräche brauchen eine Rolle, der Brief eine Aufnahme. */
function spielbar(c: Case): boolean {
  return c.stationType === "arztbrief" ? Boolean(c.arztbrief?.audioSrc) : Boolean(c.actorCard);
}

/**
 * Reihenfolge: Anamnese, Aufklärung und der Block aus beiden Patientenvorstellungen zufällig gemischt –
 * die zwei Patientenvorstellungen kommen immer direkt hintereinander, der Arztbrief immer zuletzt.
 * Mit `nichtZuerst` beginnt die Prüfung nicht mit derselben Situation wie beim letzten Mal.
 */
export function mischeReihenfolge(zufall: () => number = Math.random, nichtZuerst?: StationType): StationType[] {
  const bloecke: StationType[][] = [];
  for (const s of GESAMTPRUEFUNG_AUFGABEN) {
    if (s === "arztbrief") continue;
    const block = bloecke.find((b) => b[0] === s);
    if (block) block.push(s);
    else bloecke.push([s]);
  }
  for (let i = bloecke.length - 1; i > 0; i--) {
    const j = Math.min(i, Math.floor(zufall() * (i + 1)));
    [bloecke[i], bloecke[j]] = [bloecke[j], bloecke[i]];
  }
  if (nichtZuerst && bloecke[0][0] === nichtZuerst) {
    const k = bloecke.findIndex((b) => b[0] !== nichtZuerst);
    if (k > 0) [bloecke[0], bloecke[k]] = [bloecke[k], bloecke[0]];
  }
  return [...bloecke.flat(), "arztbrief"];
}

/**
 * Wählt für jede Aufgabe einen Fall: zufällig unter den Fällen, die die Person am seltensten geübt hat –
 * so kommt möglichst ein unbekannter Fall, wie in der echten Prüfung. Kein Fall kommt doppelt
 * (wichtig für die zwei Patientenvorstellungen).
 */
export function waehleFaelle(
  faelle: Case[],
  reihenfolge: StationType[],
  geuebt: ReadonlyMap<string, number>,
  zufall: () => number = Math.random,
): Case[] {
  const vergeben = new Set<string>();
  return reihenfolge.map((station) => {
    const kandidaten = faelle.filter((c) => c.stationType === station && spielbar(c) && !vergeben.has(c.id));
    if (kandidaten.length === 0) throw new Error(`Keine Fälle für ${station}.`);
    const wenigste = Math.min(...kandidaten.map((c) => geuebt.get(c.id) ?? 0));
    const pool = kandidaten.filter((c) => (geuebt.get(c.id) ?? 0) === wenigste);
    const fall = pool[Math.min(pool.length - 1, Math.floor(zufall() * pool.length))];
    vergeben.add(fall.id);
    return fall;
  });
}
