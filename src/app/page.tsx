import Link from "next/link";
import { listCasesByStation } from "@/content/cases";
import { STATIONS, type StationType } from "@/lib/cases/schema";
import { CountUp } from "@/components/count-up";
import { HeroVisual, ZiehHinweis } from "@/components/hero-visual";
import {
  IconArrowRight,
  IconChart,
  IconCheck,
  IconCheckCircle,
  IconClipboard,
  IconClock,
  IconHeadphones,
  IconMic,
  IconShield,
  IconSparkle,
  IconTarget,
} from "@/components/icons";
import { Reveal } from "@/components/reveal";
import { STATION_ICON, STATION_TONE } from "@/components/station-icon";

const REIHENFOLGE: StationType[] = ["anamnese", "aufklaerung", "vorstellung", "arztbrief"];

const SCHRITTE = [
  {
    icon: IconClipboard,
    titel: "Aufgabenblatt lesen",
    text: "Wie am Prüfungstag: Kurzbeschreibung, Patienteninformationen und bei der Anamnese ein OPG. Zwei Minuten Vorbereitung – oder direkt starten.",
  },
  {
    icon: IconMic,
    titel: "Gespräch führen",
    text: "Sie sprechen per Mikrofon mit einer KI-Patientin, einem KI-Patienten oder einer Kollegin. Die Rolle reagiert natürlich und stellt Rückfragen.",
  },
  {
    icon: IconChart,
    titel: "Auswertung erhalten",
    text: "Punkte nach den vier Kriterienclustern, Checkliste, Fehlerliste und bessere Formulierungen – sofort nach dem Gespräch.",
  },
];

const KRITERIEN = [
  { label: "Angemessenheit der Textsorte", wert: 78 },
  { label: "Gesprächsführung und Adressatenbezug", wert: 84 },
  { label: "Strukturelle Korrektheit", wert: 69 },
  { label: "Gesamteindruck auf C1-Niveau", wert: 81 },
];

export default function Home() {
  const anzahlFaelle = REIHENFOLGE.reduce((n, typ) => n + listCasesByStation(typ).length, 0);

  return (
    <main className="flex-1 overflow-x-clip">
      {/* Hero */}
      <section className="relative">
        <div className="bg-dots pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_20%,transparent_70%)]" />
        <div className="relative mx-auto grid w-full max-w-6xl items-center gap-10 px-4 pb-14 pt-10 sm:pt-14 lg:grid-cols-[1.05fr_1fr] lg:gap-6 lg:pb-20">
          <div>
            <p
              className="animate-fade-up badge gap-2 border-border bg-card py-1 pl-1.5 shadow-[var(--shadow-2)]"
              style={{ "--delay": "0s" } as React.CSSProperties}
            >
              <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] text-accent-foreground">Neu</span>
              Alle Anamnesefälle mit OPG wie in der Prüfung
            </p>
            <h1
              className="animate-fade-up mt-5 text-[38px] font-extrabold leading-[1.08] sm:text-[52px]"
              style={{ "--delay": "0.08s" } as React.CSSProperties}
            >
              Werden Sie <span className="text-gradient">fit</span> für die FaMed Zahnmedizin.
            </h1>
            <p
              className="animate-fade-up mt-5 max-w-xl text-[17px] leading-7 text-muted"
              style={{ "--delay": "0.16s" } as React.CSSProperties}
            >
              Üben Sie alle vier Prüfungssituationen wie am Prüfungstag – mit Aufgabenblatt, echter Zeitvorgabe und
              KI-Gesprächspartnern, mit denen Sie per Mikrofon sprechen. Danach sehen Sie sofort, wo Sie stehen.
            </p>
            <div
              className="animate-fade-up mt-8 flex flex-wrap items-center gap-3"
              style={{ "--delay": "0.24s" } as React.CSSProperties}
            >
              <Link href="#stationen" className="btn btn-primary btn-lg group">
                Training starten
                <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link href="#ablauf" className="btn btn-secondary btn-lg">
                So funktioniert’s
              </Link>
            </div>
            <ul
              className="animate-fade-up mt-8 grid gap-2.5 text-[14px] sm:grid-cols-3 sm:gap-4"
              style={{ "--delay": "0.32s" } as React.CSSProperties}
            >
              {["Sprechen per Mikrofon", "Echtes Prüfungstiming", "Auswertung nach Kriterien"].map((t) => (
                <li key={t} className="flex items-center gap-2 font-medium">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent-2-soft text-accent-2">
                    <IconCheck className="h-3.5 w-3.5" />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <div className="animate-fade-up" style={{ "--delay": "0.2s" } as React.CSSProperties}>
            <HeroVisual />
            <ZiehHinweis />
          </div>
        </div>
      </section>

      {/* Eckdaten */}
      <section className="mx-auto w-full max-w-6xl px-4">
        <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { wert: 4, suffix: "", label: "Prüfungssituationen", icon: IconTarget },
            { wert: anzahlFaelle, suffix: "", label: "Übungsfälle", icon: IconClipboard },
            { wert: 11, suffix: " Min.", label: "je mündliche Situation", icon: IconClock },
            { wert: 60, suffix: " %", label: "Bestehensgrenze je Station", icon: IconShield },
          ].map((e, i) => (
            <Reveal key={e.label} delay={i * 0.06} className="card flex items-center gap-4 p-4 sm:p-5">
              <span className="icon-tile hidden h-11 w-11 sm:flex">
                <e.icon className="h-5 w-5" />
              </span>
              <div className="flex flex-col-reverse">
                <dt className="text-[13px] text-muted">{e.label}</dt>
                <dd className="text-[26px] font-extrabold leading-8">
                  <CountUp value={e.wert} suffix={e.suffix} />
                </dd>
              </div>
            </Reveal>
          ))}
        </dl>
      </section>

      {/* Prüfungssituationen */}
      <section id="stationen" className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 pt-20">
        <Reveal className="max-w-2xl">
          <p className="eyebrow">
            <IconSparkle className="h-4 w-4" /> Prüfungssituationen
          </p>
          <h2 className="mt-2 text-[30px] font-extrabold leading-9 sm:text-[36px] sm:leading-[44px]">
            Alles, was in der Prüfung drankommt
          </h2>
          <p className="mt-3 text-[16px] leading-6 text-muted">
            Zwei mündliche Stationen mit je zwei Situationen und zum Schluss die schriftliche Station. Wählen Sie eine
            Situation und üben Sie Fall für Fall.
          </p>
        </Reveal>

        <ol className="mt-10 grid gap-5 md:grid-cols-2">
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
                    <span className="icon-tile h-12 w-12 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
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
                  <ul className="mt-4 flex flex-wrap gap-1.5">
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
                        {s.minuten} Minuten · {anzahl} {anzahl === 1 ? "Fall" : "Fälle"}
                      </span>
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--tone-soft)] text-[var(--tone)] transition-all duration-300 group-hover:w-24 group-hover:gap-1.5">
                        <span className="hidden text-[13px] font-semibold group-hover:inline">Öffnen</span>
                        <IconArrowRight className="h-4 w-4" />
                      </span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </ol>
      </section>

      {/* Ablauf */}
      <section id="ablauf" className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 pt-24">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="eyebrow justify-center">
            <IconHeadphones className="h-4 w-4" /> So funktioniert’s
          </p>
          <h2 className="mt-2 text-[30px] font-extrabold leading-9 sm:text-[36px] sm:leading-[44px]">
            In drei Schritten zum Prüfungsgefühl
          </h2>
          <p className="mt-3 text-[16px] leading-6 text-muted">
            Kopfhörer aufsetzen, Mikrofon erlauben – und los. Jede Übung läuft ab wie in der echten Prüfung.
          </p>
        </Reveal>

        <ol className="relative mt-12 grid gap-5 md:grid-cols-3">
          <svg
            className="pointer-events-none absolute left-[16%] right-[16%] top-[38px] hidden h-2 w-[68%] md:block"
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

      {/* Bewertung */}
      <section id="bewertung" className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 pt-24">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <Reveal>
            <p className="eyebrow">
              <IconChart className="h-4 w-4" /> Bewertung
            </p>
            <h2 className="mt-2 text-[30px] font-extrabold leading-9 sm:text-[36px] sm:leading-[44px]">
              Bewertet wie in der echten Prüfung
            </h2>
            <p className="mt-3 text-[16px] leading-6 text-muted">
              Die FaMed Zahnmedizin besteht aus zwei mündlichen Stationen mit je zwei Situationen und einer
              schriftlichen Station. Sie sprechen am Computer mit Schauspieler:innen; die Gespräche werden
              aufgezeichnet und später bewertet. Jede Station muss mindestens 60 % erreichen.
            </p>
            <ul className="mt-6 space-y-3">
              {[
                "Vier Kriteriencluster mit Punktzahl je Station",
                "Checkliste: Was wurde erfragt, was fehlt?",
                "Fehlerliste mit Korrektur und Beispielformulierungen",
                "Laiensprache-Check und Faktenfehler",
              ].map((t) => (
                <li key={t} className="flex items-start gap-3">
                  <IconCheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-accent-2" />
                  <span className="text-[15px]">{t}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.1} className="relative">
            <span className="blob -right-6 top-6 h-48 w-48" style={{ background: "var(--glow-2)" }} />
            <div className="card relative p-6 shadow-[var(--shadow-8)]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[12px] text-muted">Beispielauswertung · Anamnesegespräch</p>
                  <p className="text-[20px] font-bold">78 % – bestanden</p>
                </div>
                <span className="badge border-transparent bg-success-soft text-success">
                  <IconCheck className="h-3.5 w-3.5" /> Bestanden
                </span>
              </div>
              <ul className="mt-6 space-y-4">
                {KRITERIEN.map((k, i) => (
                  <li key={k.label}>
                    <div className="mb-1.5 flex items-center justify-between text-[13px]">
                      <span className="font-medium">{k.label}</span>
                      <span className="font-semibold tabular-nums text-muted">{k.wert} %</span>
                    </div>
                    <div className="meter h-2">
                      <div
                        className="grow-bar h-full rounded-full bg-[linear-gradient(90deg,var(--accent),var(--accent-2))]"
                        style={{ "--w": `${k.wert}%`, "--delay": `${0.2 + i * 0.12}s` } as React.CSSProperties}
                      />
                    </div>
                  </li>
                ))}
              </ul>
              <div className="msg msg-info mt-6 text-[13px] leading-5">
                <span className="font-semibold">Besser formuliert:</span> „Seit wann haben Sie die Beschwerden?“ statt
                „Wie lange schon Schmerzen?“
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Aufruf */}
      <section className="mx-auto w-full max-w-6xl px-4 pb-20 pt-24">
        <Reveal className="relative overflow-hidden rounded-[28px] bg-[#0b1324] px-6 py-12 text-white sm:px-12 sm:py-14">
          <span className="blob -left-10 -top-16 h-64 w-64" style={{ background: "rgb(37 99 235 / 0.55)" }} />
          <span
            className="blob -bottom-20 right-0 h-72 w-72"
            style={{ background: "rgb(13 148 136 / 0.45)", animationDelay: "-7s" }}
          />
          <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <h2 className="text-[28px] font-extrabold leading-9 sm:text-[34px] sm:leading-[42px]">
                Bereit für Ihren ersten Fall?
              </h2>
              <p className="mt-2 text-[16px] leading-6 text-white/75">
                Starten Sie mit dem Anamnesegespräch – Aufgabenblatt lesen, Mikrofon an, los geht’s.
              </p>
            </div>
            <Link
              href="/station/anamnese"
              className="btn btn-lg group bg-white text-[#0b1324] shadow-[0_10px_30px_-10px_rgb(255_255_255/0.5)] hover:bg-white/90"
            >
              Anamnese üben
              <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </Reveal>
      </section>
    </main>
  );
}
