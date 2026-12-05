"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Roentgen } from "@/lib/cases/schema";
import { IconDismiss, IconExpand, IconFit, IconZoomIn, IconZoomOut } from "./icons";

const ZOOM_STUFEN = [1, 1.5, 2, 3, 4];
/** Abstand des eingepassten Bildes zum Rand der Fläche (px) */
const RAND = 16;

/**
 * Röntgenaufnahme im Aufgabenblatt – schlicht wie im Übungstest: die Aufnahme über die volle Breite,
 * R/L-Markierung im Bild, Quellenangabe klein darunter. Klick öffnet die Vollbildansicht (Zoom, Verschieben).
 */
export function RoentgenBild({ roentgen }: { roentgen: Roentgen }) {
  const [offen, setOffen] = useState(false);
  const panorama = roentgen.breite > roentgen.hoehe;

  return (
    <figure className="m-0">
      <button
        type="button"
        onClick={() => setOffen(true)}
        className={`group relative block overflow-hidden bg-black focus-visible:outline-offset-2 ${panorama ? "w-full" : "mx-auto"}`}
        aria-label={`${roentgen.art} vergrößert anzeigen`}
      >
        <Image
          src={roentgen.src}
          alt={`${roentgen.art} zum Fall`}
          width={roentgen.breite}
          height={roentgen.hoehe}
          sizes="(max-width: 1024px) 100vw, 720px"
          quality={90}
          className={panorama ? "block h-auto w-full" : "block h-[420px] w-auto"}
        />
        {panorama && <SeitenMarken />}
        <span className="absolute right-2 top-2 flex items-center gap-1.5 rounded-[4px] bg-black/60 px-2 py-1 text-[12px] font-semibold text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
          <IconExpand className="h-4 w-4" />
          Vergrößern
        </span>
      </button>
      <figcaption className="mt-1.5 text-[12px] leading-4 text-muted">
        <Quelle roentgen={roentgen} />
      </figcaption>
      {offen && <Vollbild roentgen={roentgen} onClose={() => setOffen(false)} />}
    </figure>
  );
}

/** R und L wie auf der Panoramaaufnahme: rechte Patientenseite links im Bild. Größe wächst mit dem Bild. */
function SeitenMarken() {
  const stil = "pointer-events-none absolute bottom-[3.5%] select-none font-light leading-none text-white/90 [font-size:max(13px,3.4cqw)] [text-shadow:0_0_3px_rgba(0,0,0,.8)]";
  return (
    <span aria-hidden className="absolute inset-0 [container-type:size]">
      <span className={`${stil} left-[2.2%]`}>R</span>
      <span className={`${stil} right-[2.2%]`}>L</span>
    </span>
  );
}

function Quelle({ roentgen }: { roentgen: Roentgen }) {
  const q = roentgen.quelle;
  return (
    <p>
      {q.url ? (
        <a href={q.url} target="_blank" rel="noopener noreferrer" className="link">
          {q.text}
        </a>
      ) : (
        q.text
      )}
      {q.lizenz && (
        <>
          ,{" "}
          {q.lizenzUrl ? (
            <a href={q.lizenzUrl} target="_blank" rel="noopener noreferrer" className="link">
              {q.lizenz}
            </a>
          ) : (
            q.lizenz
          )}
        </>
      )}
      {q.aenderungen ? ` (${q.aenderungen})` : ""}
    </p>
  );
}

type Groesse = { w: number; h: number };

/**
 * Vollbild: Bei 100 % ist die Aufnahme immer vollständig sichtbar (Größe wird aus der
 * verfügbaren Fläche berechnet, nicht über CSS-Prozente). Beim Zoomen bleibt der Punkt
 * unter Mauszeiger bzw. Bildmitte an seiner Stelle.
 */
function Vollbild({ roentgen, onClose }: { roentgen: Roentgen; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const rahmenRef = useRef<HTMLDivElement>(null);
  const flaecheRef = useRef<HTMLDivElement>(null);
  const [flaeche, setFlaeche] = useState<Groesse | null>(null);
  const [stufe, setStufe] = useState(0);
  /** Punkt, der nach dem Zoomen an derselben Stelle bleiben soll (relativ zum Inhalt + Position in der Fläche) */
  const anker = useRef<{ rx: number; ry: number; px: number; py: number } | null>(null);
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

  // Verfügbare Fläche messen (auch bei Fenstergrößenänderung)
  // Gemessen wird der äußere Rahmen: Seine Größe hängt nicht von Scrollleisten ab.
  useLayoutEffect(() => {
    const rahmen = rahmenRef.current;
    if (!rahmen) return;
    const messen = () => setFlaeche({ w: rahmen.clientWidth, h: rahmen.clientHeight });
    messen();
    const ro = new ResizeObserver(messen);
    ro.observe(rahmen);
    return () => ro.disconnect();
  }, []);

  // Nach dem Zoomen so scrollen, dass der Ankerpunkt an seiner Stelle bleibt
  useLayoutEffect(() => {
    const f = flaecheRef.current;
    const a = anker.current;
    if (!f || !a) return;
    f.scrollLeft = a.rx * f.scrollWidth - a.px;
    f.scrollTop = a.ry * f.scrollHeight - a.py;
    anker.current = null;
  }, [stufe]);

  function zoomeAuf(neu: number, punkt?: { x: number; y: number }) {
    const f = flaecheRef.current;
    const ziel = Math.max(0, Math.min(ZOOM_STUFEN.length - 1, neu));
    if (!f || ziel === stufe) return;
    const px = punkt?.x ?? f.clientWidth / 2;
    const py = punkt?.y ?? f.clientHeight / 2;
    anker.current = {
      rx: (f.scrollLeft + px) / f.scrollWidth,
      ry: (f.scrollTop + py) / f.scrollHeight,
      px,
      py,
    };
    setStufe(ziel);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "+" || e.key === "=") zoomeAuf(stufe + 1);
    if (e.key === "-") zoomeAuf(stufe - 1);
    if (e.key === "0") zoomeAuf(0);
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
  function onDoubleClick(e: React.MouseEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    zoomeAuf(stufe === 0 ? 2 : 0, { x: e.clientX - r.left, y: e.clientY - r.top });
  }

  // Bildgröße: bei 100 % vollständig eingepasst, sonst entsprechend vergrößert
  const passend = flaeche
    ? Math.max(0.05, Math.min((flaeche.w - 2 * RAND) / roentgen.breite, (flaeche.h - 2 * RAND) / roentgen.hoehe))
    : 0;
  const bildB = Math.round(roentgen.breite * passend * zoom);
  const bildH = Math.round(roentgen.hoehe * passend * zoom);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onKeyDown={onKeyDown}
      aria-label={roentgen.art}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-[#111] p-0 text-white backdrop:bg-black/80"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center gap-2 border-b border-white/10 bg-[#1f1f1f] px-3 py-2">
          <p className="min-w-0 flex-1 truncate text-[14px] font-semibold">
            {roentgen.art}
            {roentgen.breite > roentgen.hoehe && (
              <span className="ml-2 hidden font-normal text-white/60 sm:inline">R = rechte, L = linke Patientenseite</span>
            )}
          </p>
          <div className="flex shrink-0 items-center gap-1" role="toolbar" aria-label="Ansicht">
            <WerkzeugKnopf label="Verkleinern (−)" onClick={() => zoomeAuf(stufe - 1)} disabled={stufe === 0}>
              <IconZoomOut className="h-5 w-5" />
            </WerkzeugKnopf>
            <span className="w-14 text-center text-[13px] tabular-nums text-white/80" aria-live="polite">
              {Math.round(zoom * 100)} %
            </span>
            <WerkzeugKnopf
              label="Vergrößern (+)"
              onClick={() => zoomeAuf(stufe + 1)}
              disabled={stufe === ZOOM_STUFEN.length - 1}
            >
              <IconZoomIn className="h-5 w-5" />
            </WerkzeugKnopf>
            <WerkzeugKnopf label="Einpassen (0)" onClick={() => zoomeAuf(0)} disabled={stufe === 0}>
              <IconFit className="h-5 w-5" />
            </WerkzeugKnopf>
            <span className="mx-1 h-6 w-px bg-white/15" aria-hidden />
            <WerkzeugKnopf label="Schließen (Esc)" onClick={() => dialogRef.current?.close()}>
              <IconDismiss className="h-5 w-5" />
            </WerkzeugKnopf>
          </div>
        </div>

        <div ref={rahmenRef} className="relative min-h-0 flex-1">
          <div
            ref={flaecheRef}
            className={`absolute inset-0 ${zoom > 1 ? "cursor-grab overflow-auto active:cursor-grabbing" : "overflow-hidden"}`}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onDoubleClick={onDoubleClick}
          >
            {flaeche && (
              <div
                className="grid place-items-center"
                style={{
                  width: bildB + 2 * RAND > flaeche.w ? bildB + 2 * RAND : "100%",
                  height: bildH + 2 * RAND > flaeche.h ? bildH + 2 * RAND : "100%",
                }}
              >
                {/* Original in voller Auflösung, damit beim Zoomen Details erhalten bleiben */}
                <div className="relative" style={{ width: bildB, height: bildH }}>
                <Image
                  src={roentgen.src}
                  alt={`${roentgen.art} zum Fall, vergrößert`}
                  width={roentgen.breite}
                  height={roentgen.hoehe}
                  unoptimized
                  draggable={false}
                  className="block max-w-none select-none"
                  style={{ width: bildB, height: bildH }}
                />
                {roentgen.breite > roentgen.hoehe && <SeitenMarken />}
                </div>
              </div>
            )}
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
