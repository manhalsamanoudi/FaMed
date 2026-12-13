import { describe, expect, it } from "vitest";
import { NACHHAKEN_MS, sollNachhaken } from "./use-live-conversation";

const basis = {
  jetzt: 100_000,
  eingabe: "Haben Sie Fieber?",
  letzteEingabeAt: 100_000 - NACHHAKEN_MS,
  letzteStimmeAt: 100_000 - NACHHAKEN_MS,
  rolleHatGeantwortet: false,
  rolleSprichtGerade: false,
  schonNachgehaktFuer: null,
};

describe("Sicherheitsnetz für überhörte Fragen", () => {
  it("hakt nach, wenn eine Frage 4 s unbeantwortet bleibt", () => {
    expect(sollNachhaken(basis)).toBe(true);
  });

  it("wartet die normale Antwortzeit ab", () => {
    expect(sollNachhaken({ ...basis, letzteEingabeAt: basis.jetzt - 2_500 })).toBe(false);
  });

  it("nicht bei Aussagen – dort soll die Rolle ja schweigen", () => {
    expect(sollNachhaken({ ...basis, eingabe: "Die Patientin nimmt Metformin 500 mg." })).toBe(false);
  });

  it("nicht, wenn die Rolle schon geantwortet hat oder gerade spricht", () => {
    expect(sollNachhaken({ ...basis, rolleHatGeantwortet: true })).toBe(false);
    expect(sollNachhaken({ ...basis, rolleSprichtGerade: true })).toBe(false);
  });

  it("nicht, solange der Prüfling noch spricht (rhetorische Frage mit Fortsetzung)", () => {
    expect(sollNachhaken({ ...basis, letzteStimmeAt: basis.jetzt - 500 })).toBe(false);
  });

  it("nur einmal pro Frage", () => {
    expect(sollNachhaken({ ...basis, schonNachgehaktFuer: "Haben Sie Fieber?" })).toBe(false);
  });

  it("Schweige-Markierungen im Text verhindern das Erkennen der Frage nicht", () => {
    expect(sollNachhaken({ ...basis, eingabe: "Haben Sie Fieber? [no speech]" })).toBe(true);
  });
});
