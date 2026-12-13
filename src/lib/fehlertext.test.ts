import { describe, expect, it } from "vitest";
import { apiFehler, freundlicherFehler, KEINE_VERBINDUNG, NutzerFehler } from "./fehlertext";

const dom = (name: string, message = "") => Object.assign(new Error(message), { name });

describe("Fehlermeldungen für Nutzer", () => {
  it("eigene deutsche Meldungen bleiben unverändert", () => {
    expect(freundlicherFehler(new NutzerFehler("Fall nicht gefunden."), "x")).toBe("Fall nicht gefunden.");
  });

  it("übersetzt Netzwerkfehler aller Browser", () => {
    for (const m of ["Failed to fetch", "NetworkError when attempting to fetch resource.", "Load failed"]) {
      expect(freundlicherFehler(dom("TypeError", m), "x")).toBe(KEINE_VERBINDUNG);
    }
  });

  it("übersetzt Mikrofonprobleme verständlich", () => {
    expect(freundlicherFehler(dom("NotAllowedError", "Permission denied"), "x")).toMatch(/Mikrofonzugriff/);
    expect(freundlicherFehler(dom("NotFoundError", "Requested device not found"), "x")).toMatch(/kein Mikrofon gefunden/);
    expect(freundlicherFehler(dom("NotReadableError", "Could not start audio source"), "x")).toMatch(/anderes Programm/);
  });

  it("zeigt unbekannte (englische) technische Meldungen nie an", () => {
    expect(freundlicherFehler(new Error("Cannot read properties of undefined (reading 'x')"), "Bitte erneut."))
      .toBe("Bitte erneut.");
    expect(freundlicherFehler("irgendwas", "Bitte erneut.")).toBe("Bitte erneut.");
  });

  it("liest die deutsche Meldung unserer API, sonst verständlicher Ersatz", async () => {
    const mitText = new Response(JSON.stringify({ error: "Fall nicht gefunden." }), { status: 404 });
    expect((await apiFehler(mitText, "x")).message).toBe("Fall nicht gefunden.");
    const gateway = new Response("<html>Bad Gateway</html>", { status: 502 });
    expect((await apiFehler(gateway, "x")).message).toMatch(/kurz nicht erreichbar/);
    const leer = new Response("", { status: 500 });
    expect((await apiFehler(leer, "Standard.")).message).toBe("Standard.");
  });
});
