import Image from "next/image";
import { cssVars } from "@/lib/css-vars";
import { PASS_THRESHOLD } from "@/lib/evaluation/schema";
import { Symbol, Uhr } from "./hero-interaktiv";
import { IconDrag, IconHeadphones, IconMic, IconSparkle, IconStethoscope, IconTooth, IconXray } from "./icons";

/**
 * Bewegte Illustration auf der Startseite: ein laufendes Prüfungsgespräch,
 * schwebende Karten (Auswertung, Röntgenbild) und Symbole, die man mit Maus oder Finger verschieben kann.
 * Rein dekorativ – für Screenreader ausgeblendet. Server-Komponente; nur Uhr und Symbole laufen im Browser.
 */
export function HeroVisual() {
  return (
    <div className="relative mx-auto h-[400px] w-full max-w-[560px] select-none sm:h-[500px]" aria-hidden>
      <span className="blob blob-1 left-[4%] top-[4%] h-72 w-72" />
      <span className="blob blob-2 bottom-0 right-0 h-80 w-80" />
      <span className="blob blob-3 right-[26%] top-[34%] h-56 w-56" />

      <GespraechsFenster />

      {/* Auswertung */}
      <div
        className="animate-float absolute -top-[2%] right-0 z-10 w-[188px] sm:-right-3"
        style={cssVars({ dur: "7s", rot: "1.5deg" })}
      >
        <div className="card flex items-center gap-3 p-3.5 shadow-[var(--shadow-8)]">
          <Ring prozent={82} />
          <div>
            <p className="text-[12px] text-muted">Auswertung</p>
            <p className="text-[15px] font-bold leading-5">Bestanden</p>
            <p className="mt-0.5 flex items-center gap-1 text-[11px] font-semibold text-success">
              <span className="h-1.5 w-1.5 rounded-full bg-success" /> ab {PASS_THRESHOLD} %
            </p>
          </div>
        </div>
      </div>

      {/* Röntgenbild */}
      <div
        className="animate-float absolute bottom-[1%] left-0 hidden w-[230px] sm:-left-3 sm:block"
        style={cssVars({ dur: "8s", delay: "-2s", rot: "-1.5deg" })}
      >
        <div className="card overflow-hidden p-2 shadow-[var(--shadow-8)]">
          <div className="relative overflow-hidden rounded-[10px] bg-black">
            <Image
              src="/roentgen/opg-karies-47.jpg"
              alt=""
              width={1600}
              height={800}
              sizes="230px"
              className="block h-[96px] w-full object-cover opacity-90"
            />
            <span className="animate-scan absolute inset-y-0 left-0 w-[10%] bg-[linear-gradient(90deg,transparent,rgb(96_165_250/0.55),transparent)]" />
          </div>
          <div className="flex items-center justify-between px-1.5 pb-0.5 pt-2">
            <span>
              <span className="block text-[11px] text-muted">Röntgenbefund</span>
              <span className="block text-[13px] font-semibold">OPG interpretieren</span>
            </span>
            <span className="icon-tile tone-teal h-7 w-7 rounded-[9px]">
              <IconXray className="h-4 w-4" />
            </span>
          </div>
        </div>
      </div>

      {/* Verschiebbare Symbole */}
      <Symbol x={0} y={3} ton="tone-blue" dauer={6} verz={0} rot={-8}>
        <IconTooth className="h-6 w-6" />
      </Symbol>
      <Symbol x={89} y={66} ton="tone-teal" dauer={7} verz={-1.5} rot={6}>
        <IconMic className="h-6 w-6" />
      </Symbol>
      <Symbol x={74} y={88} ton="tone-violet" dauer={6.5} verz={-3} rot={-5} nurGross>
        <IconStethoscope className="h-6 w-6" />
      </Symbol>
      <Symbol x={38} y={1} ton="tone-amber" dauer={7.5} verz={-2} rot={7} nurGross>
        <IconSparkle className="h-6 w-6" />
      </Symbol>
      <Symbol x={52} y={91} ton="tone-blue" dauer={8} verz={-4} rot={4} klein>
        <IconHeadphones className="h-5 w-5" />
      </Symbol>
    </div>
  );
}

function GespraechsFenster() {
  return (
    <div className="card absolute left-[3%] right-[6%] top-[24%] sm:left-[6%] sm:right-[9%] sm:top-[17%] overflow-hidden shadow-[var(--shadow-8)]">
      <div className="flex items-center justify-between border-b border-border bg-subtle/70 px-4 py-2.5">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        </span>
        <span className="text-[12px] font-semibold text-muted">Fall 3 · Anamnesegespräch</span>
        <span className="flex items-center gap-1.5 rounded-full bg-card px-2 py-0.5 font-mono text-[12px] font-semibold tabular-nums shadow-[var(--shadow-2)]">
          <span className="h-1.5 w-1.5 rounded-full bg-danger" />
          <Uhr start={9 * 60 - 19} />
        </span>
      </div>

      <div className="space-y-3 p-4">
        <div className="flex items-center gap-3">
          <span className="relative flex h-11 w-11 items-center justify-center">
            <span className="animate-ping-ring absolute inset-0 rounded-full bg-[var(--tone-blue)] opacity-40" />
            <span className="icon-tile tone-blue relative h-11 w-11 rounded-full text-[14px] font-bold">TL</span>
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[14px] font-semibold leading-5">Herr Lehmann</span>
            <span className="block text-[12px] text-muted">Patient · spricht …</span>
          </span>
          <Wellenform />
        </div>

        <div className="relative h-[124px]">
          <Blase seite="links" verz={0}>
            Seit drei Tagen tut es hinten unten links weh.
          </Blase>
          <Blase seite="rechts" verz={0.8} oben={44}>
            Haben Sie auch Fieber oder eine Schwellung bemerkt?
          </Blase>
          <Blase seite="links" verz={1.6} oben={88}>
            Ja, seit gestern ist die Wange dick.
          </Blase>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between text-[12px]">
            <span className="text-muted">Checkliste Anamnese</span>
            <span className="font-semibold tabular-nums">6 / 9</span>
          </div>
          <div className="meter">
            <div className="h-full w-2/3 rounded-full bg-[linear-gradient(90deg,var(--accent),var(--accent-2))]" />
          </div>
        </div>
      </div>
    </div>
  );
}

function Wellenform() {
  const hoehen = [0.5, 0.8, 0.4, 1, 0.65, 0.9, 0.45, 0.75, 0.55, 0.95, 0.4, 0.7];
  return (
    <span className="flex h-8 items-center gap-[3px]">
      {hoehen.map((h, i) => (
        <span
          key={i}
          className="animate-wave w-[3px] rounded-full bg-[linear-gradient(180deg,var(--accent),var(--accent-2))]"
          style={{ height: `${h * 100}%`, animationDelay: `${-i * 0.13}s`, animationDuration: `${0.9 + (i % 4) * 0.15}s` }}
        />
      ))}
    </span>
  );
}

function Blase({
  children,
  seite,
  verz,
  oben = 0,
}: {
  children: React.ReactNode;
  seite: "links" | "rechts";
  verz: number;
  oben?: number;
}) {
  const rechts = seite === "rechts";
  // Drei Blasen erscheinen nacheinander (verz) und verschwinden – dann beginnt die Schleife neu.
  return (
    <p
      className={`animate-bubble absolute max-w-[80%] rounded-2xl px-3 py-1.5 text-[12.5px] leading-[18px] ${
        rechts
          ? "right-0 rounded-br-md bg-accent text-accent-foreground"
          : "left-0 rounded-bl-md border border-border bg-subtle"
      }`}
      style={cssVars({ dur: "9s", delay: `${verz}s` }, { top: oben })}
    >
      {children}
    </p>
  );
}

function Ring({ prozent }: { prozent: number }) {
  const r = 22;
  const umfang = 2 * Math.PI * r;
  return (
    <span className="relative flex h-14 w-14 shrink-0 items-center justify-center">
      <svg viewBox="0 0 56 56" className="absolute inset-0 -rotate-90">
        <defs>
          <linearGradient id="ffm-ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--accent)" />
            <stop offset="1" stopColor="var(--accent-2)" />
          </linearGradient>
        </defs>
        <circle cx="28" cy="28" r={r} fill="none" stroke="var(--border)" strokeWidth="6" />
        <circle
          cx="28"
          cy="28"
          r={r}
          fill="none"
          stroke="url(#ffm-ring)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={umfang}
          strokeDashoffset={umfang * (1 - prozent / 100)}
          className="animate-ring"
          style={cssVars({ "ring-len": umfang })}
        />
      </svg>
      <span className="relative text-[13px] font-bold tabular-nums">{prozent} %</span>
    </span>
  );
}

/** Kleiner Hinweis unter der Illustration. */
export function ZiehHinweis() {
  return (
    <p className="mt-2 flex items-center justify-center gap-1.5 text-[12px] text-muted">
      <IconDrag className="h-3.5 w-3.5" />
      Die Symbole lassen sich verschieben – Doppelklick setzt sie zurück.
    </p>
  );
}
