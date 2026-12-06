"use client";

import { useEffect, useRef } from "react";
import { cssVars } from "@/lib/css-vars";

/** Ein gemeinsamer Beobachter für alle <Reveal>-Elemente der Seite. */
let beobachter: IntersectionObserver | null = null;
function gemeinsamerBeobachter() {
  beobachter ??= new IntersectionObserver(
    (entries, io) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add("is-visible");
        io.unobserve(e.target);
      }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.1 },
  );
  return beobachter;
}

/** Blendet den Inhalt sanft ein, sobald er ins Bild scrollt. */
export function Reveal({
  children,
  className = "",
  delay = 0,
  as: Tag = "div",
}: {
  children: React.ReactNode;
  className?: string;
  /** Verzögerung in Sekunden */
  delay?: number;
  as?: "div" | "section" | "li";
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = gemeinsamerBeobachter();
    io.observe(el);
    return () => io.unobserve(el);
  }, []);

  return (
    <Tag ref={ref as React.Ref<never>} className={`reveal ${className}`} style={cssVars({ delay: `${delay}s` })}>
      {children}
    </Tag>
  );
}
