"use client";

import { GoogleGenAI, Modality, type LiveServerMessage, type Session } from "@google/genai";
import { useCallback, useEffect, useRef, useState } from "react";
import { MicCapture, PcmPlayer } from "@/lib/audio/browser-audio";
import { INPUT_SAMPLE_RATE, base64ToInt16, encodeWav, int16ToBase64 } from "@/lib/audio/pcm";
import { handleUnauthorized } from "@/lib/access/client-events";
import { apiFehler, freundlicherFehler, NutzerFehler } from "@/lib/fehlertext";
import { TonSperre } from "./ton-sperre";
import { appendTranscript, sichtbarerText, type Turn } from "./transcript";

export type ConversationStatus = "idle" | "connecting" | "live" | "reconnecting" | "ended" | "error";

/** Ab diesem Pegel (RMS) gilt Mikrofon-Input als Sprache. */
const VOICE_LEVEL = 0.02;
const START_FEHLER = "Das Gespräch konnte nicht gestartet werden. Bitte versuchen Sie es erneut.";
const VERBINDUNG_WEG =
  "Die Verbindung zum Gesprächspartner wurde unterbrochen. Was Sie bis hierhin gesagt haben, bleibt erhalten und kann bewertet werden – oder Sie starten das Gespräch neu.";

/** Latenzen darüber sind keine Antwortzeiten (z. B. Rolle hat von sich aus gesprochen). */
const MAX_PLAUSIBLE_LATENCY_MS = 10_000;

/**
 * Sicherheitsnetz: Live-Tests zeigten, dass die Rolle eine klar verstandene Frage gelegentlich
 * überhört (sie „schweigt“ wie bei einer bloßen Aussage). Endet das Gesagte mit „?“ und kommt so
 * lange keine Antwort, bekommt die Rolle einen unsichtbaren Hinweis. Normale Antworten kommen
 * nach 1,5–3 s.
 */
export const NACHHAKEN_MS = 4_000;
export const NACHHAK_HINWEIS =
  "(Regiehinweis, nicht vorlesen und nicht kommentieren: Die letzte Äußerung deines Gegenübers war eine Frage an dich und ist noch unbeantwortet. Antworte jetzt kurz und natürlich auf Deutsch.)";

/** Soll die Rolle jetzt an eine offene Frage erinnert werden? (rein, damit testbar) */
export function sollNachhaken(z: {
  jetzt: number;
  eingabe: string;
  letzteEingabeAt: number;
  letzteStimmeAt: number;
  rolleHatGeantwortet: boolean;
  rolleSprichtGerade: boolean;
  schonNachgehaktFuer: string | null;
}): boolean {
  const frage = sichtbarerText(z.eingabe);
  return (
    frage.endsWith("?") &&
    !z.rolleHatGeantwortet &&
    !z.rolleSprichtGerade &&
    z.schonNachgehaktFuer !== frage &&
    z.jetzt - z.letzteEingabeAt >= NACHHAKEN_MS &&
    z.jetzt - z.letzteStimmeAt >= 1_500
  );
}

type Internals = {
  session: Session | null;
  mic: MicCapture | null;
  player: PcmPlayer | null;
  /** Lässt Ton der Rolle erst durch, wenn das Transkript echte Worte zeigt (siehe ton-sperre.ts). */
  sperre: TonSperre | null;
  recorded: Int16Array[];
  resumeHandle: string | null;
  lastVoiceAt: number;
  lastActorTurnEndAt: number;
  awaitingFirstAudio: boolean;
  endedByUser: boolean;
  reconnecting: boolean;
  setupDone: boolean;
  deadline: number;
  interval: ReturnType<typeof setInterval> | null;
  /** Was der Prüfling seit der letzten Antwort der Rolle gesagt hat (für das Sicherheitsnetz). */
  eingabeSeitAntwort: string;
  letzteEingabeAt: number;
  rolleHatGeantwortet: boolean;
  nachgehaktFuer: string | null;
};

function freshInternals(): Internals {
  return {
    session: null,
    mic: null,
    player: null,
    sperre: null,
    recorded: [],
    resumeHandle: null,
    lastVoiceAt: 0,
    lastActorTurnEndAt: 0,
    awaitingFirstAudio: true,
    endedByUser: false,
    reconnecting: false,
    setupDone: false,
    deadline: 0,
    interval: null,
    eingabeSeitAntwort: "",
    letzteEingabeAt: 0,
    rolleHatGeantwortet: true,
    nachgehaktFuer: null,
  };
}

export function useLiveConversation(caseId: string, durationSeconds: number) {
  const [status, setStatus] = useState<ConversationStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [actorSpeaking, setActorSpeaking] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [latencies, setLatencies] = useState<number[]>([]);
  const [remainingSeconds, setRemainingSeconds] = useState(durationSeconds);

  const r = useRef<Internals>(freshInternals());

  const teardown = useCallback(async (i: Internals = r.current) => {
    if (i.interval) clearInterval(i.interval);
    i.interval = null;
    try {
      i.session?.close();
    } catch {
      // Sitzung war bereits geschlossen
    }
    i.session = null;
    await i.mic?.stop();
    i.mic = null;
    await i.player?.close();
    i.player = null;
    i.sperre = null;
  }, []);

  const stop = useCallback(async () => {
    r.current.endedByUser = true;
    await teardown();
    setActorSpeaking(false);
    setStatus("ended");
  }, [teardown]);

  const fail = useCallback(
    async (message: string) => {
      r.current.endedByUser = true;
      await teardown();
      setError(message);
      setStatus("error");
    },
    [teardown],
  );

  const handleMessage = useCallback((msg: LiveServerMessage) => {
    const i = r.current;
    // Erst nach der Einrichtung Mikrofon-Ton senden, sonst kann die Spracherkennung hängen.
    if (msg.setupComplete) i.setupDone = true;
    const update = msg.sessionResumptionUpdate;
    if (update?.resumable && update.newHandle) i.resumeHandle = update.newHandle;

    const sc = msg.serverContent;
    if (!sc) return;

    if (sc.interrupted) {
      i.sperre?.zugEnde();
      i.player?.flush();
      i.awaitingFirstAudio = true;
    }
    if (sc.inputTranscription?.text) {
      const text = sc.inputTranscription.text;
      if (i.rolleHatGeantwortet) i.eingabeSeitAntwort = "";
      i.eingabeSeitAntwort += text;
      i.letzteEingabeAt = performance.now();
      i.rolleHatGeantwortet = false;
      setTurns((t) => appendTranscript(t, "user", text));
    }
    if (sc.outputTranscription?.text) {
      const text = sc.outputTranscription.text;
      // Nur echte Worte zählen als Antwort – nicht Schweige-Markierungen wie „<no speech>“.
      if (sichtbarerText(text)) i.rolleHatGeantwortet = true;
      i.sperre?.text(text);
      setTurns((t) => appendTranscript(t, "actor", text));
    }
    for (const part of sc.modelTurn?.parts ?? []) {
      const data = part.inlineData?.data;
      if (!data || !part.inlineData?.mimeType?.startsWith("audio/")) continue;
      if (i.awaitingFirstAudio) {
        i.awaitingFirstAudio = false;
        const userSpokeSinceLastTurn = i.lastVoiceAt > i.lastActorTurnEndAt;
        const latency = performance.now() - i.lastVoiceAt;
        if (userSpokeSinceLastTurn && latency < MAX_PLAUSIBLE_LATENCY_MS) {
          setLatencies((l) => [...l, Math.round(latency)]);
        }
      }
      i.sperre?.ton(base64ToInt16(data), performance.now());
    }
    if (sc.turnComplete) {
      i.sperre?.zugEnde();
      i.awaitingFirstAudio = true;
      i.lastActorTurnEndAt = performance.now();
    }
  }, []);

  // connect und handleClose verweisen aufeinander (Wiederverbindung) – daher über eine Ref.
  const connectRef = useRef<(resumeHandle?: string) => Promise<void>>(async () => undefined);

  const handleClose = useCallback(
    (e: CloseEvent) => {
      const i = r.current;
      if (i.endedByUser || i.reconnecting) return;
      const timeLeft = i.deadline - Date.now();
      if (i.resumeHandle && timeLeft > 5_000) {
        i.reconnecting = true;
        setStatus("reconnecting");
        connectRef
          .current(i.resumeHandle)
          .then(() => setStatus("live"))
          .catch(() => fail(VERBINDUNG_WEG))
          .finally(() => {
            i.reconnecting = false;
          });
        return;
      }
      // Die Begründung von Google („Internal error“ …) ist englisch und hilft Nutzern nicht.
      console.warn("Live-Verbindung beendet", e.code, e.reason);
      void fail(VERBINDUNG_WEG);
    },
    [fail],
  );

  const connect = useCallback(
    async (resumeHandle?: string) => {
      const res = await fetch("/api/live-token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ caseId, resumeHandle }),
      });
      if (await handleUnauthorized(res)) throw new NutzerFehler("Sie wurden abgemeldet. Bitte melden Sie sich erneut an.");
      if (!res.ok) throw await apiFehler(res, START_FEHLER);
      const data = (await res.json().catch(() => ({}))) as { token?: string; model?: string };
      if (!data.token || !data.model) throw new NutzerFehler(START_FEHLER);
      const ai = new GoogleGenAI({ apiKey: data.token, httpOptions: { apiVersion: "v1beta" } });
      r.current.setupDone = false;
      r.current.session = await ai.live.connect({
        model: data.model,
        config: { responseModalities: [Modality.AUDIO] },
        callbacks: {
          onmessage: handleMessage,
          onerror: (e) => console.error("Live-API-Fehler", e),
          onclose: handleClose,
        },
      });
    },
    [caseId, handleMessage, handleClose],
  );

  useEffect(() => {
    connectRef.current = connect;
  }, [connect]);

  const start = useCallback(async () => {
    await teardown();
    r.current = freshInternals();
    setTurns([]);
    setLatencies([]);
    setError(null);
    setRemainingSeconds(durationSeconds);
    setStatus("connecting");

    const i = r.current;
    try {
      i.player = new PcmPlayer();
      await i.player.init();
      const player = i.player;
      i.sperre = new TonSperre((pcm) => player.enqueue(pcm));
      i.mic = new MicCapture(({ pcm16k, level }) => {
        i.recorded.push(pcm16k);
        // Echo der Rolle aus den Lautsprechern nicht als Nutzersprache werten.
        if (level > VOICE_LEVEL && !i.player?.isPlaying) i.lastVoiceAt = performance.now();
        setMicLevel(level);
        if (!i.setupDone) return;
        try {
          i.session?.sendRealtimeInput({
            audio: { data: int16ToBase64(pcm16k), mimeType: `audio/pcm;rate=${INPUT_SAMPLE_RATE}` },
          });
        } catch {
          // Während einer Wiederverbindung gehen einzelne Blöcke verloren.
        }
      });
      await connect();
      // Während des Verbindens abgebrochen (Beenden, Seite verlassen): Verbindung gleich wieder schließen.
      if (i.endedByUser) return void (await teardown(i));
      await i.mic.start();
      if (i.endedByUser) return void (await teardown(i));
    } catch (err) {
      if (i.endedByUser) return void (await teardown(i));
      console.error("Start des Gesprächs fehlgeschlagen", err);
      await fail(freundlicherFehler(err, START_FEHLER));
      return;
    }

    i.deadline = Date.now() + durationSeconds * 1000;
    setStatus("live");
    i.interval = setInterval(() => {
      const left = Math.max(0, Math.ceil((i.deadline - Date.now()) / 1000));
      setRemainingSeconds(left);
      i.sperre?.tick(performance.now());
      setActorSpeaking(Boolean(i.player?.isPlaying));
      if (left === 0) return void stop();
      if (
        i.setupDone &&
        !i.reconnecting &&
        sollNachhaken({
          jetzt: performance.now(),
          eingabe: i.eingabeSeitAntwort,
          letzteEingabeAt: i.letzteEingabeAt,
          letzteStimmeAt: i.lastVoiceAt,
          rolleHatGeantwortet: i.rolleHatGeantwortet,
          rolleSprichtGerade: Boolean(i.player?.isPlaying),
          schonNachgehaktFuer: i.nachgehaktFuer,
        })
      ) {
        i.nachgehaktFuer = sichtbarerText(i.eingabeSeitAntwort);
        try {
          i.session?.sendRealtimeInput({ text: NACHHAK_HINWEIS });
        } catch {
          // Verbindung gerade weg – dann eben nicht.
        }
      }
    }, 200);
  }, [connect, durationSeconds, fail, stop, teardown]);

  useEffect(() => {
    return () => {
      r.current.endedByUser = true;
      void teardown();
    };
  }, [teardown]);

  /** Eigene Mikrofonspur der gesamten Situation als WAV (16 kHz, mono). */
  const getRecording = useCallback((): Blob | null => {
    const chunks = r.current.recorded;
    if (chunks.length === 0) return null;
    const wav = encodeWav(chunks, INPUT_SAMPLE_RATE);
    return new Blob([wav.buffer as ArrayBuffer], { type: "audio/wav" });
  }, []);

  return {
    status,
    error,
    turns,
    actorSpeaking,
    micLevel,
    latencies,
    remainingSeconds,
    start,
    stop,
    getRecording,
  };
}
