import type { Punkt, Roentgen, Sheet } from "@/lib/cases/schema";
import { RoentgenBild } from "./roentgen-bild";

function Punkte({ punkte, tiefe = 0 }: { punkte: Punkt[]; tiefe?: number }) {
  const listStyle = tiefe === 0 ? "list-disc" : tiefe === 1 ? "list-[circle]" : "list-[square]";
  return (
    <ul className={`${listStyle} space-y-1 pl-5`}>
      {punkte.map((p) => (
        <li key={p.text}>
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

/** Aufgabenblatt im Aufbau des FaMed-Übungstests Zahnmedizin. */
export function CaseSheet({ sheet, roentgen }: { sheet: Sheet; roentgen?: Roentgen | null }) {
  // Die Aufnahme steht im Abschnitt mit dem Röntgenbefund (sonst vor dem Aufgabentext).
  const roentgenAbschnitt = roentgen ? sheet.abschnitte.findIndex((a) => a.titel.startsWith("Röntgen")) : -1;
  return (
    <div className="space-y-5 text-[15px] leading-6">
      <section>
        <h3 className="text-[14px] font-semibold leading-5 text-accent-text">Kurzbeschreibung</h3>
        <p className="mt-1">{sheet.kurzbeschreibung}</p>
      </section>
      <section>
        <h3 className="text-[14px] font-semibold leading-5 text-accent-text">Gesprächssituation</h3>
        <p className="mt-1">{sheet.gespraechssituation}</p>
      </section>

      {sheet.abschnitte.map((a, i) => (
        <section key={a.titel}>
          <h3 className="text-[14px] font-semibold leading-5 text-accent-text">{a.titel}</h3>
          {roentgen && i === roentgenAbschnitt && (
            <div className="mt-2">
              <RoentgenBild roentgen={roentgen} />
            </div>
          )}
          <dl className="mt-2 divide-y divide-border overflow-hidden rounded-[4px] border border-border">
            {a.eintraege.map((e) => (
              <div key={e.label} className="grid sm:grid-cols-[minmax(9rem,32%)_1fr]">
                <dt className="bg-subtle px-3 py-1.5 font-semibold sm:py-2">{e.label}</dt>
                <dd className="px-3 py-2">
                  {Array.isArray(e.wert) ? (
                    <ul className="list-disc space-y-0.5 pl-5">
                      {e.wert.map((w) => (
                        <li key={w}>{w}</li>
                      ))}
                    </ul>
                  ) : (
                    e.wert
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}

      {roentgen && roentgenAbschnitt === -1 && (
        <section>
          <h3 className="text-[14px] font-semibold leading-5 text-accent-text">Röntgenaufnahme</h3>
          <div className="mt-2">
            <RoentgenBild roentgen={roentgen} />
          </div>
        </section>
      )}

      <section>
        <h3 className="text-[14px] font-semibold leading-5 text-accent-text">Aufgabentext</h3>
        <p className="mt-1 font-semibold">{sheet.aufgabentext.einleitung}</p>
        <div className="mt-2">
          <Punkte punkte={sheet.aufgabentext.punkte} />
        </div>
        {sheet.aufgabentext.schluss && <p className="mt-3">{sheet.aufgabentext.schluss}</p>}
      </section>
    </div>
  );
}
