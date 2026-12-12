import type { CaseInput } from "@/lib/cases/schema";
import { GESPRAECHSZEIT, checklisteVorstellung } from "./helpers";
import { KOLLEGE_ROLLE, aufgabentext, kurzbeschreibung } from "./vorstellung";

// ---------------------------------------------------------------------------
// Patientenvorstellungen wie im Übungstest (Parodontitis, Wurzellängsfraktur) und der
// gemeinsame Baustein vorstellungsFall(). Die Fälle 1–17 stehen in vorstellung-liste.ts.
// ---------------------------------------------------------------------------

type Wert = string | string[];

export type VorstellungInput = {
  id: string;
  /** bei inhaltlicher Überarbeitung erhöhen */
  version?: number;
  title: string;
  untertitel: string;
  /** "Herrn/Frau Dr. Hoffmann" */
  anrede: string;
  /** "Dr. Hoffmann (Kollegin)" */
  partner: string;
  info: {
    diagnose: string;
    name: string;
    anamnese: string[];
    vorerkrankungen: Wert;
    medikation: Wert;
    allergien: string;
    risikofaktoren: Wert;
    familienanamnese: string;
  };
  diagnostik: { label: string; wert: Wert }[];
  neueMedikation: Wert;
  procedere: string[];
  actor: NonNullable<CaseInput["actorCard"]>;
  vocabulary: string[];
  beispiele: { zu: string; saetze: string[] }[];
};

export function vorstellungsFall(i: VorstellungInput): CaseInput {
  return {
    id: i.id,
    version: i.version ?? 1,
    stationType: "vorstellung",
    title: i.title,
    untertitel: i.untertitel,
    durationSeconds: GESPRAECHSZEIT,
    sheet: {
      kurzbeschreibung: kurzbeschreibung(i.anrede),
      gespraechssituation: "Patientenvorstellung",
      gespraechspartner: i.partner,
      abschnitte: [
        {
          titel: "Patienteninformationsblatt",
          eintraege: [
            { label: "(Verdachts-)Diagnose / Leitsymptom", wert: i.info.diagnose },
            { label: "Name, Alter", wert: i.info.name },
            { label: "Hauptsymptomatik / Anamnese", wert: i.info.anamnese },
            { label: "Vorerkrankungen", wert: i.info.vorerkrankungen },
            { label: "Bisherige Medikation", wert: i.info.medikation },
            { label: "Allergien", wert: i.info.allergien },
            { label: "Risikofaktoren", wert: i.info.risikofaktoren },
            { label: "Familienanamnese", wert: i.info.familienanamnese },
          ],
        },
        {
          titel: "Bisherige Diagnostik",
          eintraege: [
            ...i.diagnostik,
            { label: "Neu angesetzte Medikation", wert: i.neueMedikation },
            { label: "Procedere", wert: i.procedere },
          ],
        },
      ],
      aufgabentext: aufgabentext(i.anrede),
    },
    actorCard: i.actor,
    rubric: { checklist: checklisteVorstellung(), fachbegriffe: [] },
    vocabulary: i.vocabulary,
    beispiele: i.beispiele,
  };
}

const EINSTIEG = (kollege: string) =>
  `Guten Tag, ${kollege}, haben Sie kurz Zeit? Ich würde Ihnen gerne einen Patienten/eine Patientin vorstellen, den/die ich heute behandelt habe, und mit Ihnen das weitere Vorgehen besprechen.`;

// ---------------------------------------------------------------------------
export const parodontitisUebungstest: CaseInput = vorstellungsFall({
  id: "vorstellung-parodontitis",
  title: "Parodontitis mit Zahnwanderung",
  untertitel: "Wie im Übungstest: Diabetes, Osteoporose, Latexallergie, PSI 4",
  anrede: "Herrn/Frau Dr. Hofmann",
  partner: "Dr. Hofmann (Kollege)",
  info: {
    diagnose: "Parodontitis",
    name: "Frau Annalena Müller, 52 Jahre",
    anamnese: [
      "Zähne haben sich verschoben, ein Schneidezahn ist „länger geworden“",
      "Mundgeruch",
      "Zahnfleischbluten seit einigen Monaten",
      "vermehrt Essensreste zwischen den Zähnen",
    ],
    vorerkrankungen: ["Diabetes mellitus Typ 2", "Osteoporose"],
    medikation: ["Metformin 500 mg (1–0–1)", "Vitamin D 800 I. E. (1–0–0)"],
    allergien: "Latexallergie",
    risikofaktoren: ["weibliches Geschlecht", "Rauchen (ca. 8 Zigaretten pro Tag)", "Diabetes mellitus", "schlechte Mundhygiene", "Wechseljahre"],
    familienanamnese: "kompletter Zahnverlust bei der Mutter (mit 55 Jahren)",
  },
  diagnostik: [
    { label: "Extraorale Untersuchung", wert: "unauffällig" },
    {
      label: "Intraorale Untersuchung",
      wert: [
        "Zähne (01): konservativ und teils prothetisch behandeltes, vollbezahntes Gebiss",
        "PSI (Parodontaler Screening-Index): 4 – 4 – 4 / 3 – 4 – 4",
        "Plaqueindex (API): 50 %",
      ],
    },
    {
      label: "Röntgenaufnahme (Orthopantomogramm)",
      wert: ["generalisierter horizontaler Knochenabbau von etwa 50 % im Ober- und Unterkiefer", "vertikaler Knochenabbau: 16 distal, 46 mesial"],
    },
  ],
  neueMedikation: "keine",
  procedere: [
    "Erhebung des Parodontalbefundes (6-Punkt-Messung, Furkationsgrad, Lockerungsgrad, Rezessionen, BOP)",
    "Initialphase mit Motivation, Mundhygieneinstruktion und professioneller Zahnreinigung",
    "nicht-chirurgische Therapie: supra- und subgingivale Reinigung",
    "Reevaluation nach 12 Wochen",
  ],
  actor: {
    role: "kollege",
    name: "Dr. Stefan Hofmann",
    voice: "Orus",
    sprechweise:
      "Kollege Mitte vierzig, Parodontologe, freundlich und sachlich, spricht flüssig und ziemlich zügig; sagt „okay“, „genau“, „mhm“ und fragt kurz und konkret nach. Klingt wie ein Gespräch auf dem Praxisflur, nicht wie ein Vortrag.",
    persona: `${KOLLEGE_ROLLE} Du bist Parodontologe und interessierst dich besonders für Risikofaktoren und den Befund.`,
    facts: [
      "Achte darauf, dass der PSI sextantenweise korrekt genannt wird (4 – 4 – 4 / 3 – 4 – 4) und die Latexallergie erwähnt wird.",
    ],
    followUpQuestions: [
      "Welche Beschwerden hat die Patientin?",
      "Gibt es Risikofaktoren für eine Parodontitis?",
      "Welche Befunde sprechen für eine Parodontitis?",
      "Hat die Patientin Allergien?",
    ],
  },
  vocabulary: [
    "Parodontitis", "Gingivablutung", "Zahnwanderung", "Elongation", "Halitosis", "Foetor ex ore", "PSI", "Parodontaler Screening-Index",
    "Plaqueindex", "API", "Orthopantomogramm", "horizontaler Knochenabbau", "vertikaler Knochenabbau", "Furkationsgrad",
    "Lockerungsgrad", "Rezession", "BOP", "Sondierungsblutung", "subgingival", "supragingival", "Reevaluation",
    "Metformin", "Vitamin D", "Latexallergie", "Menopause", "Osteoporose",
  ],
  beispiele: [
    {
      zu: "Einstieg und Anamnese",
      saetze: [
        EINSTIEG("Herr Dr. Hofmann"),
        "Es handelt sich um Frau Annalena Müller, 52 Jahre alt, mit Verdacht auf eine Parodontitis.",
        "Die Patientin stellte sich aufgrund einer seit einigen Monaten bestehenden Gingivablutung vor. Sie berichte über Zahnwanderungen sowie eine Elongation eines Schneidezahnes.",
        "Außerdem klage sie über Halitosis sowie vermehrte Speisereste im Interdentalraum.",
      ],
    },
    {
      zu: "Vorgeschichte, Risikofaktoren, Familienanamnese",
      saetze: [
        "In der Allgemeinanamnese seien ein Diabetes mellitus Typ 2 sowie eine Osteoporose bekannt. Die Patientin nehme Metformin 500 mg zweimal täglich sowie Vitamin D 800 internationale Einheiten einmal morgens ein.",
        "Es bestehe eine Latexallergie; deshalb wird die Behandlung latexfrei durchgeführt.",
        "Als relevante Risikofaktoren sind ein Nikotinkonsum von etwa acht Zigaretten täglich, der Diabetes mellitus sowie eine unzureichende Mundhygiene zu nennen. Zudem befindet sich die Patientin in der Menopause, was aufgrund der hormonellen Veränderungen ebenfalls relevant sein kann.",
        "In der Familienanamnese sei ein vollständiger Zahnverlust der Mutter im Alter von 55 Jahren bekannt.",
      ],
    },
    {
      zu: "Diagnostik",
      saetze: [
        "Die extraorale Untersuchung war unauffällig.",
        "Intraoral zeigte sich ein konservativ und teils prothetisch versorgtes, vollbezahntes Gebiss. Der PSI betrug sextantenweise, oben rechts beginnend, 4 – 4 – 4 / 3 – 4 – 4; der Approximalraum-Plaque-Index lag bei 50 %.",
        "Im Orthopantomogramm zeigte sich ein generalisierter horizontaler Knochenabbau von etwa 50 % im Ober- und Unterkiefer; zusätzlich war ein vertikaler Knochenabbau distal an Zahn 16 und mesial an Zahn 46 erkennbar.",
      ],
    },
    {
      zu: "Medikation und Procedere",
      saetze: [
        "Eine neue Medikation wurde nicht verordnet.",
        "Als weiteres Procedere ist zunächst die Erhebung eines vollständigen Parodontalbefundes mit 6-Punkt-Messung vorgesehen; dabei werden Furkationsgrad, Lockerungsgrad, Rezessionen und die Blutung auf Sondierung erfasst.",
        "Anschließend erfolgt die Initialphase mit Motivation, Mundhygieneinstruktion und professioneller Zahnreinigung, danach die nicht-chirurgische Therapie mit supra- und subgingivaler Reinigung.",
        "Nach 12 Wochen ist eine Reevaluation geplant.",
      ],
    },
  ],
});

// ---------------------------------------------------------------------------
export const wurzellaengsfraktur36: CaseInput = vorstellungsFall({
  id: "vorstellung-wurzellaengsfraktur-36",
  title: "Wurzellängsfraktur Zahn 36",
  untertitel: "Wie im Übungstest: Marcumar, künstliche Herzklappe, Penicillinallergie",
  anrede: "Herrn/Frau Dr. Khidder",
  partner: "Dr. Khidder (Kollege)",
  info: {
    diagnose: "Wurzellängsfraktur Zahn 36",
    name: "Frau Irina Melnik, 55 Jahre",
    anamnese: [
      "beim Essen auf einen Kirschkern gebissen",
      "lautes Knacken, sofort starke Schmerzen",
      "Schmerzen gegen Abend unter Einnahme von Ibuprofen 600 mg besser",
      "seit heute Morgen Zahn 36 stark aufbissempfindlich",
    ],
    vorerkrankungen: ["künstliche Herzklappe", "Bluthochdruck"],
    medikation: ["Marcumar 3 mg (1–0–0)", "Ramipril 2,5 mg (1–0–0)"],
    allergien: "Penicillinallergie",
    risikofaktoren: "ausgedehnte Füllung an Zahn 36",
    familienanamnese: "unauffällig",
  },
  diagnostik: [
    { label: "Extraorale Untersuchung", wert: "unauffällig" },
    {
      label: "Intraorale Untersuchung",
      wert: [
        "Zähne (01); Zahn 36: sichtbare Rissbildung zwischen Zahn und Füllungsmaterial, mobile Fragmente",
        "Perkussionstest 36: positiv",
        "Vitalität 36: positiv",
        "Schleimhaut: zirkuläre Gingiva gerötet und leicht geschwollen",
      ],
    },
    {
      label: "Röntgenaufnahme (Orthopantomogramm), Befund Zahn 36",
      wert: [
        "deutliche Verschattung (Radioopazität), vereinbar mit okklusaler Füllung",
        "schmale, vertikale Aufhellung (Radioluzenz) entlang der Wurzelachse",
        "Befundkonstellation insgesamt vereinbar mit Verdacht auf Wurzellängsfraktur",
      ],
    },
  ],
  neueMedikation: "keine",
  procedere: [
    "Extraktion 36 geplant",
    "INR-Kontrolle, Absprache mit dem Hausarzt (bei INR < 3,5 Marcumar weiter einnehmen)",
    "Endokarditisprophylaxe bei künstlicher Herzklappe und Penicillinallergie: Azithromycin 500 mg 60 Min. vor dem Eingriff",
    "Naht- und Wundversorgung",
    "7 Tage postoperativ: Fäden ziehen und Wundkontrolle",
  ],
  actor: {
    role: "kollege",
    name: "Dr. Samir Khidder",
    voice: "Rasalgethi",
    sprechweise:
      "Erfahrener Kollege Anfang sechzig, gelassen und freundlich, leicht nachdenklich; spricht ruhig, aber nicht langsam, mit kurzen „hm“, „aha“, „verstehe“; hakt bei Risiken genau nach. Kein Sprecher-Ton.",
    persona: `${KOLLEGE_ROLLE} Du bist gründlich und achtest besonders auf Blutungs- und Endokarditisrisiko.`,
    facts: [
      "Achte auf: INR-Grenzwert 3,5, Endokarditisprophylaxe mit Azithromycin 500 mg 60 Minuten vor dem Eingriff wegen Penicillinallergie, Marcumar 3 mg und Ramipril 2,5 mg.",
    ],
    followUpQuestions: [
      "Welche Medikamente nimmt die Patientin?",
      "Muss sie Marcumar vor der Extraktion absetzen?",
      "Braucht sie eine Endokarditisprophylaxe?",
      "Was hat das Röntgenbild gezeigt?",
    ],
  },
  vocabulary: [
    "Wurzellängsfraktur", "Kirschkern", "aufbissempfindlich", "Marcumar", "Phenprocoumon", "INR", "Ramipril", "Herzklappe",
    "Herzklappenersatz", "Endokarditisprophylaxe", "Azithromycin", "Penicillinallergie", "Perkussionstest", "Vitalität",
    "Radioopazität", "Radioluzenz", "Wurzelachse", "okklusal", "zirkulär", "Gingiva", "Extraktion", "Nahtversorgung",
  ],
  beispiele: [
    {
      zu: "Einstieg und Anamnese",
      saetze: [
        EINSTIEG("Herr Dr. Khidder"),
        "Es handelt sich um Frau Irina Melnik, 55 Jahre alt, mit Verdacht auf eine Wurzellängsfraktur an Zahn 36.",
        "Die Patientin stellte sich aufgrund einer seit heute Morgen bestehenden starken Aufbissempfindlichkeit an Zahn 36 vor. Sie berichte, dass sie beim Essen versehentlich auf einen Kirschkern gebissen und dabei ein lautes Knacken mit sofortigen starken Schmerzen bemerkt habe.",
        "Die Einnahme von Ibuprofen 600 mg habe gegen Abend zu einer deutlichen Besserung geführt.",
      ],
    },
    {
      zu: "Vorgeschichte und Risikofaktoren",
      saetze: [
        "In der Allgemeinanamnese seien ein künstlicher Herzklappenersatz sowie eine arterielle Hypertonie bekannt. Die Patientin nehme Marcumar 3 mg und Ramipril 2,5 mg jeweils einmal morgens ein.",
        "Es bestehe eine Penicillinallergie, die bei der antibiotischen Prophylaxe berücksichtigt werden muss. Die Familienanamnese sei unauffällig.",
        "Als Risikofaktor ist die ausgedehnte Füllung an Zahn 36 zu nennen.",
      ],
    },
    {
      zu: "Diagnostik",
      saetze: [
        "Die extraorale Untersuchung war unauffällig.",
        "Intraoral zeigte sich an Zahn 36 eine sichtbare Rissbildung zwischen Zahn und Füllungsmaterial mit mobilen Fragmenten. Sowohl der Perkussionstest als auch die Vitalitätsprobe an Zahn 36 fielen positiv aus; die zirkuläre Gingiva war gerötet und leicht geschwollen.",
        "Im Orthopantomogramm zeigten sich eine Radioopazität, vereinbar mit der okklusalen Füllung, sowie eine schmale vertikale Radioluzenz entlang der Wurzelachse. Die Befundkonstellation ist insgesamt vereinbar mit einer Wurzellängsfraktur.",
      ],
    },
    {
      zu: "Procedere",
      saetze: [
        "Eine neue Medikation wurde nicht angesetzt.",
        "Als weiteres Procedere ist die Extraktion des Zahnes 36 geplant. Vorher wird der INR-Wert kontrolliert und Rücksprache mit dem Hausarzt gehalten; liegt der INR unter 3,5, kann Marcumar weiter eingenommen werden.",
        "Aufgrund des künstlichen Herzklappenersatzes ist eine Endokarditisprophylaxe vorgesehen – wegen der Penicillinallergie mit Azithromycin 500 mg 60 Minuten vor dem Eingriff.",
        "Anschließend erfolgen die Naht- und Wundversorgung; nach sieben Tagen sind die Fadenentfernung und eine Wundkontrolle geplant.",
      ],
    },
  ],
});

export const VORSTELLUNG_UNTERLAGEN = [parodontitisUebungstest, wurzellaengsfraktur36];
