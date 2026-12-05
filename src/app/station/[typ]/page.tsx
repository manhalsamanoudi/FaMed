import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { listCasesByStation } from "@/content/cases";
import { STATIONS, stationTypeSchema, type StationType } from "@/lib/cases/schema";
import { Breadcrumb } from "@/components/breadcrumb";
import { IconChevronRight, IconClock } from "@/components/icons";
import { STATION_ICON } from "@/components/station-icon";

export async function generateStaticParams() {
  return stationTypeSchema.options.map((typ) => ({ typ }));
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

  return (
    <main className="flex-1">
      <section className="border-b border-border bg-card">
        <div className="mx-auto w-full max-w-6xl px-4 pb-6 pt-4">
          <Breadcrumb teile={[{ label: "Startseite", href: "/" }, { label: s.label }]} />
          <header className="mt-4 flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[4px] bg-accent-soft text-accent-text">
              <Icon className="h-7 w-7" />
            </span>
            <div>
              <p className="label-caption">
                Situation {s.nr} · {s.bereich}
              </p>
              <h1 className="text-[28px] font-semibold leading-9">{s.label}</h1>
              <p className="mt-1 max-w-2xl text-muted">{s.kurz}</p>
              <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="flex items-center gap-1.5">
                  <IconClock className="h-4 w-4 text-muted" />
                  <span className="font-semibold">{s.minuten} Minuten</span>
                  {s.vorbereitung > 0 && (
                    <span className="text-muted">
                      ({s.vorbereitung} Min. Vorbereitung, {s.minuten - s.vorbereitung} Min. Gespräch)
                    </span>
                  )}
                </span>
                <span className="text-muted">Worauf es ankommt: {s.worauf.join(" · ")}</span>
              </p>
            </div>
          </header>
        </div>
      </section>

      <div className="mx-auto w-full max-w-6xl px-4 py-6">
        <h2 className="text-base font-semibold">
          {faelle.length} {faelle.length === 1 ? "Fall" : "Fälle"}
        </h2>
        <ul className="card mt-3 divide-y divide-border overflow-hidden">
          {faelle.map((f) => (
            <li key={f.id}>
              <Link
                href={`/training/${f.id}`}
                className="group flex items-center gap-4 px-4 py-3 transition-colors hover:bg-subtle focus-visible:-outline-offset-2"
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{f.title}</span>
                  <span className="block text-muted">{f.untertitel}</span>
                </span>
                <span className="hidden items-center gap-1 font-semibold text-accent-text group-hover:underline sm:flex">
                  {station === "arztbrief" ? "Station öffnen" : "Gespräch üben"}
                </span>
                <IconChevronRight className="h-5 w-5 shrink-0 text-muted group-hover:text-accent-text" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
