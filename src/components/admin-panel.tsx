"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { AdminCode } from "@/lib/access/admin-dto";
import { formatDateTime, handleUnauthorized } from "@/lib/access/client-events";
import { DURATION_PRESETS, MAX_DURATION_HOURS, formatDuration, type CodeKind } from "@/lib/access/codes";
import { buildShareMessage, whatsappLink } from "@/lib/access/share";
import { passtZurSuche } from "@/lib/suche";
import { Suchfeld } from "./suchfeld";

const STATUS_STYLE: Record<AdminCode["status"], { label: string; cls: string }> = {
  neu: { label: "noch nicht benutzt", cls: "badge" },
  aktiv: { label: "aktiv", cls: "badge border-transparent bg-success-soft text-success" },
  abgelaufen: { label: "abgelaufen", cls: "badge border-transparent bg-warning-soft text-warning" },
  gesperrt: { label: "gesperrt", cls: "badge border-transparent bg-danger-soft text-danger" },
};

type Filter = "alle" | "aktiv" | "neu" | "beendet";

export async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  if (await handleUnauthorized(res)) throw new Error("Abgemeldet.");
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error ?? `Fehler ${res.status}`);
  return data as T;
}

export function AdminPanel() {
  const [codes, setCodes] = useState<AdminCode[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<AdminCode | null>(null);
  const [filter, setFilter] = useState<Filter>("alle");
  const [suche, setSuche] = useState("");
  const [origin, setOrigin] = useState("");

  const load = useCallback(async () => {
    try {
      const data = await api<{ codes: AdminCode[] }>("/api/admin/codes");
      setCodes(data.codes);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Laden fehlgeschlagen.");
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      setOrigin(window.location.origin);
      void load();
    }, 0);
    return () => clearTimeout(t);
  }, [load]);

  function replace(updated: AdminCode) {
    setCodes((list) => list?.map((c) => (c.id === updated.id ? updated : c)) ?? null);
    setCreated((c) => (c?.id === updated.id ? updated : c));
  }

  async function act(c: AdminCode, body: object, confirmText?: string) {
    if (confirmText && !window.confirm(confirmText)) return;
    try {
      const data = await api<{ code: AdminCode }>(`/api/admin/codes/${c.id}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });
      replace(data.code);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Aktion fehlgeschlagen.");
    }
  }

  async function remove(c: AdminCode) {
    if (!window.confirm(`Code von „${c.name}“ endgültig löschen? Die Person wird sofort abgemeldet.`)) return;
    try {
      await api(`/api/admin/codes/${c.id}`, { method: "DELETE" });
      setCodes((list) => list?.filter((x) => x.id !== c.id) ?? null);
      setCreated((x) => (x?.id === c.id ? null : x));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Löschen fehlgeschlagen.");
    }
  }

  const visible = useMemo(() => {
    if (!codes) return [];
    const gefunden = codes.filter((c) => passtZurSuche(suche, c.name, c.code));
    if (filter === "alle") return gefunden;
    if (filter === "beendet") return gefunden.filter((c) => c.status === "abgelaufen" || c.status === "gesperrt");
    return gefunden.filter((c) => c.status === filter);
  }, [codes, filter, suche]);

  const counts = useMemo(() => {
    const list = codes ?? [];
    return {
      alle: list.length,
      aktiv: list.filter((c) => c.status === "aktiv").length,
      neu: list.filter((c) => c.status === "neu").length,
      beendet: list.filter((c) => c.status === "abgelaufen" || c.status === "gesperrt").length,
    };
  }, [codes]);

  return (
    <div className="space-y-8">
      <CreateForm
        onCreated={(c) => {
          setCreated(c);
          setCodes((list) => [c, ...(list ?? [])]);
        }}
      />

      {created && (
        <section className="card border-l-4 border-l-accent p-5" aria-live="polite">
          <h2 className="font-semibold">Neuer Code für {created.name}</h2>
          <p className="mt-3 select-all font-mono text-2xl tracking-wide">{created.code}</p>
          <p className="mt-1 text-sm text-muted">
            {created.art === "test" ? "Testzugang" : "Zugang"} · {formatDuration(created.laufzeitStunden)} ab der
            ersten Anmeldung
          </p>
          <ShareButtons code={created} origin={origin} large />
        </section>
      )}

      {error && (
        <p className="msg msg-error text-danger" role="alert">
          {error}
        </p>
      )}

      <section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[20px] font-semibold leading-7">Alle Codes</h2>
          <div className="flex flex-wrap gap-2 text-sm">
            {(
              [
                ["alle", "Alle"],
                ["aktiv", "Aktiv"],
                ["neu", "Unbenutzt"],
                ["beendet", "Abgelaufen/gesperrt"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`btn min-h-7 px-3 py-0.5 font-normal ${
                  filter === key ? "btn-primary font-semibold" : "btn-secondary"
                }`}
              >
                {label} ({counts[key]})
              </button>
            ))}
            <button type="button" onClick={() => void load()} className="btn btn-subtle min-h-7 px-3 py-0.5">
              ↻ Aktualisieren
            </button>
          </div>
        </div>

        {codes && codes.length > 0 && (
          <Suchfeld
            wert={suche}
            onChange={setSuche}
            label="Codes durchsuchen"
            platzhalter="Name oder Code suchen …"
            treffer={suche.trim() ? visible.length : null}
          />
        )}

        {codes === null && !error && <p className="mt-4 text-muted">Lade …</p>}
        {codes && visible.length === 0 && (
          <p className="mt-4 text-muted">
            {codes.length === 0
              ? "Noch keine Codes erstellt."
              : suche.trim()
                ? `Kein Code passt zu „${suche.trim()}“.`
                : "Keine Codes in diesem Filter."}
          </p>
        )}

        <ul className="mt-4 space-y-3">
          {visible.map((c) => (
            <li key={c.id} className="card p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <NameFeld code={c} onSpeichern={(name) => act(c, { aktion: "umbenennen", name })} />
                  <p className="mt-0.5 select-all font-mono text-sm">{c.code}</p>
                </div>
                <span className={STATUS_STYLE[c.status].cls}>
                  {STATUS_STYLE[c.status].label}
                </span>
              </div>

              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-4">
                <div>
                  <dt className="text-muted">Laufzeit</dt>
                  <dd>{formatDuration(c.laufzeitStunden)}</dd>
                </div>
                <div>
                  <dt className="text-muted">{c.ablauf ? "Gültig bis" : "Erstellt"}</dt>
                  <dd>{formatDateTime(c.ablauf ?? c.erstellt)}</dd>
                </div>
                <div>
                  <dt className="text-muted">Zuletzt aktiv</dt>
                  <dd>{formatDateTime(c.zuletztAktiv)}</dd>
                </div>
                <div>
                  <dt className="text-muted">Gerät</dt>
                  <dd>{c.geraetAngemeldet ? "angemeldet" : "–"} · {c.anmeldungen}× angemeldet</dd>
                </div>
              </dl>

              <div className="mt-3 flex flex-wrap gap-2 text-sm">
                <ShareButtons code={c} origin={origin} />
                <Verlaengern name={c.name} onVerlaengern={(stunden) => act(c, { aktion: "verlaengern", stunden })} />
                <button
                  type="button"
                  onClick={() =>
                    void act(
                      c,
                      { aktion: "neuer-code" },
                      `Neuen Code für „${c.name}“ erzeugen? Der alte Code ${c.code} funktioniert danach nicht mehr, ein angemeldetes Gerät wird abgemeldet. Laufzeit und Ergebnisse bleiben.`,
                    )
                  }
                  className="btn btn-secondary"
                >
                  Neuer Code
                </button>
                {c.geraetAngemeldet && (
                  <button
                    type="button"
                    onClick={() => void act(c, { aktion: "abmelden" })}
                    className="btn btn-secondary"
                  >
                    Gerät abmelden
                  </button>
                )}
                {c.status === "gesperrt" ? (
                  <button
                    type="button"
                    onClick={() => void act(c, { aktion: "entsperren" })}
                    className="btn btn-secondary"
                  >
                    Entsperren
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void act(c, { aktion: "sperren" }, `Zugang von „${c.name}“ sperren?`)}
                    className="btn btn-secondary"
                  >
                    Sperren
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void remove(c)}
                  className="btn btn-danger"
                >
                  Löschen
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/** Name mit Stift zum Umbenennen; Enter speichert, Escape bricht ab. */
function NameFeld({ code, onSpeichern }: { code: AdminCode; onSpeichern: (name: string) => Promise<void> }) {
  const [bearbeiten, setBearbeiten] = useState(false);
  const [name, setName] = useState(code.name);
  const [busy, setBusy] = useState(false);

  async function speichern(e: React.FormEvent) {
    e.preventDefault();
    const neu = name.trim();
    if (!neu) return;
    if (neu !== code.name) {
      setBusy(true);
      await onSpeichern(neu);
      setBusy(false);
    }
    setBearbeiten(false);
  }

  if (!bearbeiten) {
    return (
      <p className="flex flex-wrap items-center gap-1 font-medium">
        {code.name}
        {code.art === "test" && <span className="badge ml-1 font-normal">Test</span>}
        <button
          type="button"
          onClick={() => {
            setName(code.name);
            setBearbeiten(true);
          }}
          className="btn btn-subtle min-h-7 px-2 py-0.5 text-sm font-normal"
          aria-label={`${code.name} umbenennen`}
        >
          Umbenennen
        </button>
      </p>
    );
  }
  return (
    <form onSubmit={speichern} className="flex flex-wrap items-center gap-2">
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => e.key === "Escape" && setBearbeiten(false)}
        maxLength={80}
        required
        autoFocus
        aria-label="Neuer Name"
        className="input w-56"
      />
      <button type="submit" disabled={busy || !name.trim()} className="btn btn-primary">
        Speichern
      </button>
      <button type="button" onClick={() => setBearbeiten(false)} className="btn btn-subtle">
        Abbrechen
      </button>
    </form>
  );
}

/** Verlängern um 1, 7 oder 30 Tage – oder um eine eigene Dauer in Stunden oder Tagen. */
function Verlaengern({ name, onVerlaengern }: { name: string; onVerlaengern: (stunden: number) => Promise<void> }) {
  const [eigene, setEigene] = useState(false);
  const [wert, setWert] = useState(3);
  const [einheit, setEinheit] = useState<"stunden" | "tage">("tage");
  const stunden = einheit === "tage" ? wert * 24 : wert;
  const gueltig = Number.isInteger(wert) && wert >= 1 && stunden <= MAX_DURATION_HOURS;

  if (eigene) {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!gueltig) return;
          void onVerlaengern(stunden).then(() => setEigene(false));
        }}
        className="flex flex-wrap items-center gap-2"
      >
        <span className="text-muted">Verlängern um</span>
        <input
          type="number"
          min={1}
          max={einheit === "tage" ? 365 : MAX_DURATION_HOURS}
          value={wert}
          onChange={(e) => setWert(Math.floor(Number(e.target.value)) || 0)}
          aria-label={`Code von ${name} verlängern um`}
          autoFocus
          className="input w-20"
        />
        <select
          aria-label="Einheit"
          value={einheit}
          onChange={(e) => setEinheit(e.target.value as "stunden" | "tage")}
          className="input w-auto"
        >
          <option value="tage">Tage</option>
          <option value="stunden">Stunden</option>
        </select>
        <button type="submit" disabled={!gueltig} className="btn btn-primary">
          Verlängern
        </button>
        <button type="button" onClick={() => setEigene(false)} className="btn btn-subtle">
          Abbrechen
        </button>
      </form>
    );
  }
  return (
    <select
      aria-label={`Code von ${name} verlängern`}
      className="input w-auto"
      value=""
      onChange={(e) => {
        if (e.target.value === "eigene") return setEigene(true);
        const h = Number(e.target.value);
        if (h) void onVerlaengern(h);
      }}
    >
      <option value="">Verlängern …</option>
      <option value="24">+ 1 Tag</option>
      <option value="168">+ 7 Tage</option>
      <option value="720">+ 30 Tage</option>
      <option value="eigene">Eigene Dauer …</option>
    </select>
  );
}

function CreateForm({ onCreated }: { onCreated: (c: AdminCode) => void }) {
  const [name, setName] = useState("");
  const [preset, setPreset] = useState<string>("0");
  const [customValue, setCustomValue] = useState(3);
  const [customUnit, setCustomUnit] = useState<"stunden" | "tage">("tage");
  const [customKind, setCustomKind] = useState<CodeKind>("nutzer");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isCustom = preset === "eigene";
  const chosen = isCustom
    ? {
        hours: customUnit === "tage" ? customValue * 24 : customValue,
        kind: customKind,
      }
    : DURATION_PRESETS[Number(preset)];

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const data = await api<{ code: AdminCode }>("/api/admin/codes", {
        method: "POST",
        body: JSON.stringify({ name, art: chosen.kind, stunden: chosen.hours }),
      });
      onCreated(data.code);
      setName("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erstellen fehlgeschlagen.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card p-5">
      <h2 className="text-[20px] font-semibold leading-7">Neuen Code erstellen</h2>
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="font-semibold">Name der Person</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            maxLength={80}
            placeholder="z. B. Dr. Ahmad"
            className="input mt-1.5"
          />
        </label>
        <label className="block">
          <span className="font-semibold">Laufzeit</span>
          <select
            value={preset}
            onChange={(e) => setPreset(e.target.value)}
            className="input mt-1.5"
          >
            {DURATION_PRESETS.map((p, i) => (
              <option key={p.label} value={i}>
                {p.label}
              </option>
            ))}
            <option value="eigene">Eigene Laufzeit …</option>
          </select>
        </label>
      </div>

      {isCustom && (
        <div className="mt-4 flex flex-wrap items-end gap-3">
          <label className="block">
            <span className="font-semibold">Dauer</span>
            <input
              type="number"
              min={1}
              max={customUnit === "tage" ? 365 : 8760}
              value={customValue}
              onChange={(e) => setCustomValue(Math.max(1, Number(e.target.value) || 1))}
              className="input mt-1.5 w-24"
            />
          </label>
          <select
            aria-label="Einheit"
            value={customUnit}
            onChange={(e) => setCustomUnit(e.target.value as "stunden" | "tage")}
            className="input w-auto"
          >
            <option value="stunden">Stunden</option>
            <option value="tage">Tage</option>
          </select>
          <select
            aria-label="Art"
            value={customKind}
            onChange={(e) => setCustomKind(e.target.value as CodeKind)}
            className="input w-auto"
          >
            <option value="nutzer">normaler Zugang</option>
            <option value="test">Testzugang</option>
          </select>
        </div>
      )}

      <p className="mt-3 text-sm text-muted">
        Gültig für {formatDuration(chosen.hours)} ab der ersten Anmeldung · nur ein Gerät gleichzeitig
      </p>
      {error && (
        <p className="mt-3 text-sm text-danger" role="alert">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={busy || !name.trim()}
        className="btn btn-primary btn-lg mt-4"
      >
        {busy ? "Erstelle …" : "Code erstellen"}
      </button>
    </form>
  );
}

function ShareButtons({ code, origin, large = false }: { code: AdminCode; origin: string; large?: boolean }) {
  const [copied, setCopied] = useState<string | null>(null);
  const message = buildShareMessage({
    name: code.name,
    code: code.code,
    laufzeitStunden: code.laufzeitStunden,
    url: origin,
    art: code.art,
  });

  async function copy(text: string, what: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      window.prompt("Zum Kopieren markieren:", text);
    }
  }

  const btn = large
    ? "btn btn-lg"
    : "btn";

  return (
    <div className={`flex flex-wrap gap-2 ${large ? "mt-4" : ""}`}>
      <a
        href={whatsappLink(message)}
        target="_blank"
        rel="noopener noreferrer"
        className={`${btn} bg-[#25D366] text-[#05301a] hover:bg-[#1fb855]`}
      >
        Per WhatsApp senden
      </a>
      <button type="button" onClick={() => void copy(message, "nachricht")} className={`${btn} btn-secondary`}>
        {copied === "nachricht" ? "✓ Kopiert" : "Nachricht kopieren"}
      </button>
      <button type="button" onClick={() => void copy(code.code, "code")} className={`${btn} btn-secondary`}>
        {copied === "code" ? "✓ Kopiert" : "Nur Code kopieren"}
      </button>
    </div>
  );
}
