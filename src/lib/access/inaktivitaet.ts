"use client";

/**
 * Abmeldung bei Untätigkeit (nur persönliche Codes, nie Master): Jede Maus-, Tasten- oder Touch-Eingabe
 * zählt als Aktivität. Der Zeitpunkt liegt im localStorage – so zählen alle offenen Tabs gemeinsam,
 * und nach Ruhezustand oder geschlossenem Tab wird beim Wiederkommen sofort geprüft.
 */
export const INAKTIV_MS = 15 * 60_000;
/** So lange vorher erscheint die Warnung. */
export const WARNUNG_MS = 60_000;
const SCHLUESSEL = "famed-letzte-aktivitaet";
const EREIGNISSE = ["pointerdown", "pointermove", "keydown", "wheel", "touchstart", "scroll"] as const;

export function merkeAktivitaet(jetzt = Date.now()) {
  try {
    localStorage.setItem(SCHLUESSEL, String(jetzt));
  } catch {
    // Ohne Speicher (privater Modus) zählt nur die Sitzungsprüfung des Servers.
  }
}

export function letzteAktivitaet(): number | null {
  try {
    const v = Number(localStorage.getItem(SCHLUESSEL));
    return Number.isFinite(v) && v > 0 ? v : null;
  } catch {
    return null;
  }
}

/** Hört auf Eingaben; schreibt höchstens alle 5 Sekunden. Gibt die Aufräumfunktion zurück. */
export function beobachteAktivitaet(): () => void {
  let zuletzt = 0;
  const melde = () => {
    const jetzt = Date.now();
    if (jetzt - zuletzt < 5_000) return;
    zuletzt = jetzt;
    merkeAktivitaet(jetzt);
  };
  for (const e of EREIGNISSE) window.addEventListener(e, melde, { passive: true, capture: true });
  return () => {
    for (const e of EREIGNISSE) window.removeEventListener(e, melde, { capture: true });
  };
}
