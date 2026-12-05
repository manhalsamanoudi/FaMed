"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { REASON_MESSAGES } from "@/lib/access/client-events";

export function AccessForm() {
  const router = useRouter();
  const grund = useSearchParams().get("grund");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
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
      router.replace(data.rolle === "master" ? "/admin" : "/");
      router.refresh();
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
      <label className="block">
        <span className="font-semibold">Zugangscode</span>
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          required
          placeholder="z. B. Molar-1234-Krone"
          className="input mt-1.5 text-base"
        />
      </label>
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
        abgemeldet.
      </p>
    </form>
  );
}
