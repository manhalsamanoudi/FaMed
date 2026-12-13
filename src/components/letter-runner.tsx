"use client";

import { freundlicherFehler } from "@/lib/fehlertext";
import { useEffect, useRef, useState } from "react";
import { STATIONS, type PublicCase } from "@/lib/cases/schema";
import { useAktivHalten } from "@/lib/access/inaktivitaet";
import { sendeZurBewertung } from "@/lib/evaluation/client";
import type { EvaluateResponse } from "@/lib/evaluation/schema";
import type { Pruefungsmodus } from "./station-runner";
import { CaseSheet } from "./case-sheet";
import { EvaluationReport } from "./evaluation-report";
import { IconForward, IconHeadphones, IconPause, IconPlay, IconRewind } from "./icons";
import { RunnerHeader } from "./runner-header";
import { formatTime } from "@/lib/zeit";
import { cssVars } from "@/lib/css-vars";

type Phase = "bereit" | "laeuft" | "abgegeben";

/** Schriftliche Station: Gespräch anhören (pausier-/spulbar) und Arztbrief schreiben. */
export function LetterRunner({ caseData, pruefung }: { caseData: PublicCase; pruefung?: Pruefungsmodus }) {
  const station = STATIONS.arztbrief;
  const [phase, setPhase] = useState<Phase>("bereit");
  const [remaining, setRemaining] = useState(caseData.durationSeconds);
  const [text, setText] = useState("");
  const [evalState, setEvalState] = useState<
    | { kind: "none" }
    | { kind: "loading" }
    | { kind: "done"; result: EvaluateResponse }
    | { kind: "error"; message: string }
  >({ kind: "none" });

  const audioRef = useRef<HTMLAudioElement>(null);
  const [audioFehler, setAudioFehler] = useState(false);
  /** play() kann vom Browser abgelehnt werden (Autoplay-Sperre) – dann startet man per Knopf. */
  const abspielen = () => {
    audioRef.current?.play().catch(() => setPlaying(false));
  };
  const deadline = useRef(0);
  const [audioTime, setAudioTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [playing, setPlaying] = useState(false);
  useAktivHalten(phase === "laeuft" || playing || evalState.kind === "loading");

  // Die Metadaten können schon vor der Hydration geladen sein – dann kam onLoadedMetadata zu früh.
  useEffect(() => {
    const t = setTimeout(() => {
      const a = audioRef.current;
      if (a && a.readyState >= 1 && Number.isFinite(a.duration)) setAudioDuration(a.duration);
    }, 0);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (phase !== "laeuft") return;
    const t = setInterval(() => {
      const left = Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) aktuell.current.abgeben();
    }, 250);
    return () => clearInterval(t);
  }, [phase]);

  /** Brief abgeben – im Prüfungsmodus geht er direkt an die Gesamtprüfung. */
  function abgeben() {
    if (abgegeben.current) return;
    abgegeben.current = true;
    audioRef.current?.pause();
    setPhase("abgegeben");
    pruefung?.onAbgabe({ art: "brief", caseId: caseData.id, brief: aktuell.current.text });
  }
  const abgegeben = useRef(false);
  const aktuell = useRef({ abgeben, start, text });
  useEffect(() => {
    aktuell.current = { abgeben, start, text };
  });

  // Prüfungsmodus: Zeit und Gespräch laufen sofort los (der Klick kam schon im Übergang).
  const imPruefungsmodus = Boolean(pruefung);
  useEffect(() => {
    if (!imPruefungsmodus) return;
    const t = setTimeout(() => aktuell.current.start(), 0);
    return () => clearTimeout(t);
  }, [imPruefungsmodus]);

  function start() {
    abgegeben.current = false;
    deadline.current = Date.now() + caseData.durationSeconds * 1000;
    setRemaining(caseData.durationSeconds);
    setPhase("laeuft");
    abspielen();
  }

  function seek(delta: number) {
    const a = audioRef.current;
    if (a) a.currentTime = Math.min(Math.max(0, a.currentTime + delta), a.duration || 0);
  }

  /** Zurück zum Anfang: Zeit, Aufnahme und Text zurücksetzen. */
  function zuruecksetzen() {
    audioRef.current?.pause();
    if (audioRef.current) audioRef.current.currentTime = 0;
    abgegeben.current = false;
    setText("");
    setEvalState({ kind: "none" });
    setPhase("bereit");
    setRemaining(caseData.durationSeconds);
  }

  async function evaluate() {
    setEvalState({ kind: "loading" });
    try {
      const result = await sendeZurBewertung({ art: "brief", caseId: caseData.id, brief: text });
      if (result) setEvalState({ kind: "done", result });
    } catch (err) {
      setEvalState({ kind: "error", message: freundlicherFehler(err, "Die Bewertung ist fehlgeschlagen. Bitte erneut auswerten.") });
    }
  }

  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const locked = phase !== "laeuft";
  const fortschritt = audioDuration ? (audioTime / audioDuration) * 100 : 0;

  return (
    <main className="flex-1">
      <RunnerHeader
        pruefung={pruefung?.fortschritt}
        stationType="arztbrief"
        title={caseData.title}
        remainingSeconds={remaining}
        warn={phase === "laeuft" && remaining <= 120}
      />

      <div className="mx-auto w-full max-w-6xl px-4 py-6">
        <div className="grid items-start gap-5 lg:grid-cols-[1fr_1.15fr]">
          <section className="card p-5 sm:p-6" aria-labelledby="aufgabenblatt">
            <h2 id="aufgabenblatt" className="mb-4 text-[20px] font-semibold leading-7">
              Aufgabenblatt
            </h2>
            <CaseSheet sheet={caseData.sheet} />
          </section>

          <section className="space-y-5 lg:sticky lg:top-4">
            <div className="card p-5">
              <h2 className="flex items-center gap-2 text-base font-semibold">
                <IconHeadphones className="h-5 w-5 text-accent-text" />
                Anamnesegespräch anhören
              </h2>
              {caseData.audioSrc && (
                <audio
                  ref={audioRef}
                  src={caseData.audioSrc}
                  preload="metadata"
                  onTimeUpdate={(e) => setAudioTime(e.currentTarget.currentTime)}
                  onLoadedMetadata={(e) => setAudioDuration(e.currentTarget.duration)}
                  onPlay={() => setPlaying(true)}
                  onPause={() => setPlaying(false)}
                  onError={() => setAudioFehler(true)}
                  onCanPlay={() => setAudioFehler(false)}
                />
              )}
              <div className="mt-4 flex items-center gap-2">
                <button
                  type="button"
                  disabled={locked}
                  onClick={() => seek(-10)}
                  className="btn btn-subtle px-2.5"
                  aria-label="10 Sekunden zurück"
                  title="10 Sekunden zurück"
                >
                  <IconRewind className="h-5 w-5" />
                  <span className="text-[12px] tabular-nums">10</span>
                </button>
                <button
                  type="button"
                  disabled={locked}
                  onClick={() => (playing ? audioRef.current?.pause() : abspielen())}
                  className="btn btn-primary h-10 w-10 rounded-full p-0"
                  aria-label={playing ? "Pause" : "Abspielen"}
                  title={playing ? "Pause" : "Abspielen"}
                >
                  {playing ? <IconPause className="h-4 w-4" /> : <IconPlay className="ml-0.5 h-4 w-4" />}
                </button>
                <button
                  type="button"
                  disabled={locked}
                  onClick={() => seek(10)}
                  className="btn btn-subtle px-2.5"
                  aria-label="10 Sekunden vor"
                  title="10 Sekunden vor"
                >
                  <span className="text-[12px] tabular-nums">10</span>
                  <IconForward className="h-5 w-5" />
                </button>
                <span className="ml-auto font-mono text-[13px] tabular-nums text-muted">
                  {formatTime(audioTime)} / {audioDuration ? formatTime(audioDuration) : "–:–"}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={audioDuration || 0}
                step={0.1}
                value={audioTime}
                disabled={locked}
                onChange={(e) => {
                  if (audioRef.current) audioRef.current.currentTime = Number(e.target.value);
                }}
                className="fluent-slider mt-3 w-full"
                style={cssVars({ fortschritt: `${fortschritt}%` })}
                aria-label="Position im Gespräch"
              />
              {audioFehler && (
                <p className="msg msg-error mt-3 text-danger" role="alert">
                  Die Aufnahme konnte nicht geladen werden. Bitte prüfen Sie Ihre Internetverbindung und laden Sie
                  die Seite neu.
                </p>
              )}
            </div>

            <div className="card p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold">Arztbrief</h2>
                <span className="badge">{words} Wörter</span>
              </div>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                disabled={locked}
                spellCheck={false}
                autoCorrect="off"
                autoCapitalize="off"
                autoComplete="off"
                placeholder={
                  phase === "bereit"
                    ? "Klicken Sie auf „Station starten“. Danach läuft die Zeit, und Sie können das Gespräch anhören und schreiben."
                    : "Sehr geehrte Frau Kollegin, sehr geehrter Herr Kollege, …"
                }
                className="input mt-3 h-[22rem] resize-y py-2 font-[inherit] text-[15px] leading-6"
              />
              <p className="label-caption mt-2">
                Wie in der Prüfung ohne Rechtschreibprüfung. Patientenaussagen im Konjunktiv I wiedergeben.
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {phase === "bereit" && (
                  <button type="button" onClick={start} className="btn btn-primary btn-lg">
                    Station starten ({station.minuten} Min.)
                  </button>
                )}
                {phase === "laeuft" && (
                  <button
                    type="button"
                    onClick={() => {
                      if (pruefung && !window.confirm("Brief jetzt abgeben? Danach können Sie nichts mehr ändern.")) return;
                      abgeben();
                    }}
                    className="btn btn-primary btn-lg"
                  >
                    Brief abgeben
                  </button>
                )}
                {phase === "laeuft" && !pruefung && (
                  <button
                    type="button"
                    onClick={() => {
                      if (words > 0 && !window.confirm("Station abbrechen? Ihr Text wird verworfen.")) return;
                      zuruecksetzen();
                    }}
                    className="btn btn-secondary btn-lg"
                  >
                    Abbrechen
                  </button>
                )}
                {pruefung && phase === "laeuft" && (
                  <button type="button" onClick={pruefung.onAbbrechen} className="btn btn-subtle btn-lg">
                    Gesamtprüfung abbrechen
                  </button>
                )}
                {phase === "abgegeben" && !pruefung && evalState.kind !== "loading" && (
                  <>
                    <button
                      type="button"
                      disabled={words < 5}
                      onClick={() => void evaluate()}
                      className="btn btn-primary btn-lg"
                    >
                      {evalState.kind === "done" ? "Erneut auswerten" : "Auswertung starten"}
                    </button>
                    <button type="button" onClick={zuruecksetzen} className="btn btn-secondary btn-lg">
                      Neu beginnen
                    </button>
                  </>
                )}
              </div>
              {phase === "abgegeben" && remaining === 0 && (
                <p className="msg msg-warning mt-3">Die Zeit ist abgelaufen. Ihr Brief wurde abgegeben.</p>
              )}
            </div>
          </section>
        </div>

        {evalState.kind === "loading" && (
          <p className="msg msg-info mt-6" role="status">
            Auswertung läuft … Die Bewertung dauert ca. 1–2 Minuten, bitte um Geduld!
          </p>
        )}
        {evalState.kind === "error" && (
          <p className="msg msg-error mt-6 text-danger" role="alert">
            {evalState.message}
          </p>
        )}
        {evalState.kind === "done" && <EvaluationReport result={evalState.result} schriftlich />}
      </div>
    </main>
  );
}
