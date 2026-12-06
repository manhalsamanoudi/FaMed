"use client";

import { useEffect, useRef, useState } from "react";
import { cssVars } from "@/lib/css-vars";
import { formatTime } from "./runner-header";

/** Tickende Gesprächsuhr der Illustration – nur dieses kleine Element rendert jede Sekunde neu. */
export function Uhr({ start }: { start: number }) {
  const [rest, setRest] = useState(start);
  useEffect(() => {
    const t = setInterval(() => setRest((r) => (r <= 1 ? 9 * 60 : r - 1)), 1000);
    return () => clearInterval(t);
  }, []);
  return <>{formatTime(rest)}</>;
}

/** Schwebendes Symbol, das sich mit Maus oder Finger verschieben lässt; Doppelklick setzt es zurück. */
export function Symbol({
  x,
  y,
  ton,
  dauer,
  verz,
  rot,
  klein = false,
  nurGross = false,
  children,
}: {
  x: number;
  y: number;
  ton: string;
  dauer: number;
  verz: number;
  rot: number;
  klein?: boolean;
  /** auf kleinen Bildschirmen ausblenden */
  nurGross?: boolean;
  children: React.ReactNode;
}) {
  const [versatz, setVersatz] = useState({ x: 0, y: 0 });
  const [zieht, setZieht] = useState(false);
  const start = useRef<{ px: number; py: number; ox: number; oy: number } | null>(null);
  const ende = () => {
    start.current = null;
    setZieht(false);
  };

  return (
    <span
      className={`absolute touch-none ${nurGross ? "hidden sm:block" : ""} ${zieht ? "z-30 cursor-grabbing" : "z-20 cursor-grab"}`}
      style={{ left: `${x}%`, top: `${y}%`, transform: `translate(${versatz.x}px, ${versatz.y}px)` }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        start.current = { px: e.clientX, py: e.clientY, ox: versatz.x, oy: versatz.y };
        setZieht(true);
      }}
      onPointerMove={(e) => {
        const s = start.current;
        if (s) setVersatz({ x: s.ox + e.clientX - s.px, y: s.oy + e.clientY - s.py });
      }}
      onPointerUp={ende}
      onPointerCancel={ende}
      onDoubleClick={() => setVersatz({ x: 0, y: 0 })}
    >
      <span
        className="animate-float block"
        style={cssVars(
          { dur: `${dauer}s`, delay: `${verz}s`, rot: `${rot}deg` },
          { animationPlayState: zieht ? "paused" : "running" },
        )}
      >
        <span
          className={`icon-tile ${ton} border border-border bg-card shadow-[var(--shadow-8)] transition-transform duration-200 ${
            klein ? "h-11 w-11 rounded-[13px]" : "h-14 w-14 rounded-[16px]"
          } ${zieht ? "scale-110" : "hover:scale-105"}`}
        >
          {children}
        </span>
      </span>
    </span>
  );
}
