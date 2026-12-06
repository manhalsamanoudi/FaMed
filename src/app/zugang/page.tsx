import { Suspense } from "react";
import { AccessForm } from "@/components/access-form";
import { LogoMark, Wordmark } from "@/components/brand";
import { cssVars } from "@/lib/css-vars";
import { IconCheck, IconMic, IconStethoscope, IconTooth, IconXray } from "@/components/icons";

export const metadata = { title: "Zugang" };

const PUNKTE = ["Alle vier Prüfungssituationen", "Gespräche per Mikrofon mit KI-Rollen", "Sofortige Auswertung"];

export default function ZugangPage() {
  return (
    <main className="flex w-full flex-1 items-start justify-center px-4 py-10 sm:items-center sm:py-16">
      <div className="card grid w-full max-w-[920px] overflow-hidden p-0 shadow-[var(--shadow-8)] md:min-h-[480px] md:grid-cols-[1fr_1.05fr]">
        <div className="relative hidden overflow-hidden surface-inverse p-10 text-white md:block">
          <span className="blob blob-kraeftig-1 -left-16 -top-16 h-80 w-80" />
          <span className="blob blob-kraeftig-2 -bottom-24 -right-10 h-80 w-80" />
          <div className="relative flex h-full flex-col">
            <div className="flex items-center gap-2.5">
              <LogoMark className="h-9 w-9" />
              <Wordmark inverse className="text-[19px]" />
            </div>
            <h2 className="mt-10 text-[28px] font-extrabold leading-9">Ihr Training für die Fachsprachenprüfung.</h2>
            <ul className="mt-6 space-y-3">
              {PUNKTE.map((p) => (
                <li key={p} className="flex items-center gap-2.5 text-white/85">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/15">
                    <IconCheck className="h-3.5 w-3.5" />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
            <div className="relative mt-auto h-24 pt-8" aria-hidden>
              {[
                { Icon: IconTooth, l: "0%", t: "40%", d: "0s" },
                { Icon: IconMic, l: "27%", t: "10%", d: "-2s" },
                { Icon: IconXray, l: "54%", t: "45%", d: "-4s" },
                { Icon: IconStethoscope, l: "80%", t: "12%", d: "-1s" },
              ].map(({ Icon, l, t, d }) => (
                <span
                  key={l}
                  className="animate-float absolute flex h-12 w-12 items-center justify-center rounded-[14px] border border-white/15 bg-white/10 backdrop-blur"
                  style={cssVars({ delay: d, dur: "6s", rot: "5deg" }, { left: l, top: t })}
                >
                  <Icon className="h-6 w-6 text-white" />
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="p-8 sm:p-11">
          <div className="flex items-center gap-2.5 md:hidden">
            <LogoMark className="h-8 w-8" />
            <Wordmark className="text-[17px]" />
          </div>
          <h1 className="mt-6 text-[28px] font-extrabold leading-9 md:mt-0">Willkommen</h1>
          <p className="mt-1.5 text-[15px] text-muted">Geben Sie den Zugangscode ein, den Sie erhalten haben.</p>
          <Suspense fallback={null}>
            <AccessForm />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
