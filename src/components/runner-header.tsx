import { STATIONS, type StationType } from "@/lib/cases/schema";
import { Breadcrumb } from "./breadcrumb";
import { IconClock } from "./icons";

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

/** Kopfbereich einer Station: Navigationspfad, Titel und Restzeit. */
export function RunnerHeader({
  stationType,
  title,
  remainingSeconds,
  warn,
  zeitLabel = "Verbleibende Zeit",
}: {
  stationType: StationType;
  title: string;
  remainingSeconds: number;
  /** Restzeit rot hervorheben */
  warn: boolean;
  /** z. B. „Vorbereitungszeit“ oder „Gesprächszeit“ */
  zeitLabel?: string;
}) {
  const station = STATIONS[stationType];
  return (
    <section className="border-b border-border bg-card">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-end justify-between gap-4 px-4 pb-5 pt-4">
        <div>
          <Breadcrumb
            teile={[
              { label: "Startseite", href: "/" },
              { label: station.label, href: `/station/${stationType}` },
              { label: title },
            ]}
          />
          <p className="label-caption mt-3">
            Situation {station.nr} · {station.label} · {station.bereich}
          </p>
          <h1 className="text-[24px] font-semibold leading-8">{title}</h1>
        </div>
        <div
          className={`flex items-center gap-3 rounded-[4px] border px-4 py-2 ${
            warn ? "border-danger bg-danger-soft text-danger" : "border-border bg-subtle"
          }`}
          aria-label={zeitLabel}
        >
          <IconClock className={`h-5 w-5 ${warn ? "" : "text-muted"}`} />
          <span>
            <span className="label-caption block">{zeitLabel}</span>
            <span className="block font-mono text-[22px] font-semibold leading-7 tabular-nums">
              {formatTime(remainingSeconds)}
            </span>
          </span>
        </div>
      </div>
    </section>
  );
}
