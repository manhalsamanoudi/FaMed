import { describe, expect, it } from "vitest";
import { passtZurSuche } from "./suche";

describe("Suche", () => {
  it("findet nach Name oder Code, ohne Rücksicht auf Groß-/Kleinschreibung und Akzente", () => {
    expect(passtZurSuche("ahmad", "Dr. Ahmad", "Molar-1234-Krone")).toBe(true);
    expect(passtZurSuche("1234", "Dr. Ahmad", "Molar-1234-Krone")).toBe(true);
    expect(passtZurSuche("yilmaz", "Ayşe Yılmaz")).toBe(true);
    expect(passtZurSuche("Muller", "Dr. Müller")).toBe(true);
    expect(passtZurSuche("strasse", "Frau Straße")).toBe(true);
    expect(passtZurSuche("weber", "Dr. Ahmad", "Molar-1234-Krone")).toBe(false);
  });

  it("verlangt jedes Suchwort, leere Suche passt immer", () => {
    expect(passtZurSuche("ahmad krone", "Dr. Ahmad", "Molar-1234-Krone")).toBe(true);
    expect(passtZurSuche("ahmad titan", "Dr. Ahmad", "Molar-1234-Krone")).toBe(false);
    expect(passtZurSuche("   ", "egal")).toBe(true);
  });
});
