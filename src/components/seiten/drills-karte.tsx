import Link from "next/link";
import { DRILL_IDS } from "@/lib/drills/katalog";
import { IconArrowRight, IconSparkle } from "../icons";

/** Hinweis auf die Trainings-Drills: Teilfertigkeiten in kurzen Runden. */
export function DrillsKarte() {
  return (
    <Link
      href="/drills"
      className="card-interactive group flex flex-col gap-4 p-6 sm:flex-row sm:items-center"
    >
      <span className="icon-tile h-14 w-14 shrink-0 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
        <IconSparkle className="h-7 w-7" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[18px] font-bold">Trainings-Drills: in wenigen Minuten gezielt üben</span>
        <span className="mt-1 block text-[14px] leading-6 text-muted">
          {DRILL_IDS.length} kurze Übungen zu allen Prüfungsteilen – Zahnangaben, Konjunktiv, Risiken erklären,
          Arztbrief-Sätze und mehr. Antwort sprechen oder schreiben, sofort Rückmeldung mit Musterantwort.
        </span>
      </span>
      <span className="btn btn-secondary shrink-0">
        Zu den Drills
        <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </span>
    </Link>
  );
}
