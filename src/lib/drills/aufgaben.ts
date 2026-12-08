import { listCases } from "@/content/cases";
import type { Case, Punkt, Roentgen, StationType } from "@/lib/cases/schema";
import { DRILL_IDS, RUNDE_GROESSE, type DrillId } from "./katalog";

/**
 * Drill-Aufgaben – automatisch aus den vorhandenen Fällen gebaut, damit jede Übung
 * zu einem echten Fall gehört und neue Fälle ohne Zusatzarbeit neue Drills liefern.
 * Nur auf dem Server verwenden: erwartet und referenz gehen nie an den Browser.
 */

export type Eintrag = { label: string; wert: string | string[] };

export type DrillAufgabe = {
  /** stabil über Neustarts: Drill, Fall, laufende Nummer */
  id: string;
  drill: DrillId;
  /** Arbeitsauftrag in einem Satz */
  aufgabe: string;
  /** Angaben, mit denen geantwortet wird */
  material: Eintrag[];
  /** Hilfe, die erst auf Klick erscheint */
  hilfe?: Eintrag[];
  /** Was Patient oder Kollegin gerade sagt */
  zitat?: { wer: string; text: string };
  bild?: Roentgen;
  /** Fall, aus dem die Aufgabe stammt – für „Ganzen Fall üben“ */
  caseId?: string;
  fall?: string;
  station?: StationType;
  /** Nur Auswahl-Drills: feste Lösung */
  optionen?: string[];
  richtig?: number;
  erklaerung?: string;
  /** Nur Server: Inhalte, die in der Antwort vorkommen sollten */
  erwartet: string[];
  /** Nur Server: Musterformulierungen bzw. Fallwissen für die Bewertung */
  referenz: string[];
};

export type OeffentlicheAufgabe = Omit<DrillAufgabe, "erwartet" | "referenz">;

export function oeffentlich(a: DrillAufgabe): OeffentlicheAufgabe {
  const kopie: Partial<DrillAufgabe> = { ...a };
  delete kopie.erwartet;
  delete kopie.referenz;
  return kopie as OeffentlicheAufgabe;
}

// ---------------------------------------------------------------------------
// Hilfsfunktionen zum Lesen der Fälle
// ---------------------------------------------------------------------------

const alsListe = (w: string | string[]) => (Array.isArray(w) ? w : [w]);

function eintraege(c: Case): Eintrag[] {
  return c.sheet.abschnitte.flatMap((a) => a.eintraege);
}

function wert(c: Case, label: RegExp): string[] {
  return eintraege(c)
    .filter((e) => label.test(e.label))
    .flatMap((e) => alsListe(e.wert));
}

function punkt(punkte: Punkt[], text: RegExp): Punkt | undefined {
  for (const p of punkte) {
    if (text.test(p.text)) return p;
    const tiefer = p.unterpunkte && punkt(p.unterpunkte, text);
    if (tiefer) return tiefer;
  }
  return undefined;
}

function unterpunkte(c: Case, text: RegExp): string[] {
  return punkt(c.sheet.aufgabentext.punkte, text)?.unterpunkte?.map((u) => u.text) ?? [];
}

function beispiele(c: Case, zu: RegExp): string[] {
  return c.beispiele.filter((b) => zu.test(b.zu)).flatMap((b) => b.saetze);
}

/** „Herr T. Lehmann (Patient)“ → „Herr T. Lehmann“ */
function person(c: Case): string {
  return c.sheet.gespraechspartner.replace(/\s*\(.*\)\s*$/, "").trim();
}

/** Für „Erklären Sie Herrn …“ und „über Herrn …“ */
function person3(c: Case): string {
  return person(c).replace(/^Herr/, "Herrn");
}

function pronomen(c: Case): string {
  return /^Frau/.test(person(c)) ? "sie" : "er";
}

/** „Name und Alter (Herr Kowalski, 63 Jahre)“ → „Herr Kowalski, 63 Jahre“ */
function briefDaten(c: Case): string | null {
  const label = c.rubric.checklist.find((i) => i.id === "daten")?.label ?? "";
  return /\(([^)]+)\)/.exec(label)?.[1] ?? null;
}

function checkLabel(c: Case, id: string): string | null {
  return c.rubric.checklist.find((i) => i.id === id)?.label ?? null;
}

function stueckeln<T>(liste: T[], groesse: number): T[][] {
  const teile: T[][] = [];
  for (let i = 0; i < liste.length; i += groesse) teile.push(liste.slice(i, i + groesse));
  // Ein einzelner Rest wird an das vorige Stück gehängt.
  if (teile.length > 1 && teile[teile.length - 1].length < 2) teile[teile.length - 2].push(...teile.pop()!);
  return teile;
}

const KOLLEGINNEN = ["Frau Dr. Berger", "Herrn Dr. Albers", "Frau Dr. Lorenz", "Herrn Dr. Wagner"];

function herkunft(c: Case) {
  return { caseId: c.id, fall: c.title, station: c.stationType };
}

// ---------------------------------------------------------------------------
// Grundlagen
// ---------------------------------------------------------------------------

const QUADRANT = ["", "oben rechts", "oben links", "unten links", "unten rechts"];
const QUADRANT_FACH = ["", "Oberkiefer rechts", "Oberkiefer links", "Unterkiefer links", "Unterkiefer rechts"];
const ZAHN = [
  "",
  "mittlerer Schneidezahn",
  "seitlicher Schneidezahn",
  "Eckzahn",
  "erster kleiner Backenzahn",
  "zweiter kleiner Backenzahn",
  "erster großer Backenzahn",
  "zweiter großer Backenzahn",
  "Weisheitszahn",
];
const ZAHN_FACH = [
  "",
  "mittlerer Inzisivus",
  "seitlicher Inzisivus",
  "Caninus",
  "erster Prämolar",
  "zweiter Prämolar",
  "erster Molar",
  "zweiter Molar",
  "dritter Molar",
];

const laie = (q: number, z: number) => `${QUADRANT[q]}, ${ZAHN[z]}`;
const fach = (q: number, z: number) => `${ZAHN_FACH[z]} im ${QUADRANT_FACH[q]}`;

/** Ablenker: gleicher Zahn im Nachbarquadranten, Nachbarzahn, gespiegelt – nie doppelt. */
function nachbarn(q: number, z: number): [number, number][] {
  const spiegel = [0, 2, 1, 4, 3][q];
  const gegenueber = [0, 4, 3, 2, 1][q];
  const nachbar = z < 8 ? z + 1 : z - 1;
  const kandidaten: [number, number][] = [
    [spiegel, z],
    [q, nachbar],
    [gegenueber, z],
    [spiegel, nachbar],
    [q, z > 1 ? z - 1 : z + 2],
  ];
  const gesehen = new Set([`${q}${z}`]);
  return kandidaten.filter(([a, b]) => !gesehen.has(`${a}${b}`) && gesehen.add(`${a}${b}`)).slice(0, 3);
}

/** Lösung an eine feste, aber je Zahn wechselnde Position. */
function mitLoesung(richtig: string, falsch: string[], q: number, z: number) {
  const pos = (q * 3 + z) % 4;
  const optionen = [...falsch];
  optionen.splice(pos, 0, richtig);
  return { optionen, richtig: pos };
}

function fdiAufgaben(): DrillAufgabe[] {
  const liste: DrillAufgabe[] = [];
  for (let q = 1; q <= 4; q++) {
    for (let z = 1; z <= 8; z++) {
      const nr = `${q}${z}`;
      const andere = nachbarn(q, z);
      const erklaerung = `Zahn ${nr}: ${laie(q, z)} – fachsprachlich ${fach(q, z)}.`;
      liste.push(
        {
          id: `fdi:${nr}:laie`,
          drill: "fdi",
          aufgabe: `Wie erklären Sie dem Patienten „Zahn ${nr}“?`,
          material: [],
          ...mitLoesung(laie(q, z), andere.map(([a, b]) => laie(a, b)), q, z),
          erklaerung,
          erwartet: [],
          referenz: [],
        },
        {
          id: `fdi:${nr}:nummer`,
          drill: "fdi",
          aufgabe: `Der Patient zeigt auf „${laie(q, z)}“. Welche FDI-Nummer schreiben Sie in den Brief?`,
          material: [],
          ...mitLoesung(nr, andere.map(([a, b]) => `${a}${b}`), q, z),
          erklaerung,
          erwartet: [],
          referenz: [],
        },
        {
          id: `fdi:${nr}:fach`,
          drill: "fdi",
          aufgabe: `Wie nennen Sie Zahn ${nr} in der Fachsprache?`,
          material: [],
          ...mitLoesung(fach(q, z), andere.map(([a, b]) => fach(a, b)), q, z),
          erklaerung,
          erwartet: [],
          referenz: [],
        },
      );
    }
  }
  return liste;
}

const DOSIERUNG = /\d\s*(mg|µg|g|ml|%|I\.?E\.?)\b/i;

function medikamentAufgaben(faelle: Case[]): DrillAufgabe[] {
  const gesehen = new Set<string>();
  const liste: DrillAufgabe[] = [];
  for (const c of faelle) {
    const quellen = wert(c, /Medikation|Therapie/i).flatMap((w) => w.split(/;\s*/));
    quellen.forEach((roh, i) => {
      const text = roh.trim().replace(/\.$/, "");
      const schluessel = text.toLowerCase().replace(/\s+/g, " ");
      if (!DOSIERUNG.test(text) || text.length > 140 || gesehen.has(schluessel)) return;
      gesehen.add(schluessel);
      liste.push({
        id: `medikamente:${c.id}:${i}`,
        drill: "medikamente",
        aufgabe: "Sagen Sie in einem ganzen Satz, welches Medikament der Patient wie einnimmt – so, wie Sie es der Kollegin vortragen.",
        material: [{ label: "Medikation laut Unterlagen", wert: text }],
        ...herkunft(c),
        erwartet: [text],
        referenz: [],
      });
    });
  }
  return liste;
}

// ---------------------------------------------------------------------------
// Anamnese
// ---------------------------------------------------------------------------

const ALLGEMEIN = /Vorerkrank|Allergi|allergisch|raucht|Zigarett|Alkohol|Bier|Wein|Medikament|Blutverdünn|Zahnarzt|Asthma|Diabetes|Blutdruck|nimmt/i;

function schmerzAufgaben(faelle: Case[]): DrillAufgabe[] {
  const liste: DrillAufgabe[] = [];
  for (const c of faelle) {
    if (c.stationType === "anamnese" && c.actorCard) {
      const facts = c.actorCard.facts;
      liste.push({
        id: `schmerzanamnese:${c.id}:0`,
        drill: "schmerzanamnese",
        aufgabe: `Stellen Sie ${person3(c)} die Fragen zur Schmerzanamnese – nacheinander, wie im echten Gespräch.`,
        material: [],
        zitat: { wer: person(c), text: facts[0] },
        ...herkunft(c),
        erwartet: [],
        referenz: facts.filter((f) => !ALLGEMEIN.test(f)),
      });
    }
    if (c.stationType === "arztbrief" && c.arztbrief) {
      const erste = c.arztbrief.dialog.find((d) => d.sprecher === "Patient");
      if (!erste) continue;
      liste.push({
        id: `schmerzanamnese:${c.id}:0`,
        drill: "schmerzanamnese",
        aufgabe: `Stellen Sie ${person3(c)} die Fragen zur Schmerzanamnese – nacheinander, wie im echten Gespräch.`,
        material: [],
        zitat: { wer: person(c), text: erste.text },
        ...herkunft(c),
        erwartet: [],
        referenz: c.arztbrief.dialog.filter((d) => d.sprecher === "Patient").slice(0, 8).map((d) => d.text),
      });
    }
  }
  return liste;
}

function allgemeinAufgaben(faelle: Case[]): DrillAufgabe[] {
  return faelle
    .filter((c) => c.stationType === "anamnese" && c.actorCard)
    .map((c) => ({
      id: `allgemeinanamnese:${c.id}:0`,
      drill: "allgemeinanamnese" as const,
      aufgabe: `Die Beschwerden von ${person3(c)} kennen Sie jetzt. Erfragen Sie die allgemeine Anamnese – vollständig und höflich.`,
      material: [
        { label: "Patient", wert: person(c) },
        { label: "Beschwerden", wert: c.actorCard!.facts[0] },
      ],
      ...herkunft(c),
      erwartet: [],
      referenz: c.actorCard!.facts.filter((f) => ALLGEMEIN.test(f)),
    }));
}

function roentgenAufgaben(faelle: Case[]): DrillAufgabe[] {
  return faelle
    .filter((c) => c.stationType === "anamnese" && c.roentgen && c.roentgenBefund?.length)
    .map((c) => ({
      id: `roentgen:${c.id}:0`,
      drill: "roentgen" as const,
      aufgabe: `Erklären Sie ${person3(c)} das Röntgenbild, Ihre Verdachtsdiagnose und den nächsten Schritt – laienverständlich.`,
      material: [{ label: "Beschwerden", wert: c.actorCard?.facts.slice(0, 3) ?? [] }],
      hilfe: [{ label: "Befund in Fachsprache", wert: c.roentgenBefund! }],
      bild: c.roentgen!,
      ...herkunft(c),
      erwartet: c.roentgenBefund!,
      referenz: [...beispiele(c, /Röntgen/i), ...beispiele(c, /Verdachtsdiagnose/i)],
    }));
}

// ---------------------------------------------------------------------------
// Aufklärung
// ---------------------------------------------------------------------------

const aufklaerungen = (faelle: Case[]) => faelle.filter((c) => c.stationType === "aufklaerung" && c.actorCard);

function eingriff(c: Case): string {
  return wert(c, /^Eingriff$/i)[0] ?? c.title;
}

function laienAufgaben(faelle: Case[]): DrillAufgabe[] {
  const gesehen = new Set<string>();
  const liste: DrillAufgabe[] = [];
  for (const c of faelle.filter((f) => f.stationType === "aufklaerung" || f.stationType === "anamnese")) {
    c.rubric.fachbegriffe.forEach((begriff, i) => {
      const schluessel = begriff.toLowerCase();
      if (gesehen.has(schluessel)) return;
      gesehen.add(schluessel);
      liste.push({
        id: `laienerklaerung:${c.id}:${i}`,
        drill: "laienerklaerung",
        aufgabe: `Erklären Sie dem Patienten den Begriff „${begriff}“ in ein, zwei einfachen Sätzen.`,
        material: [{ label: "Fachbegriff", wert: begriff }],
        ...herkunft(c),
        erwartet: [begriff],
        referenz: c.beispiele.flatMap((b) => b.saetze).filter((s) => s.toLowerCase().includes(schluessel.slice(0, 6))),
      });
    });
  }
  return liste;
}

function risikoAufgaben(faelle: Case[]): DrillAufgabe[] {
  return aufklaerungen(faelle)
    .map((c) => ({ c, risiken: unterpunkte(c, /^spezielle Risiken/i) }))
    .filter(({ risiken }) => risiken.length > 0)
    .map(({ c, risiken }) => ({
      id: `risiken:${c.id}:0`,
      drill: "risiken" as const,
      aufgabe: `Erklären Sie ${person3(c)} die speziellen Risiken des Eingriffs – vollständig und laienverständlich.`,
      material: [{ label: "Eingriff", wert: eingriff(c) }],
      hilfe: [{ label: "Spezielle Risiken laut Aufgabenblatt", wert: risiken }],
      ...herkunft(c),
      erwartet: risiken,
      referenz: beispiele(c, /Risik/i),
    }));
}

function verhaltenAufgaben(faelle: Case[]): DrillAufgabe[] {
  return aufklaerungen(faelle)
    .map((c) => ({
      c,
      prae: unterpunkte(c, /präoperative/i),
      post: unterpunkte(c, /postoperative/i),
    }))
    .filter(({ prae, post }) => prae.length + post.length > 0)
    .map(({ c, prae, post }) => ({
      id: `verhalten:${c.id}:0`,
      drill: "verhalten" as const,
      aufgabe: `Erklären Sie ${person3(c)}, wie ${pronomen(c)} sich vor und nach dem Eingriff verhalten soll.`,
      material: [{ label: "Eingriff", wert: eingriff(c) }],
      hilfe: [
        ...(prae.length ? [{ label: "Vor dem Eingriff", wert: prae }] : []),
        ...(post.length ? [{ label: "Nach dem Eingriff", wert: post }] : []),
      ],
      ...herkunft(c),
      erwartet: [...prae, ...post],
      referenz: beispiele(c, /Verhalten|präoperativ|nach der Behandlung|Vor und nach/i),
    }));
}

function sorgeAufgaben(faelle: Case[]): DrillAufgabe[] {
  return aufklaerungen(faelle).flatMap((c) =>
    c.actorCard!.followUpQuestions.map((frage, i) => ({
      id: `sorge:${c.id}:${i}`,
      drill: "sorge" as const,
      aufgabe: `${pronomen(c) === "sie" ? "Die Patientin" : "Der Patient"} unterbricht Ihre Aufklärung. Antworten Sie empathisch, fachlich richtig und laienverständlich.`,
      material: eintraege(c).filter((e) => /Eingriff|Grund|Vor-|Erkrank|Medikation|Allergi/i.test(e.label)),
      zitat: { wer: person(c), text: frage },
      ...herkunft(c),
      erwartet: [],
      referenz: [...c.actorCard!.facts, ...c.beispiele.flatMap((b) => b.saetze)],
    })),
  );
}

// ---------------------------------------------------------------------------
// Patientenvorstellung
// ---------------------------------------------------------------------------

const vorstellungen = (faelle: Case[]) => faelle.filter((c) => c.stationType === "vorstellung" && c.actorCard);

function einstiegAufgaben(faelle: Case[]): DrillAufgabe[] {
  const liste: DrillAufgabe[] = [];
  const auftrag = (kollegin: string) =>
    `Sie stellen ${kollegin} diesen Patienten vor. Sprechen Sie die ersten ein, zwei Sätze: Anlass, Name, Alter und Verdachtsdiagnose.`;
  vorstellungen(faelle).forEach((c) => {
    const name = wert(c, /Name, Alter/i)[0];
    const diagnose = wert(c, /Diagnose/i)[0];
    if (!name || !diagnose) return;
    liste.push({
      id: `einstieg:${c.id}:0`,
      drill: "einstieg",
      aufgabe: auftrag(c.actorCard!.name),
      material: [
        { label: "Name, Alter", wert: name },
        { label: "(Verdachts-)Diagnose", wert: diagnose },
      ],
      ...herkunft(c),
      erwartet: [name, diagnose],
      referenz: beispiele(c, /Einstieg/i),
    });
  });
  aufklaerungen(faelle).forEach((c, i) => {
    const name = wert(c, /^Name$/i)[0];
    const grund = wert(c, /Grund/i)[0];
    if (!name || !grund) return;
    liste.push({
      id: `einstieg:${c.id}:0`,
      drill: "einstieg",
      aufgabe: auftrag(KOLLEGINNEN[i % KOLLEGINNEN.length]),
      material: [
        { label: "Name, Alter", wert: name },
        { label: "Befund", wert: grund },
        { label: "Geplant", wert: eingriff(c) },
      ],
      ...herkunft(c),
      erwartet: [name, grund],
      referenz: beispiele(c, /Diagnose/i),
    });
  });
  faelle
    .filter((c) => c.stationType === "arztbrief")
    .forEach((c, i) => {
      const daten = briefDaten(c);
      const anlass = checkLabel(c, "anlass");
      if (!daten || !anlass) return;
      liste.push({
        id: `einstieg:${c.id}:0`,
        drill: "einstieg",
        aufgabe: auftrag(KOLLEGINNEN[(i + 1) % KOLLEGINNEN.length]),
        material: [
          { label: "Name, Alter", wert: daten },
          { label: "Grund der Vorstellung", wert: anlass },
        ],
        ...herkunft(c),
        erwartet: [daten, anlass],
        referenz: [],
      });
    });
  return liste;
}

function konjunktivVortragAufgaben(faelle: Case[]): DrillAufgabe[] {
  const liste: DrillAufgabe[] = [];
  vorstellungen(faelle).forEach((c) => {
    const notizen = wert(c, /Hauptsymptomatik|Anamnese/i);
    stueckeln(notizen, 3).forEach((teil, i) =>
      liste.push({
        id: `konjunktiv-vortrag:${c.id}:${i}`,
        drill: "konjunktiv-vortrag",
        aufgabe: "Tragen Sie diese Angaben des Patienten der Kollegin vor – im Konjunktiv I und in ganzen Sätzen.",
        material: [
          { label: "Patient", wert: wert(c, /Name, Alter/i)[0] ?? person(c) },
          { label: "Notizen", wert: teil },
        ],
        ...herkunft(c),
        erwartet: teil,
        referenz: beispiele(c, /Anamnese/i),
      }),
    );
  });
  faelle
    .filter((c) => c.stationType === "anamnese" && c.actorCard)
    .forEach((c) => {
      stueckeln(c.actorCard!.facts.slice(0, 9), 3).forEach((teil, i) =>
        liste.push({
          id: `konjunktiv-vortrag:${c.id}:${i}`,
          drill: "konjunktiv-vortrag",
          aufgabe: "Das hat Ihnen der Patient erzählt. Tragen Sie es der Kollegin vor – im Konjunktiv I und in Fachsprache.",
          material: [
            { label: "Patient", wert: person(c) },
            { label: "Notizen", wert: teil },
          ],
          ...herkunft(c),
          erwartet: teil,
          referenz: [],
        }),
      );
    });
  return liste;
}

/** Eigene Übungssätze: typische Patientenformulierungen und ihre fachsprachliche Entsprechung. */
const UMGANGSSPRACHE: { satz: string; fach: string[] }[] = [
  { satz: "Seine Backe rechts ist seit gestern ganz dick.", fach: ["extraorale Schwellung der rechten Wange seit gestern"] },
  { satz: "Er kriegt den Mund kaum noch auf, und Schlucken tut weh.", fach: ["eingeschränkte Mundöffnung (Kieferklemme)", "Schluckbeschwerden"] },
  { satz: "Sie hat Zucker und nimmt dafür Tabletten.", fach: ["Diabetes mellitus", "orale Antidiabetika"] },
  { satz: "Beim Zähneputzen blutet ihr Zahnfleisch jedes Mal.", fach: ["Gingivablutung beim Zähneputzen"] },
  { satz: "Der Zahn wackelt, und es kommt Eiter raus.", fach: ["erhöhte Zahnbeweglichkeit (Zahnlockerung)", "Pusaustritt (putride Sekretion)"] },
  { satz: "Der Schmerz zieht hoch bis ins Ohr.", fach: ["Schmerzausstrahlung in das Ohr"] },
  { satz: "Wenn man auf den Zahn klopft, tut es richtig weh.", fach: ["Perkussionsempfindlichkeit (Perkussion positiv)"] },
  { satz: "Sie nimmt Blutverdünner, weil ihr Herz stolpert.", fach: ["Antikoagulation", "Vorhofflimmern bzw. Herzrhythmusstörung"] },
  { satz: "Er hat hohen Blutdruck und zu viel Fett im Blut.", fach: ["arterielle Hypertonie", "Hypercholesterinämie bzw. Hyperlipidämie"] },
  { satz: "Bei Kaltem und Süßem zieht es kurz im Zahn.", fach: ["kurzer, ziehender Schmerz auf Kälte- und Süßreize"] },
  { satz: "Der Weisheitszahn unten links ist nur halb rausgekommen.", fach: ["teilretinierter Zahn 38"] },
  { satz: "Er hatte vor zwei Jahren einen Herzinfarkt und hat seitdem einen Stent.", fach: ["Zustand nach Myokardinfarkt", "Stentimplantation"] },
  { satz: "Sie hat Knochenschwund und bekommt dafür einmal im Jahr eine Infusion.", fach: ["Osteoporose", "antiresorptive Therapie (Bisphosphonat-Infusion)"] },
  { satz: "Seine Schilddrüse arbeitet zu wenig.", fach: ["Hypothyreose"] },
  { satz: "Er hat Mundgeruch und einen komischen Geschmack im Mund.", fach: ["Halitosis", "Geschmacksstörung (Dysgeusie)"] },
  { satz: "Nachts ist der Schmerz am schlimmsten, und er pocht.", fach: ["pulsierender Schmerz", "nächtliche Schmerzverstärkung"] },
  { satz: "Sie ist hingefallen und hat sich vorne oben rechts ein Stück vom Zahn abgebrochen.", fach: ["Sturz", "Kronenfraktur Zahn 11"] },
  { satz: "Er war seit Jahren nicht beim Zahnarzt, weil er Angst hat.", fach: ["seit Jahren keine zahnärztliche Kontrolle", "Zahnbehandlungsangst (Dentalphobie)"] },
];

function fachspracheAufgaben(): DrillAufgabe[] {
  return UMGANGSSPRACHE.map((u, i) => ({
    id: `fachsprache:eigen:${i}`,
    drill: "fachsprache" as const,
    aufgabe: "Formulieren Sie diese Angabe für die Kollegin in Fachsprache – als ganzen Satz.",
    material: [],
    zitat: { wer: "Notiz aus dem Patientengespräch", text: u.satz },
    erwartet: u.fach,
    referenz: [],
  }));
}

function rueckfrageAufgaben(faelle: Case[]): DrillAufgabe[] {
  return vorstellungen(faelle).flatMap((c) =>
    c.actorCard!.followUpQuestions.map((frage, i) => ({
      id: `rueckfragen:${c.id}:${i}`,
      drill: "rueckfragen" as const,
      aufgabe: "Die Kollegin fragt nach. Antworten Sie knapp, vollständig und in Fachsprache.",
      material: eintraege(c),
      zitat: { wer: c.actorCard!.name, text: frage },
      ...herkunft(c),
      erwartet: [],
      referenz: beispiele(c, /.*/),
    })),
  );
}

// ---------------------------------------------------------------------------
// Arztbrief
// ---------------------------------------------------------------------------

const briefe = (faelle: Case[]) => faelle.filter((c) => c.stationType === "arztbrief" && c.arztbrief);

function konjunktivSchriftAufgaben(faelle: Case[]): DrillAufgabe[] {
  const liste: DrillAufgabe[] = [];
  for (const c of briefe(faelle)) {
    const dialog = c.arztbrief!.dialog;
    // Paare aus Frage und Antwort; die Begrüßung am Anfang überspringen.
    const paare: string[][] = [];
    for (let i = 1; i < dialog.length; i++) {
      if (dialog[i].sprecher === "Patient" && dialog[i - 1].sprecher === "Zahnarzt") {
        paare.push([`Zahnarzt: ${dialog[i - 1].text}`, `Patient: ${dialog[i].text}`]);
      }
    }
    stueckeln(paare.slice(1), 2).forEach((teil, i) =>
      liste.push({
        id: `konjunktiv-schrift:${c.id}:${i}`,
        drill: "konjunktiv-schrift",
        aufgabe: `Schreiben Sie, was ${person(c)} berichtet, als Sätze für den Arztbrief – im Konjunktiv I und in Fachsprache.`,
        material: [{ label: "Aus dem Gespräch", wert: teil.flat() }],
        ...herkunft(c),
        erwartet: [],
        referenz: [c.arztbrief!.musterbrief],
      }),
    );
  }
  return liste;
}

function stichpunktAufgaben(faelle: Case[]): DrillAufgabe[] {
  const liste: DrillAufgabe[] = [];
  for (const c of briefe(faelle)) {
    const alle = eintraege(c);
    const gruppen: [string, Eintrag[]][] = [
      ["Untersuchung", alle.filter((e) => /Untersuchung|Röntgen|Befund/i.test(e.label))],
      ["Therapie und Procedere", alle.filter((e) => /Therapie|Procedere/i.test(e.label))],
    ];
    gruppen.forEach(([titel, teil], i) => {
      if (!teil.length) return;
      liste.push({
        id: `stichpunkte:${c.id}:${i}`,
        drill: "stichpunkte",
        aufgabe: `Formulieren Sie den Abschnitt „${titel}“ für den Arztbrief über ${person3(c)} in ganzen Sätzen.`,
        material: teil,
        ...herkunft(c),
        erwartet: teil.flatMap((e) => alsListe(e.wert)),
        referenz: [c.arztbrief!.musterbrief],
      });
    });
  }
  return liste;
}

function briefrahmenAufgaben(faelle: Case[]): DrillAufgabe[] {
  return briefe(faelle).flatMap((c) => {
    const daten = briefDaten(c);
    const anlass = checkLabel(c, "anlass");
    if (!daten || !anlass) return [];
    const absaetze = c.arztbrief!.musterbrief.split(/\n\s*\n/);
    return [
      {
        id: `briefrahmen:${c.id}:0`,
        drill: "briefrahmen" as const,
        aufgabe: "Schreiben Sie die Anrede, den Einleitungssatz und die Grußformel des Arztbriefs.",
        material: [
          { label: "Patient", wert: daten },
          { label: "Vorstellungsgrund", wert: anlass },
        ],
        ...herkunft(c),
        erwartet: [daten],
        referenz: [...absaetze.slice(0, 2), absaetze[absaetze.length - 1]],
      },
    ];
  });
}

// ---------------------------------------------------------------------------
// Zusammenstellung
// ---------------------------------------------------------------------------

export function baueAlleAufgaben(faelle: Case[] = listCases()): Record<DrillId, DrillAufgabe[]> {
  return {
    fdi: fdiAufgaben(),
    medikamente: medikamentAufgaben(faelle),
    schmerzanamnese: schmerzAufgaben(faelle),
    allgemeinanamnese: allgemeinAufgaben(faelle),
    roentgen: roentgenAufgaben(faelle),
    laienerklaerung: laienAufgaben(faelle),
    risiken: risikoAufgaben(faelle),
    verhalten: verhaltenAufgaben(faelle),
    sorge: sorgeAufgaben(faelle),
    einstieg: einstiegAufgaben(faelle),
    "konjunktiv-vortrag": konjunktivVortragAufgaben(faelle),
    fachsprache: fachspracheAufgaben(),
    rueckfragen: rueckfrageAufgaben(faelle),
    "konjunktiv-schrift": konjunktivSchriftAufgaben(faelle),
    stichpunkte: stichpunktAufgaben(faelle),
    briefrahmen: briefrahmenAufgaben(faelle),
  };
}

let cache: { proDrill: Record<DrillId, DrillAufgabe[]>; proId: Map<string, DrillAufgabe> } | null = null;

function katalog() {
  if (!cache) {
    const proDrill = baueAlleAufgaben();
    const proId = new Map<string, DrillAufgabe>();
    for (const id of DRILL_IDS) for (const a of proDrill[id]) proId.set(a.id, a);
    cache = { proDrill, proId };
  }
  return cache;
}

export function aufgabeNachId(id: string): DrillAufgabe | undefined {
  return katalog().proId.get(id);
}

export function anzahlAufgaben(drill: DrillId): number {
  return katalog().proDrill[drill].length;
}

/**
 * Stellt eine Runde zusammen: bevorzugt Aufgaben, die noch nicht drankamen,
 * und möglichst aus verschiedenen Fällen.
 */
export function waehleRunde(
  drill: DrillId,
  bekannt: ReadonlySet<string> = new Set(),
  zufall: () => number = Math.random,
  groesse = RUNDE_GROESSE,
): DrillAufgabe[] {
  const alle = katalog().proDrill[drill];
  const gemischt = [...alle];
  for (let i = gemischt.length - 1; i > 0; i--) {
    const j = Math.floor(zufall() * (i + 1));
    [gemischt[i], gemischt[j]] = [gemischt[j], gemischt[i]];
  }
  // Neue vor bekannten; innerhalb davon zuerst je Fall eine.
  const gewaehlt: DrillAufgabe[] = [];
  const faelle = new Set<string>();
  for (const pool of [gemischt.filter((a) => !bekannt.has(a.id)), gemischt.filter((a) => bekannt.has(a.id))]) {
    for (const a of pool) {
      const fall = a.caseId ?? a.id;
      if (gewaehlt.length < groesse && !faelle.has(fall)) {
        faelle.add(fall);
        gewaehlt.push(a);
      }
    }
    for (const a of pool) if (gewaehlt.length < groesse && !gewaehlt.includes(a)) gewaehlt.push(a);
  }
  return gewaehlt;
}
