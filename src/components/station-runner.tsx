"use client";

import { freundlicherFehler } from "@/lib/fehlertext";
import { useCallback, useEffect, useRef, useState } from "react";
import { STATIONS, type PublicCase } from "@/lib/cases/schema";
import { CaseSheet } from "./case-sheet";
import { useAktivHalten } from "@/lib/access/inaktivitaet";
import { sendeZurBewertung, type Abgabe } from "@/lib/evaluation/client";
import type { EvaluateResponse } from "@/lib/evaluation/schema";
import { formatTranscript, sichtbarerText } from "@/lib/live/transcript";
import { useLiveConversation } from "@/lib/live/use-live-conversation";
import { EvaluationReport } from "./evaluation-report";
import { IconHeadphones, IconMic } from "./icons";
import { RunnerHeader } from "./runner-header";
import { formatTime } from "@/lib/zeit";

/** Ablauf wie in der Prüfung: erst Vorbereitung (Aufgabenblatt lesen), dann automatisch das Gespräch. */
type Phase = "bereit" | "vorbereitung" | "gespraech";

const STATUS_TEXT = {
  idle: "Bereit",
  connecting: "Verbinde …",
  live: "Gespräch läuft",
  reconnecting: "Verbindung wird wiederhergestellt …",
  ended: "Gespräch beendet",
  error: "Fehler",
} as const;

/**
 * Prüfungsmodus (Gesamtprüfung): Station startet sofort, ohne Transkript und ohne eigene Auswertung –
 * nach dem Gespräch geht die Abgabe an onAbgabe. Die Vorbereitung darf übersprungen werden.
 */
export type Pruefungsmodus = {
  onAbgabe: (a: Abgabe) => void;
  /** ganze Gesamtprüfung abbrechen (fragt selbst nach) */
  onAbbrechen: () => void;
  /** steht über dem Titel, z. B. „Gesamtprüfung · Aufgabe 2 von 5“ */
  fortschritt: string;
};

export function StationRunner({ caseData, pruefung }: { caseData: PublicCase; pruefung?: Pruefungsmodus }) {
  const conv = useLiveConversation(caseData.id, caseData.durationSeconds);
  const [showTranscript, setShowTranscript] = useState(true);
  const [evalState, setEvalState] = useState<
    | { kind: "none" }
    | { kind: "loading" }
    | { kind: "done"; result: EvaluateResponse }
    | { kind: "error"; message: string }
  >({ kind: "none" });

  const station = STATIONS[caseData.stationType];
  const vorbereitungSekunden = station.vorbereitung * 60;
  const gespraechMinuten = Math.round(caseData.durationSeconds / 60);
  const [phase, setPhase] = useState<Phase>("bereit");
  const [vorbereitungRest, setVorbereitungRest] = useState(vorbereitungSekunden);
  const [mikrofonHinweis, setMikrofonHinweis] = useState<string | null>(null);
  const vorbereitungEnde = useRef(0);

  // Immer die aktuelle start-Funktion verwenden (für den automatischen Start nach der Vorbereitung)
  const startRef = useRef(conv.start);
  useEffect(() => {
    startRef.current = conv.start;
  }, [conv.start]);

  // Countdown der Vorbereitungszeit; bei 0:00 beginnt das Gespräch automatisch
  useEffect(() => {
    if (phase !== "vorbereitung") return;
    const id = setInterval(() => {
      const rest = Math.max(0, Math.ceil((vorbereitungEnde.current - Date.now()) / 1000));
      setVorbereitungRest(rest);
      if (rest === 0) {
        clearInterval(id);
        setPhase("gespraech");
        void startRef.current();
      }
    }, 200);
    return () => clearInterval(id);
  }, [phase]);

  function gespraechStarten() {
    setEvalState({ kind: "none" });
    setMikrofonHinweis(null);
    setPhase("gespraech");
    void conv.start();
  }

  function stationStarten() {
    setEvalState({ kind: "none" });
    setMikrofonHinweis(null);
    if (vorbereitungSekunden === 0) return gespraechStarten();
    vorbereitungEnde.current = Date.now() + vorbereitungSekunden * 1000;
    setVorbereitungRest(vorbereitungSekunden);
    setPhase("vorbereitung");
    // Mikrofonfreigabe schon jetzt einholen, damit das Gespräch danach ohne Rückfrage startet
    navigator.mediaDevices
      ?.getUserMedia({ audio: true })
      .then((s) => s.getTracks().forEach((t) => t.stop()))
      .catch(() =>
        setMikrofonHinweis(
          "Kein Mikrofonzugriff. Bitte erlauben Sie das Mikrofon im Browser, sonst kann das Gespräch nicht starten.",
        ),
      );
  }

  const isRunning = conv.status === "live" || conv.status === "reconnecting";
  const inVorbereitung = phase === "vorbereitung";
  useAktivHalten(inVorbereitung || isRunning || conv.status === "connecting" || evalState.kind === "loading");
  const zeigeVorbereitung = vorbereitungSekunden > 0 && phase !== "gespraech";
  const sheet = caseData.sheet;
  const partnerLabel = caseData.rolle === "kollege" ? "Kolleg:in" : "Patient:in";
  const partnerInitial = sheet.gespraechspartner
    .replace(/^(Herr|Frau|Dr\.)\s+/g, "")
    .replace(/^[A-Z]\.\s*/, "")
    .charAt(0);

  const abgabe = (): Abgabe => ({
    art: "gespraech",
    caseId: caseData.id,
    audio: conv.getRecording(),
    transkript: formatTranscript(conv.turns, {
      user: "Zahnarzt",
      actor: partnerLabel,
    }),
  });

  // Prüfungsmodus: sofort mit der Vorbereitung beginnen (der Klick kam schon im Übergang) …
  const imPruefungsmodus = Boolean(pruefung);
  const aktuell = useRef({ stationStarten, abgabe, pruefung });
  useEffect(() => {
    aktuell.current = { stationStarten, abgabe, pruefung };
  });
  useEffect(() => {
    if (!imPruefungsmodus) return;
    // Zeitverzögert, damit ein doppelter Effektlauf (Entwicklungsmodus) nur einmal startet.
    const t = setTimeout(() => aktuell.current.stationStarten(), 0);
    return () => clearTimeout(t);
  }, [imPruefungsmodus]);

  // … und nach dem Gespräch (Zeit um oder beendet) genau einmal abgeben.
  const abgegeben = useRef(false);
  const gebeAb = useCallback(() => {
    if (abgegeben.current) return;
    abgegeben.current = true;
    aktuell.current.pruefung?.onAbgabe(aktuell.current.abgabe());
  }, []);
  useEffect(() => {
    if (imPruefungsmodus && phase === "gespraech" && conv.status === "ended") gebeAb();
  }, [imPruefungsmodus, phase, conv.status, gebeAb]);

  function stationUeberspringen() {
    if (!window.confirm("Station ohne (vollständiges) Gespräch beenden und zur nächsten Station gehen?")) return;
    void conv.stop();
    gebeAb();
  }

  /** Training: Vorbereitung abbrechen – zurück zum Anfang, es läuft noch nichts. */
  function vorbereitungAbbrechen() {
    setPhase("bereit");
    setVorbereitungRest(vorbereitungSekunden);
    setMikrofonHinweis(null);
  }

  function gespraechBeenden() {
    if (pruefung && !window.confirm("Gespräch jetzt beenden? Die Station wird dann abgegeben.")) return;
    void conv.stop();
  }

  async function evaluate() {
    setEvalState({ kind: "loading" });
    try {
      const result = await sendeZurBewertung(abgabe());
      if (result) setEvalState({ kind: "done", result });
    } catch (err) {
      setEvalState({
        kind: "error",
        message: freundlicherFehler(err, "Die Bewertung ist fehlgeschlagen. Bitte erneut auswerten."),
      });
    }
  }

  return (
    <main className="flex-1">
      <RunnerHeader
        pruefung={pruefung?.fortschritt}
        stationType={caseData.stationType}
        title={caseData.title}
        remainingSeconds={zeigeVorbereitung ? vorbereitungRest : conv.remainingSeconds}
        warn={isRunning && conv.remainingSeconds <= 60}
        zeitLabel={vorbereitungSekunden === 0 ? undefined : zeigeVorbereitung ? "Vorbereitungszeit" : "Gesprächszeit"}
      />

      <div className="mx-auto w-full max-w-6xl px-4 py-6">
        <div
          className={`grid items-start gap-5 ${caseData.roentgen ? "lg:grid-cols-[1.65fr_1fr]" : "lg:grid-cols-[1.25fr_1fr]"}`}
        >
          {/* Aufgabenblatt */}
          <section className="card p-5 sm:p-6" aria-labelledby="aufgabenblatt">
            <h2 id="aufgabenblatt" className="mb-4 text-[20px] font-semibold leading-7">
              Aufgabenblatt
            </h2>
            <CaseSheet sheet={sheet} roentgen={caseData.roentgen} />
          </section>

          {/* Gesprächspartner */}
          <section className="card flex flex-col p-5 lg:sticky lg:top-4" aria-label="Gespräch">
            <div className="flex items-center gap-4">
              <div
                className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-[22px] font-semibold transition ${
                  conv.actorSpeaking
                    ? "bg-accent text-accent-foreground ring-4 ring-accent/25"
                    : "bg-accent-soft text-accent-text"
                }`}
                aria-hidden
              >
                {partnerInitial}
              </div>
              <div>
                <p className="text-base font-semibold">{sheet.gespraechspartner}</p>
                <p className="flex items-center gap-1.5 text-muted" role="status">
                  <span
                    aria-hidden
                    className={`inline-block h-2 w-2 rounded-full ${
                      isRunning ? "bg-success" : conv.status === "error" ? "bg-danger" : "bg-border-strong"
                    }`}
                  />
                  {conv.actorSpeaking
                    ? `${partnerLabel} spricht …`
                    : inVorbereitung
                      ? "Vorbereitung läuft"
                      : STATUS_TEXT[conv.status]}
                </p>
              </div>
            </div>

            <div className="mt-5">
              <p className="label-caption flex items-center gap-1">
                <IconMic className="h-3.5 w-3.5" />
                Ihr Mikrofon
              </p>
              <div className="meter mt-1.5">
                <div
                  className="h-full rounded-[2px] bg-accent transition-[width] duration-100"
                  style={{
                    width: `${isRunning ? Math.min(100, conv.micLevel * 600) : 0}%`,
                  }}
                />
              </div>
            </div>

            {pruefung ? (
              <div className="mt-5 flex flex-wrap gap-2">
                {conv.status === "error" && phase === "gespraech" ? (
                  <>
                    <button type="button" onClick={gespraechStarten} className="btn btn-primary btn-lg">
                      Gespräch erneut starten
                    </button>
                    <button type="button" onClick={stationUeberspringen} className="btn btn-secondary btn-lg">
                      Zur nächsten Station
                    </button>
                  </>
                ) : inVorbereitung ? (
                  <button type="button" onClick={gespraechStarten} className="btn btn-primary btn-lg">
                    Vorbereitung überspringen
                  </button>
                ) : (
                  (isRunning || conv.status === "connecting") && (
                    <button
                      type="button"
                      onClick={gespraechBeenden}
                      className="btn btn-danger btn-lg"
                    >
                      Gespräch beenden
                    </button>
                  )
                )}
                <button type="button" onClick={pruefung.onAbbrechen} className="btn btn-subtle btn-lg">
                  Gesamtprüfung abbrechen
                </button>
              </div>
            ) : (
              <div className="mt-5 flex flex-wrap gap-2">
                {inVorbereitung ? (
                  <>
                    <button type="button" onClick={gespraechStarten} className="btn btn-primary btn-lg">
                      Vorbereitung überspringen
                    </button>
                    <button type="button" onClick={vorbereitungAbbrechen} className="btn btn-secondary btn-lg">
                      Abbrechen
                    </button>
                  </>
                ) : conv.status === "error" && phase === "gespraech" ? (
                  <button type="button" onClick={gespraechStarten} className="btn btn-primary btn-lg">
                    Gespräch erneut starten
                  </button>
                ) : !isRunning && conv.status !== "connecting" ? (
                  <>
                    <button type="button" onClick={stationStarten} className="btn btn-primary btn-lg">
                      {conv.status === "idle" ? "Station starten" : "Station neu starten"}
                    </button>
                    {vorbereitungSekunden > 0 && (
                      <button type="button" onClick={gespraechStarten} className="btn btn-secondary btn-lg">
                        Ohne Vorbereitung starten
                      </button>
                    )}
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => void conv.stop()}
                    className="btn btn-danger btn-lg"
                  >
                    Gespräch beenden
                  </button>
                )}
                {(conv.status === "ended" || (conv.status === "error" && conv.turns.length > 0)) &&
                  evalState.kind !== "loading" && (
                  <button type="button" onClick={() => void evaluate()} className="btn btn-secondary btn-lg">
                    {evalState.kind === "done" ? "Erneut auswerten" : "Auswertung starten"}
                  </button>
                )}
              </div>
            )}

            {phase === "bereit" && conv.status === "idle" && (
              <div className="msg msg-info mt-4 flex gap-2.5">
                <IconHeadphones className="mt-0.5 h-5 w-5 shrink-0 text-accent-text" />
                <div className="space-y-1.5">
                  {vorbereitungSekunden > 0 ? (
                    <>
                      <p className="font-semibold">Ablauf wie in der Prüfung: {station.minuten} Minuten insgesamt</p>
                      <ol className="list-decimal space-y-0.5 pl-5">
                        <li>{station.vorbereitung} Minuten Vorbereitung: Aufgabenblatt lesen und Notizen machen</li>
                        <li>{gespraechMinuten} Minuten Gespräch: Es beginnt danach automatisch.</li>
                      </ol>
                    </>
                  ) : (
                    <p>Die {gespraechMinuten} Minuten laufen ab Gesprächsstart.</p>
                  )}
                  <p>
                    Setzen Sie Kopfhörer auf und beginnen Sie das Gespräch selbst
                    {caseData.rolle === "kollege"
                      ? " – z. B. „Guten Tag, Frau Dr. …, ich möchte Ihnen kurz einen Patienten vorstellen.“"
                      : " – z. B. mit Begrüßung und Vorstellung."}
                  </p>
                </div>
              </div>
            )}
            {inVorbereitung && (
              <div className="msg msg-info mt-4" role="status">
                <p>
                  <span className="font-semibold">Vorbereitungszeit.</span> Lesen Sie das Aufgabenblatt in Ruhe. Das
                  Gespräch beginnt automatisch in{" "}
                  <span className="font-semibold tabular-nums">{formatTime(vorbereitungRest)}</span>.
                </p>
                <div
                  className="meter mt-2.5"
                  role="progressbar"
                  aria-label="Vorbereitungszeit"
                  aria-valuemin={0}
                  aria-valuemax={vorbereitungSekunden}
                  aria-valuenow={vorbereitungSekunden - vorbereitungRest}
                >
                  <div
                    className="h-full rounded-[2px] bg-accent transition-[width] duration-200 ease-linear"
                    style={{
                      width: `${(100 * (vorbereitungSekunden - vorbereitungRest)) / vorbereitungSekunden}%`,
                    }}
                  />
                </div>
              </div>
            )}
            {mikrofonHinweis && inVorbereitung && (
              <p className="msg msg-warning mt-4" role="alert">
                {mikrofonHinweis}
              </p>
            )}
            {conv.error && (
              <p className="msg msg-error mt-4 text-danger" role="alert">
                {conv.error}
              </p>
            )}

            {/* In der Prüfung gibt es kein Transkript zum Mitlesen. */}
            {!pruefung && (
              <>
                <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
                  <h2 className="font-semibold">Live-Transkript</h2>
                  <label className="flex cursor-pointer items-center gap-2 text-muted">
                    <input
                      type="checkbox"
                      checked={showTranscript}
                      onChange={(e) => setShowTranscript(e.target.checked)}
                      className="h-4 w-4 accent-[var(--accent)]"
                    />
                    anzeigen
                  </label>
                </div>
                {showTranscript && (
                  <ol className="mt-2 max-h-80 space-y-2 overflow-y-auto">
                    {conv.turns
                      .map((t) => ({ ...t, text: sichtbarerText(t.text) }))
                      .filter((t) => t.text.length > 0)
                      .map((t) => (
                        <li key={t.id}>
                          <span className={`font-semibold ${t.role === "user" ? "text-accent-text" : ""}`}>
                            {t.role === "user" ? "Sie" : partnerLabel}:
                          </span>{" "}
                          {t.text}
                        </li>
                      ))}
                    {conv.turns.length === 0 && <li className="text-muted">Noch nichts gesprochen.</li>}
                  </ol>
                )}
              </>
            )}
          </section>
        </div>

        {evalState.kind === "loading" && (
          <p className="msg msg-info mt-6" role="status">
            Auswertung läuft … Die Bewertung dauert ca. 1–3 Minuten, bitte um Geduld!
          </p>
        )}
        {evalState.kind === "error" && (
          <p className="msg msg-error mt-6 text-danger" role="alert">
            {evalState.message}
          </p>
        )}
        {evalState.kind === "done" && <EvaluationReport result={evalState.result} />}
      </div>
    </main>
  );
}
