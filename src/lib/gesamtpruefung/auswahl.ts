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
 * Reihenfolge: die vier Gespräche zufällig gemischt, der Arztbrief immer zuletzt.
 * Mit `nichtZuerst` beginnt die Prüfung nicht mit derselben Situation wie beim letzten Mal.
 */
export function mischeReihenfolge(zufall: () => number = Math.random, nichtZuerst?: StationType): StationType[] {
  const gespraeche = GESAMTPRUEFUNG_AUFGABEN.filter((s) => s !== "arztbrief");
  for (let i = gespraeche.length - 1; i > 0; i--) {
    const j = Math.min(i, Math.floor(zufall() * (i + 1)));
    [gespraeche[i], gespraeche[j]] = [gespraeche[j], gespraeche[i]];
  }
  if (nichtZuerst && gespraeche[0] === nichtZuerst) {
    const k = gespraeche.findIndex((s) => s !== nichtZuerst);
    if (k > 0) [gespraeche[0], gespraeche[k]] = [gespraeche[k], gespraeche[0]];
  }
  return [...gespraeche, "arztbrief"];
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
