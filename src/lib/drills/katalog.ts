import type { StationType } from "@/lib/cases/schema";

/**
 * Trainings-Drills: kurze Runden zu je einer Teilfertigkeit der Prüfung.
 * Jede Fertigkeit kommt in einer ganzen Aufgabe vor – wer sie hier einzeln schleift,
 * hat im ganzen Fall den Kopf frei für das Gespräch.
 * Client-sicher: enthält nur Texte, keine Fallinhalte.
 */

export const DRILL_IDS = [
  "fdi",
  "medikamente",
  "schmerzanamnese",
  "allgemeinanamnese",
  "roentgen",
  "laienerklaerung",
  "risiken",
  "verhalten",
  "sorge",
  "einstieg",
  "konjunktiv-vortrag",
  "fachsprache",
  "rueckfragen",
  "konjunktiv-schrift",
  "stichpunkte",
  "briefrahmen",
] as const;

export type DrillId = (typeof DRILL_IDS)[number];
export type DrillGruppe = "grundlagen" | StationType;
/** sprechen: Aufnahme wird bewertet · schreiben: Text · auswahl: feste Lösung ohne KI */
export type DrillModus = "sprechen" | "schreiben" | "auswahl";

export type Drill = {
  id: DrillId;
  gruppe: DrillGruppe;
  titel: string;
  /** eine Zeile auf der Karte */
  kurz: string;
  /** wo das in der Prüfung gebraucht wird */
  wozu: string;
  modus: DrillModus;
  /** Worauf die Bewertung achtet – wird vor dem Antworten gezeigt */
  kriterien: string[];
  /** Redemittel und Tipps für die Einführung */
  tipps: string[];
  /** längste Antwort in Sekunden (Aufnahme) */
  sekunden?: number;
};

export const GRUPPEN: Record<DrillGruppe, { label: string; text: string }> = {
  grundlagen: { label: "Grundlagen", text: "Was in jeder Aufgabe sitzen muss: Zahnangaben und Medikamente." },
  anamnese: { label: "Anamnesegespräch", text: "Gezielt fragen und den Befund laienverständlich erklären." },
  aufklaerung: { label: "Aufklärungsgespräch", text: "Fachliches einfach erklären und auf Sorgen eingehen." },
  vorstellung: { label: "Patientenvorstellung", text: "Strukturiert, im Konjunktiv und in Fachsprache vortragen." },
  arztbrief: { label: "Arztbrief", text: "Patientenaussagen und Befunde schriftlich richtig formulieren." },
};

export const GRUPPEN_REIHENFOLGE: DrillGruppe[] = ["grundlagen", "anamnese", "aufklaerung", "vorstellung", "arztbrief"];

const DRILLS: Drill[] = [
  {
    id: "fdi",
    gruppe: "grundlagen",
    titel: "Zahnangaben sicher übersetzen",
    kurz: "FDI-Nummer ↔ Laiensprache – schnell und ohne Nachdenken.",
    wozu:
      "Im Gespräch übersetzen Sie „36“ für den Patienten, in Vorstellung und Arztbrief umgekehrt „unten links hinten“ in die FDI-Nummer. Ein falscher Zahn ist ein Faktenfehler.",
    modus: "auswahl",
    kriterien: ["richtige Zuordnung von Quadrant und Zahn"],
    tipps: [
      "Erste Ziffer = Quadrant: 1 oben rechts, 2 oben links, 3 unten links, 4 unten rechts (aus Sicht des Patienten).",
      "Zweite Ziffer = Zahn von der Mitte aus: 1–2 Schneidezähne, 3 Eckzahn, 4–5 kleine Backenzähne, 6–7 große Backenzähne, 8 Weisheitszahn.",
      "Gesprochen: „Zahn drei-sechs“, nicht „sechsunddreißig“.",
    ],
  },
  {
    id: "medikamente",
    gruppe: "grundlagen",
    titel: "Medikamente und Dosierungen sagen",
    kurz: "Wirkstoff, Stärke und Einnahmeschema fehlerfrei aussprechen.",
    wozu:
      "In der Patientenvorstellung und im Arztbrief muss jede Dosierung stimmen – eine falsche Zahl zählt als Faktenfehler.",
    modus: "sprechen",
    sekunden: 45,
    kriterien: [
      "Wirkstoff richtig ausgesprochen",
      "Stärke mit Einheit (z. B. „zweieinhalb Milligramm“)",
      "Einnahmeschema verständlich (z. B. „1–0–1“ = morgens und abends je eine Tablette)",
      "ganzer Satz, z. B. „Der Patient nehme … ein“",
    ],
    tipps: [
      "„1–0–1“ sprechen Sie als „eins – null – eins“ oder „morgens und abends je eine Tablette“.",
      "„mg“ immer als „Milligramm“, „2,5“ als „zwei Komma fünf“.",
      "„bei Bedarf, maximal viermal täglich“ gehört zur Dosierung dazu.",
    ],
  },
  {
    id: "schmerzanamnese",
    gruppe: "anamnese",
    titel: "Schmerzanamnese erfragen",
    kurz: "Aus einem Satz des Patienten die richtigen Fragen ableiten.",
    wozu: "Die Schmerzanamnese ist der größte Block der Anamnese-Checkliste – fehlt ein Punkt, fehlen Punkte.",
    modus: "sprechen",
    sekunden: 75,
    kriterien: [
      "Lokalisation",
      "Beginn, Dauer und Verlauf",
      "Schmerzcharakter und Intensität",
      "Auslöser, Ausstrahlung, was lindert",
      "Begleitsymptome (Schwellung, Fieber, Mundöffnung, Schlucken)",
      "bisherige Schmerzmittel",
      "offene, höfliche Fragen in Laiensprache",
    ],
    tipps: [
      "„Wo genau tut es weh? Können Sie mir die Stelle zeigen?“",
      "„Seit wann haben Sie die Schmerzen? Sind sie stärker geworden?“",
      "„Wie fühlt sich der Schmerz an – eher pochend, stechend oder dumpf?“",
      "„Auf einer Skala von 0 bis 10: Wie stark sind die Schmerzen?“",
    ],
  },
  {
    id: "allgemeinanamnese",
    gruppe: "anamnese",
    titel: "Allgemeinanamnese vollständig",
    kurz: "Vorerkrankungen, Medikamente, Allergien, Noxen – nichts vergessen.",
    wozu:
      "Allergien, Blutverdünner und Vorerkrankungen sind in jeder Anamnese Pflicht und haben in der Bewertung hohes Gewicht.",
    modus: "sprechen",
    sekunden: 75,
    kriterien: [
      "Überleitung zur allgemeinen Gesundheit",
      "Vorerkrankungen (Herz, Blutdruck, Diabetes …)",
      "regelmäßige Medikamente, ausdrücklich Blutverdünner",
      "Allergien",
      "Rauchen und Alkohol",
      "letzter Zahnarztbesuch, frühere Beschwerden",
      "höflich und laienverständlich",
    ],
    tipps: [
      "„Jetzt habe ich noch ein paar allgemeine Fragen zu Ihrer Gesundheit.“",
      "„Nehmen Sie regelmäßig Medikamente ein, zum Beispiel Blutverdünner?“",
      "„Haben Sie Allergien, etwa gegen Medikamente wie Penicillin?“",
      "„Rauchen Sie? Wie viel Alkohol trinken Sie ungefähr?“",
    ],
  },
  {
    id: "roentgen",
    gruppe: "anamnese",
    titel: "Röntgenbild und Verdachtsdiagnose erklären",
    kurz: "Befund am OPG laienverständlich erklären und eine Verdachtsdiagnose nennen.",
    wozu: "Röntgenbefund und Verdachtsdiagnose sind eigene Prüfpunkte im Anamnesegespräch – und kommen am Ende unter Zeitdruck.",
    modus: "sprechen",
    sekunden: 90,
    kriterien: [
      "Hauptbefund am richtigen Zahn erklärt",
      "laienverständlich, Fachbegriffe übersetzt",
      "Verdachtsdiagnose genannt und begründet",
      "nächster Behandlungsschritt",
      "wichtiger Nebenbefund erwähnt",
    ],
    tipps: [
      "„Auf dem Röntgenbild sieht man, dass …“",
      "„Das bedeutet, dass …“ – nach jedem Fachbegriff eine einfache Erklärung.",
      "„Ich vermute, dass … Deshalb würde ich als Nächstes …“",
    ],
  },
  {
    id: "laienerklaerung",
    gruppe: "aufklaerung",
    titel: "Fachbegriff → Laienerklärung",
    kurz: "Einen Fachbegriff in ein, zwei einfachen Sätzen erklären.",
    wozu: "Nicht erklärte Fachbegriffe kosten im Patientengespräch Punkte im Bereich Pragmatik.",
    modus: "sprechen",
    sekunden: 40,
    kriterien: ["fachlich richtig", "einfache Alltagswörter, kurze Sätze", "kein neuer Fachbegriff in der Erklärung"],
    tipps: [
      "„Das bedeutet, dass …“ · „Damit ist gemeint, dass …“",
      "Bilder aus dem Alltag helfen: „Das Implantat ist wie eine künstliche Zahnwurzel.“",
    ],
  },
  {
    id: "risiken",
    gruppe: "aufklaerung",
    titel: "Spezielle Risiken erklären",
    kurz: "Die eingriffstypischen Risiken vollständig und beruhigend erklären.",
    wozu: "Jedes spezielle Risiko ist in der Aufklärung ein eigener Prüfpunkt.",
    modus: "sprechen",
    sekunden: 90,
    kriterien: [
      "alle speziellen Risiken genannt",
      "jedes laienverständlich erklärt",
      "Häufigkeit eingeordnet (selten, in Einzelfällen)",
      "beruhigender, sachlicher Ton",
    ],
    tipps: [
      "„Wie bei jedem Eingriff gibt es auch hier gewisse Risiken. Speziell bei diesem Eingriff …“",
      "„In seltenen Fällen kann …“ · „Das kommt nur sehr selten vor.“",
    ],
  },
  {
    id: "verhalten",
    gruppe: "aufklaerung",
    titel: "Verhalten vor und nach dem Eingriff",
    kurz: "Verhaltensregeln vollständig, geordnet und mit Begründung erklären.",
    wozu: "Prä- und postoperatives Vorgehen sind in der Aufklärung mehrere einzelne Prüfpunkte.",
    modus: "sprechen",
    sekunden: 90,
    kriterien: ["alle Regeln genannt", "sinnvolle Reihenfolge (vorher, direkt danach, die Tage danach)", "kurz begründet", "verständlich"],
    tipps: [
      "„Vor dem Eingriff …“ · „Solange die Betäubung wirkt, …“ · „In den ersten Tagen …“",
      "„Bitte verzichten Sie …, weil …“",
    ],
  },
  {
    id: "sorge",
    gruppe: "aufklaerung",
    titel: "Auf Sorgen und Fragen reagieren",
    kurz: "Der Patient unterbricht mit einer Sorge – empathisch und richtig antworten.",
    wozu: "Rückfragen kommen in jedem Gespräch. Die Antwort zählt doppelt: fachlich und im Umgang.",
    modus: "sprechen",
    sekunden: 60,
    kriterien: ["Sorge anerkennen", "fachlich richtige Antwort, passend zum Fall", "laienverständlich", "Verständnis rückversichern"],
    tipps: [
      "„Ich kann gut verstehen, dass Sie sich Sorgen machen.“",
      "„Das ist eine sehr gute Frage.“",
      "„Habe ich das verständlich erklärt? Haben Sie noch Fragen?“",
    ],
  },
  {
    id: "einstieg",
    gruppe: "vorstellung",
    titel: "Einstieg in die Vorstellung",
    kurz: "Kollegin ansprechen, Patient mit Name, Alter und Grund vorstellen.",
    wozu: "Der erste Satz setzt den Ton: kollegialer Einstieg und Patientendaten sind die ersten Prüfpunkte.",
    modus: "sprechen",
    sekunden: 40,
    kriterien: ["kollegiale Anrede und Anlass", "Name und Alter", "Verdachtsdiagnose bzw. Grund in Fachsprache", "ein, zwei klare Sätze"],
    tipps: [
      "„Ich würde Ihnen gerne einen Patienten vorstellen, den ich heute behandelt habe.“",
      "„Es handelt sich um Herrn …, … Jahre alt. Die Verdachtsdiagnose lautet …“",
    ],
  },
  {
    id: "konjunktiv-vortrag",
    gruppe: "vorstellung",
    titel: "Anamnese im Konjunktiv vortragen",
    kurz: "Angaben des Patienten mündlich im Konjunktiv I wiedergeben.",
    wozu: "Patientenaussagen gibt man in Vorstellung und Brief mit Distanz wieder – das zählt zur Textsorte.",
    modus: "sprechen",
    sekunden: 75,
    kriterien: [
      "Konjunktiv I (habe, sei, bestehe, nehme …)",
      "alle Angaben vollständig und richtig",
      "Fachsprache statt Umgangssprache",
      "flüssige Sätze mit Konnektoren",
    ],
    tipps: [
      "„Der Patient berichtet, er habe seit drei Tagen Schmerzen.“",
      "„Die Schmerzen seien pochend und strahlten ins Ohr aus.“",
      "haben → habe · sein → sei · bestehen → bestehe · können → könne",
    ],
  },
  {
    id: "fachsprache",
    gruppe: "vorstellung",
    titel: "Umgangssprache → Fachsprache",
    kurz: "Was der Patient sagt, fachsprachlich für die Kollegin formulieren.",
    wozu: "In Vorstellung und Arztbrief wird Umgangssprache in Fachsprache übertragen – ein eigener Prüfpunkt.",
    modus: "sprechen",
    sekunden: 45,
    kriterien: ["passende Fachbegriffe", "Inhalt vollständig", "ganzer, korrekter Satz"],
    tipps: [
      "„dicke Backe“ → extraorale Schwellung · „Zucker“ → Diabetes mellitus",
      "„kriegt den Mund nicht auf“ → eingeschränkte Mundöffnung (Kieferklemme)",
    ],
  },
  {
    id: "rueckfragen",
    gruppe: "vorstellung",
    titel: "Rückfragen der Kollegin beantworten",
    kurz: "Kurz, präzise und vollständig auf eine Nachfrage antworten.",
    wozu: "Die Kollegin fragt nach – die Antworten haben doppeltes Gewicht in der Checkliste.",
    modus: "sprechen",
    sekunden: 60,
    kriterien: ["beantwortet genau die Frage", "Fakten aus dem Fall vollständig und richtig", "Fachsprache", "knapp"],
    tipps: ["Erst die direkte Antwort, dann die Details.", "Zahlen und Zähne genau nennen."],
  },
  {
    id: "konjunktiv-schrift",
    gruppe: "arztbrief",
    titel: "Patientenaussagen schriftlich im Konjunktiv",
    kurz: "Was der Patient sagt, als Briefsätze in indirekter Rede schreiben.",
    wozu: "Der Konjunktiv ist im Arztbrief doppelt gewichtet – und Dialekt muss in Fachsprache übertragen werden.",
    modus: "schreiben",
    kriterien: ["Konjunktiv I für Patientenaussagen", "Fachsprache statt Dialekt", "alle Fakten richtig", "ganze Sätze"],
    tipps: [
      "„Der Patient berichtete, seit fünf Tagen unter Schmerzen zu leiden. Diese seien pochend.“",
      "Verneinungen: „Fieber wurde verneint.“",
    ],
  },
  {
    id: "stichpunkte",
    gruppe: "arztbrief",
    titel: "Stichpunkte → ganze Sätze",
    kurz: "Befunde und Therapie im Präteritum und Passiv ausformulieren.",
    wozu: "Die Maßnahmen stehen auf dem Blatt als Stichpunkte – im Brief müssen ganze Sätze daraus werden.",
    modus: "schreiben",
    kriterien: [
      "eigene Befunde und Therapie im Indikativ (Präteritum/Passiv)",
      "alle Stichpunkte übernommen, Zahlen und Zähne korrekt",
      "ganze, verbundene Sätze",
    ],
    tipps: [
      "„Extraoral zeigte sich eine druckdolente Schwellung der rechten Wange.“",
      "„In Lokalanästhesie wurde der Abszess inzidiert.“ · „Es wurde … verordnet.“",
      "Procedere: „Eine Kontrolle ist für morgen geplant.“",
    ],
  },
  {
    id: "briefrahmen",
    gruppe: "arztbrief",
    titel: "Briefrahmen: Anrede und Einleitung",
    kurz: "Anrede, Einleitungssatz und Grußformel sicher schreiben.",
    wozu: "Die Briefform ist ein Prüfpunkt – und ein guter Einstieg spart in den 22 Minuten Zeit.",
    modus: "schreiben",
    kriterien: ["kollegiale Anrede", "Einleitungssatz mit Name, Alter und Vorstellungsgrund", "Grußformel"],
    tipps: [
      "„Sehr geehrte Kolleginnen und Kollegen,“",
      "„wir berichten über unseren gemeinsamen Patienten Herrn …, … Jahre alt, der sich aufgrund von … in unserer Praxis vorstellte.“",
      "„Mit freundlichen kollegialen Grüßen“",
    ],
  },
];

export const DRILL_KATALOG: Record<DrillId, Drill> = Object.fromEntries(DRILLS.map((d) => [d.id, d])) as Record<
  DrillId,
  Drill
>;

export function istDrillId(v: unknown): v is DrillId {
  return typeof v === "string" && (DRILL_IDS as readonly string[]).includes(v);
}

export function drillsDerGruppe(g: DrillGruppe): Drill[] {
  return DRILLS.filter((d) => d.gruppe === g);
}

/** Aufgaben je Runde */
export const RUNDE_GROESSE = 5;
