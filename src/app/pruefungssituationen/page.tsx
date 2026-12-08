import Link from "next/link";
import { IconArrowRight, IconInfo, IconSparkle } from "@/components/icons";
import { SeitenKopf } from "@/components/seiten/seiten-kopf";
import { DrillsKarte } from "@/components/seiten/drills-karte";
import { GesamtpruefungKarte } from "@/components/seiten/gesamtpruefung-karte";
import { StationenRaster } from "@/components/seiten/stationen-raster";

export const metadata = { title: "Prüfungssituationen" };

export default function PruefungssituationenSeite() {
  return (
    <main className="flex-1">
      <SeitenKopf eyebrow="Prüfungssituationen" icon={IconSparkle} titel="Alles, was in der Prüfung drankommt">
        Vier Situationen, genau wie am Prüfungstag. Wählen Sie eine Situation und üben Sie Fall für Fall – jeder Fall
        hat ein eigenes Aufgabenblatt und eine eigene Gesprächsrolle.
      </SeitenKopf>

      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:py-12">
        <StationenRaster />

        <div className="mt-6">
          <GesamtpruefungKarte />
        </div>
        <div className="mt-4">
          <DrillsKarte />
        </div>

        <div className="msg msg-info mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-2.5">
            <IconInfo className="mt-0.5 h-5 w-5 shrink-0 text-accent-text" />
            <span>
              Neu hier? Lesen Sie zuerst, wie eine Übung abläuft und worauf es bei der Bewertung ankommt.
            </span>
          </p>
          <Link href="/so-funktionierts" className="btn btn-secondary shrink-0">
            So funktioniert’s
            <IconArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </main>
  );
}
