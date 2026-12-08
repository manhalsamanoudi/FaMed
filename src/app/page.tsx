import Link from "next/link";
import { listCases } from "@/content/cases";
import { STATIONS } from "@/lib/cases/schema";
import { cssVars } from "@/lib/css-vars";
import { PASS_THRESHOLD } from "@/lib/evaluation/schema";
import { CountUp } from "@/components/count-up";
import { HeroVisual, ZiehHinweis } from "@/components/hero-visual";
import {
  IconArrowRight,
  IconChart,
  IconCheck,
  IconClipboard,
  IconClock,
  IconHeadphones,
  IconShield,
  IconTarget,
} from "@/components/icons";
import { Reveal } from "@/components/reveal";
import { Abschnittstitel } from "@/components/seiten/seiten-kopf";
import { DrillsKarte } from "@/components/seiten/drills-karte";
import { GesamtpruefungKarte } from "@/components/seiten/gesamtpruefung-karte";
import { Schnellstart } from "@/components/seiten/stationen-raster";

const MEHR = [
  {
    href: "/so-funktionierts",
    icon: IconHeadphones,
    titel: "So funktioniert’s",
    text: "Ablauf einer Übung, Ablauf der echten Prüfung und was Sie vor dem Start brauchen.",
  },
  {
    href: "/bewertung",
    icon: IconChart,
    titel: "Bewertung",
    text: "Die vier Kriteriencluster, die 60-%-Grenze und was Ihre Auswertung enthält.",
  },
];

export default function Home() {

  return (
    <main className="flex-1">
      {/* Einstieg – beschnitten, weil die Illustration über den Rand schweben darf */}
      <section className="relative overflow-x-clip">
        <div className="bg-dots pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_20%,transparent_70%)]" />
        <div className="relative mx-auto grid w-full max-w-6xl items-center gap-10 px-4 pb-12 pt-10 sm:pt-14 lg:grid-cols-[1.05fr_1fr] lg:gap-6">
          <div>
            <h1
className="animate-fade-up text-[38px] font-extrabold leading-[1.08] sm:text-[52px]">
              Werden Sie <span className="text-gradient">fit</span> für die FaMed Zahnmedizin.
            </h1>
            <p
              className="animate-fade-up mt-5 max-w-xl text-[17px] leading-7 text-muted"
              style={cssVars({ delay: "0.08s" })}
            >
              Üben Sie alle vier Prüfungssituationen wie am Prüfungstag – mit Aufgabenblatt, echter Zeitvorgabe und
              KI-Gesprächspartnern, mit denen Sie per Mikrofon sprechen.
            </p>
            <div
              className="animate-fade-up mt-8 flex flex-wrap items-center gap-3"
              style={cssVars({ delay: "0.16s" })}
            >
              <Link href="/pruefungssituationen" className="btn btn-primary btn-lg group">
                Training starten
                <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link href="/so-funktionierts" className="btn btn-secondary btn-lg">
                So funktioniert’s
              </Link>
            </div>
            <ul
              className="animate-fade-up mt-8 grid gap-2.5 text-[14px] sm:grid-cols-3 sm:gap-4"
              style={cssVars({ delay: "0.24s" })}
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

          <div className="animate-fade-up" style={cssVars({ delay: "0.2s" })}>
            <HeroVisual />
            <ZiehHinweis />
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-6xl space-y-14 px-4 pb-20">
        {/* Eckdaten */}
        <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { wert: 4, suffix: "", label: "Prüfungssituationen", icon: IconTarget },
            { wert: listCases().length, suffix: "", label: "Übungsfälle", icon: IconClipboard },
            { wert: STATIONS.anamnese.minuten, suffix: " Min.", label: "je mündliche Situation", icon: IconClock },
            { wert: PASS_THRESHOLD, suffix: " %", label: "zum Bestehen", icon: IconShield },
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

        {/* Direkt üben */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <Abschnittstitel titel="Direkt üben" text="Wählen Sie eine Prüfungssituation." />
            <Link href="/pruefungssituationen" className="link flex items-center gap-1 font-semibold">
              Alle Details
              <IconArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-5">
            <Schnellstart />
          </div>
          <div className="mt-4">
            <GesamtpruefungKarte />
          </div>
          <div className="mt-4">
            <DrillsKarte />
          </div>
        </section>

        {/* Weiterlesen */}
        <section className="grid gap-4 md:grid-cols-2">
          {MEHR.map((m, i) => (
            <Reveal key={m.href} delay={i * 0.08}>
              <Link href={m.href} className="card-interactive group flex h-full items-center gap-5 p-6">
                <span className="icon-tile h-14 w-14 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
                  <m.icon className="h-7 w-7" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[18px] font-bold">{m.titel}</span>
                  <span className="mt-1 block text-[14px] leading-6 text-muted">{m.text}</span>
                </span>
                <IconArrowRight className="h-5 w-5 shrink-0 text-muted transition-transform group-hover:translate-x-1 group-hover:text-accent-text" />
              </Link>
            </Reveal>
          ))}
        </section>
      </div>
    </main>
  );
}
