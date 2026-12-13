import {
  CLUSTERS,
  PASS_THRESHOLD,
  type ClusterKey,
  type EvaluateResponse,
} from "@/lib/evaluation/schema";
import { BOGEN_KEYS, leitfragen } from "@/lib/evaluation/leitfragen";
import { IconCheckCircle, IconDismissCircle } from "./icons";

const STATUS_LABEL = { erfuellt: "erfüllt", teilweise: "teilweise", fehlt: "fehlt" } as const;
const STATUS_CLASS = {
  erfuellt: "text-success",
  teilweise: "text-warning",
  fehlt: "text-danger",
} as const;

export function EvaluationReport({
  result,
  schriftlich = false,
}: {
  result: EvaluateResponse;
  /** Arztbrief: kein Transkript/keine Aussprache, dafür Musterbrief */
  schriftlich?: boolean;
}) {
  const e = result.evaluation;
  const passed = result.bestanden;
  const fragen = leitfragen(result.station);
  const k = result.kennzahlen;

  return (
    <section className="mt-8 space-y-6" aria-label="Auswertung">
      <div className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[20px] font-semibold leading-7">Auswertung (KI-Schätzung)</h2>
          <span
            className={`flex items-center gap-2 rounded-[10px] border px-3 py-1.5 font-semibold ${
              passed ? "border-success/40 bg-success-soft text-success" : "border-danger/40 bg-danger-soft text-danger"
            }`}
          >
            {passed ? <IconCheckCircle className="h-5 w-5" /> : <IconDismissCircle className="h-5 w-5" />}
            <span className="text-[20px] tabular-nums">{result.overall}</span>
            <span>
              / 100 · {passed ? "bestanden" : "nicht bestanden"} (Grenze {PASS_THRESHOLD} %)
            </span>
          </span>
        </div>
        <p className="mt-1 text-sm text-muted">
          {k.art === "gespraech"
            ? `Ihre Wörter: ca. ${k.woerterPruefling}${k.redeanteil !== null ? ` · Ihr Redeanteil: ${k.redeanteil} %` : ""} · Rückfragen der Rolle: ${k.rollenfragen}`
            : `${k.woerter} Wörter · Patientenaussagen: ${k.konjunktiv}× Konjunktiv I, ${k.indikativ}× Indikativ${k.stichpunktZeilen > 0 ? ` · ${k.stichpunktZeilen} Stichpunkt-Zeilen` : ""}`}
        </p>
        {result.hinweise.length > 0 && (
          <div className="msg msg-warning mt-4">
            <p className="font-semibold">Angewendete Prüfungsregeln</p>
            <ul className="mt-1 list-disc space-y-1 pl-5">
              {result.hinweise.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          </div>
        )}
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {(Object.keys(CLUSTERS) as ClusterKey[]).map((k) => (
            <div key={k}>
              <div className="flex justify-between text-sm">
                <span className="font-semibold">{CLUSTERS[k]}</span>
                <span className="tabular-nums">{e.cluster[k].punkte}</span>
              </div>
              <div className="meter mt-1.5">
                <div
                  className={`h-full rounded-[2px] ${
                    e.cluster[k].punkte >= PASS_THRESHOLD ? "bg-success" : "bg-danger"
                  }`}
                  style={{ width: `${e.cluster[k].punkte}%` }}
                />
              </div>
              <p className="mt-2 text-sm text-muted">{e.cluster[k].begruendung}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="card p-5">
        <h3 className="text-base font-semibold">Bewertungsbogen</h3>
        <p className="mt-1 text-sm text-muted">Die Leitfragen, auf die die Bewertenden in der FaMed achten.</p>
        <dl className="mt-3 space-y-3 text-sm">
          {BOGEN_KEYS.map((key) => (
            <div key={key}>
              <dt className="font-medium">{fragen[key]}</dt>
              <dd className="mt-0.5 text-muted">{e.bewertungsbogen[key]}</dd>
            </div>
          ))}
        </dl>
      </div>

      {e.faktenfehler.length > 0 && (
        <div className="card border-l-4 border-l-danger p-5">
          <h3 className="text-base font-semibold">Falsch übertragene Angaben</h3>
          <ul className="mt-2 space-y-1 text-sm">
            {e.faktenfehler.map((f) => (
              <li key={f.zitat}>
                <span className="text-danger">„{f.zitat}“</span> → richtig: <span className="text-success">{f.richtig}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="card p-5">
        <h3 className="text-base font-semibold">Top-Empfehlungen</h3>
        <ol className="mt-2 list-decimal space-y-1 pl-5">
          {e.empfehlungen.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ol>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h3 className="text-base font-semibold">Aufgabenerfüllung · {result.coverage} %</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {e.checkliste.map((c) => (
              <li key={c.id}>
                <span className={`font-medium ${STATUS_CLASS[c.status]}`}>
                  {STATUS_LABEL[c.status]}
                </span>{" "}
                – {result.checklistLabels[c.id] ?? c.id}
                {c.beleg && <span className="block text-muted">„{c.beleg}“</span>}
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-6">
          {e.nichtErklaerteFachbegriffe.length > 0 && (
            <div className="card p-5">
              <h3 className="text-base font-semibold">Nicht erklärte Fachbegriffe</h3>
              <ul className="mt-2 space-y-1 text-sm">
                {e.nichtErklaerteFachbegriffe.map((f) => (
                  <li key={f.begriff}>
                    <span className="font-medium">{f.begriff}</span> → {f.laienVorschlag}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="card p-5">
            <h3 className="text-base font-semibold">{schriftlich ? "Lesefluss und Struktur" : "Flüssigkeit"}</h3>
            <p className="mt-2 text-sm">{e.fluessigkeit}</p>
            {e.ausspracheHinweise.length > 0 && (
              <>
                <h3 className="mt-4 text-base font-semibold">Aussprache</h3>
                <ul className="mt-2 space-y-1 text-sm">
                  {e.ausspracheHinweise.map((a) => (
                    <li key={a.wort}>
                      <span className="font-medium">{a.wort}</span>: {a.hinweis}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      </div>

      {e.fehler.length > 0 && (
        <div className="card p-5">
          <h3 className="text-base font-semibold">Sprachliche Fehler</h3>
          {/* Handy: untereinander statt einer zu breiten Tabelle */}
          <ul className="mt-3 space-y-3 text-sm sm:hidden">
            {e.fehler.map((f, idx) => (
              <li key={idx} className="rounded-lg border border-border p-3">
                <p>
                  <span className="text-[12px] font-medium text-muted">{schriftlich ? "Geschrieben" : "Gesagt"}: </span>
                  <span className="text-danger">{f.zitat}</span>
                </p>
                <p className="mt-1">
                  <span className="text-[12px] font-medium text-muted">Besser: </span>
                  <span className="text-success">{f.korrektur}</span>
                </p>
                <p className="mt-1">
                  <span className="text-muted">{f.kategorie}:</span> {f.erklaerung}
                </p>
              </li>
            ))}
          </ul>
          <div className="mt-3 hidden overflow-x-auto sm:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-subtle text-muted">
                <tr>
                  <th className="py-2 pr-4 font-medium">{schriftlich ? "Geschrieben" : "Gesagt"}</th>
                  <th className="py-2 pr-4 font-medium">Besser</th>
                  <th className="py-2 font-medium">Warum</th>
                </tr>
              </thead>
              <tbody>
                {e.fehler.map((f, idx) => (
                  <tr key={idx} className="border-t border-border align-top hover:bg-subtle">
                    <td className="py-2 pr-4 text-danger">{f.zitat}</td>
                    <td className="py-2 pr-4 text-success">{f.korrektur}</td>
                    <td className="py-2">
                      <span className="text-muted">{f.kategorie}:</span> {f.erklaerung}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {result.beispiele.length > 0 && (
        <div className="card border-l-4 border-l-accent p-5">
          <h3 className="text-base font-semibold">Beispielformulierungen</h3>
          <p className="mt-1 text-sm text-muted">So könnte man es sagen – zum Vergleich mit Ihren eigenen Formulierungen.</p>
          <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
            {result.beispiele.map((b) => (
              <div key={b.zu}>
                <h4 className="text-sm font-semibold text-accent-text">{b.zu}</h4>
                <ul className="mt-2 space-y-1.5 text-sm leading-relaxed">
                  {b.saetze.map((s) => (
                    <li key={s} className="border-l-2 border-accent/40 pl-3">
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {result.musterbrief && (
        <details className="card border-l-4 border-l-accent p-5" open>
          <summary className="cursor-pointer text-base font-semibold">Musterbrief zum Vergleich</summary>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed">{result.musterbrief}</p>
        </details>
      )}

      {!schriftlich && (
        <details className="card p-5">
          <summary className="cursor-pointer text-base font-semibold">Wortgetreues Transkript (Ihre Äußerungen)</summary>
          <p className="mt-3 whitespace-pre-wrap text-sm">{e.wortgetreuesTranskript}</p>
        </details>
      )}

      <p className="label-caption">
        Bewertet von {result.model} nach den vier Kriterienclustern der FaMed. In der echten Prüfung muss jede der drei
        Stationen (Zahnarzt-Patient, Zahnarzt-Zahnarzt, Arztbrief) mindestens 60 % erreichen; ein Ausgleich ist nicht
        möglich. Schätzung ohne Gewähr – keine Prognose für die echte Prüfung.
      </p>
    </section>
  );
}
