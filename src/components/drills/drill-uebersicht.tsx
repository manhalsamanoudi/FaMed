"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { DrillUebersicht } from "@/lib/drills/feedback";
import { DRILL_KATALOG, GRUPPEN, GRUPPEN_REIHENFOLGE, drillsDerGruppe, type Drill } from "@/lib/drills/katalog";
import type { DrillStand } from "@/lib/drills/store";
import { IconArrowRight, IconMic, IconDocumentEdit, IconCheckCircle, IconSparkle } from "../icons";
import { Reveal } from "../reveal";
import { DrillIcon, dauerText, gruppenTon, modusText } from "./drill-teile";

const MODUS_ICON = { sprechen: IconMic, schreiben: IconDocumentEdit, auswahl: IconCheckCircle } as const;

/** Alle Drills nach Prüfungsteil, oben die persönlichen Empfehlungen. */
export function DrillUebersichtListe() {
  const [daten, setDaten] = useState<DrillUebersicht | null>(null);

  useEffect(() => {
    let aktiv = true;
    fetch("/api/drill/uebersicht", { cache: "no-store" })
      .then((r) => (r.ok ? (r.json() as Promise<DrillUebersicht>) : null))
      .then((d) => aktiv && d && setDaten(d))
      .catch(() => undefined);
    return () => {
      aktiv = false;
    };
  }, []);

  const empfehlungen = daten?.empfehlungen ?? [];
  return (
    <div className="space-y-12">
      {empfehlungen.length > 0 && (
        <section aria-labelledby="empfohlen" className="animate-fade-up">
          <h2 id="empfohlen" className="flex items-center gap-2 text-[22px] font-bold">
            <IconSparkle className="h-5 w-5 text-accent-text" /> Für Sie empfohlen
          </h2>
          <p className="mt-1 text-[14px] text-muted">Aus Ihren letzten Auswertungen – hier lohnt sich Üben gerade am meisten.</p>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {empfehlungen.map((e) => (
              <DrillKarte key={e.drill} d={DRILL_KATALOG[e.drill]} stand={daten?.stand[e.drill]} grund={e.grund} />
            ))}
          </div>
        </section>
      )}
      {daten?.persoenlich && empfehlungen.length === 0 && (
        <p className="msg msg-info text-[14px] leading-6">
          Sobald Sie ganze Aufgaben geübt haben, schlagen wir Ihnen hier die Drills vor, die Ihnen am meisten helfen.
        </p>
      )}

      {GRUPPEN_REIHENFOLGE.map((g) => (
        <section key={g} aria-labelledby={`gruppe-${g}`} className={gruppenTon(g)}>
          <div className="flex items-center gap-3">
            <span className="icon-tile h-11 w-11">
              <DrillIcon gruppe={g} className="h-6 w-6" />
            </span>
            <div>
              <h2 id={`gruppe-${g}`} className="text-[20px] font-bold leading-7">
                {GRUPPEN[g].label}
              </h2>
              <p className="text-[14px] text-muted">{GRUPPEN[g].text}</p>
            </div>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {drillsDerGruppe(g).map((d, i) => (
              <Reveal key={d.id} delay={i * 0.06} className="h-full">
                <DrillKarte d={d} stand={daten?.stand[d.id]} />
              </Reveal>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function DrillKarte({ d, stand, grund }: { d: Drill; stand?: DrillStand; grund?: string }) {
  const ModusIcon = MODUS_ICON[d.modus];
  return (
    <Link
      href={`/drills/${d.id}`}
      className={`card-interactive group flex h-full flex-col p-5 ${gruppenTon(d.gruppe)} ${grund ? "border-accent/40" : ""}`}
    >
      {grund && <span className="mb-2 text-[12px] font-semibold text-accent-text">{grund}</span>}
      <span className="flex items-start justify-between gap-3">
        <span className="text-[16px] font-bold leading-6">{d.titel}</span>
        <IconArrowRight className="mt-1 h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-1 group-hover:text-[var(--tone,var(--accent))]" />
      </span>
      <span className="mt-1 flex-1 text-[14px] leading-6 text-muted">{d.kurz}</span>
      <span className="mt-4 flex flex-wrap items-center gap-2 text-[12px]">
        <span className="badge">
          <ModusIcon className="h-3.5 w-3.5 text-[var(--tone,var(--accent-text))]" />
          {modusText(d)}
        </span>
        <span className="badge">{dauerText(d)}</span>
        {stand && (
          <span className="badge border-transparent bg-[var(--tone-soft,var(--accent-soft))] text-[var(--tone,var(--accent-text))]">
            zuletzt {stand.letzter} · {stand.runden} {stand.runden === 1 ? "Runde" : "Runden"}
          </span>
        )}
      </span>
    </Link>
  );
}
