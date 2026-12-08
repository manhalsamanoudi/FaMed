import Link from "next/link";
import { empfehleDrills, signalAusBewertung } from "@/lib/drills/empfehlung";
import { DRILL_KATALOG } from "@/lib/drills/katalog";
import type { EvaluateResponse } from "@/lib/evaluation/schema";
import { IconArrowRight, IconTarget } from "../icons";
import { DrillIcon, dauerText, gruppenTon } from "./drill-teile";

/** Unter jeder Auswertung: die Drills, die genau die angemerkten Schwächen trainieren. */
export function PassendeDrills({ result }: { result: EvaluateResponse }) {
  const empfehlungen = empfehleDrills([signalAusBewertung(result)]);
  if (!empfehlungen.length) return null;
  return (
    <div className="card p-5">
      <h3 className="flex items-center gap-2 text-base font-semibold">
        <IconTarget className="h-5 w-5 text-accent-text" /> Passende Drills
      </h3>
      <p className="mt-1 text-sm text-muted">Kurze Übungen zu genau dem, was in dieser Auswertung angemerkt wurde.</p>
      <ul className="mt-4 grid gap-3 md:grid-cols-3">
        {empfehlungen.map((e) => {
          const d = DRILL_KATALOG[e.drill];
          return (
            <li key={e.drill} className={gruppenTon(d.gruppe)}>
              <Link
                href={`/drills/${d.id}`}
                className="group flex h-full items-start gap-3 rounded-[12px] border border-border p-3 transition-colors hover:bg-subtle"
              >
                <span className="icon-tile h-9 w-9">
                  <DrillIcon gruppe={d.gruppe} className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">{d.titel}</span>
                  <span className="block text-[12px] text-muted">
                    {e.grund.replace(/: in Ihrer Auswertung angemerkt$/, "")} · {dauerText(d)}
                  </span>
                </span>
                <IconArrowRight className="mt-1 h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-1" />
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
