import Link from "next/link";
import { IconArrowRight, IconTarget } from "../icons";

/** Hinweis auf die Gesamtprüfung: die ganze Prüfung am Stück. */
export function GesamtpruefungKarte() {
  return (
    <Link
      href="/gesamtpruefung"
      className="card-interactive group flex flex-col gap-4 border-accent/40 bg-gradient-to-r from-accent-soft to-card p-6 sm:flex-row sm:items-center"
    >
      <span className="icon-tile h-14 w-14 shrink-0 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
        <IconTarget className="h-7 w-7" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[18px] font-bold">Gesamtprüfung: die ganze Prüfung am Stück</span>
        <span className="mt-1 block text-[14px] leading-6 text-muted">
          Fünf unbekannte Aufgaben nacheinander, die Gespräche in wechselnder Reihenfolge, der Arztbrief zum Schluss –
          mit echter Zeit und ohne Hilfen. Am Ende ein Prüfungsbericht mit „bestanden“ oder „nicht bestanden“ je
          Aufgabe. Gut eine Stunde.
        </span>
      </span>
      <span className="btn btn-primary shrink-0">
        Gesamtprüfung starten
        <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </span>
    </Link>
  );
}
