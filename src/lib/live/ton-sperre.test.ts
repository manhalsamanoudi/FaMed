import { describe, expect, it } from "vitest";
import { MAX_HALTEN_MS, TonSperre, hatWorte } from "./ton-sperre";

const block = (n = 2400) => new Int16Array(n);

function sperre() {
  const gespielt: Int16Array[] = [];
  return { s: new TonSperre((p) => gespielt.push(p)), gespielt };
}

describe("hatWorte", () => {
  it("erkennt echte Worte, nicht die Schweige-Ausgaben aus den Live-Tests", () => {
    expect(hatWorte("Okay")).toBe(true);
    expect(hatWorte("Na klar.")).toBe(true);
    for (const leer of ["", "<no speech>{pause}", "___", "$$\\cdot$$", "‌", "​", " … ", "[no speech]"]) {
      expect(hatWorte(leer)).toBe(false);
    }
  });
});

describe("TonSperre", () => {
  it("spielt eine echte Antwort ab, sobald ihr Text da ist – inklusive des zurückgehaltenen Anfangs", () => {
    const { s, gespielt } = sperre();
    s.ton(block(), 0);
    s.ton(block(), 100);
    expect(gespielt).toHaveLength(0);
    s.text("Seit drei");
    expect(gespielt).toHaveLength(2);
    s.ton(block(), 200);
    expect(gespielt).toHaveLength(3);
  });

  it("spielt sofort, wenn der Text vor dem Ton kommt", () => {
    const { s, gespielt } = sperre();
    s.text("Ja, ");
    s.ton(block(), 0);
    expect(gespielt).toHaveLength(1);
  });

  it("verwirft „stille“ Züge: Ton mit Markierung oder ganz ohne Text", () => {
    for (const text of ["<no speech>{pause}", "___", "$$\\cdot$$", ""]) {
      const { s, gespielt } = sperre();
      s.ton(block(), 0);
      s.ton(block(), 400);
      if (text) s.text(text);
      s.tick(800);
      expect(s.zugEnde()).toBe(4800);
      expect(gespielt).toHaveLength(0);
    }
  });

  it("jeder Zug beginnt wieder gesperrt", () => {
    const { s, gespielt } = sperre();
    s.text("Okay.");
    s.ton(block(), 0);
    s.zugEnde();
    s.ton(block(), 1000);
    expect(gespielt).toHaveLength(1);
  });

  it("Rückfallweg: Kommt zu Ton gar kein Transkript, wird er nach kurzer Zeit doch abgespielt", () => {
    const { s, gespielt } = sperre();
    s.ton(block(), 0);
    s.tick(MAX_HALTEN_MS - 1);
    expect(gespielt).toHaveLength(0);
    s.tick(MAX_HALTEN_MS);
    expect(gespielt).toHaveLength(1);
  });

  it("kein Rückfallweg bei bloßer Markierung – das ist ein stiller Zug", () => {
    const { s, gespielt } = sperre();
    s.ton(block(), 0);
    s.text("<no speech>{pause}");
    s.tick(MAX_HALTEN_MS * 2);
    expect(gespielt).toHaveLength(0);
  });
});
