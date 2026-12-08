import { RUNDE_GROESSE, type Drill, type DrillGruppe } from "@/lib/drills/katalog";
import { IconTooth } from "../icons";
import { STATION_ICON, STATION_TONE } from "../station-icon";

export function DrillIcon({ gruppe, className }: { gruppe: DrillGruppe; className?: string }) {
  const Icon = gruppe === "grundlagen" ? IconTooth : STATION_ICON[gruppe];
  return <Icon className={className} />;
}

export function gruppenTon(gruppe: DrillGruppe): string {
  return gruppe === "grundlagen" ? "" : STATION_TONE[gruppe];
}

/** Grobe Dauer einer Runde, inklusive Lesen der Rückmeldung. */
export function dauerText(d: Drill): string {
  const proAufgabe = d.modus === "auswahl" ? 0.4 : d.modus === "schreiben" ? 1.5 : ((d.sekunden ?? 60) * 0.6 + 30) / 60;
  const minuten = Math.max(2, Math.round(proAufgabe * RUNDE_GROESSE));
  return `ca. ${minuten} Min.`;
}

export function modusText(d: Drill): string {
  return d.modus === "sprechen" ? "Antwort sprechen" : d.modus === "schreiben" ? "Antwort schreiben" : "Antwort auswählen";
}
