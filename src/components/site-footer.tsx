import Link from "next/link";
import { LogoMark, Wordmark } from "./brand";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-card">
      <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-8 md:grid-cols-[1fr_2fr]">
        <div>
          <Link href="/" className="inline-flex items-center gap-2.5">
            <LogoMark className="h-8 w-8" />
            <Wordmark className="text-[17px]" />
          </Link>
          <p className="mt-2 text-[13px] text-muted">Prüfungstraining für die Fachsprachenprüfung Zahnmedizin.</p>
        </div>
        <p className="text-[12px] leading-5 text-muted md:pt-1">
          Unabhängiges Trainingsangebot zur Vorbereitung auf die FaMed Zahnmedizin. Nicht offiziell und nicht verbunden
          mit der digiFORT Gesundheit und Pflege GmbH. Alle Bewertungen sind KI-Schätzungen und keine Prognose für die
          echte Prüfung. Alle Fälle sind erfunden – bitte keine echten Patientendaten verwenden.
        </p>
      </div>
    </footer>
  );
}
