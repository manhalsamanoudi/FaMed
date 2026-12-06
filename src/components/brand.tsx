/** Marke FitFürFaMed: Bildzeichen (Zahn mit Häkchen) und Schriftzug. */
export { MARKE } from "@/lib/marke";

export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <defs>
        <linearGradient id="ffm-mark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2563eb" />
          <stop offset="1" stopColor="#0d9488" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#ffm-mark)" />
      <path
        d="M11.2 7.5c-2.6 0-4 2-4 4.5 0 2.2.9 3.8 1.5 5.4.6 1.5.8 3.1 1.2 4.6.4 1.5.8 1.9 1.5 1.9.9 0 1.2-1 1.6-2.7.4-1.7.9-3 2.3-3h1.4c1.4 0 1.9 1.3 2.3 3 .4 1.7.7 2.7 1.6 2.7.7 0 1.1-.4 1.5-1.9.4-1.5.6-3.1 1.2-4.6.6-1.6 1.5-3.2 1.5-5.4 0-2.5-1.4-4.5-4-4.5-1.7 0-2.6.9-4.3.9s-2.6-.9-4.3-.9Z"
        fill="#fff"
      />
      <path d="m12.6 12.6 2.3 2.3 4.6-4.6" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Schriftzug; `inverse` für dunkle Flächen. */
export function Wordmark({ className = "", inverse = false }: { className?: string; inverse?: boolean }) {
  return (
    <span className={`font-bold tracking-[-0.02em] ${className}`}>
      FitFür<span className={inverse ? "text-[var(--on-inverse-accent)]" : "text-gradient"}>FaMed</span>
    </span>
  );
}
