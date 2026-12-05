"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Roentgen } from "@/lib/cases/schema";
import { IconDismiss, IconExpand, IconFit, IconZoomIn, IconZoomOut } from "./icons";

const ZOOM_STUFEN = [1, 1.5, 2, 3, 4];

/** Röntgenaufnahme im Aufgabenblatt, mit Vollbildansicht (Zoom, Verschieben) und Quellenangabe. */
export function RoentgenBild({ roentgen }: { roentgen: Roentgen }) {
  const [offen, setOffen] = useState(false);
  const hochformat = roentgen.hoehe > roentgen.breite;

  return (
    <figure className="m-0">
      <button
        type="button"
        onClick={() => setOffen(true)}
        className="group relative block w-full overflow-hidden rounded-[4px] border border-border bg-black focus-visible:outline-offset-2"
        aria-label={`${roentgen.art} vergrößert anzeigen`}
      >
        <Image
          src={roentgen.src}
          alt={`${roentgen.art} zum Fall`}
          width={roentgen.breite}
          height={roentgen.hoehe}
          sizes="(max-width: 1024px) 100vw, 640px"
          className={hochformat ? "mx-auto h-[340px] w-auto" : "h-auto w-full"}
        />
        <span className="absolute right-2 top-2 flex items-center gap-1.5 rounded-[4px] bg-black/70 px-2 py-1 text-[13px] font-semibold text-white opacity-90 transition group-hover:opacity-100">
          <IconExpand className="h-4 w-4" />
          Vergrößern
        </span>
      </button>
      <figcaption className="mt-2 space-y-0.5 text-[13px] leading-[18px] text-muted">
        <p>
          <span className="font-semibold text-foreground">{roentgen.art}</span>
          {!hochformat && " · rechte Patientenseite links im Bild"}
        </p>
        <Quelle roentgen={roentgen} />
      </figcaption>
      {offen && <Vollbild roentgen={roentgen} onClose={() => setOffen(false)} />}
    </figure>
  );
}

function Quelle({ roentgen }: { roentgen: Roentgen }) {
  const q = roentgen.quelle;
  return (
    <p>
      Aufnahme:{" "}
      <a href={q.url} target="_blank" rel="noopener noreferrer" className="link">
        {q.text}
      </a>
      ,{" "}
      <a href={q.lizenzUrl} target="_blank" rel="noopener noreferrer" className="link">
        {q.lizenz}
      </a>
      {q.aenderungen ? ` (${q.aenderungen})` : ""}
    </p>
  );
}

function Vollbild({ roentgen, onClose }: { roentgen: Roentgen; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const flaecheRef = useRef<HTMLDivElement>(null);
  const [stufe, setStufe] = useState(0);
  const zug = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  const zoom = ZOOM_STUFEN[stufe];

  // Kein close() beim Aufräumen: Das löst das close-Ereignis aus und würde das Fenster
  // (z. B. bei doppelt ausgeführten Effekten) sofort wieder schließen. Beim Entfernen
  // aus dem DOM schließt der Browser den Dialog ohnehin.
  useEffect(() => {
    const d = dialogRef.current;
    if (d && !d.open) d.showModal();
  }, []);

  // Seite dahinter nicht mitscrollen
  useEffect(() => {
    const html = document.documentElement;
    const vorher = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = vorher;
    };
  }, []);

  /** Beim Zoomen die Bildmitte beibehalten. */
  const setzeStufe = useCallback(
    (neu: number) => {
      const f = flaecheRef.current;
      const alt = ZOOM_STUFEN[stufe];
      const ziel = ZOOM_STUFEN[Math.max(0, Math.min(ZOOM_STUFEN.length - 1, neu))];
      if (f && ziel !== alt) {
        const mx = (f.scrollLeft + f.clientWidth / 2) / alt;
        const my = (f.scrollTop + f.clientHeight / 2) / alt;
        requestAnimationFrame(() => {
          f.scrollLeft = mx * ziel - f.clientWidth / 2;
          f.scrollTop = my * ziel - f.clientHeight / 2;
        });
      }
      setStufe(ZOOM_STUFEN.indexOf(ziel));
    },
    [stufe],
  );

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "+" || e.key === "=") setzeStufe(stufe + 1);
    if (e.key === "-") setzeStufe(stufe - 1);
    if (e.key === "0") setzeStufe(0);
  }

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (zoom === 1 || e.button !== 0) return;
    const f = e.currentTarget;
    f.setPointerCapture(e.pointerId);
    zug.current = { x: e.clientX, y: e.clientY, left: f.scrollLeft, top: f.scrollTop };
  }
  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!zug.current) return;
    const f = e.currentTarget;
    f.scrollLeft = zug.current.left - (e.clientX - zug.current.x);
    f.scrollTop = zug.current.top - (e.clientY - zug.current.y);
  }
  const onPointerUp = () => {
    zug.current = null;
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onKeyDown={onKeyDown}
      aria-label={roentgen.art}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-[#111] p-0 text-white backdrop:bg-black/80"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center gap-2 border-b border-white/10 bg-[#1f1f1f] px-3 py-2">
          <p className="min-w-0 flex-1 truncate text-[14px] font-semibold">
            {roentgen.art}
            <span className="ml-2 hidden font-normal text-white/60 sm:inline">rechte Patientenseite links im Bild</span>
          </p>
          <div className="flex items-center gap-1" role="toolbar" aria-label="Ansicht">
            <WerkzeugKnopf label="Verkleinern (−)" onClick={() => setzeStufe(stufe - 1)} disabled={stufe === 0}>
              <IconZoomOut className="h-5 w-5" />
            </WerkzeugKnopf>
            <span className="w-14 text-center text-[13px] tabular-nums text-white/80" aria-live="polite">
              {Math.round(zoom * 100)} %
            </span>
            <WerkzeugKnopf
              label="Vergrößern (+)"
              onClick={() => setzeStufe(stufe + 1)}
              disabled={stufe === ZOOM_STUFEN.length - 1}
            >
              <IconZoomIn className="h-5 w-5" />
            </WerkzeugKnopf>
            <WerkzeugKnopf label="Einpassen (0)" onClick={() => setzeStufe(0)} disabled={stufe === 0}>
              <IconFit className="h-5 w-5" />
            </WerkzeugKnopf>
            <span className="mx-1 h-6 w-px bg-white/15" aria-hidden />
            <WerkzeugKnopf label="Schließen (Esc)" onClick={() => dialogRef.current?.close()}>
              <IconDismiss className="h-5 w-5" />
            </WerkzeugKnopf>
          </div>
        </div>

        <div
          ref={flaecheRef}
          className={`relative flex-1 overflow-auto ${zoom > 1 ? "cursor-grab active:cursor-grabbing" : ""}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onDoubleClick={() => setzeStufe(stufe === 0 ? 2 : 0)}
        >
          <div
            className="flex min-h-full min-w-full items-center justify-center p-4"
            style={zoom > 1 ? { width: `${zoom * 100}%`, height: `${zoom * 100}%` } : undefined}
          >
            {/* Original in voller Auflösung, damit beim Zoomen Details erhalten bleiben */}
            <Image
              src={roentgen.src}
              alt={`${roentgen.art} zum Fall, vergrößert`}
              width={roentgen.breite}
              height={roentgen.hoehe}
              unoptimized
              draggable={false}
              className="h-full max-h-full w-full max-w-full select-none object-contain"
            />
          </div>
        </div>

        <div className="flex flex-wrap justify-between gap-x-4 border-t border-white/10 bg-[#1f1f1f] px-3 py-1.5 text-[12px] text-white/60 [&_a]:text-white/80">
          <p>Doppelklick oder + / − zum Zoomen, gezoomt mit der Maus verschieben.</p>
          <Quelle roentgen={roentgen} />
        </div>
      </div>
    </dialog>
  );
}

function WerkzeugKnopf({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className="flex h-8 w-8 items-center justify-center rounded-[4px] text-white/90 transition hover:bg-white/10 disabled:opacity-35 disabled:hover:bg-transparent"
    >
      {children}
    </button>
  );
}
