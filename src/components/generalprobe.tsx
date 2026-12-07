"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { handleUnauthorized } from "@/lib/access/client-events";
import { STATIONS, type PublicCase, type StationType } from "@/lib/cases/schema";
import { sendeZurBewertung, type Abgabe } from "@/lib/evaluation/client";
import { PASS_THRESHOLD, type EvaluateResponse } from "@/lib/evaluation/schema";
import { EvaluationReport } from "./evaluation-report";
import {
  IconCheck,
  IconCheckCircle,
  IconClock,
  IconDismissCircle,
  IconHeadphones,
  IconInfo,
  IconTarget,
  IconWarning,
} from "./icons";
import { LetterRunner } from "./letter-runner";
import { STATION_ICON, STATION_TONE } from "./station-icon";
import { StationRunner } from "./station-runner";

const STATIONEN: StationType[] = ["anamnese", "aufklaerung", "vorstellung", "arztbrief"];
const GESAMT_MINUTEN = STATIONEN.reduce((n, s) => n + STATIONS[s].minuten, 0);

type Bewertung =
  | { status: "wartet" }
  | { status: "laeuft" }
  | { status: "fertig"; result: EvaluateResponse }
  | { status: "fehler"; message: string }
  /** nichts Bewertbares abgegeben (kein Gespräch bzw. kein Brief) – zählt als nicht bestanden */
  | { status: "leer" };

type Schritt =
  | { art: "start" }
  | { art: "laden" }
  | { art: "uebergang"; index: number }
  | { art: "station"; index: number }
  | { art: "bericht" };

type Probe = { id: string; faelle: PublicCase[] };

const LEER: Bewertung[] = STATIONEN.map(() => ({ status: "wartet" }));

function istLeer(a: Abgabe): boolean {
  return a.art === "gespraech" ? !a.audio : a.brief.trim().length < 20;
}

/** Alle vier Prüfungssituationen am Stück, mit Prüfungsbericht am Ende. */
export function Generalprobe() {
  const [schritt, setSchritt] = useState<Schritt>({ art: "start" });
  const [probe, setProbe] = useState<Probe | null>(null);
  const [bewertungen, setBewertungen] = useState<Bewertung[]>(LEER);
  const [fehler, setFehler] = useState<string | null>(null);
  const abgaben = useRef<(Abgabe | null)[]>([]);
  // Bewertungen nacheinander, damit die kostenlosen Modelle nicht überlastet werden.
  const warteschlange = useRef<Promise<void>>(Promise.resolve());

  const setzeBewertung = useCallback((i: number, b: Bewertung) => {
    setBewertungen((alt) => alt.map((x, j) => (j === i ? b : x)));
  }, []);

  const bewerte = useCallback(
    (i: number, generalprobeId: string) => {
      const a = abgaben.current[i];
      if (!a) return;
      setzeBewertung(i, { status: "wartet" });
      warteschlange.current = warteschlange.current.then(async () => {
        setzeBewertung(i, { status: "laeuft" });
        try {
          const result = await sendeZurBewertung(a, generalprobeId);
          setzeBewertung(i, result ? { status: "fertig", result } : { status: "fehler", message: "Abgemeldet." });
        } catch (err) {
          setzeBewertung(i, {
            status: "fehler",
            message: err instanceof Error ? err.message : "Bewertung fehlgeschlagen.",
          });
        }
      });
    },
    [setzeBewertung],
  );

  async function starten() {
    setFehler(null);
    setSchritt({ art: "laden" });
    try {
      const res = await fetch("/api/generalprobe", { method: "POST" });
      if (await handleUnauthorized(res)) return;
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((data as { error?: string }).error ?? `Fehler ${res.status}`);
      setProbe(data as Probe);
      abgaben.current = [];
      setBewertungen(LEER);
      setSchritt({ art: "uebergang", index: 0 });
    } catch (err) {
      setFehler(err instanceof Error ? err.message : "Die Generalprobe konnte nicht starten.");
      setSchritt({ art: "start" });
    }
  }

  function abgegeben(index: number, a: Abgabe) {
    if (!probe) return;
    abgaben.current[index] = a;
    if (istLeer(a)) setzeBewertung(index, { status: "leer" });
    else bewerte(index, probe.id);
    setSchritt(index < STATIONEN.length - 1 ? { art: "uebergang", index: index + 1 } : { art: "bericht" });
    window.scrollTo({ top: 0 });
  }

  function abbrechen() {
    if (!window.confirm("Generalprobe wirklich abbrechen? Der bisherige Fortschritt geht verloren.")) return;
    setProbe(null);
    setSchritt({ art: "start" });
  }

  // Während der Probe nicht versehentlich die Seite verlassen.
  const laeuft = schritt.art === "uebergang" || schritt.art === "station";
  useEffect(() => {
    if (!laeuft) return;
    const vorUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    const klick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.("a[href]");
      if (!link || link.getAttribute("target") === "_blank") return;
      if (!window.confirm("Die Generalprobe läuft noch. Wirklich verlassen? Der Fortschritt geht verloren.")) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", vorUnload);
    document.addEventListener("click", klick, true);
    return () => {
      window.removeEventListener("beforeunload", vorUnload);
      document.removeEventListener("click", klick, true);
    };
  }, [laeuft]);

  if (schritt.art === "station" && probe) {
    const i = schritt.index;
    const fall = probe.faelle[i];
    const pruefung = {
      fortschritt: `Generalprobe · Station ${i + 1} von ${STATIONEN.length}`,
      onAbgabe: (a: Abgabe) => abgegeben(i, a),
    };
    return fall.stationType === "arztbrief" ? (
      <LetterRunner key={fall.id} caseData={fall} pruefung={pruefung} />
    ) : (
      <StationRunner key={fall.id} caseData={fall} pruefung={pruefung} />
    );
  }

  return (
    <main className="flex-1">
      <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:py-10">
        {schritt.art === "uebergang" && probe && (
          <Uebergang
            index={schritt.index}
            fall={probe.faelle[schritt.index]}
            onWeiter={() => setSchritt({ art: "station", index: schritt.index })}
            onAbbrechen={abbrechen}
          />
        )}
        {schritt.art === "bericht" && probe && (
          <Bericht
            probe={probe}
            bewertungen={bewertungen}
            onWiederholen={(i) => bewerte(i, probe.id)}
            onNeu={() => {
              setProbe(null);
              setSchritt({ art: "start" });
            }}
          />
        )}
        {(schritt.art === "start" || schritt.art === "laden") && (
          <Einfuehrung laedt={schritt.art === "laden"} fehler={fehler} onStart={() => void starten()} />
        )}
      </div>
    </main>
  );
}

function Fortschritt({ aktuell }: { aktuell: number }) {
  return (
    <ol className="grid grid-cols-4 gap-2" aria-label="Fortschritt der Generalprobe">
      {STATIONEN.map((s, i) => {
        const Icon = STATION_ICON[s];
        const fertig = i < aktuell;
        const jetzt = i === aktuell;
        return (
          <li
            key={s}
            aria-current={jetzt ? "step" : undefined}
            className={`flex items-center gap-2 rounded-[12px] border px-2.5 py-2 text-[13px] ${
              jetzt ? "border-accent bg-accent-soft font-semibold text-accent-text" : "border-border text-muted"
            }`}
          >
            <span className={`icon-tile h-7 w-7 shrink-0 rounded-[8px] ${STATION_TONE[s]}`}>
              {fertig ? <IconCheck className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
            </span>
            <span className="hidden truncate sm:inline">{STATIONS[s].label}</span>
            <span className="sm:hidden">{i + 1}</span>
          </li>
        );
      })}
    </ol>
  );
}

function Einfuehrung({ laedt, fehler, onStart }: { laedt: boolean; fehler: string | null; onStart: () => void }) {
  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">
          <IconTarget className="h-4 w-4" /> Generalprobe
        </p>
        <h1 className="mt-2 text-[32px] font-extrabold leading-10 sm:text-[40px] sm:leading-[48px]">
          Alle vier Situationen am Stück
        </h1>
        <p className="mt-3 max-w-2xl text-[16px] leading-7 text-muted">
          Wie am Prüfungstag: vier unbekannte Fälle nacheinander, mit echter Zeit und ohne Hilfen. Erst am Ende sehen
          Sie Ihr Ergebnis – für jede Station und für die ganze Prüfung.
        </p>
      </div>

      <section className="card p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-[18px] font-bold">
          <IconClock className="h-5 w-5 text-accent-text" /> Ablauf · etwa {GESAMT_MINUTEN} Minuten
        </h2>
        <ol className="mt-4 space-y-3">
          {STATIONEN.map((s, i) => {
            const st = STATIONS[s];
            const Icon = STATION_ICON[s];
            return (
              <li key={s} className="flex items-start gap-3">
                <span className={`icon-tile h-10 w-10 shrink-0 ${STATION_TONE[s]}`}>
                  <Icon className="h-5 w-5" />
                </span>
                <span>
                  <span className="block font-semibold">
                    {i + 1}. {st.label} · {st.minuten} Min.
                  </span>
                  <span className="block text-[14px] text-muted">
                    {st.vorbereitung > 0
                      ? `${st.vorbereitung} Min. Vorbereitung, dann ${st.minuten - st.vorbereitung} Min. Gespräch`
                      : "Gespräch anhören und Arztbrief schreiben"}
                  </span>
                </span>
              </li>
            );
          })}
        </ol>
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <section className="card p-5">
          <h2 className="flex items-center gap-2 font-bold">
            <IconInfo className="h-5 w-5 text-accent-text" /> Regeln wie in der Prüfung
          </h2>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-[14px] leading-6">
            <li>Die Fälle werden zufällig gezogen – bevorzugt solche, die Sie noch nicht geübt haben.</li>
            <li>Die Vorbereitungszeit läuft ganz, das Gespräch startet automatisch.</li>
            <li>Kein Live-Transkript, keine Beispielsätze, keine Zwischenergebnisse.</li>
            <li>Jede Station muss mindestens {PASS_THRESHOLD} Punkte erreichen – ein Ausgleich ist nicht möglich.</li>
          </ul>
        </section>
        <section className="card p-5">
          <h2 className="flex items-center gap-2 font-bold">
            <IconHeadphones className="h-5 w-5 text-accent-text" /> Bevor Sie starten
          </h2>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-[14px] leading-6">
            <li>Kopfhörer aufsetzen und einen ruhigen Ort suchen.</li>
            <li>Etwa eine Stunde Zeit einplanen.</li>
            <li>Mikrofon im Browser erlauben.</li>
            <li>Die Seite während der Probe nicht neu laden oder schließen.</li>
          </ul>
        </section>
      </div>

      {fehler && (
        <p className="msg msg-error text-danger" role="alert">
          {fehler}
        </p>
      )}
      <button type="button" onClick={onStart} disabled={laedt} className="btn btn-primary btn-lg">
        {laedt ? "Fälle werden gezogen …" : "Generalprobe starten"}
      </button>
    </div>
  );
}

function Uebergang({
  index,
  fall,
  onWeiter,
  onAbbrechen,
}: {
  index: number;
  fall: PublicCase;
  onWeiter: () => void;
  onAbbrechen: () => void;
}) {
  const st = STATIONS[fall.stationType];
  const Icon = STATION_ICON[fall.stationType];
  return (
    <div className="space-y-6">
      <Fortschritt aktuell={index} />
      <section className={`card p-6 sm:p-8 ${STATION_TONE[fall.stationType]}`}>
        <p className="text-[13px] font-semibold text-[var(--tone)]">
          Station {index + 1} von {STATIONEN.length}
        </p>
        <div className="mt-3 flex items-center gap-4">
          <span className="icon-tile h-14 w-14">
            <Icon className="h-7 w-7" />
          </span>
          <div>
            <h1 className="text-[28px] font-extrabold leading-9">{st.label}</h1>
            <p className="text-muted">
              {st.minuten} Minuten · {st.bereich}
            </p>
          </div>
        </div>
        <p className="mt-5 max-w-2xl text-[15px] leading-6">{st.kurz}</p>
        {index > 0 && (
          <p className="msg msg-info mt-5">
            Die vorige Station ist abgegeben und wird im Hintergrund ausgewertet. Atmen Sie kurz durch – die nächste
            Station beginnt, sobald Sie bereit sind.
          </p>
        )}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button type="button" onClick={onWeiter} className="btn btn-primary btn-lg">
            Station beginnen
          </button>
          <button type="button" onClick={onAbbrechen} className="btn btn-subtle">
            Generalprobe abbrechen
          </button>
        </div>
      </section>
    </div>
  );
}

function Bericht({
  probe,
  bewertungen,
  onWiederholen,
  onNeu,
}: {
  probe: Probe;
  bewertungen: Bewertung[];
  onWiederholen: (i: number) => void;
  onNeu: () => void;
}) {
  const offen = bewertungen.filter((b) => b.status === "wartet" || b.status === "laeuft").length;
  const fertige = bewertungen.flatMap((b, i) => (b.status === "fertig" ? [{ i, r: b.result }] : []));
  const nichtBestanden = bewertungen.flatMap((b, i) =>
    b.status === "leer" || (b.status === "fertig" && !b.result.bestanden) ? [STATIONS[STATIONEN[i]].label] : [],
  );
  const fehlgeschlagen = bewertungen.some((b) => b.status === "fehler");
  const alleBestanden = fertige.length === STATIONEN.length && nichtBestanden.length === 0;
  // Die schwächsten Stationen zuerst – je eine konkrete Empfehlung.
  const baustellen = [...fertige]
    .sort((a, b) => a.r.overall - b.r.overall)
    .flatMap(({ i, r }) => (r.evaluation.empfehlungen[0] ? [{ station: STATIONEN[i], text: r.evaluation.empfehlungen[0] }] : []))
    .slice(0, 3);

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">
          <IconTarget className="h-4 w-4" /> Generalprobe
        </p>
        <h1 className="mt-2 text-[32px] font-extrabold leading-10">Ihr Prüfungsbericht</h1>
      </div>

      {offen > 0 ? (
        <p className="msg msg-info" role="status">
          Auswertung läuft … {STATIONEN.length - offen} von {STATIONEN.length} Stationen fertig. Das dauert meist ein
          bis zwei Minuten pro Station.
        </p>
      ) : alleBestanden ? (
        <div className="msg msg-success flex items-start gap-3" role="status">
          <IconCheckCircle className="mt-0.5 h-6 w-6 shrink-0 text-success" />
          <p>
            <span className="block text-[18px] font-bold">Bestanden</span>
            Alle vier Stationen mit mindestens {PASS_THRESHOLD} Punkten. So kann es in der Prüfung laufen.
          </p>
        </div>
      ) : nichtBestanden.length > 0 ? (
        <div className="msg msg-error flex items-start gap-3" role="status">
          <IconDismissCircle className="mt-0.5 h-6 w-6 shrink-0 text-danger" />
          <p>
            <span className="block text-[18px] font-bold text-danger">Noch nicht bestanden</span>
            Unter {PASS_THRESHOLD} Punkten: {nichtBestanden.join(", ")}. In der Prüfung ist kein Ausgleich zwischen
            den Stationen möglich – genau hier lohnt sich gezieltes Üben.
          </p>
        </div>
      ) : (
        fehlgeschlagen && (
          <p className="msg msg-warning flex items-start gap-2" role="alert">
            <IconWarning className="mt-0.5 h-5 w-5 shrink-0" />
            Nicht alle Stationen konnten ausgewertet werden. Bitte versuchen Sie es unten erneut.
          </p>
        )
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {STATIONEN.map((s, i) => (
          <StationsErgebnis
            key={s}
            station={s}
            fall={probe.faelle[i]}
            bewertung={bewertungen[i]}
            onWiederholen={() => onWiederholen(i)}
          />
        ))}
      </div>

      {baustellen.length > 0 && (
        <section className="card p-5">
          <h2 className="text-[18px] font-bold">Ihre wichtigsten Baustellen</h2>
          <ol className="mt-3 space-y-2">
            {baustellen.map((b, n) => (
              <li key={b.station} className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-soft text-[13px] font-bold text-accent-text">
                  {n + 1}
                </span>
                <span>
                  <span className="font-semibold">{STATIONS[b.station].label}:</span> {b.text}
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {fertige.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-[18px] font-bold">Ausführliche Auswertung je Station</h2>
          {fertige.map(({ i, r }) => (
            <details key={i} className="card group">
              <summary className="flex cursor-pointer items-center justify-between gap-3 p-4 font-semibold">
                {STATIONS[STATIONEN[i]].label} · {probe.faelle[i].title}
                <span className="text-[14px] font-normal text-muted group-open:hidden">anzeigen</span>
              </summary>
              <div className="border-t border-border px-4 pb-4">
                <EvaluationReport result={r} schriftlich={STATIONEN[i] === "arztbrief"} />
              </div>
            </details>
          ))}
        </section>
      )}

      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={onNeu} disabled={offen > 0} className="btn btn-primary btn-lg">
          Neue Generalprobe
        </button>
        <Link href="/pruefungssituationen" className="btn btn-secondary btn-lg">
          Einzelne Situationen üben
        </Link>
      </div>
    </div>
  );
}

function StationsErgebnis({
  station,
  fall,
  bewertung,
  onWiederholen,
}: {
  station: StationType;
  fall: PublicCase;
  bewertung: Bewertung;
  onWiederholen: () => void;
}) {
  const Icon = STATION_ICON[station];
  return (
    <div className={`card flex items-center gap-4 p-4 ${STATION_TONE[station]}`}>
      <span className="icon-tile h-11 w-11 shrink-0">
        <Icon className="h-6 w-6" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{STATIONS[station].label}</p>
        <p className="truncate text-[13px] text-muted">{fall.title}</p>
        {bewertung.status === "fehler" && (
          <p className="mt-1 text-[13px] text-danger">
            {bewertung.message}{" "}
            <button type="button" onClick={onWiederholen} className="link font-semibold">
              Erneut auswerten
            </button>
          </p>
        )}
      </div>
      <div className="shrink-0 text-right">
        {bewertung.status === "fertig" ? (
          <>
            <p className="text-[28px] font-extrabold leading-8 tabular-nums">{bewertung.result.overall}</p>
            <span
              className={`badge border-transparent ${
                bewertung.result.bestanden ? "bg-success-soft text-success" : "bg-danger-soft text-danger"
              }`}
            >
              {bewertung.result.bestanden ? "bestanden" : "nicht bestanden"}
            </span>
          </>
        ) : bewertung.status === "leer" ? (
          <span className="badge border-transparent bg-danger-soft text-danger">nichts abgegeben</span>
        ) : bewertung.status === "fehler" ? (
          <span className="badge border-transparent bg-warning-soft text-warning">nicht ausgewertet</span>
        ) : (
          <span className="badge">wird ausgewertet …</span>
        )}
      </div>
    </div>
  );
}
