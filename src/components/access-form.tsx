"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { REASON_MESSAGES } from "@/lib/access/client-events";
import { merkeAktivitaet } from "@/lib/access/inaktivitaet";

export function AccessForm() {
  const grund = useSearchParams().get("grund");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sichtbar, setSichtbar] = useState(false);
  const notice = !error && grund ? REASON_MESSAGES[grund] : null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/zugang", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; rolle?: string };
      if (!res.ok) {
        setError(data.error ?? "Anmeldung fehlgeschlagen.");
        return;
      }
      merkeAktivitaet(); // frisch angemeldet zählt als aktiv
      // Vollständig neu laden: Vor der Anmeldung hat die Seite Links im Hintergrund vorgeladen und dabei
      // „bitte anmelden“ als Antwort gemerkt. Mit weicher Navigation führte der erste Klick deshalb
      // zurück zur Anmeldung – als wäre man abgemeldet.
      window.location.replace(data.rolle === "master" ? "/admin" : "/");
    } catch {
      setError("Keine Verbindung. Bitte erneut versuchen.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-4">
      {notice && (
        <p
          className={`msg ${
            grund === "abgemeldet" ? "msg-info" : "msg-warning"
          }`}
          role="status"
        >
          {notice}
        </p>
      )}
      {/* Browser speichern Passwörter nur zusammen mit einem Benutzernamen – daher dieses unsichtbare Feld. */}
      <input
        type="text"
        name="username"
        autoComplete="username"
        value="FitFürFaMed"
        readOnly
        hidden
      />
      <label className="block" htmlFor="zugangscode">
        <span className="font-semibold">Zugangscode</span>
      </label>
      <div className="relative mt-1.5">
        <input
          id="zugangscode"
          name="password"
          type={sichtbar ? "text" : "password"}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          autoComplete="current-password"
          autoCapitalize="none"
          spellCheck={false}
          required
          placeholder="z. B. Molar-1234-Krone"
          className="input pr-12 text-base"
        />
        <button
          type="button"
          onClick={() => setSichtbar((s) => !s)}
          aria-label={sichtbar ? "Code verbergen" : "Code anzeigen"}
          aria-pressed={sichtbar}
          title={sichtbar ? "Code verbergen" : "Code anzeigen"}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent"
        >
          <AugeSymbol offen={!sichtbar} />
        </button>
      </div>
      {error && (
        <p className="msg msg-error text-danger" role="alert">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={busy || code.trim().length === 0}
        className="btn btn-primary btn-lg w-full"
      >
        {busy ? "Prüfe …" : "Weiter"}
      </button>
      <p className="label-caption">
        Ein Code gilt immer nur auf einem Gerät. Meldest du dich woanders an, wirst du hier
        abgemeldet. Deine Ergebnisse (Punkte und Hinweise, keine Texte oder Aufnahmen) werden
        gespeichert, damit dein Fortschritt ausgewertet werden kann.
      </p>
    </form>
  );
}

/** Auge zum Anzeigen; durchgestrichenes Auge zum Verbergen. */
function AugeSymbol({ offen }: { offen: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
      {!offen && <path d="M3 3l18 18" />}
    </svg>
  );
}
