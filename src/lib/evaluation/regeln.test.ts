import { describe, expect, it } from "vitest";
import { KULANZ, belegteFachbegriffe, belegteFaktenfehler, briefKennzahlen, gespraechsKennzahlen, imTextErklaert, modusZaehlung, wendeRegelnAn } from "./regeln";
import { overallScore, type Evaluation } from "./schema";

function bewertung(punkte: number, extra: Partial<Evaluation> = {}): Evaluation {
  const c = { punkte, begruendung: "" };
  return {
    wortgetreuesTranskript: "",
    bewertungsbogen: { aufgabenerfuellung: "", klarheit: "", angemessenheit: "", fehler: "", gesamteindruck: "" },
    cluster: { textsorte: { ...c }, pragmatik: { ...c }, strukturell: { ...c }, global: { ...c } },
    checkliste: [],
    faktenfehler: [],
    fehler: [],
    nichtErklaerteFachbegriffe: [],
    ausspracheHinweise: [],
    fluessigkeit: "",
    empfehlungen: [],
    fehlerAnzahl: 0,
    ...extra,
  };
}

const gespraech = (woerter: number) => ({ art: "gespraech" as const, woerterPruefling: woerter, redeanteil: 80, rollenfragen: 2 });

describe("Kennzahlen", () => {
  it("zählt Wörter, Redeanteil und Fragen der Rolle", () => {
    const t = "Zahnarzt: Guten Tag, ich erkläre Ihnen heute die Behandlung.\nPatient:in: Okay. Tut das weh?\nZahnarzt: Nein, Sie bekommen eine Betäubung.";
    const k = gespraechsKennzahlen(t);
    expect(k.woerterPruefling).toBe(13);
    expect(k.rollenfragen).toBe(1);
    expect(k.redeanteil).toBe(76);
  });

  it("versteht Windows-Zeilenumbrüche aus Formulardaten", () => {
    const k = gespraechsKennzahlen("Zahnarzt: Eins zwei drei.\r\nKolleg:in: Und Allergien?\r\nZahnarzt: Keine.");
    expect(k.woerterPruefling).toBe(4);
    expect(k.rollenfragen).toBe(1);
    expect(k.redeanteil).toBe(67);
  });

  it("nutzt das Audio-Transkript, wenn das Live-Transkript fehlt", () => {
    expect(gespraechsKennzahlen("", "eins zwei drei").woerterPruefling).toBe(3);
    expect(gespraechsKennzahlen("", "").redeanteil).toBeNull();
  });

  it("erkennt Stichpunkte, Anrede und Grußformel im Brief", () => {
    const k = briefKennzahlen("Sehr geehrte Kolleginnen und Kollegen,\n- Ramipril 5 mg\n• Penicillinallergie\n1. OPG\nMit freundlichen Grüßen");
    expect(k.stichpunktZeilen).toBe(3);
    expect(k.hatAnrede).toBe(true);
    expect(k.hatGruss).toBe(true);
    expect(briefKennzahlen("Der Patient sei 40 Jahre alt.").hatAnrede).toBe(false);
  });
});

describe("Prüfungsregeln", () => {
  it("lässt eine gute, vollständige Leistung fast unverändert (nur Kulanz +10 %)", () => {
    const r = wendeRegelnAn(bewertung(80), { station: "aufklaerung", coverage: 90, kennzahlen: gespraech(900) });
    expect(r.overall).toBe(88);
    expect(r.bestanden).toBe(true);
    expect(r.hinweise).toEqual([]);
  });

  it("ist etwa 10 % lockerer: 55 Modellpunkte reichen knapp zum Bestehen, 54 nicht", () => {
    const k = { station: "aufklaerung" as const, coverage: 90, kennzahlen: gespraech(900) };
    expect(wendeRegelnAn(bewertung(55), k).bestanden).toBe(true);
    expect(wendeRegelnAn(bewertung(54), k).bestanden).toBe(false);
    expect(KULANZ).toBe(1.1);
  });

  it("deckelt bei zu wenig eigener Sprachproduktion", () => {
    expect(wendeRegelnAn(bewertung(80), { station: "vorstellung", coverage: 90, kennzahlen: gespraech(200) }).overall).toBe(50);
    const ko = wendeRegelnAn(bewertung(80), { station: "vorstellung", coverage: 90, kennzahlen: gespraech(50) });
    expect(ko.overall).toBe(30);
    expect(ko.bestanden).toBe(false);
  });

  it("senkt die Textsorte bei geringer Aufgabenerfüllung", () => {
    const r = wendeRegelnAn(bewertung(80), { station: "anamnese", coverage: 50, kennzahlen: gespraech(700) });
    expect(r.evaluation.cluster.textsorte.punkte).toBe(55);
    expect(r.evaluation.cluster.pragmatik.punkte).toBe(88);
  });

  it("wertet mehrere Faktenfehler in der Patientenvorstellung als nicht bestanden", () => {
    const e = bewertung(80, { faktenfehler: [{ zitat: "a", richtig: "b" }, { zitat: "c", richtig: "d" }] });
    const r = wendeRegelnAn(e, { station: "vorstellung", coverage: 90, kennzahlen: gespraech(900) });
    expect(r.overall).toBeLessThanOrEqual(55);
    expect(r.bestanden).toBe(false);
  });

  it("nie hohe Punkte und trotzdem nicht bestanden – Fall aus der Praxis (Arztbrief, 2 falsche Angaben)", () => {
    const brief = { art: "brief" as const, woerter: 202, stichpunktZeilen: 0, hatAnrede: true, hatGruss: true, konjunktiv: 8, indikativ: 0 };
    const zwei = bewertung(85, { faktenfehler: [{ zitat: "a", richtig: "b" }, { zitat: "c", richtig: "d" }] });
    const r = wendeRegelnAn(zwei, { station: "arztbrief", coverage: 93, kennzahlen: brief, musterWoerter: 250 });
    expect(r.bestanden).toBe(false);
    expect(r.overall).toBeLessThanOrEqual(55);
    expect(r.overall).toBe(overallScore(r.evaluation)); // Bereiche und Gesamtpunkte passen zusammen
    expect(r.hinweise.some((h) => h.includes("höchstens 55"))).toBe(true);

    const eine = bewertung(85, { faktenfehler: [{ zitat: "a", richtig: "b" }] });
    const r1 = wendeRegelnAn(eine, { station: "arztbrief", coverage: 93, kennzahlen: brief, musterWoerter: 250 });
    expect(r1.bestanden).toBe(true); // eine falsche Angabe: Punkte weg, bestehen bleibt möglich
  });

  it("Ergebnis und Punkte passen immer zusammen: ab 60 bestanden, darunter nicht", () => {
    const brief = { art: "brief" as const, woerter: 250, stichpunktZeilen: 0, hatAnrede: true, hatGruss: true, konjunktiv: 8, indikativ: 0 };
    for (const punkte of [40, 55, 60, 70, 85, 100]) {
      for (const fehler of [0, 1, 2, 3]) {
        for (const coverage of [30, 50, 70, 95]) {
          for (const station of ["arztbrief", "vorstellung", "anamnese"] as const) {
            const e = bewertung(punkte, { faktenfehler: Array.from({ length: fehler }, () => ({ zitat: "a", richtig: "b" })) });
            const kennzahlen = station === "arztbrief" ? brief : gespraech(600);
            const r = wendeRegelnAn(e, { station, coverage, kennzahlen, musterWoerter: 250 });
            expect(r.bestanden).toBe(r.overall >= 60);
          }
        }
      }
    }
  });

  it("verlangt im Arztbrief ganze Sätze, Briefform und genug Inhalt", () => {
    const k = { art: "brief" as const, woerter: 300, stichpunktZeilen: 5, hatAnrede: false, hatGruss: true, konjunktiv: 8, indikativ: 1 };
    // 50 % liegt auch mit Kulanz (Grenze ca. 55 %) unter der Mindestabdeckung.
    const r = wendeRegelnAn(bewertung(80), { station: "arztbrief", coverage: 50, kennzahlen: k, musterWoerter: 320 });
    expect(r.evaluation.cluster.textsorte.punkte).toBeLessThanOrEqual(50);
    expect(r.overall).toBeLessThanOrEqual(55);
    expect(r.bestanden).toBe(false);
    expect(r.hinweise.length).toBeGreaterThanOrEqual(3);
  });

  it("deckelt einen viel zu kurzen Brief", () => {
    const k = { art: "brief" as const, woerter: 60, stichpunktZeilen: 0, hatAnrede: true, hatGruss: true, konjunktiv: 8, indikativ: 1 };
    const r = wendeRegelnAn(bewertung(85), { station: "arztbrief", coverage: 80, kennzahlen: k, musterWoerter: 320 });
    expect(r.overall).toBe(30);
    expect(r.bestanden).toBe(false);
  });
});

describe("Distanz und Fehlerdichte", () => {
  const indikativBrief = `Sehr geehrte Kolleginnen und Kollegen,
wir berichten über Herrn K., 63 Jahre alt.
Der Patient berichtete, dass er seit fünf Tagen Schmerzen hat. Die Schmerzen seien pochend und werden nachts stärker. Wärme verschlimmert die Beschwerden. Er leidet an Diabetes und nimmt Metformin. Er raucht täglich.
Bei der Untersuchung zeigte sich eine Schwellung. Eine Kontrolle ist morgen geplant.
Mit freundlichen Grüßen`;

  it("zählt Indikativ und Konjunktiv nur im Anamnese-Teil", () => {
    expect(modusZaehlung(indikativBrief)).toEqual({ konjunktiv: 1, indikativ: 6 });
  });

  it("deckelt die Pragmatik bei fehlender Distanz", () => {
    const k = briefKennzahlen(indikativBrief);
    const r = wendeRegelnAn(bewertung(80), { station: "arztbrief", coverage: 90, kennzahlen: { ...k, woerter: 300 }, musterWoerter: 320 });
    expect(r.evaluation.cluster.pragmatik.punkte).toBe(55);
  });

  it("deckelt die strukturelle Korrektheit bei zu vielen Fehlern", () => {
    const k = { art: "brief" as const, woerter: 300, stichpunktZeilen: 0, hatAnrede: true, hatGruss: true, konjunktiv: 8, indikativ: 0 };
    const kontext = { station: "arztbrief" as const, coverage: 90, kennzahlen: k, musterWoerter: 320 };
    expect(wendeRegelnAn(bewertung(85, { fehlerAnzahl: 4 }), kontext).evaluation.cluster.strukturell.punkte).toBe(94);
    expect(wendeRegelnAn(bewertung(85, { fehlerAnzahl: 9 }), kontext).evaluation.cluster.strukturell.punkte).toBe(74);
    expect(wendeRegelnAn(bewertung(85, { fehlerAnzahl: 12 }), kontext).evaluation.cluster.strukturell.punkte).toBe(59);
    expect(wendeRegelnAn(bewertung(85, { fehlerAnzahl: 20 }), kontext).evaluation.cluster.strukturell.punkte).toBe(44);
  });
});

describe("Faktenfehler", () => {
  it("behält nur Zitate, die wirklich im Text stehen", () => {
    const e = bewertung(70, {
      faktenfehler: [
        { zitat: "Ramipril 2,5 mg", richtig: "Ramipril 5 mg" },
        { zitat: "Zahn 47", richtig: "Zahn 46" },
      ],
    });
    const brief = "Er nehme „Ramipril 2,5 mg“ morgens ein.";
    expect(belegteFaktenfehler(e, brief)).toEqual([{ zitat: "Ramipril 2,5 mg", richtig: "Ramipril 5 mg" }]);
  });
});

describe("Fachbegriffe: erklärt zählt – egal ob die Erklärung davor oder danach kommt", () => {
  const anamnese =
    "Zahnarzt: Der Zahn ist nicht vollständig durchgebrochen und ist teilweise retiniert und verlagert. Das bezeichnet man als Dentitio difficilis.\nZahnarzt: Das bedeutet, dass der Zahn nicht genügend Platz im Kiefer hat, um vollständig durchzubrechen.";
  const aufklaerung = "Zahnarzt: Es kann zu einer Entzündung am Implantat kommen. Das bezeichnet man als Periimplantitis.";

  it("erkennt die Beispiele aus der Praxis als erklärt", () => {
    expect(imTextErklaert("Dentitio difficilis", anamnese)).toBe(true);
    expect(imTextErklaert("Periimplantitis", aufklaerung)).toBe(true);
    expect(imTextErklaert("Periimplantitis", "Es kann zu einer Entzündung am Implantat kommen, man spricht von einer Periimplantitis.")).toBe(true);
    expect(imTextErklaert("Periimplantitis", "Eine Periimplantitis, also eine Entzündung am Implantat, ist möglich.")).toBe(true);
    expect(imTextErklaert("Periimplantitis", "Es droht eine Periimplantitis. Das heißt, das Zahnfleisch um das Implantat entzündet sich.")).toBe(true);
    expect(imTextErklaert("Parästhesie", "Eine Parästhesie wird als Taubheitsgefühl bezeichnet.")).toBe(true);
    expect(imTextErklaert("Perikoronitis", "Das ist eine sogenannte Perikoronitis, eine Entzündung des Zahnfleisches um den Weisheitszahn.")).toBe(true);
  });

  it("unerklärte Begriffe bleiben unerklärt", () => {
    expect(imTextErklaert("Periimplantitis", "Zahnarzt: Ein Risiko ist die Periimplantitis. Haben Sie Fragen?")).toBe(false);
    expect(imTextErklaert("Dentitio difficilis", "Sie haben eine Dentitio difficilis. Wir machen jetzt ein Röntgenbild.")).toBe(false);
    expect(imTextErklaert("Ostitis", "Haben Sie Fieber? Wir müssen eine Ostitis ausschließen. Nehmen Sie Medikamente?")).toBe(false);
  });

  it("entfernt erklärte Begriffe aus der Bewertung, behält unerklärte", () => {
    const e = {
      nichtErklaerteFachbegriffe: [
        { begriff: "Dentitio difficilis", laienVorschlag: "erschwerter Zahndurchbruch" },
        { begriff: "Perikoronitis", laienVorschlag: "Zahnfleischentzündung um den Weisheitszahn" },
      ],
    } as Evaluation;
    const text = `${anamnese}\nZahnarzt: Außerdem haben Sie eine Perikoronitis. Wir röntgen jetzt.`;
    expect(belegteFachbegriffe(e, text).map((f) => f.begriff)).toEqual(["Perikoronitis"]);
    // auch wenn die Erklärung nur im wortgetreuen Transkript aus der Aufnahme steht
    expect(belegteFachbegriffe(e, "Zahnarzt: Sie haben eine Dentitio difficilis und eine Perikoronitis.", anamnese).map((f) => f.begriff)).toEqual(["Perikoronitis"]);
  });
});
