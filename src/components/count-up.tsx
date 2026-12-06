"use client";

import { useEffect, useRef, useState } from "react";

/** Zählt beim ersten Sichtbarwerden von 0 auf den Zielwert hoch. */
const DAUER_MS = 1200;

export function CountUp({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [wert, setWert] = useState(value);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const schritt = (t: number) => {
          const p = Math.min(1, (t - start) / DAUER_MS);
          setWert(Math.round(value * (1 - Math.pow(1 - p, 3))));
          if (p < 1) frame = requestAnimationFrame(schritt);
        };
        setWert(0);
        frame = requestAnimationFrame(schritt);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);

  return (
    <span ref={ref} className="tabular-nums">
      {wert}
      {suffix}
    </span>
  );
}
