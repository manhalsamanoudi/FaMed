import { STATIONS, type StationType } from "@/lib/cases/schema";
import { Breadcrumb } from "./breadcrumb";
import { IconClock } from "./icons";
import { STATION_ICON, STATION_TONE } from "./station-icon";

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
  const Icon = STATION_ICON[stationType];
  return (
    <section className={`${STATION_TONE[stationType]} relative overflow-hidden border-b border-border bg-card`}>
      <span
        className="blob -right-16 -top-28 h-64 w-64"
        style={{ background: "color-mix(in srgb, var(--tone) 18%, transparent)" }}
      />
      <div className="relative mx-auto flex w-full max-w-6xl flex-wrap items-end justify-between gap-4 px-4 pb-6 pt-4">
        <div>
          <Breadcrumb
            teile={[
              { label: "Prüfungssituationen", href: "/pruefungssituationen" },
              { label: station.label, href: `/station/${stationType}` },
              { label: title },
            ]}
          />
          <div className="mt-4 flex items-center gap-3">
            <span className="icon-tile h-11 w-11">
              <Icon className="h-6 w-6" />
            </span>
            <div>
              <p className="text-[12px] font-semibold text-[var(--tone)]">
                Situation {station.nr} · {station.label} · {station.bereich}
              </p>
              <h1 className="text-[26px] font-extrabold leading-8">{title}</h1>
            </div>
          </div>
        </div>
        <div
          className={`flex items-center gap-3 rounded-[14px] border px-4 py-2.5 shadow-[var(--shadow-2)] transition-colors ${
            warn ? "border-danger-line bg-danger-soft text-danger" : "border-border bg-card"
          }`}
          aria-label={zeitLabel}
        >
          <span className={`icon-tile h-9 w-9 rounded-[10px] ${warn ? "bg-danger-soft text-danger" : ""}`}>
            <IconClock className="h-5 w-5" />
          </span>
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
