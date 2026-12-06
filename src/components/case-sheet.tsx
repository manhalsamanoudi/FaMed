import type { Punkt, Roentgen, Sheet } from "@/lib/cases/schema";
import { RoentgenBild } from "./roentgen-bild";

function Punkte({ punkte, tiefe = 0 }: { punkte: Punkt[]; tiefe?: number }) {
  const listStyle = tiefe === 0 ? "list-disc" : tiefe === 1 ? "list-[circle]" : "list-[square]";
  return (
    <ul className={`${listStyle} space-y-1 pl-5 marker:text-muted`}>
      {punkte.map((p) => (
        <li key={p.text} className="pl-0.5">
          {p.text}
          {p.unterpunkte?.length ? (
            <div className="mt-1">
              <Punkte punkte={p.unterpunkte} tiefe={tiefe + 1} />
            </div>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

/** Abschnittsüberschrift: klar abgesetzt, mit Trennlinie wie im Übungstest. */
function Titel({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="flex items-center gap-2 border-b border-border pb-1.5 text-[16px] font-semibold leading-6">
      <span aria-hidden className="h-4 w-1 shrink-0 rounded-full bg-[linear-gradient(180deg,var(--accent),var(--accent-2))]" />
      {children}
    </h3>
  );
}

/**
 * Aufgabenblatt im Aufbau des FaMed-Übungstests Zahnmedizin:
 * Kurzbeschreibung → Gesprächssituation → Informationen → Aufgabentext → (Röntgenaufnahme).
 */
export function CaseSheet({ sheet, roentgen }: { sheet: Sheet; roentgen?: Roentgen | null }) {
  return (
    <div className="space-y-6 text-[15px] leading-6">
      <section aria-label="Kurzbeschreibung" className="rounded-[12px] border border-border bg-subtle px-4 py-3">
        <p className="label-caption">Kurzbeschreibung</p>
        <p className="mt-1">{sheet.kurzbeschreibung}</p>
        <p className="mt-2 border-t border-border pt-2">
          <span className="font-semibold">Gesprächssituation:</span> {sheet.gespraechssituation}
        </p>
      </section>

      {sheet.abschnitte.map((a) => (
        <section key={a.titel}>
          <Titel>{a.titel}</Titel>
          <dl className="divide-y divide-border">
            {a.eintraege.map((e) => (
              <div key={e.label} className="grid gap-x-4 py-2 sm:grid-cols-[11rem_1fr]">
                <dt className="font-semibold text-muted">{e.label}</dt>
                <dd>
                  {Array.isArray(e.wert) ? (
                    e.wert.length === 1 ? (
                      e.wert[0]
                    ) : (
                      <ul className="list-disc space-y-0.5 pl-5 marker:text-muted">
                        {e.wert.map((w) => (
                          <li key={w}>{w}</li>
                        ))}
                      </ul>
                    )
                  ) : (
                    e.wert
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}

      <section>
        <Titel>Aufgabentext</Titel>
        <div className="mt-3 border-l-[3px] border-accent pl-4">
          <p className="font-semibold">{sheet.aufgabentext.einleitung}</p>
          <div className="mt-2">
            <Punkte punkte={sheet.aufgabentext.punkte} />
          </div>
          {sheet.aufgabentext.schluss && <p className="mt-3">{sheet.aufgabentext.schluss}</p>}
        </div>
      </section>

      {roentgen && (
        <section>
          <Titel>Röntgenaufnahme</Titel>
          <div className="mt-3">
            <RoentgenBild roentgen={roentgen} />
          </div>
        </section>
      )}
    </div>
  );
}
