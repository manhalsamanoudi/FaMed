import { DRILL_SICHER, type DrillFeedback, type KriteriumStatus } from "@/lib/drills/feedback";
import { PASS_THRESHOLD } from "@/lib/evaluation/schema";
import { IconCheckCircle, IconDismissCircle, IconSparkle, IconWarning } from "../icons";

const STATUS: Record<KriteriumStatus, { label: string; klasse: string; Icon: typeof IconCheckCircle }> = {
  erfuellt: { label: "erfüllt", klasse: "text-success", Icon: IconCheckCircle },
  teilweise: { label: "teilweise", klasse: "text-warning", Icon: IconWarning },
  fehlt: { label: "fehlt", klasse: "text-danger", Icon: IconDismissCircle },
};

export function punkteStil(p: number): { klasse: string; text: string } {
  if (p >= DRILL_SICHER) return { klasse: "border-success/40 bg-success-soft text-success", text: "sicher" };
  if (p >= PASS_THRESHOLD) return { klasse: "border-warning/40 bg-warning-soft text-warning", text: "fast sicher" };
  return { klasse: "border-danger/40 bg-danger-soft text-danger", text: "weiter üben" };
}

/** Rückmeldung auf eine Drill-Antwort: Punkte, Kriterien, Lob, Verbesserungen, Korrektur, Muster. */
export function DrillRueckmeldung({ fb }: { fb: DrillFeedback }) {
  const stil = punkteStil(fb.punkte);
  return (
    <section className="animate-fade-up space-y-4" aria-label="Rückmeldung">
      <div className="flex flex-wrap items-center gap-3">
        <span className={`flex items-center gap-2 rounded-[10px] border px-3 py-1.5 font-semibold ${stil.klasse}`}>
          <span className="text-[20px] tabular-nums">{fb.punkte}</span>
          <span>/ 100 · {stil.text}</span>
        </span>
        <span className="text-[13px] text-muted">KI-Rückmeldung – eine Einschätzung, keine Prüfungsnote</span>
      </div>

      <ul className="space-y-2">
        {fb.kriterien.map((k) => {
          const s = STATUS[k.status];
          return (
            <li key={k.text} className="flex items-start gap-2.5 text-[14px] leading-6">
              <s.Icon className={`mt-0.5 h-5 w-5 shrink-0 ${s.klasse}`} />
              <span>
                <span className="font-semibold">{k.text}</span>
                <span className={`ml-1.5 text-[12px] font-semibold ${s.klasse}`}>{s.label}</span>
                {k.warum && <span className="block text-muted">{k.warum}</span>}
              </span>
            </li>
          );
        })}
      </ul>

      {fb.gut && (
        <p className="msg msg-success text-[14px] leading-6">
          <span className="font-semibold">Das war gut: </span>
          {fb.gut}
        </p>
      )}

      {fb.verbesserung.length > 0 && (
        <div className="msg msg-warning text-[14px] leading-6">
          <p className="font-semibold">Das können Sie verbessern</p>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            {fb.verbesserung.map((v) => (
              <li key={v}>{v}</li>
            ))}
          </ul>
        </div>
      )}

      {fb.transkript && (
        <div className="text-[14px] leading-6">
          <p className="font-semibold">Das haben wir verstanden</p>
          <p className="mt-1 rounded-[12px] bg-subtle px-3 py-2 italic text-muted">„{fb.transkript}“</p>
        </div>
      )}

      {fb.korrigiert && (
        <div className="text-[14px] leading-6">
          <p className="font-semibold">Ihre Antwort, korrigiert</p>
          <p className="mt-1 whitespace-pre-line rounded-[12px] border border-border px-3 py-2">{fb.korrigiert}</p>
        </div>
      )}

      {fb.muster && (
        <div className="rounded-[14px] border border-accent/30 bg-accent-soft px-4 py-3 text-[14px] leading-6">
          <p className="flex items-center gap-1.5 font-semibold text-accent-text">
            <IconSparkle className="h-4 w-4" /> So klingt es prüfungsreif
          </p>
          <p className="mt-1 whitespace-pre-line">{fb.muster}</p>
        </div>
      )}
    </section>
  );
}
