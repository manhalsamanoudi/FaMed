import { DrillUebersichtListe } from "@/components/drills/drill-uebersicht";
import { IconTarget } from "@/components/icons";
import { SeitenKopf } from "@/components/seiten/seiten-kopf";

export const metadata = { title: "Drills" };

export default function DrillsSeite() {
  return (
    <main className="flex-1">
      <SeitenKopf eyebrow="Trainings-Drills" icon={IconTarget} titel="Kurz üben, was in jeder Aufgabe zählt">
        Fünf kurze Aufgaben pro Runde, in wenigen Minuten: Sie sprechen oder schreiben Ihre Antwort und bekommen sofort
        eine Rückmeldung mit Korrektur und Musterantwort. Alle Drills stammen aus den echten Fällen – danach geht es mit
        dem ganzen Fall weiter.
      </SeitenKopf>
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:py-12">
        <DrillUebersichtListe />
      </div>
    </main>
  );
}
