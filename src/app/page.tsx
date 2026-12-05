import Link from "next/link";
import { listCasesByStation } from "@/content/cases";
import { STATIONS, type StationType } from "@/lib/cases/schema";
import { IconChevronRight, IconClock } from "@/components/icons";
import { STATION_ICON } from "@/components/station-icon";

const REIHENFOLGE: StationType[] = ["anamnese", "aufklaerung", "vorstellung", "arztbrief"];

const ECKDATEN = [
  ["4", "Prüfungssituationen"],
  ["11 Min.", "je mündliche Situation"],
  ["22 Min.", "schriftliche Station"],
  ["60 %", "Bestehensgrenze je Station"],
] as const;

export default function Home() {
  return (
    <main className="flex-1">
      <section className="border-b border-border bg-card">
        <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-10">
          <h1 className="max-w-3xl text-[28px] font-semibold leading-9 sm:text-[32px] sm:leading-10">
            Prüfungstraining für die Fachsprachenprüfung Zahnmedizin
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-6 text-muted">
            Üben Sie alle vier Prüfungssituationen wie am Prüfungstag: mit Aufgabenblatt, Zeitvorgabe und einem
            KI-Gesprächspartner, mit dem Sie per Mikrofon sprechen. Danach erhalten Sie eine Auswertung nach den
            Bewertungskriterien der FaMed.
          </p>
          <dl className="mt-6 grid grid-cols-2 gap-y-4 sm:flex sm:flex-wrap sm:divide-x sm:divide-border">
            {ECKDATEN.map(([wert, label]) => (
              <div key={label} className="pr-6 sm:px-6 sm:first:pl-0">
                <dd className="text-xl font-semibold leading-7 tabular-nums">{wert}</dd>
                <dt className="label-caption">{label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="mx-auto w-full max-w-6xl px-4 py-8">
        <section aria-labelledby="stationen">
          <h2 id="stationen" className="text-xl font-semibold leading-7">
            Prüfungssituationen
          </h2>
          <ol className="mt-4 grid gap-4 md:grid-cols-2">
            {REIHENFOLGE.map((typ) => {
              const s = STATIONS[typ];
              const anzahl = listCasesByStation(typ).length;
              const Icon = STATION_ICON[typ];
              return (
                <li key={typ}>
                  <Link href={`/station/${typ}`} className="card-interactive group flex h-full flex-col p-5">
                    <div className="flex items-start gap-4">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] bg-accent-soft text-accent-text">
                        <Icon className="h-6 w-6" />
                      </span>
                      <div className="min-w-0">
                        <p className="label-caption">
                          Situation {s.nr} · {s.bereich}
                        </p>
                        <h3 className="text-[20px] font-semibold leading-7">{s.label}</h3>
                      </div>
                    </div>
                    <p className="mt-3 leading-5">{s.kurz}</p>
                    <p className="mt-2 text-muted">
                      <span className="font-semibold text-foreground">Worauf es ankommt:</span> {s.worauf.join(" · ")}
                    </p>
                    <div className="mt-auto pt-4">
                      <div className="flex items-center justify-between border-t border-border pt-3">
                        <span className="flex items-center gap-1.5 text-muted">
                          <IconClock className="h-4 w-4" />
                          {s.minuten} Minuten · {anzahl} {anzahl === 1 ? "Fall" : "Fälle"}
                        </span>
                        <span className="flex items-center gap-1 font-semibold text-accent-text group-hover:underline">
                          Öffnen
                          <IconChevronRight className="h-4 w-4" />
                        </span>
                      </div>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>

        <section className="card mt-8 grid gap-6 p-5 md:grid-cols-3 md:divide-x md:divide-border">
          <div>
            <h2 className="text-base font-semibold">So läuft die Prüfung ab</h2>
            <p className="mt-2 text-muted">
              Die FaMed Zahnmedizin besteht aus zwei mündlichen Stationen mit je zwei Situationen und einer schriftlichen
              Station. Sie sprechen am Computer mit Schauspieler:innen; die Gespräche werden aufgezeichnet und später
              bewertet. Die schriftliche Station kommt immer zum Schluss.
            </p>
          </div>
          <div className="md:pl-6">
            <h2 className="text-base font-semibold">Worauf bewertet wird</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-muted marker:text-border-strong">
              <li>Angemessenheit der Textsorte</li>
              <li>Gesprächsführung und Adressatenbezug</li>
              <li>Strukturelle Korrektheit (Grammatik, Wortschatz, Aussprache)</li>
              <li>Gesamteindruck auf C1-Niveau</li>
            </ul>
          </div>
          <div className="md:pl-6">
            <h2 className="text-base font-semibold">So üben Sie hier</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-muted marker:text-border-strong">
              <li>Kopfhörer aufsetzen, Mikrofon erlauben</li>
              <li>Aufgabenblatt lesen, Gespräch selbst beginnen</li>
              <li>Nach dem Gespräch: Auswertung mit Fehlern und Beispielformulierungen</li>
            </ul>
          </div>
        </section>
      </div>
    </main>
  );
}
