import Link from "next/link";
import { CLUSTERS, PASS_THRESHOLD, type ClusterKey } from "@/lib/evaluation/schema";
import {
  IconArrowRight,
  IconChart,
  IconChatInfo,
  IconCheck,
  IconCheckCircle,
  IconDocumentEdit,
  IconShield,
  IconTarget,
} from "@/components/icons";
import { Reveal } from "@/components/reveal";
import { Abschnittstitel, SeitenKopf } from "@/components/seiten/seiten-kopf";

export const metadata = { title: "Bewertung" };

const CLUSTER_INFO: Record<ClusterKey, { text: string; icon: (p: { className?: string }) => React.ReactNode; ton: string }> = {
  textsorte: {
    text: "Passt das Gespräch zur Situation? Aufbau, Phasen, alle Punkte aus dem Aufgabentext, ein sauberer Abschluss.",
    icon: IconDocumentEdit,
    ton: "tone-blue",
  },
  pragmatik: {
    text: "Sprechen Sie das Gegenüber passend an? Register, Gesprächssteuerung, Eingehen auf Fragen und Sorgen.",
    icon: IconChatInfo,
    ton: "tone-teal",
  },
  strukturell: {
    text: "Grammatik, Wortschatz, Satzbau und Aussprache bzw. Rechtschreibung – und ob Fehler das Verständnis stören.",
    icon: IconTarget,
    ton: "tone-violet",
  },
  global: {
    text: "Der Gesamteindruck: klar, flüssig, strukturiert und präzise, ohne Missverständnisse.",
    icon: IconChart,
    ton: "tone-amber",
  },
};

const BAENDER = [
  { von: 0, bis: 44, label: "deutlich unter C1", farbe: "var(--danger)" },
  { von: 45, bis: 59, label: "B2 – nicht bestanden", farbe: "var(--warning)" },
  { von: 60, bis: 74, label: "knapp C1 – bestanden", farbe: "var(--accent-2)" },
  { von: 75, bis: 89, label: "solides C1", farbe: "var(--accent)" },
  { von: 90, bis: 100, label: "sicher über C1", farbe: "var(--tone-violet)" },
];

const INHALT = [
  "Punkte für jedes der vier Kriteriencluster mit Begründung",
  "Checkliste: Was wurde erfragt oder erklärt, was fehlt?",
  "Fehlerliste mit Korrektur",
  "Bessere Formulierungen und Beispielsätze",
  "Laiensprache-Check und Faktenfehler",
  "Beim Arztbrief: ein Musterbrief zum Vergleich",
];

const BEISPIEL = [
  { label: "Angemessenheit der Textsorte", wert: 78 },
  { label: "Sozio-/pragmalinguistische Angemessenheit", wert: 84 },
  { label: "Strukturelle Korrektheit", wert: 69 },
  { label: "Globale Gesamtbewertung", wert: 81 },
];

export default function BewertungSeite() {
  return (
    <main className="flex-1">
      <SeitenKopf eyebrow="Bewertung" icon={IconChart} titel="Bewertet wie in der echten Prüfung">
        Bewertet wird nur die Sprache auf Niveau C1 – nicht das zahnmedizinische Fachwissen. Jede Situation wird nach
        vier Kriterienclustern beurteilt.
      </SeitenKopf>

      <div className="mx-auto w-full max-w-6xl space-y-16 px-4 py-12">
        {/* Kriteriencluster */}
        <section>
          <Abschnittstitel titel="Die vier Kriteriencluster" text="Für jedes Cluster gibt es 0 bis 100 Punkte." />
          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {(Object.keys(CLUSTERS) as ClusterKey[]).map((k, i) => {
              const info = CLUSTER_INFO[k];
              return (
                <Reveal as="li" key={k} delay={i * 0.06} className={info.ton}>
                  <div className="card flex h-full gap-4 p-5">
                    <span className="icon-tile h-12 w-12">
                      <info.icon className="h-6 w-6" />
                    </span>
                    <div>
                      <h3 className="text-[17px] font-bold leading-6">{CLUSTERS[k]}</h3>
                      <p className="mt-1 text-[14px] leading-6 text-muted">{info.text}</p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </ul>
        </section>

        {/* Bestehen */}
        <section className="grid gap-8 lg:grid-cols-[1fr_1.3fr] lg:items-center">
          <div>
            <Abschnittstitel
              titel={`Bestanden ab ${PASS_THRESHOLD} %`}
              text="Jede Station muss mindestens 60 % erreichen. Ein Ausgleich zwischen den Stationen ist nicht möglich – eine schwache Station kann also nicht durch eine starke ausgeglichen werden."
            />
            <p className="mt-4 flex items-start gap-2.5 text-[14px] text-muted">
              <IconShield className="mt-0.5 h-5 w-5 shrink-0 text-accent-2" />
              Ein Akzent, der das Verständnis nicht stört, kostet keine Punkte.
            </p>
          </div>
          <Reveal className="card p-6">
            <p className="text-[13px] font-semibold text-muted">Punkteskala je Cluster</p>
            <div className="mt-4 flex h-3 overflow-hidden rounded-full">
              {BAENDER.map((b) => (
                <span key={b.von} style={{ background: b.farbe, flexGrow: b.bis - b.von + 1 }} />
              ))}
            </div>
            <div className="relative mt-1 h-5 text-[11px] font-semibold text-muted">
              <span className="absolute left-0">0</span>
              <span className="absolute left-[60%] -translate-x-1/2 text-foreground">60</span>
              <span className="absolute right-0">100</span>
            </div>
            <ul className="mt-4 space-y-2.5">
              {[...BAENDER].reverse().map((b) => (
                <li key={b.von} className="flex items-center gap-3 text-[14px]">
                  <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: b.farbe }} />
                  <span className="w-[68px] shrink-0 font-semibold tabular-nums">
                    {b.von}–{b.bis}
                  </span>
                  <span className="text-muted">{b.label}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </section>

        {/* Auswertung */}
        <section className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <Abschnittstitel titel="Das bekommen Sie nach jeder Übung" />
            <ul className="mt-5 space-y-3">
              {INHALT.map((t) => (
                <li key={t} className="flex items-start gap-3">
                  <IconCheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-accent-2" />
                  <span className="text-[15px]">{t}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-[13px] text-muted">
              Alle Bewertungen sind KI-Schätzungen und keine Prognose für die echte Prüfung.
            </p>
          </div>

          <Reveal delay={0.1} className="relative">
            <span className="blob -right-6 top-6 h-48 w-48" style={{ background: "var(--glow-2)" }} />
            <div className="card relative p-6 shadow-[var(--shadow-8)]">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[12px] text-muted">Beispielauswertung · Anamnesegespräch</p>
                  <p className="text-[20px] font-bold">78 % – bestanden</p>
                </div>
                <span className="badge border-transparent bg-success-soft text-success">
                  <IconCheck className="h-3.5 w-3.5" /> Bestanden
                </span>
              </div>
              <ul className="mt-6 space-y-4">
                {BEISPIEL.map((k, i) => (
                  <li key={k.label}>
                    <div className="mb-1.5 flex items-center justify-between gap-3 text-[13px]">
                      <span className="font-medium">{k.label}</span>
                      <span className="font-semibold tabular-nums text-muted">{k.wert} %</span>
                    </div>
                    <div className="meter h-2">
                      <div
                        className="grow-bar h-full rounded-full bg-[linear-gradient(90deg,var(--accent),var(--accent-2))]"
                        style={{ "--w": `${k.wert}%`, "--delay": `${0.2 + i * 0.12}s` } as React.CSSProperties}
                      />
                    </div>
                  </li>
                ))}
              </ul>
              <div className="msg msg-info mt-6 text-[13px] leading-5">
                <span className="font-semibold">Besser formuliert:</span> „Seit wann haben Sie die Beschwerden?“ statt
                „Wie lange schon Schmerzen?“
              </div>
            </div>
          </Reveal>
        </section>

        <div className="flex justify-center">
          <Link href="/pruefungssituationen" className="btn btn-primary btn-lg group">
            Jetzt üben
            <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </main>
  );
}
