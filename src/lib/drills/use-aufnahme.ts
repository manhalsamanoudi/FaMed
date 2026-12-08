"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MicCapture } from "@/lib/audio/browser-audio";
import { INPUT_SAMPLE_RATE, encodeWav } from "@/lib/audio/pcm";

export type AufnahmeStatus = "bereit" | "startet" | "laeuft" | "fertig";

/**
 * Kurze Sprachaufnahme für Drills: Mikrofon → WAV (16 kHz mono).
 * Bleibt im Browser, bis sie zur Bewertung geschickt wird; stoppt automatisch nach maxSekunden.
 */
export function useAufnahme(maxSekunden: number) {
  const [status, setStatus] = useState<AufnahmeStatus>("bereit");
  const [pegel, setPegel] = useState(0);
  const [sekunden, setSekunden] = useState(0);
  const [aufnahme, setAufnahme] = useState<{ wav: Blob; url: string } | null>(null);
  const [fehler, setFehler] = useState<string | null>(null);
  const mic = useRef<MicCapture | null>(null);
  const bloecke = useRef<Int16Array[]>([]);
  const start = useRef(0);
  const uhr = useRef<ReturnType<typeof setInterval> | null>(null);
  const lebt = useRef(true);

  const anhalten = useCallback(async () => {
    if (uhr.current) clearInterval(uhr.current);
    uhr.current = null;
    const m = mic.current;
    mic.current = null;
    if (!m) return;
    await m.stop();
    setPegel(0);
    const daten = bloecke.current;
    bloecke.current = [];
    if (!daten.length) {
      setStatus("bereit");
      return;
    }
    const wav = new Blob([encodeWav(daten, INPUT_SAMPLE_RATE) as BlobPart], { type: "audio/wav" });
    setAufnahme({ wav, url: URL.createObjectURL(wav) });
    setStatus("fertig");
  }, []);

  const starten = useCallback(async () => {
    setFehler(null);
    setAufnahme(null);
    setSekunden(0);
    bloecke.current = [];
    setStatus("startet");
    const m = new MicCapture(({ pcm16k, level }) => {
      bloecke.current.push(pcm16k);
      setPegel(level);
    });
    try {
      await m.start();
    } catch {
      await m.stop();
      setStatus("bereit");
      setFehler("Kein Mikrofonzugriff. Bitte erlauben Sie das Mikrofon im Browser und versuchen Sie es erneut.");
      return;
    }
    // Aufgabe inzwischen verlassen: Mikrofon gleich wieder freigeben.
    if (!lebt.current) {
      await m.stop();
      return;
    }
    mic.current = m;
    start.current = Date.now();
    setStatus("laeuft");
    uhr.current = setInterval(() => {
      const s = Math.floor((Date.now() - start.current) / 1000);
      setSekunden(s);
      if (s >= maxSekunden) void anhalten();
    }, 250);
  }, [anhalten, maxSekunden]);

  const verwerfen = useCallback(() => {
    setAufnahme(null);
    setSekunden(0);
    setStatus("bereit");
  }, []);

  // Alte Aufnahme-URL freigeben, sobald sie ersetzt wird.
  useEffect(() => {
    const url = aufnahme?.url;
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [aufnahme]);

  // Beim Verlassen der Aufgabe Mikrofon sicher freigeben.
  useEffect(() => {
    lebt.current = true;
    return () => {
      lebt.current = false;
      if (uhr.current) clearInterval(uhr.current);
      void mic.current?.stop();
      mic.current = null;
    };
  }, []);

  return { status, pegel, sekunden, wav: aufnahme?.wav ?? null, url: aufnahme?.url ?? null, fehler, starten, anhalten, verwerfen };
}
