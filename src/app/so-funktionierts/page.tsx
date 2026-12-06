import Link from "next/link";
import { STATIONS } from "@/lib/cases/schema";
import {
  IconArrowRight,
  IconChart,
  IconCheck,
  IconClipboard,
  IconClock,
  IconHeadphones,
  IconMic,
} from "@/components/icons";
import { Reveal } from "@/components/reveal";
import { Abschnittstitel, SeitenKopf } from "@/components/seiten/seiten-kopf";
import { REIHENFOLGE } from "@/components/seiten/stationen-raster";
import { STATION_ICON, STATION_TONE } from "@/components/station-icon";

export const metadata = { title: "So funktioniert’s" };

const SCHRITTE = [
  {
    icon: IconClipboard,
    titel: "Aufgabenblatt lesen",
    text: "Kurzbeschreibung, Patienteninformationen und bei der Anamnese ein OPG. Zwei Minuten Vorbereitung – oder direkt starten.",
  },
  {
    icon: IconMic,
    titel: "Gespräch führen",
    text: "Sie sprechen per Mikrofon mit einer KI-Rolle: Patientin, Patient oder Kollegin. Die Rolle reagiert natürlich und stellt Rückfragen.",
  },
  {
    icon: IconChart,
    titel: "Auswertung erhalten",
    text: "Punkte nach den vier Kriterienclustern, Checkliste, Fehlerliste und bessere Formulierungen – direkt nach dem Gespräch.",
  },
];

const VOR_DEM_START = [
  "Kopfhörer mit Mikrofon aufsetzen",
  "Mikrofon im Browser erlauben, wenn danach gefragt wird",
  "Ruhigen Raum wählen, damit Sie gut verstanden werden",
  "Das Gespräch selbst beginnen – mit Begrüßung und Vorstellung",
];

export default function SoFunktioniertsSeite() {
  return (
    <main className="flex-1">
      <SeitenKopf eyebrow="So funktioniert’s" icon={IconHeadphones} titel="In drei Schritten zum Prüfungsgefühl">
        Jede Übung läuft ab wie in der echten Prüfung: Aufgabenblatt, feste Zeit, Gespräch per Mikrofon – und danach
        sofort eine Rückmeldung.
      </SeitenKopf>

      <div className="mx-auto w-full max-w-6xl space-y-16 px-4 py-12">
        {/* Drei Schritte */}
        <section>
          <Abschnittstitel titel="Eine Übung in drei Schritten" />
          <ol className="relative mt-10 grid gap-8 md:grid-cols-3 md:gap-5">
            <svg
              className="pointer-events-none absolute left-[16%] top-[38px] hidden h-2 w-[68%] md:block"
              preserveAspectRatio="none"
              viewBox="0 0 100 2"
              aria-hidden
            >
              <line
                x1="0"
                y1="1"
                x2="100"
                y2="1"
                stroke="var(--border-strong)"
                strokeWidth="2"
                strokeDasharray="6 6"
                vectorEffect="non-scaling-stroke"
                className="animate-dash"
              />
            </svg>
            {SCHRITTE.map((s, i) => (
              <Reveal as="li" key={s.titel} delay={i * 0.12} className="relative text-center">
                <span className="relative mx-auto flex h-[76px] w-[76px] items-center justify-center rounded-[22px] border border-border bg-card shadow-[var(--shadow-4)]">
                  <s.icon className="h-8 w-8 text-accent-text" />
                  <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-accent text-[13px] font-bold text-accent-foreground shadow-[var(--shadow-accent)]">
                    {i + 1}
                  </span>
                </span>
                <h3 className="mt-5 text-[18px] font-bold">{s.titel}</h3>
                <p className="mx-auto mt-2 max-w-xs text-[14px] leading-6 text-muted">{s.text}</p>
              </Reveal>
            ))}
          </ol>
        </section>

        {/* Ablauf der Prüfung */}
        <section className="grid gap-8 lg:grid-cols-[1fr_1.3fr]">
          <Abschnittstitel
            titel="Ablauf der echten Prüfung"
            text="Sie sprechen am Computer mit Schauspieler:innen; die Gespräche werden aufgezeichnet und später bewertet. Die schriftliche Station kommt immer zum Schluss."
          />
          <ol className="relative space-y-3 before:absolute before:bottom-6 before:left-[27px] before:top-6 before:w-px before:bg-border-strong">
            {REIHENFOLGE.map((typ, i) => {
              const s = STATIONS[typ];
              const Icon = STATION_ICON[typ];
              return (
                <Reveal as="li" key={typ} delay={i * 0.08} className={`${STATION_TONE[typ]} relative`}>
                  <div className="card flex items-center gap-4 p-4">
                    <span className="icon-tile relative h-14 w-14">
                      <Icon className="h-6 w-6" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[12px] font-semibold text-[var(--tone)]">
                        Situation {s.nr} · {s.bereich}
                      </p>
                      <p className="text-[16px] font-bold">{s.label}</p>
                    </div>
                    <span className="badge shrink-0">
                      <IconClock className="h-3.5 w-3.5 text-muted" />
                      {s.minuten} Min.
                    </span>
                  </div>
                </Reveal>
              );
            })}
          </ol>
        </section>

        {/* Vor dem Start */}
        <section className="card relative overflow-hidden p-6 sm:p-8">
          <span className="blob -right-10 -top-16 h-56 w-56" style={{ background: "var(--glow-2)" }} />
          <div className="relative grid gap-8 md:grid-cols-[1fr_1.2fr] md:items-center">
            <div>
              <h2 className="text-[22px] font-bold leading-8 sm:text-[26px]">Vor dem Start</h2>
              <p className="mt-1.5 text-[15px] leading-6 text-muted">
                Vier Dinge, dann kann es losgehen. Die Vorbereitungszeit können Sie nutzen oder überspringen.
              </p>
              <Link href="/pruefungssituationen" className="btn btn-primary btn-lg group mt-6">
                Situation auswählen
                <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2">
              {VOR_DEM_START.map((t) => (
                <li key={t} className="flex items-start gap-3 rounded-[12px] border border-border bg-subtle p-3.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-2-soft text-accent-2">
                    <IconCheck className="h-4 w-4" />
                  </span>
                  <span className="text-[14px] leading-5">{t}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </main>
  );
}
