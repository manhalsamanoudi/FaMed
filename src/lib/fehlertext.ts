/**
 * Fehlermeldungen für Nutzer: Nur selbst formulierte deutsche Texte (NutzerFehler) werden
 * angezeigt. Technische Meldungen von Browser, Netzwerk oder Google („Failed to fetch“,
 * „Requested device not found“ …) werden in verständliche deutsche Hinweise übersetzt.
 */
export class NutzerFehler extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NutzerFehler";
  }
}

export const KEINE_VERBINDUNG =
  "Keine Verbindung zum Server. Bitte prüfen Sie Ihre Internetverbindung und versuchen Sie es erneut.";

export function freundlicherFehler(err: unknown, standard: string): string {
  if (err instanceof NutzerFehler) return err.message;
  const name = typeof err === "object" && err !== null && "name" in err ? String((err as { name: unknown }).name) : "";
  const text = err instanceof Error ? err.message : String(err ?? "");

  // Mikrofon (getUserMedia)
  if (name === "NotAllowedError" || name === "SecurityError" || /permission denied/i.test(text)) {
    return "Kein Zugriff auf das Mikrofon. Bitte erlauben Sie den Mikrofonzugriff im Browser (Symbol links neben der Adresse) und starten Sie erneut.";
  }
  if (name === "NotFoundError" || name === "OverconstrainedError" || /device not found/i.test(text)) {
    return "Es wurde kein Mikrofon gefunden. Bitte schließen Sie ein Mikrofon oder Headset an und starten Sie erneut.";
  }
  if (name === "NotReadableError" || name === "AbortError" && /device|audio|microphone/i.test(text)) {
    return "Das Mikrofon kann gerade nicht benutzt werden – vermutlich verwendet es ein anderes Programm (z. B. Zoom oder Teams). Bitte dieses schließen und erneut starten.";
  }
  // Netzwerk
  if (
    name === "TypeError" && /fetch|network|load failed/i.test(text) ||
    /Failed to fetch|NetworkError|Load failed|ERR_NETWORK|ECONNRESET|network/i.test(text)
  ) {
    return KEINE_VERBINDUNG;
  }
  if (/websocket/i.test(text)) {
    return "Die Verbindung zum Gesprächspartner konnte nicht aufgebaut werden. Bitte prüfen Sie Ihre Internetverbindung und starten Sie erneut.";
  }
  return standard;
}

/** Fehlermeldung aus einer Antwort unserer eigenen API (die schon deutsch formuliert ist). */
export async function apiFehler(res: Response, standard: string): Promise<NutzerFehler> {
  const data = (await res.json().catch(() => null)) as { error?: unknown } | null;
  if (data && typeof data.error === "string" && data.error.trim()) return new NutzerFehler(data.error);
  if (res.status === 502 || res.status === 503 || res.status === 504) {
    return new NutzerFehler("Der Server ist gerade kurz nicht erreichbar. Bitte in einer Minute erneut versuchen.");
  }
  return new NutzerFehler(standard);
}
