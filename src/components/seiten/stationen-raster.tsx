import Link from "next/link";
import { listCasesByStation } from "@/content/cases";
import { STATIONS, stationTypeSchema } from "@/lib/cases/schema";
import { IconArrowRight, IconClock } from "../icons";
import { Reveal } from "../reveal";
import { STATION_ICON, STATION_TONE } from "../station-icon";

/** Reihenfolge wie in der Prüfung (= Reihenfolge im Schema). */
export const REIHENFOLGE = stationTypeSchema.options;

export const faelleText = (n: number) => `${n} ${n === 1 ? "Fall" : "Fälle"}`;

/** Runder Pfeil auf Karten; färbt sich beim Überfahren im Ton der Karte. */
export function PfeilKreis() {
  return (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-subtle text-muted transition-all duration-300 group-hover:bg-[var(--tone)] group-hover:text-white">
      <IconArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
    </span>
  );
}

/** Große Karten der vier Prüfungssituationen mit Beschreibung und Schwerpunkten. */
export function StationenRaster() {
  return (
    <ol className="grid grid-cols-1 gap-5 md:grid-cols-2">
      {REIHENFOLGE.map((typ, i) => {
        const s = STATIONS[typ];
        const anzahl = listCasesByStation(typ).length;
        const Icon = STATION_ICON[typ];
        return (
          <Reveal as="li" key={typ} delay={i * 0.08}>
            <Link
              href={`/station/${typ}`}
              className={`card-interactive ${STATION_TONE[typ]} group relative flex h-full flex-col overflow-hidden p-6`}
            >
              <Icon className="pointer-events-none absolute -right-6 -top-6 h-36 w-36 text-[var(--tone)] opacity-[0.06] transition-transform duration-500 group-hover:-rotate-12 group-hover:scale-110" />
              <div className="flex items-center gap-4">
                <span className="icon-tile h-12 w-12 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
                  <Icon className="h-6 w-6" />
                </span>
                <div className="min-w-0">
                  <p className="text-[12px] font-semibold text-[var(--tone)]">
                    Situation {s.nr} · {s.bereich}
                  </p>
                  <h3 className="text-[21px] font-bold leading-7">{s.label}</h3>
                </div>
              </div>
              <p className="mt-4 text-[15px] leading-6">{s.kurz}</p>
              <p className="mt-4 text-[12px] font-semibold text-muted">Worauf es ankommt</p>
              <ul className="mt-1.5 flex flex-wrap gap-1.5">
                {s.worauf.map((w) => (
                  <li key={w} className="badge font-medium text-muted">
                    {w}
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-6">
                <div className="flex items-center justify-between border-t border-border pt-4">
                  <span className="flex items-center gap-1.5 text-muted">
                    <IconClock className="h-4 w-4" />
                    {s.minuten} Minuten · {faelleText(anzahl)}
                  </span>
                  <span className="flex items-center gap-1.5 rounded-full bg-[var(--tone-soft)] px-3 py-1.5 text-[13px] font-semibold text-[var(--tone)] transition-all duration-300 group-hover:gap-2.5">
                    Fälle ansehen
                    <IconArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </div>
            </Link>
          </Reveal>
        );
      })}
    </ol>
  );
}

/** Kompakte Kacheln für den Schnelleinstieg auf der Startseite. */
export function Schnellstart() {
  return (
    <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {REIHENFOLGE.map((typ, i) => {
        const s = STATIONS[typ];
        const anzahl = listCasesByStation(typ).length;
        const Icon = STATION_ICON[typ];
        return (
          <Reveal as="li" key={typ} delay={i * 0.06}>
            <Link
              href={`/station/${typ}`}
              className={`card-interactive ${STATION_TONE[typ]} group flex h-full flex-col p-5`}
            >
              <div className="flex items-center justify-between">
                <span className="icon-tile h-11 w-11 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
                  <Icon className="h-5 w-5" />
                </span>
                <PfeilKreis />
              </div>
              <p className="mt-4 text-[12px] font-semibold text-[var(--tone)]">Situation {s.nr}</p>
              <h3 className="text-[17px] font-bold leading-6">{s.label}</h3>
              <p className="mt-1 text-[13px] text-muted">
                {s.minuten} Min. · {faelleText(anzahl)}
              </p>
            </Link>
          </Reveal>
        );
      })}
    </ol>
  );
}
