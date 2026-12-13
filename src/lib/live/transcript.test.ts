import { describe, expect, it } from "vitest";
import { appendTranscript, formatTranscript, median, sichtbarerText, type Turn } from "./transcript";

describe("appendTranscript", () => {
  it("fasst Fragmente derselben Person zusammen", () => {
    let t: Turn[] = [];
    t = appendTranscript(t, "user", "Guten ");
    t = appendTranscript(t, "user", "Tag");
    expect(t).toEqual([{ id: 1, role: "user", text: "Guten Tag" }]);
  });

  it("beginnt beim Sprecherwechsel einen neuen Beitrag", () => {
    let t: Turn[] = [];
    t = appendTranscript(t, "user", "Hallo");
    t = appendTranscript(t, "actor", " Hallo, Herr Doktor");
    t = appendTranscript(t, "user", "Was führt Sie zu mir?");
    expect(t.map((x) => [x.id, x.role, x.text])).toEqual([
      [1, "user", "Hallo"],
      [2, "actor", "Hallo, Herr Doktor"],
      [3, "user", "Was führt Sie zu mir?"],
    ]);
  });

  it("ignoriert leere Fragmente", () => {
    const t: Turn[] = [];
    expect(appendTranscript(t, "user", "")).toBe(t);
  });
});

describe("sichtbarerText", () => {
  it("entfernt die Schweige-Markierung des Modells, auch wenn sie in Stücken kommt", () => {
    expect(sichtbarerText("<!-- No audio response -->")).toBe("");
    expect(sichtbarerText("Okay. <!-- No audio response --> Danke.")).toBe("Okay. Danke.");
    expect(sichtbarerText("Hallo <!-- No")).toBe("Hallo");
    expect(sichtbarerText(" ... ")).toBe("");
    expect(sichtbarerText("Na ja … gut.")).toBe("Na ja … gut.");
  });

  it("entfernt weitere Schweige- und Regiezeichen des Live-Modells", () => {
    expect(sichtbarerText("<no speech>{pause}")).toBe("");
    expect(sichtbarerText("<no spe")).toBe("");
    expect(sichtbarerText("*nickt*")).toBe("");
    expect(sichtbarerText(" — ")).toBe("");
    expect(sichtbarerText("​")).toBe("");
    expect(sichtbarerText("Okay. {pause} Danke.")).toBe("Okay. Danke.");
    expect(sichtbarerText("Wenn 3 < 5 ist, gut.")).toBe("Wenn 3 < 5 ist, gut.");
    expect(sichtbarerText("Moment – welcher Zahn?")).toBe("Moment – welcher Zahn?");
  });

  it("entfernt auch „no speech“ in eckigen/runden Klammern oder ganz ohne Klammern", () => {
    for (const roh of ["[no speech]", "[No speech", "(no speech)", "(silence)", "No speech.", "no speech", "[Silence]", "(inaudible)", "No audio response"]) {
      expect(sichtbarerText(roh)).toBe("");
    }
    expect(sichtbarerText("Ja. [no speech] Gestern Abend.")).toBe("Ja. Gestern Abend.");
    // So kam es in Live-Tests als „Schweigen“ der Rolle an
    expect(sichtbarerText("$$\\cdot$$")).toBe("");
    expect(sichtbarerText("$$\\cdot")).toBe("");
    expect(sichtbarerText("$\\cdot$")).toBe("");
    expect(sichtbarerText("Gut. $$\\cdot$$ Danke.")).toBe("Gut. Danke.");
    expect(sichtbarerText("·")).toBe("");
    expect(sichtbarerText("Das kostet 5 $ extra.")).toBe("Das kostet 5 $ extra.");
    // Normale Klammern im Gesagten bleiben stehen
    expect(sichtbarerText("Die Vierhunderter (Ibuprofen), zweimal.")).toBe("Die Vierhunderter (Ibuprofen), zweimal.");
    expect(sichtbarerText("Eine Pause brauche ich nicht.")).toBe("Eine Pause brauche ich nicht.");
  });

  it("lässt leere Rollenbeiträge aus dem Bewertungs-Transkript weg", () => {
    const turns: Turn[] = [
      { id: 1, role: "user", text: "Zuerst bekommen Sie eine Betäubung." },
      { id: 2, role: "actor", text: "<!-- No audio response -->" },
      { id: 3, role: "user", text: "Haben Sie Fragen?" },
    ];
    expect(formatTranscript(turns, { user: "Zahnarzt", actor: "Patient:in" })).toBe(
      "Zahnarzt: Zuerst bekommen Sie eine Betäubung.\nZahnarzt: Haben Sie Fragen?",
    );
  });
});

describe("formatTranscript", () => {
  it("beschriftet Sprecher und lässt leere Beiträge weg", () => {
    const turns: Turn[] = [
      { id: 1, role: "user", text: " Guten Tag " },
      { id: 2, role: "actor", text: "  " },
      { id: 3, role: "actor", text: "Tag" },
    ];
    expect(formatTranscript(turns, { user: "Zahnarzt", actor: "Patient" })).toBe(
      "Zahnarzt: Guten Tag\nPatient: Tag",
    );
  });
});

describe("median", () => {
  it("berechnet den Median", () => {
    expect(median([])).toBeNull();
    expect(median([3, 1, 2])).toBe(2);
    expect(median([4, 1, 3, 2])).toBe(2.5);
  });
});
