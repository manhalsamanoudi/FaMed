import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { listCasesByStation } from "@/content/cases";
import { STATIONS, stationTypeSchema, type StationType } from "@/lib/cases/schema";
import { Breadcrumb } from "@/components/breadcrumb";
import { IconClock } from "@/components/icons";
import { KopfFlaeche } from "@/components/kopf-flaeche";
import { PfeilKreis, faelleText } from "@/components/seiten/stationen-raster";
import { Reveal } from "@/components/reveal";
import { STATION_ICON, STATION_TONE } from "@/components/station-icon";

export async function generateStaticParams() {
  return stationTypeSchema.options.map((typ) => ({ typ }));
}

export async function generateMetadata({ params }: PageProps<"/station/[typ]">) {
  const parsed = stationTypeSchema.safeParse((await params).typ);
  return { title: parsed.success ? STATIONS[parsed.data].label : "Seite nicht gefunden" };
}

export default function StationPage({ params }: PageProps<"/station/[typ]">) {
  return (
    <Suspense fallback={<p className="p-6 text-muted">Lade …</p>}>
      {params.then(({ typ }) => (
        <StationListe typ={typ} />
      ))}
    </Suspense>
  );
}

function StationListe({ typ }: { typ: string }) {
  const parsed = stationTypeSchema.safeParse(typ);
  if (!parsed.success) notFound();
  const station: StationType = parsed.data;
  const s = STATIONS[station];
  const faelle = listCasesByStation(station);
  const Icon = STATION_ICON[station];

  const tone = STATION_TONE[station];

  return (
    <main className={`${tone} flex-1`}>
      <KopfFlaeche>
        <div className="mx-auto w-full max-w-6xl px-4 pb-10 pt-6">
          <Breadcrumb
            teile={[
              { label: "Startseite", href: "/" },
              { label: "Prüfungssituationen", href: "/pruefungssituationen" },
              { label: s.label },
            ]}
          />
          <header className="animate-fade-up mt-6 flex flex-col gap-5 sm:flex-row sm:items-start">
            <span className="icon-tile h-16 w-16 rounded-[20px]">
              <Icon className="h-8 w-8" />
            </span>
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-[var(--tone)]">
                Situation {s.nr} · {s.bereich}
              </p>
              <h1 className="mt-1 text-[32px] font-extrabold leading-10 sm:text-[38px] sm:leading-[46px]">{s.label}</h1>
              <p className="mt-2 max-w-2xl text-[16px] leading-6 text-muted">{s.kurz}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <span className="badge bg-card py-1">
                  <IconClock className="h-3.5 w-3.5 text-muted" />
                  {s.minuten} Minuten
                  {s.vorbereitung > 0 && (
                    <span className="font-normal text-muted">
                      · {s.vorbereitung} Min. Vorbereitung, {s.minuten - s.vorbereitung} Min. Gespräch
                    </span>
                  )}
                </span>
                <span className="badge bg-card py-1">{faelleText(faelle.length)}</span>
              </div>
              <p className="mt-4 flex flex-wrap items-center gap-1.5 text-[13px]">
                <span className="font-semibold">Worauf es ankommt:</span>
                {s.worauf.map((w) => (
                  <span key={w} className="badge border-transparent bg-[var(--tone-soft)] text-[var(--tone)]">
                    {w}
                  </span>
                ))}
              </p>
            </div>
          </header>
        </div>
      </KopfFlaeche>

      <div className="mx-auto w-full max-w-6xl px-4 py-10">
        <h2 className="text-[20px] font-bold">Fall auswählen</h2>
        <ul className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {faelle.map((f, i) => (
            <Reveal as="li" key={f.id} delay={Math.min(i, 8) * 0.04}>
              <Link
                href={`/training/${f.id}`}
                className="card-interactive group flex h-full items-center gap-4 p-4"
              >
                <span className="icon-tile h-12 w-12 text-[16px] font-extrabold tabular-nums transition-transform duration-300 group-hover:scale-110">
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold leading-5">{f.title}</span>
                  <span className="mt-0.5 block truncate text-[13px] text-muted">{f.untertitel}</span>
                </span>
                <PfeilKreis />
              </Link>
            </Reveal>
          ))}
        </ul>
        <p className="mt-6 text-[13px] text-muted">
          {station === "arztbrief"
            ? "Sie hören das Gespräch an und schreiben danach den Arztbrief – 22 Minuten insgesamt."
            : "Tipp: Kopfhörer aufsetzen und das Gespräch selbst beginnen – zum Beispiel mit Begrüßung und Vorstellung."}
        </p>
      </div>
    </main>
  );
}
