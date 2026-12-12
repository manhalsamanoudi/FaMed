import { caseSchema, type Case, type StationType } from "@/lib/cases/schema";
import { ANAMNESE_FAELLE } from "./anamnese";
import { ARZTBRIEF_FAELLE } from "./arztbrief";
import { ARZTBRIEF_PRUEFUNG } from "./arztbrief-pruefung";
import { AUFKLAERUNG_FAELLE } from "./aufklaerung";
import { VORSTELLUNG_LISTE } from "./vorstellung-liste";
import { VORSTELLUNG_UNTERLAGEN } from "./vorstellung-unterlagen";

/**
 * Anamnese- und Arztbrief-Fälle heißen in der App nur „Fall 1“, „Fall 2“ … (je Station gezählt) –
 * wie in der Prüfung weiß man vorher nicht, worum es geht. Untertitel ist nur der Name der Person.
 * Die beschreibenden Titel in den Falldateien dienen nur der Pflege.
 */
const NUMMERIERT: StationType[] = ["anamnese", "arztbrief"];

function nummeriere(faelle: Case[]): Case[] {
  const zaehler = new Map<StationType, number>();
  return faelle.map((c) => {
    if (!NUMMERIERT.includes(c.stationType)) return c;
    const nr = (zaehler.get(c.stationType) ?? 0) + 1;
    zaehler.set(c.stationType, nr);
    const name = c.sheet.gespraechspartner.replace(/\s*\([^)]*\)\s*$/, "");
    return { ...c, title: `Fall ${nr}`, untertitel: name };
  });
}

const ALL_CASES: Case[] = nummeriere(
  [
    ...ANAMNESE_FAELLE,
    ...AUFKLAERUNG_FAELLE,
    ...VORSTELLUNG_LISTE,
    ...VORSTELLUNG_UNTERLAGEN,
    ...ARZTBRIEF_FAELLE,
    ...ARZTBRIEF_PRUEFUNG,
  ].map((c) => caseSchema.parse(c)),
);

export function listCases(): Case[] {
  return ALL_CASES;
}

export function listCasesByStation(station: StationType): Case[] {
  return ALL_CASES.filter((c) => c.stationType === station);
}

export function getCase(id: string): Case | undefined {
  return ALL_CASES.find((c) => c.id === id);
}
