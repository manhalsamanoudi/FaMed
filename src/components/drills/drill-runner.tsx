"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { handleUnauthorized } from "@/lib/access/client-events";
import { STATIONS } from "@/lib/cases/schema";
import type { OeffentlicheAufgabe } from "@/lib/drills/aufgaben";
import type { DrillFeedback } from "@/lib/drills/feedback";
import { DRILL_KATALOG, GRUPPEN, RUNDE_GROESSE, type Drill, type DrillId } from "@/lib/drills/katalog";
import { useAufnahme } from "@/lib/drills/use-aufnahme";
import { Breadcrumb } from "../breadcrumb";
import {
  IconArrowRight,
  IconCheck,
  IconCheckCircle,
  IconDismissCircle,
  IconInfo,
  IconMic,
  IconSparkle,
  IconTarget,
} from "../icons";
import { RoentgenBild } from "../roentgen-bild";
import { STATION_TONE } from "../station-icon";
import { DrillRueckmeldung, punkteStil } from "./drill-rueckmeldung";
import { DrillIcon, dauerText, modusText } from "./drill-teile";

/** Zuletzt gesehene Aufgaben je Drill – damit die nächste Runde Neues bringt. */
const BEKANNT_KEY = (id: DrillId) => `famed-drill-bekannt-${id}`;
const BEKANNT_MAX = 150;

function leseBekannt(id: DrillId): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(BEKANNT_KEY(id)) ?? "[]");
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").slice(-BEKANNT_MAX) : [];
  } catch {
    return [];
  }
}

function merkeBekannt(id: DrillId, neue: string[]) {
  try {
    const liste = [...leseBekannt(id).filter((x) => !neue.includes(x)), ...neue].slice(-BEKANNT_MAX);
    localStorage.setItem(BEKANNT_KEY(id), JSON.stringify(liste));
  } catch {
    // privater Modus o. Ä.: dann eben ohne Gedächtnis
  }
}

type Ergebnis = { punkte: number; feedback?: DrillFeedback };
type Phase = { art: "intro" } | { art: "laden" } | { art: "aufgabe"; i: number } | { art: "ende" };

async function bewerte(aufgabeId: string, antwort: { audio: Blob } | { text: string }): Promise<DrillFeedback | null> {
  const form = new FormData();
  form.append("aufgabeId", aufgabeId);
  if ("audio" in antwort) form.append("audio", antwort.audio, "antwort.wav");
  else form.append("text", antwort.text);
  const res = await fetch("/api/drill/bewerten", { method: "POST", body: form });
  if (await handleUnauthorized(res)) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error ?? `Fehler ${res.status}`);
  return data as DrillFeedback;
}

export function DrillRunner({ drillId }: { drillId: DrillId }) {
  const d = DRILL_KATALOG[drillId];
  const [phase, setPhase] = useState<Phase>({ art: "intro" });
  const [aufgaben, setAufgaben] = useState<OeffentlicheAufgabe[]>([]);
  const [ergebnisse, setErgebnisse] = useState<(Ergebnis | null)[]>([]);
  const [fehler, setFehler] = useState<string | null>(null);
  const tone = d.gruppe === "grundlagen" ? "" : STATION_TONE[d.gruppe];

  const starten = useCallback(async () => {
    setFehler(null);
    setPhase({ art: "laden" });
    try {
      const res = await fetch("/api/drill/runde", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ drill: drillId, bekannt: leseBekannt(drillId) }),
      });
      if (await handleUnauthorized(res)) return;
      const data = (await res.json().catch(() => ({}))) as { aufgaben?: OeffentlicheAufgabe[]; error?: string };
      if (!res.ok || !data.aufgaben?.length) throw new Error(data.error ?? "Die Runde konnte nicht geladen werden.");
      setAufgaben(data.aufgaben);
      setErgebnisse(data.aufgaben.map(() => null));
      setPhase({ art: "aufgabe", i: 0 });
      window.scrollTo({ top: 0 });
    } catch (err) {
      setFehler(err instanceof Error ? err.message : "Die Runde konnte nicht geladen werden.");
      setPhase({ art: "intro" });
    }
  }, [drillId]);

  const weiter = useCallback(
    (i: number) => {
      window.scrollTo({ top: 0 });
      if (i + 1 < aufgaben.length) {
        setPhase({ art: "aufgabe", i: i + 1 });
        return;
      }
      setPhase({ art: "ende" });
      merkeBekannt(drillId, aufgaben.map((a) => a.id));
      const punkte = ergebnisse.filter((e): e is Ergebnis => e !== null).map((e) => e.punkte);
      if (punkte.length) {
        void fetch("/api/drill/ergebnis", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ drill: drillId, punkte }),
        }).catch(() => undefined);
      }
    },
    [aufgaben, drillId, ergebnisse],
  );

  const beenden = useCallback(() => {
    if (ergebnisse.some(Boolean) && !window.confirm("Runde wirklich beenden? Die bisherigen Antworten werden nicht gespeichert.")) {
      return;
    }
    setPhase({ art: "intro" });
    setAufgaben([]);
    setErgebnisse([]);
  }, [ergebnisse]);

  return (
    <main className={`flex-1 ${tone}`}>
      <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:py-10">
        <Breadcrumb
          teile={[
            { label: "Startseite", href: "/" },
            { label: "Drills", href: "/drills" },
            { label: d.titel },
          ]}
        />
        <div className="mt-6">
          {(phase.art === "intro" || phase.art === "laden") && (
            <Einfuehrung d={d} laedt={phase.art === "laden"} fehler={fehler} onStart={starten} />
          )}
          {phase.art === "aufgabe" && aufgaben[phase.i] && (
            <>
              <Fortschritt d={d} index={phase.i} ergebnisse={ergebnisse} onBeenden={beenden} />
              <AufgabeAnsicht
                key={aufgaben[phase.i].id}
                d={d}
                a={aufgaben[phase.i]}
                letzte={phase.i + 1 === aufgaben.length}
                onErgebnis={(e) => setErgebnisse((alt) => alt.map((x, j) => (j === phase.i ? e : x)))}
                onWeiter={() => weiter(phase.i)}
              />
            </>
          )}
          {phase.art === "ende" && (
            <Auswertung d={d} aufgaben={aufgaben} ergebnisse={ergebnisse} onNeu={starten} />
          )}
        </div>
      </div>
    </main>
  );
}

function Einfuehrung({ d, laedt, fehler, onStart }: { d: Drill; laedt: boolean; fehler: string | null; onStart: () => void }) {
  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <span className="icon-tile h-14 w-14 rounded-[18px]">
          <DrillIcon gruppe={d.gruppe} className="h-7 w-7" />
        </span>
        <div className="min-w-0">
          <p className="text-[13px] font-semibold text-[var(--tone,var(--accent-text))]">Drill · {GRUPPEN[d.gruppe].label}</p>
          <h1 className="mt-1 text-[30px] font-extrabold leading-9 sm:text-[36px] sm:leading-[44px]">{d.titel}</h1>
          <p className="mt-2 text-[16px] leading-6 text-muted">{d.kurz}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="badge bg-card py-1">
              {RUNDE_GROESSE} Aufgaben · {dauerText(d)}
            </span>
            <span className="badge bg-card py-1">{modusText(d)}</span>
          </div>
        </div>
      </header>

      <section className="card p-5">
        <h2 className="flex items-center gap-2 font-bold">
          <IconTarget className="h-5 w-5 text-[var(--tone,var(--accent-text))]" /> Wozu in der Prüfung
        </h2>
        <p className="mt-2 text-[14px] leading-6">{d.wozu}</p>
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        {d.modus !== "auswahl" && (
          <section className="card p-5">
            <h2 className="flex items-center gap-2 font-bold">
              <IconCheck className="h-5 w-5 text-[var(--tone,var(--accent-text))]" /> Darauf achtet die Rückmeldung
            </h2>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-[14px] leading-6">
              {d.kriterien.map((k) => (
                <li key={k}>{k}</li>
              ))}
            </ul>
          </section>
        )}
        <section className={`card p-5 ${d.modus === "auswahl" ? "sm:col-span-2" : ""}`}>
          <h2 className="flex items-center gap-2 font-bold">
            <IconSparkle className="h-5 w-5 text-[var(--tone,var(--accent-text))]" />
            {d.modus === "auswahl" ? "So geht’s" : "Redemittel"}
          </h2>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-[14px] leading-6">
            {d.tipps.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>
      </div>

      {d.modus === "sprechen" && (
        <p className="msg msg-info flex items-start gap-2 text-[14px] leading-6">
          <IconInfo className="mt-0.5 h-5 w-5 shrink-0" />
          Sie nehmen jede Antwort einzeln auf (höchstens {d.sekunden} Sekunden) und bekommen sofort eine Rückmeldung mit
          Musterantwort. Bitte das Mikrofon im Browser erlauben. Die Aufnahme wird nur ausgewertet, nicht gespeichert.
        </p>
      )}

      {fehler && (
        <p className="msg msg-error text-danger" role="alert">
          {fehler}
        </p>
      )}
      <button type="button" onClick={onStart} disabled={laedt} className="btn btn-primary btn-lg">
        {laedt ? "Aufgaben werden gezogen …" : "Runde starten"}
        {!laedt && <IconArrowRight className="h-4 w-4" />}
      </button>
    </div>
  );
}

function Fortschritt({
  d,
  index,
  ergebnisse,
  onBeenden,
}: {
  d: Drill;
  index: number;
  ergebnisse: (Ergebnis | null)[];
  onBeenden: () => void;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div>
        <p className="text-[13px] font-semibold text-[var(--tone,var(--accent-text))]">{d.titel}</p>
        <p className="text-[15px] font-bold">
          Aufgabe {index + 1} von {ergebnisse.length}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <ol className="flex gap-1.5" aria-label="Fortschritt der Runde">
          {ergebnisse.map((e, i) => (
            <li
              key={i}
              aria-label={`Aufgabe ${i + 1}${e ? `: ${e.punkte} Punkte` : ""}`}
              className={`h-2.5 w-8 rounded-full ${
                e
                  ? e.punkte >= 80
                    ? "bg-success"
                    : e.punkte >= 60
                      ? "bg-warning"
                      : "bg-danger"
                  : i === index
                    ? "bg-[var(--tone,var(--accent))]"
                    : "bg-border"
              }`}
            />
          ))}
        </ol>
        <button type="button" onClick={onBeenden} className="btn btn-subtle">
          Runde beenden
        </button>
      </div>
    </div>
  );
}

function Werte({ eintraege }: { eintraege: { label: string; wert: string | string[] }[] }) {
  return (
    <dl className="space-y-2 text-[14px] leading-6">
      {eintraege.map((e) => (
        <div key={e.label}>
          <dt className="font-semibold">{e.label}</dt>
          <dd className="text-foreground/90">
            {Array.isArray(e.wert) ? (
              <ul className="list-disc pl-5">
                {e.wert.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            ) : (
              e.wert
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function AufgabeAnsicht({
  d,
  a,
  letzte,
  onErgebnis,
  onWeiter,
}: {
  d: Drill;
  a: OeffentlicheAufgabe;
  letzte: boolean;
  onErgebnis: (e: Ergebnis) => void;
  onWeiter: () => void;
}) {
  const [feedback, setFeedback] = useState<DrillFeedback | null>(null);
  const [gewaehlt, setGewaehlt] = useState<number | null>(null);
  const [versuch, setVersuch] = useState(0);
  const fertig = feedback !== null || gewaehlt !== null;

  const neuVersuchen = () => {
    setFeedback(null);
    setVersuch((v) => v + 1);
  };

  return (
    <div className="space-y-5">
      <section className="card p-5 sm:p-6">
        <p className="text-[17px] font-semibold leading-7">{a.aufgabe}</p>
        {a.zitat && (
          <figure className="mt-4 rounded-[14px] border border-border bg-subtle px-4 py-3">
            <figcaption className="text-[12px] font-semibold text-muted">{a.zitat.wer}</figcaption>
            <blockquote className="mt-0.5 text-[16px] leading-7">„{a.zitat.text}“</blockquote>
          </figure>
        )}
        {a.bild && (
          <div className="mt-4">
            <RoentgenBild roentgen={a.bild} />
          </div>
        )}
        {a.material.length > 0 && (
          <div className="mt-4">
            <Werte eintraege={a.material} />
          </div>
        )}
        {a.hilfe && a.hilfe.length > 0 && (
          <details className="group mt-4 rounded-[12px] border border-border px-4 py-2">
            <summary className="cursor-pointer py-1 text-[14px] font-semibold text-[var(--tone,var(--accent-text))]">
              Hilfe anzeigen
            </summary>
            <div className="pb-2 pt-1">
              <Werte eintraege={a.hilfe} />
            </div>
          </details>
        )}
        {a.fall && a.caseId && (
          <p className="mt-4 text-[12px] text-muted">Aus: {a.fall}</p>
        )}
      </section>

      {d.modus === "auswahl" && (
        <AuswahlAntwort
          a={a}
          gewaehlt={gewaehlt}
          onWahl={(i) => {
            setGewaehlt(i);
            onErgebnis({ punkte: i === a.richtig ? 100 : 0 });
          }}
        />
      )}
      {d.modus === "schreiben" && !feedback && (
        <TextAntwort
          key={versuch}
          aufgabeId={a.id}
          onFeedback={(fb) => {
            setFeedback(fb);
            onErgebnis({ punkte: fb.punkte, feedback: fb });
          }}
        />
      )}
      {d.modus === "sprechen" && !feedback && (
        <SprachAntwort
          key={versuch}
          aufgabeId={a.id}
          maxSekunden={d.sekunden ?? 60}
          onFeedback={(fb) => {
            setFeedback(fb);
            onErgebnis({ punkte: fb.punkte, feedback: fb });
          }}
        />
      )}

      {feedback && (
        <section className="card p-5 sm:p-6">
          <DrillRueckmeldung fb={feedback} />
        </section>
      )}

      {fertig && (
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={onWeiter} className="btn btn-primary btn-lg">
            {letzte ? "Runde auswerten" : "Nächste Aufgabe"}
            <IconArrowRight className="h-4 w-4" />
          </button>
          {feedback && (
            <button type="button" onClick={neuVersuchen} className="btn btn-secondary btn-lg">
              Noch einmal versuchen
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function AuswahlAntwort({
  a,
  gewaehlt,
  onWahl,
}: {
  a: OeffentlicheAufgabe;
  gewaehlt: number | null;
  onWahl: (i: number) => void;
}) {
  const beantwortet = gewaehlt !== null;
  return (
    <section className="space-y-3" aria-label="Antwort auswählen">
      <div className="grid gap-2 sm:grid-cols-2">
        {(a.optionen ?? []).map((o, i) => {
          const richtig = i === a.richtig;
          const stil = !beantwortet
            ? "border-border-strong bg-card hover:border-[var(--tone,var(--accent))] hover:bg-subtle"
            : richtig
              ? "border-success bg-success-soft text-success"
              : i === gewaehlt
                ? "border-danger bg-danger-soft text-danger"
                : "border-border bg-card opacity-60";
          return (
            <button
              key={o}
              type="button"
              disabled={beantwortet}
              onClick={() => onWahl(i)}
              className={`flex min-h-12 items-center gap-2 rounded-[12px] border px-4 py-2.5 text-left text-[15px] font-semibold transition-colors disabled:cursor-default ${stil}`}
            >
              {beantwortet && richtig && <IconCheckCircle className="h-5 w-5 shrink-0" />}
              {beantwortet && !richtig && i === gewaehlt && <IconDismissCircle className="h-5 w-5 shrink-0" />}
              {o}
            </button>
          );
        })}
      </div>
      {beantwortet && (
        <p className={`msg text-[14px] leading-6 ${gewaehlt === a.richtig ? "msg-success" : "msg-warning"}`} role="status">
          <span className="font-semibold">{gewaehlt === a.richtig ? "Richtig. " : "Nicht ganz. "}</span>
          {a.erklaerung}
        </p>
      )}
    </section>
  );
}

function Senden({ laeuft }: { laeuft: boolean }) {
  return laeuft ? (
    <p className="flex items-center gap-2 text-[14px] text-muted" role="status">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-border border-t-[var(--tone,var(--accent))]" />
      Wird ausgewertet … das dauert meist 10–20 Sekunden.
    </p>
  ) : null;
}

function TextAntwort({ aufgabeId, onFeedback }: { aufgabeId: string; onFeedback: (fb: DrillFeedback) => void }) {
  const [text, setText] = useState("");
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);

  const abgeben = async () => {
    setLaeuft(true);
    setFehler(null);
    try {
      const fb = await bewerte(aufgabeId, { text });
      if (fb) onFeedback(fb);
    } catch (err) {
      setFehler(err instanceof Error ? err.message : "Die Auswertung ist fehlgeschlagen.");
    } finally {
      setLaeuft(false);
    }
  };

  return (
    <section className="card space-y-3 p-5 sm:p-6" aria-label="Ihre Antwort">
      <label htmlFor="drill-text" className="block font-semibold">
        Ihre Antwort
      </label>
      <textarea
        id="drill-text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        disabled={laeuft}
        rows={6}
        spellCheck={false}
        className="input min-h-40 resize-y py-3 text-[15px] leading-7"
        placeholder="In ganzen Sätzen schreiben …"
      />
      <p className="text-[12px] text-muted">Die Rechtschreibprüfung des Browsers ist aus – wie in der Prüfung.</p>
      {fehler && (
        <p className="msg msg-error text-danger" role="alert">
          {fehler}
        </p>
      )}
      <Senden laeuft={laeuft} />
      <button
        type="button"
        onClick={abgeben}
        disabled={laeuft || text.trim().length < 5}
        className="btn btn-primary"
      >
        Antwort prüfen lassen
      </button>
    </section>
  );
}

function SprachAntwort({
  aufgabeId,
  maxSekunden,
  onFeedback,
}: {
  aufgabeId: string;
  maxSekunden: number;
  onFeedback: (fb: DrillFeedback) => void;
}) {
  const aufnahme = useAufnahme(maxSekunden);
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const senden = async () => {
    if (!aufnahme.wav) return;
    setLaeuft(true);
    setFehler(null);
    try {
      const fb = await bewerte(aufgabeId, { audio: aufnahme.wav });
      if (fb) onFeedback(fb);
    } catch (err) {
      setFehler(err instanceof Error ? err.message : "Die Auswertung ist fehlgeschlagen.");
    } finally {
      setLaeuft(false);
    }
  };

  const rest = Math.max(0, maxSekunden - aufnahme.sekunden);
  return (
    <section className="card space-y-4 p-5 sm:p-6" aria-label="Ihre Antwort">
      <p className="font-semibold">Ihre Antwort – sprechen Sie wie in der Prüfung</p>

      {aufnahme.status !== "fertig" && (
        <div className="flex flex-wrap items-center gap-4">
          {aufnahme.status === "laeuft" ? (
            <button type="button" onClick={() => void aufnahme.anhalten()} className="btn btn-danger btn-lg">
              <span className="h-3 w-3 rounded-[3px] bg-danger" /> Aufnahme beenden
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void aufnahme.starten()}
              disabled={aufnahme.status === "startet"}
              className="btn btn-primary btn-lg"
            >
              <IconMic className="h-5 w-5" />
              {aufnahme.status === "startet" ? "Mikrofon wird geöffnet …" : "Aufnahme starten"}
            </button>
          )}
          {aufnahme.status === "laeuft" && (
            <div className="flex min-w-40 flex-1 items-center gap-3" role="status" aria-live="off">
              <span className="relative flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-danger opacity-60" />
                <span className="relative inline-flex h-3 w-3 rounded-full bg-danger" />
              </span>
              <span className="tabular-nums text-[14px] font-semibold">
                {Math.floor(aufnahme.sekunden / 60)}:{String(aufnahme.sekunden % 60).padStart(2, "0")}
              </span>
              <div className="meter flex-1" aria-hidden>
                <div
                  className="h-full rounded-full bg-[var(--tone,var(--accent))] transition-[width] duration-100"
                  style={{ width: `${Math.min(100, Math.round(aufnahme.pegel * 600))}%` }}
                />
              </div>
              <span className="text-[12px] text-muted tabular-nums">noch {rest} s</span>
            </div>
          )}
        </div>
      )}

      {aufnahme.status === "fertig" && (
        <div className="space-y-3">
          {aufnahme.url && (
            <audio controls src={aufnahme.url} className="w-full" aria-label="Ihre Aufnahme anhören">
              <track kind="captions" />
            </audio>
          )}
          <Senden laeuft={laeuft} />
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={senden} disabled={laeuft} className="btn btn-primary">
              Antwort prüfen lassen
            </button>
            <button type="button" onClick={aufnahme.verwerfen} disabled={laeuft} className="btn btn-secondary">
              Neu aufnehmen
            </button>
          </div>
        </div>
      )}

      {(aufnahme.fehler || fehler) && (
        <p className="msg msg-error text-danger" role="alert">
          {aufnahme.fehler ?? fehler}
        </p>
      )}
    </section>
  );
}

function Auswertung({
  d,
  aufgaben,
  ergebnisse,
  onNeu,
}: {
  d: Drill;
  aufgaben: OeffentlicheAufgabe[];
  ergebnisse: (Ergebnis | null)[];
  onNeu: () => void;
}) {
  const bewertet = ergebnisse.filter((e): e is Ergebnis => e !== null);
  const schnitt = bewertet.length ? Math.round(bewertet.reduce((n, e) => n + e.punkte, 0) / bewertet.length) : 0;
  const stil = punkteStil(schnitt);
  const richtig = bewertet.filter((e) => e.punkte === 100).length;

  // Ganzer Fall: dort, wo es am schwächsten lief – sonst der erste mit Fall.
  const mitFall = aufgaben
    .map((a, i) => ({ a, p: ergebnisse[i]?.punkte ?? 0 }))
    .filter((x) => x.a.caseId)
    .sort((x, y) => x.p - y.p)[0]?.a;
  const station = mitFall?.station;

  return (
    <div className="space-y-6">
      <section className="card p-6 sm:p-8">
        <p className="eyebrow">
          <IconTarget className="h-4 w-4" /> Runde geschafft
        </p>
        <h1 className="mt-2 text-[28px] font-extrabold leading-9">{d.titel}</h1>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className={`flex items-center gap-2 rounded-[12px] border px-4 py-2 font-semibold ${stil.klasse}`}>
            <span className="text-[26px] tabular-nums">{schnitt}</span>
            <span>/ 100 im Schnitt · {stil.text}</span>
          </span>
          {d.modus === "auswahl" && (
            <span className="text-[14px] text-muted">
              {richtig} von {aufgaben.length} richtig
            </span>
          )}
        </div>
        <ol className="mt-6 space-y-2">
          {aufgaben.map((a, i) => {
            const e = ergebnisse[i];
            return (
              <li key={a.id} className="flex items-start gap-3 text-[14px] leading-6">
                <span
                  className={`mt-0.5 inline-flex h-6 min-w-10 shrink-0 items-center justify-center rounded-full px-2 text-[12px] font-bold tabular-nums ${
                    e ? punkteStil(e.punkte).klasse + " border" : "border border-border text-muted"
                  }`}
                >
                  {e ? e.punkte : "–"}
                </span>
                <span className="min-w-0">
                  {a.zitat ? `„${a.zitat.text}“` : a.aufgabe}
                  {e?.feedback?.verbesserung[0] && (
                    <span className="block text-muted">{e.feedback.verbesserung[0]}</span>
                  )}
                </span>
              </li>
            );
          })}
        </ol>
      </section>

      {mitFall?.caseId && (
        <section className="card flex flex-col gap-4 border-accent/40 bg-gradient-to-r from-accent-soft to-card p-5 sm:flex-row sm:items-center">
          <span className="min-w-0 flex-1">
            <span className="block font-bold">Jetzt im ganzen Fall anwenden</span>
            <span className="mt-1 block text-[14px] leading-6 text-muted">
              {mitFall.fall}
              {station ? ` · ${STATIONS[station].label}` : ""} – üben Sie das Gelernte in der kompletten Aufgabe mit
              echter Zeit.
            </span>
          </span>
          <Link href={`/training/${mitFall.caseId}`} className="btn btn-primary shrink-0">
            Ganzen Fall üben <IconArrowRight className="h-4 w-4" />
          </Link>
        </section>
      )}

      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={onNeu} className="btn btn-primary btn-lg">
          Neue Runde
        </button>
        <Link href="/drills" className="btn btn-secondary btn-lg">
          Alle Drills
        </Link>
      </div>
    </div>
  );
}
