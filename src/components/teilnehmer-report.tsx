"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "@/components/admin-panel";
import { formatDateTime } from "@/lib/access/client-events";
import { STATION_LABELS, type StationType } from "@/lib/cases/schema";
import type { ReportTeilnehmer, ReportVersuch, Tendenz } from "@/lib/ergebnisse/report";
import { CLUSTERS, PASS_THRESHOLD, type ClusterKey } from "@/lib/evaluation/schema";
import { passtZurSuche } from "@/lib/suche";
import { Suchfeld } from "./suchfeld";

const TENDENZ: Record<Tendenz, { zeichen: string; text: string; cls: string }> = {
  steigend: { zeichen: "↗", text: "steigt", cls: "text-success" },
  gleich: { zeichen: "→", text: "stabil", cls: "text-foreground" },
  fallend: { zeichen: "↘", text: "fällt", cls: "text-danger" },
  offen: { zeichen: "–", text: "zu wenig Versuche", cls: "text-muted" },
};

/** Kurznamen der Bewertungsbereiche für enge Darstellungen. */
const BEREICH_KURZ: Record<ClusterKey, string> = {
  textsorte: "Textsorte",
  pragmatik: "Pragmatik",
  strukturell: "Sprache (strukturell)",
  global: "Gesamteindruck",
};

const STATION_REIHENFOLGE: StationType[] = ["anamnese", "aufklaerung", "vorstellung", "arztbrief"];

const datum = (iso: string) =>
  new Intl.DateTimeFormat("de-DE", { day: "2-digit", month: "2-digit", timeZone: "Europe/Berlin" }).format(
    new Date(iso),
  );

export function TeilnehmerReport() {
  const [liste, setListe] = useState<ReportTeilnehmer[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [auswahl, setAuswahl] = useState<string | null>(null);
  const [alle, setAlle] = useState(false);
  const [suche, setSuche] = useState("");

  const load = useCallback(async () => {
    try {
      const data = await api<{ teilnehmer: ReportTeilnehmer[] }>("/api/admin/report");
      setListe(data.teilnehmer);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Laden fehlgeschlagen.");
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => void load(), 0);
    return () => clearTimeout(t);
  }, [load]);

  const sichtbar = useMemo(() => {
    // Beim Suchen auch Codes ohne Ergebnisse zeigen – man sucht ja eine bestimmte Person.
    const sucht = suche.trim().length > 0;
    const l = (liste ?? []).filter(
      (t) => (sucht ? passtZurSuche(suche, t.name, t.code) : alle || t.zusammenfassung.anzahl > 0 || t.drills.length > 0),
    );
    // Zuletzt Aktive zuerst, ohne Versuche ans Ende.
    return [...l].sort((a, b) => (b.zusammenfassung.zuletzt ?? "").localeCompare(a.zusammenfassung.zuletzt ?? ""));
  }, [liste, alle, suche]);

  const gesamt = useMemo(() => {
    const versuche = (liste ?? []).flatMap((t) => t.versuche);
    const bestanden = versuche.filter((v) => v.bestanden).length;
    return {
      personen: (liste ?? []).filter((t) => t.zusammenfassung.anzahl > 0).length,
      versuche: versuche.length,
      schnitt: versuche.length ? Math.round(versuche.reduce((n, v) => n + v.gesamt, 0) / versuche.length) : null,
      quote: versuche.length ? Math.round((bestanden / versuche.length) * 100) : null,
    };
  }, [liste]);

  const gewaehlt = liste?.find((t) => t.id === auswahl) ?? null;

  return (
    <div className="space-y-8">
      {error && (
        <p className="msg msg-error text-danger" role="alert">
          {error}
        </p>
      )}

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Kachel titel="Aktive Teilnehmer" wert={gesamt.personen} />
        <Kachel titel="Erledigte Aufgaben" wert={gesamt.versuche} />
        <Kachel titel="Ø Punkte" wert={gesamt.schnitt ?? "–"} />
        <Kachel titel="Bestanden" wert={gesamt.quote === null ? "–" : `${gesamt.quote} %`} />
      </dl>

      <section className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[20px] font-semibold leading-7">Übersicht</h2>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={alle} onChange={(e) => setAlle(e.target.checked)} />
              auch Codes ohne Ergebnisse
            </label>
            <button type="button" onClick={() => void load()} className="btn btn-subtle min-h-7 px-3 py-0.5">
              ↻ Aktualisieren
            </button>
          </div>
        </div>

        {liste && liste.length > 0 && (
          <Suchfeld
            wert={suche}
            onChange={setSuche}
            label="Teilnehmer suchen"
            platzhalter="Name oder Code suchen …"
            treffer={suche.trim() ? sichtbar.length : null}
          />
        )}

        {liste === null && !error && <p className="mt-4 text-muted">Lade …</p>}
        {liste && suche.trim() && sichtbar.length === 0 && (
          <p className="mt-4 text-muted">Niemand passt zu „{suche.trim()}“.</p>
        )}
        {liste && !suche.trim() && sichtbar.length === 0 && (
          <p className="mt-4 text-muted">
            Noch keine Ergebnisse. Sobald jemand mit einem persönlichen Code eine Aufgabe auswerten lässt,
            erscheint sie hier.
          </p>
        )}
        {sichtbar.length > 0 && (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="text-muted">
                <tr className="border-b border-border">
                  <th className="py-2 pr-3 font-medium">Name</th>
                  <th className="py-2 pr-3 text-right font-medium">Aufgaben</th>
                  <th className="py-2 pr-3 text-right font-medium">Ø Punkte</th>
                  <th className="py-2 pr-3 text-right font-medium">Bestanden</th>
                  <th className="py-2 pr-3 font-medium">Entwicklung</th>
                  <th className="py-2 font-medium">Zuletzt geübt</th>
                </tr>
              </thead>
              <tbody>
                {sichtbar.map((t) => {
                  const z = t.zusammenfassung;
                  const td = TENDENZ[z.tendenz];
                  const aktiv = t.id === auswahl;
                  return (
                    <tr
                      key={t.id}
                      className={`border-b border-border last:border-0 ${aktiv ? "bg-accent-soft" : "hover:bg-subtle"}`}
                    >
                      <td className="py-2.5 pr-3">
                        <button
                          type="button"
                          onClick={() => setAuswahl(aktiv ? null : t.id)}
                          aria-expanded={aktiv}
                          className="font-medium text-accent-text underline-offset-2 hover:underline"
                        >
                          {t.name}
                        </button>
                        {t.art === "test" && <span className="badge ml-2 font-normal">Test</span>}
                      </td>
                      <td className="py-2.5 pr-3 text-right tabular-nums">{z.anzahl}</td>
                      <td className="py-2.5 pr-3 text-right tabular-nums">{z.schnitt ?? "–"}</td>
                      <td className="py-2.5 pr-3 text-right tabular-nums">
                        {z.anzahl ? `${z.bestanden} / ${z.anzahl}` : "–"}
                      </td>
                      <td className={`py-2.5 pr-3 ${td.cls}`}>
                        <span aria-hidden="true">{td.zeichen}</span> {td.text}
                      </td>
                      <td className="py-2.5">{z.zuletzt ? formatDateTime(z.zuletzt) : "–"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {gewaehlt && <Detail t={gewaehlt} onClose={() => setAuswahl(null)} />}
    </div>
  );
}

function Kachel({ titel, wert }: { titel: string; wert: string | number }) {
  return (
    <div className="card p-4">
      <dt className="text-sm text-muted">{titel}</dt>
      <dd className="mt-1 text-[28px] font-semibold leading-9 tabular-nums">{wert}</dd>
    </div>
  );
}

function Detail({ t, onClose }: { t: ReportTeilnehmer; onClose: () => void }) {
  const z = t.zusammenfassung;
  const td = TENDENZ[z.tendenz];
  return (
    <section className="card border-l-4 border-l-accent p-5" aria-label={`Report für ${t.name}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[20px] font-semibold leading-7">{t.name}</h2>
          <p className="text-sm text-muted">
            {z.anzahl} {z.anzahl === 1 ? "Aufgabe" : "Aufgaben"} · zuletzt {formatDateTime(z.zuletzt)}
            {z.gesamtpruefungen.anzahl > 0 &&
              ` · ${z.gesamtpruefungen.anzahl} ${z.gesamtpruefungen.anzahl === 1 ? "Gesamtprüfung" : "Gesamtprüfungen"}, davon ${z.gesamtpruefungen.bestanden} bestanden`}
          </p>
        </div>
        <button type="button" onClick={onClose} className="btn btn-subtle min-h-7 px-3 py-0.5">
          Schließen
        </button>
      </div>

      {z.anzahl === 0 ? (
        <p className="mt-4 text-muted">Noch keine ausgewerteten Aufgaben.</p>
      ) : (
        <>
          <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
            <Kachel titel="Ø Punkte" wert={z.schnitt ?? "–"} />
            <Kachel titel="Bestanden" wert={`${z.quote} %`} />
            <Kachel titel="Bestes Ergebnis" wert={z.bester ?? "–"} />
            <Kachel titel="Letztes Ergebnis" wert={z.letzter ?? "–"} />
            <div className="card p-4">
              <dt className="text-sm text-muted">Entwicklung</dt>
              <dd className={`mt-1 text-[20px] font-semibold leading-9 ${td.cls}`}>
                <span aria-hidden="true">{td.zeichen}</span> {td.text}
              </dd>
            </div>
          </dl>

          <h3 className="mt-8 font-semibold">Verlauf der Punkte</h3>
          <Verlauf versuche={t.versuche} />

          <div className="mt-8 grid gap-8 md:grid-cols-2">
            <div>
              <h3 className="font-semibold">Nach Station</h3>
              <ul className="mt-3 space-y-3">
                {STATION_REIHENFOLGE.map((s) => {
                  const w = z.proStation[s];
                  return (
                    <Balken
                      key={s}
                      label={STATION_LABELS[s]}
                      wert={w?.schnitt ?? null}
                      zusatz={w ? `${w.anzahl}× geübt, ${w.bestanden} bestanden` : "noch nicht geübt"}
                    />
                  );
                })}
              </ul>
            </div>
            <div>
              <h3 className="font-semibold">Nach Bewertungsbereich</h3>
              <ul className="mt-3 space-y-3">
                {(Object.keys(CLUSTERS) as ClusterKey[]).map((k) => (
                  <Balken
                    key={k}
                    label={BEREICH_KURZ[k]}
                    titel={CLUSTERS[k]}
                    wert={z.cluster?.[k] ?? null}
                    zusatz={k === z.schwaechsterBereich ? "schwächster Bereich – hier lohnt sich Üben" : undefined}
                  />
                ))}
              </ul>
            </div>
          </div>

          <h3 className="mt-8 font-semibold">Alle Aufgaben</h3>
          <ul className="mt-3 space-y-2">
            {[...t.versuche].reverse().map((v) => (
              <VersuchZeile key={v.id} v={v} />
            ))}
          </ul>
        </>
      )}

      {t.drills.length > 0 && (
        <>
          <h3 className="mt-8 font-semibold">Trainings-Drills</h3>
          <p className="mt-1 text-xs text-muted">Nur Ergebnisse je Runde (fünf kurze Aufgaben) – keine Antworten.</p>
          <ul className="mt-3 grid gap-3 md:grid-cols-2">
            {t.drills.map((d) => (
              <Balken
                key={d.drill}
                label={d.titel}
                wert={d.schnitt}
                zusatz={`${d.runden} ${d.runden === 1 ? "Runde" : "Runden"} · zuletzt ${d.letzter} Punkte am ${formatDateTime(d.zuletzt)}`}
              />
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

/** Waagrechter Balken 0–100 mit Markierung der Bestehensgrenze. */
function Balken({ label, titel, wert, zusatz }: { label: string; titel?: string; wert: number | null; zusatz?: string }) {
  return (
    <li>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-medium" title={titel}>
          {label}
        </span>
        <span className="tabular-nums">{wert === null ? "–" : `Ø ${wert}`}</span>
      </div>
      <div className="relative mt-1 h-2.5 rounded-full bg-subtle" aria-hidden="true">
        {wert !== null && (
          <div className="h-full rounded-full bg-accent" style={{ width: `${Math.max(2, Math.min(100, wert))}%` }} />
        )}
        <div className="absolute -top-0.5 h-3.5 w-0.5 bg-foreground/50" style={{ left: `${PASS_THRESHOLD}%` }} />
      </div>
      {zusatz && <p className="mt-0.5 text-xs text-muted">{zusatz}</p>}
    </li>
  );
}

/** Punkte über die Zeit (ein Punkt je Aufgabe), mit Bestehensgrenze und Hover-Details. */
function Verlauf({ versuche }: { versuche: ReportVersuch[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const B = 640;
  const H = 220;
  const L = 34;
  const R = 12;
  const O = 12;
  const U = 26;
  const n = versuche.length;
  const x = (i: number) => (n === 1 ? (L + B - R) / 2 : L + (i * (B - L - R)) / (n - 1));
  const y = (p: number) => O + ((100 - p) * (H - O - U)) / 100;
  const pfad = versuche.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v.gesamt).toFixed(1)}`).join(" ");
  const h = hover === null ? null : versuche[hover];

  return (
    <div className="relative mt-3">
      <svg
        viewBox={`0 0 ${B} ${H}`}
        className="h-auto w-full"
        role="img"
        aria-label={`Punkte der letzten ${n} Aufgaben, von ${versuche[0].gesamt} bis ${versuche[n - 1].gesamt}`}
        onMouseLeave={() => setHover(null)}
      >
        {[0, 20, 40, 60, 80, 100].map((p) => (
          <g key={p}>
            <line x1={L} x2={B - R} y1={y(p)} y2={y(p)} stroke="var(--border)" strokeWidth={1} />
            <text x={L - 8} y={y(p) + 4} textAnchor="end" fontSize={11} fill="var(--muted)">
              {p}
            </text>
          </g>
        ))}
        <line
          x1={L}
          x2={B - R}
          y1={y(PASS_THRESHOLD)}
          y2={y(PASS_THRESHOLD)}
          stroke="var(--foreground)"
          strokeOpacity={0.55}
          strokeDasharray="5 4"
          strokeWidth={1.5}
        />
        {n > 1 && <path d={pfad} fill="none" stroke="var(--accent)" strokeWidth={2} strokeLinejoin="round" />}
        {hover !== null && (
          <line x1={x(hover)} x2={x(hover)} y1={O} y2={H - U} stroke="var(--border-strong)" strokeWidth={1} />
        )}
        {versuche.map((v, i) => (
          <g key={v.id}>
            <circle
              cx={x(i)}
              cy={y(v.gesamt)}
              r={hover === i ? 6 : 4.5}
              fill={v.bestanden ? "var(--success)" : "var(--danger)"}
              stroke="var(--card)"
              strokeWidth={2}
            />
            <circle
              cx={x(i)}
              cy={y(v.gesamt)}
              r={14}
              fill="transparent"
              onMouseEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              tabIndex={0}
              aria-label={`${datum(v.erstellt)}: ${STATION_LABELS[v.station]}, ${v.gesamt} Punkte`}
            />
          </g>
        ))}
        <text x={x(0)} y={H - 6} textAnchor={n === 1 ? "middle" : "start"} fontSize={11} fill="var(--muted)">
          {datum(versuche[0].erstellt)}
        </text>
        {n > 1 && (
          <text x={x(n - 1)} y={H - 6} textAnchor="end" fontSize={11} fill="var(--muted)">
            {datum(versuche[n - 1].erstellt)}
          </text>
        )}
      </svg>
      {h && hover !== null && (
        <div
          className="pointer-events-none absolute z-10 w-max max-w-56 -translate-x-1/2 -translate-y-full rounded-lg border border-border bg-card px-3 py-2 text-xs shadow-lg"
          style={{ left: `${(x(hover) / B) * 100}%`, top: `${(y(h.gesamt) / H) * 100}%`, marginTop: -12 }}
        >
          <p className="font-semibold">
            {h.gesamt} Punkte · {h.bestanden ? "bestanden" : "nicht bestanden"}
          </p>
          <p className="text-muted">
            {STATION_LABELS[h.station]} · {h.fall}
          </p>
          <p className="text-muted">{formatDateTime(h.erstellt)}</p>
        </div>
      )}
      <p className="mt-2 flex flex-wrap gap-4 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <span className="inline-block size-2.5 rounded-full bg-success" /> bestanden
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block size-2.5 rounded-full bg-danger" /> nicht bestanden
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-5 border-t-[1.5px] border-dashed border-foreground/60" /> Bestehensgrenze{" "}
          {PASS_THRESHOLD}
        </span>
      </p>
    </div>
  );
}

function VersuchZeile({ v }: { v: ReportVersuch }) {
  return (
    <li className="rounded-lg border border-border">
      <details className="group">
        <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3 px-4 py-2.5 text-sm">
          <span>
            <span className="tabular-nums text-muted">{formatDateTime(v.erstellt)}</span>
            <span className="ml-3 font-medium">{STATION_LABELS[v.station]}</span>
            <span className="ml-1 text-muted">· {v.fall}</span>
            {v.gesamtpruefungId && <span className="badge ml-2 font-normal">Gesamtprüfung</span>}
          </span>
          <span className="flex items-center gap-3">
            <span className="font-semibold tabular-nums">{v.gesamt} Punkte</span>
            <span
              className={`badge border-transparent ${v.bestanden ? "bg-success-soft text-success" : "bg-danger-soft text-danger"}`}
            >
              {v.bestanden ? "bestanden" : "nicht bestanden"}
            </span>
          </span>
        </summary>
        <div className="border-t border-border px-4 py-3 text-sm">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-3">
            {(Object.keys(CLUSTERS) as ClusterKey[]).map((k) => (
              <div key={k} className="flex justify-between gap-2">
                <dt className="text-muted">{BEREICH_KURZ[k]}</dt>
                <dd className="tabular-nums">{v.cluster[k]}</dd>
              </div>
            ))}
            <div className="flex justify-between gap-2">
              <dt className="text-muted">Inhalt abgedeckt</dt>
              <dd className="tabular-nums">{v.abdeckung} %</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted">Sprachfehler</dt>
              <dd className="tabular-nums">{v.fehlerAnzahl}</dd>
            </div>
          </dl>
          {v.empfehlungen.length > 0 && (
            <>
              <p className="mt-3 font-medium">Empfehlungen</p>
              <ul className="mt-1 list-disc space-y-0.5 pl-5">
                {v.empfehlungen.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            </>
          )}
          {v.hinweise.length > 0 && (
            <>
              <p className="mt-3 font-medium">Angewendete Prüfungsregeln</p>
              <ul className="mt-1 list-disc space-y-0.5 pl-5 text-muted">
                {v.hinweise.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </>
          )}
        </div>
      </details>
    </li>
  );
}
