import type { CaseInput, Roentgen } from "@/lib/cases/schema";
import { GESPRAECHSZEIT, checklisteAnamnese } from "./helpers";

const PATIENT_REGELN_ANAMNESE =
  "Du kommst als neuer Patient in die Praxis. Erzähle zuerst nur dein Hauptproblem und beantworte dann die Fragen des Zahnarztes.";

const AUFGABEN_ANAMNESE = {
  einleitung: "Führen Sie ein strukturiertes Anamnesegespräch durch:",
  punkte: [
    { text: "Erheben Sie die Beschwerden sowie die relevante medizinische Vorgeschichte." },
    { text: "Zur Diagnostik wurde ein Röntgenbild angefertigt. Erklären Sie dem Patienten den Befund verständlich." },
    { text: "Stellen Sie anschließend eine Verdachtsdiagnose und erklären Sie kurz die nächsten Behandlungsschritte." },
  ],
  schluss: "Gehen Sie auf Rückfragen ein.",
};

/** Kurzbeschreibung im Wortlaut des Übungstests. */
const kurz = (nachname: string) =>
  `Sie sind Zahnarzt/-ärztin in einer Praxis. Ein neuer Patient/eine neue Patientin kommt zu Ihnen. Führen Sie ein strukturiertes Anamnesegespräch durch und erklären Sie einen Röntgenbefund. Sie sprechen mit Herrn/Frau ${nachname}. Sie haben für die gesamte Situation maximal 11 Minuten Zeit.`;

/*
 * Röntgenbilder: echte, anonymisierte Aufnahmen.
 * - Panoramaaufnahmen aus dem DENTEX-Datensatz (MICCAI 2023), CC BY 4.0. Die Befunde je Zahn (FDI) sind dort von
 *   Fachleuten markiert; die Bilder wurden danach ausgesucht, dass sie zum Fall passen.
 * - Zahnfilm Parodontitis: Wikimedia Commons, CC BY-SA 4.0.
 * Ansicht wie üblich: rechte Patientenseite links im Bild.
 */
const DENTEX = {
  text: "DENTEX-Datensatz, Hamamci et al., MICCAI 2023",
  url: "https://doi.org/10.5281/zenodo.7812323",
  lizenz: "CC BY 4.0",
  lizenzUrl: "https://creativecommons.org/licenses/by/4.0/deed.de",
};

const opg = (datei: string, breite: number, hoehe: number, aenderungen = "verkleinert"): Roentgen => ({
  src: `/roentgen/${datei}.jpg`,
  art: "Orthopantomogramm (OPG)",
  breite,
  hoehe,
  quelle: { ...DENTEX, aenderungen },
});

export const perikoronitis38: CaseInput = {
  id: "anamnese-perikoronitis",
  version: 3,
  stationType: "anamnese",
  title: "Schmerzen hinten unten links",
  untertitel: "Neuer Patient mit Schwellung und eingeschränkter Mundöffnung",
  durationSeconds: GESPRAECHSZEIT,
  sheet: {
    kurzbeschreibung: kurz("Lehmann"),
    gespraechssituation: "Anamnesegespräch",
    gespraechspartner: "Herr T. Lehmann (Patient)",
    abschnitte: [
      { titel: "Patienteninformationen", eintraege: [{ label: "Name", wert: "T. Lehmann" }] },
      {
        titel: "Röntgenaufnahme (Orthopantomogramm) – Befund",
        eintraege: [
          {
            label: "Befund",
            wert: [
              "Zahn 38 teilretiniert und mesioanguliert, Krone unterhalb der Okklusionsebene",
              "sichelförmige Aufhellung distal der Krone 38 (erweiterter Follikelraum)",
              "Zahn 37 ohne Karies, keine Wurzelresorption",
              "Zahn 46 wurzelkanalbehandelt, ohne apikale Aufhellung",
            ],
          },
        ],
      },
    ],
    aufgabentext: AUFGABEN_ANAMNESE,
  },
  roentgen: opg("opg-perikoronitis-38", 2400, 1080),
  actorCard: {
    role: "patient",
    name: "Tobias Lehmann",
    voice: "Puck",
    sprechweise:
      "Junger Mann, 27, Elektriker, lockeres Alltagsdeutsch („echt“, „keine Ahnung“, „so 'n bisschen“). Die linke Wange ist dick und er kriegt den Mund kaum auf – deshalb spricht er gedämpft, nuschelig, mit wenig Kieferbewegung. Müde und etwas nervös; lacht kurz verlegen, wenn er zugibt, dass er drei Jahre nicht beim Zahnarzt war.",
    persona: `27 Jahre alt, Elektriker. Etwas nervös, weil er Zahnarztbesuche eher meidet. Freundlich, aber angeschlagen und müde, weil er schlecht geschlafen hat. ${PATIENT_REGELN_ANAMNESE}`,
    facts: [
      "Seit drei Tagen Schmerzen hinten unten links, ganz hinten im Kiefer.",
      "Der Schmerz ist dumpf und pochend und zieht manchmal bis ins linke Ohr.",
      "Seit gestern ist die Wange links etwas dick, das Zahnfleisch hinten fühlt sich geschwollen an.",
      "Den Mund kann er nicht mehr richtig weit öffnen, Schlucken tut auf der linken Seite weh.",
      "Gestern Abend hatte er 38,2 °C Fieber.",
      "Es schmeckt unangenehm im Mund, beim Kauen auf der linken Seite tut es weh.",
      "Er hat zweimal täglich Ibuprofen 400 mg genommen, das hilft nur kurz.",
      "Vor etwa einem Jahr hatte er an der gleichen Stelle schon einmal kurz Beschwerden, die von allein weggingen.",
      "Unten rechts hat er vor einigen Jahren eine Wurzelbehandlung bekommen, der Zahn macht keine Probleme.",
      "Vorerkrankungen: leichtes Asthma, nutzt bei Bedarf ein Spray (Salbutamol), zuletzt vor einigen Wochen.",
      "Allergie: gegen Penicillin, bekam als Kind einen Hautausschlag.",
      "Raucht seit 10 Jahren etwa 10 Zigaretten am Tag, Alkohol nur am Wochenende ein paar Bier.",
      "Letzter Zahnarztbesuch vor etwa drei Jahren.",
      "Keine Blutverdünner, keine weiteren Medikamente.",
    ],
    followUpQuestions: [
      "Ist das was Schlimmes? Muss der Zahn raus?",
      "Bekomme ich jetzt ein Antibiotikum? Ich vertrage doch kein Penicillin.",
      "Kann ich morgen arbeiten gehen?",
    ],
  },
  rubric: {
    checklist: checklisteAnamnese([
      { id: "begleit-fieber", label: "Fieber, Kieferklemme und Schluckbeschwerden erfragt", weight: 1 },
    ]),
    fachbegriffe: ["Perikoronitis", "Dentitio difficilis", "teilretiniert", "mesioanguliert", "Kieferklemme", "Orthopantomogramm", "Antibiose", "Inzision"],
  },
  vocabulary: [
    "Weisheitszahn", "Perikoronitis", "Dentitio difficilis", "Kieferklemme", "Ibuprofen", "Salbutamol", "Penicillin",
    "Penicillinallergie", "Clindamycin", "Röntgenbild", "Panoramaaufnahme", "Zahnfleischtasche", "Anamnese",
  ],
  beispiele: [
    {
      zu: "Röntgenbefund laienverständlich",
      saetze: [
        "Auf dem Röntgenbild sieht man, dass Ihr unterer linker Weisheitszahn nur teilweise durchgebrochen ist und schräg im Kiefer liegt.",
        "Hinter der Krone ist ein dunkler Saum zu sehen. Dort hat sich unter dem Zahnfleisch eine Tasche gebildet, in der sich Bakterien sammeln.",
        "Der Nachbarzahn ist gesund.",
      ],
    },
    {
      zu: "Verdachtsdiagnose und nächste Schritte",
      saetze: [
        "Ich vermute, dass sich das Zahnfleisch um Ihren Weisheitszahn entzündet hat, weil der Zahn nicht genug Platz hat.",
        "Heute reinigen und spülen wir die Zahnfleischtasche und lindern die Schmerzen. Wegen Ihrer Penicillinallergie bekämen Sie bei Bedarf ein anderes Antibiotikum.",
        "Wenn die Entzündung abgeklungen ist, sollte der Weisheitszahn entfernt werden, damit das nicht wiederkommt.",
      ],
    },
  ],
};

export const abszess46: CaseInput = {
  id: "anamnese-schwellung-46",
  version: 2,
  stationType: "anamnese",
  title: "Dicke Wange rechts",
  untertitel: "Neue Patientin mit Schwellung und Fieber",
  durationSeconds: GESPRAECHSZEIT,
  sheet: {
    kurzbeschreibung: kurz("Petrova"),
    gespraechssituation: "Anamnesegespräch",
    gespraechspartner: "Frau E. Petrova (Patientin)",
    abschnitte: [
      { titel: "Patienteninformationen", eintraege: [{ label: "Name", wert: "E. Petrova" }] },
      {
        titel: "Röntgenaufnahme (Orthopantomogramm) – Befund",
        eintraege: [
          {
            label: "Befund",
            wert: [
              "tiefe Karies an Zahn 46, bis in die Pulpa reichend",
              "periapikale Aufhellung an den Wurzeln von 46",
              "Nachbarzähne 45 und 47 unauffällig",
              "festsitzende Brücke im Unterkiefer-Frontzahnbereich",
            ],
          },
        ],
      },
    ],
    aufgabentext: AUFGABEN_ANAMNESE,
  },
  roentgen: opg("opg-karies-46", 2400, 1032),
  actorCard: {
    role: "patient",
    name: "Elena Petrova",
    voice: "Vindemiatrix",
    sprechweise:
      "Frau, 39, Verkäuferin in einer Bäckerei, stammt aus Russland und lebt seit 15 Jahren in Deutschland: spricht fließend, aber mit leichtem russischem Akzent und kleinen Fehlern bei Artikeln. Hat starke Schmerzen und kaum geschlafen – spricht leise, gequält, manchmal mit einem kleinen Stöhnen; die rechte Wange ist geschwollen, deshalb etwas undeutlich.",
    persona: `39 Jahre alt, Verkäuferin in einer Bäckerei. Hat große Schmerzen, ist erschöpft und macht sich Sorgen, weil die Wange so dick ist. ${PATIENT_REGELN_ANAMNESE}`,
    facts: [
      "Seit drei Tagen pochende Zahnschmerzen unten rechts, seit gestern ist die rechte Wange geschwollen.",
      "Die Schmerzen sind nachts besonders stark, Wärme macht es schlimmer, Kälte lindert etwas.",
      "Der Zahn fühlt sich beim Zubeißen 'zu hoch' an.",
      "Gestern Abend 38,4 °C Fieber, heute fühlt sie sich schlapp.",
      "Mundöffnung und Schlucken sind normal möglich, keine Atemnot.",
      "In dem Zahn ist seit einigen Monaten ein Loch, es ist ein Stück abgebrochen; sie war seitdem nicht beim Zahnarzt.",
      "Unten vorne hat sie seit fünf Jahren eine Brücke, nach einem Sturz mit dem Fahrrad.",
      "Sie hat Ibuprofen 400 mg genommen, zuletzt heute früh, es hilft nur ein paar Stunden.",
      "Vorerkrankung: Schilddrüsenunterfunktion, nimmt morgens L-Thyroxin 50 µg.",
      "Sie nimmt die Pille. Sie ist nicht schwanger.",
      "Keine Allergien bekannt.",
      "Sie raucht nicht, Alkohol nur selten.",
      "Letzter Zahnarztbesuch vor etwa zwei Jahren.",
    ],
    followUpQuestions: [
      "Muss ich jetzt ins Krankenhaus?",
      "Brauche ich ein Antibiotikum?",
      "Kann man den Zahn noch retten?",
    ],
  },
  rubric: {
    checklist: checklisteAnamnese([
      { id: "abszess-warnzeichen", label: "Fieber, Mundöffnung, Schlucken und Atmung (Warnzeichen) erfragt", weight: 2 },
      { id: "schwangerschaft", label: "Schwangerschaft vor dem Röntgen bzw. vor Medikamenten erfragt", weight: 1 },
    ]),
    fachbegriffe: ["Abszess", "dentogen", "apikale Parodontitis", "periapikal", "Pulpa", "Inzision", "Trepanation", "Orthopantomogramm"],
  },
  vocabulary: [
    "Abszess", "Schwellung", "Wange", "Ibuprofen", "L-Thyroxin", "Schilddrüsenunterfunktion", "Pille", "Fieber",
    "Röntgenbild", "Wurzelbehandlung", "Antibiotikum", "Brücke",
  ],
  beispiele: [
    {
      zu: "Röntgenbefund laienverständlich",
      saetze: [
        "Auf dem Röntgenbild sieht man an Ihrem Backenzahn unten rechts ein tiefes Loch, das bis zum Zahnnerv reicht.",
        "An den Wurzelspitzen ist ein dunkler Bereich zu sehen. Das zeigt, dass sich dort eine Entzündung im Knochen gebildet hat.",
      ],
    },
    {
      zu: "Verdachtsdiagnose und nächste Schritte",
      saetze: [
        "Ich vermute, dass sich vom Zahn ausgehend Eiter gebildet hat, ein sogenannter Abszess.",
        "Heute öffnen wir die Schwellung unter örtlicher Betäubung, damit der Eiter abfließen kann, und öffnen den Zahn, um ihn zu entlasten.",
        "Wenn möglich, versuchen wir den Zahn mit einer Wurzelbehandlung zu erhalten. Sollten Sie Atemnot oder Schluckbeschwerden bekommen, müssen Sie sofort ins Krankenhaus.",
      ],
    },
  ],
};

export const dentitio3828: CaseInput = {
  id: "anamnese-dentitio-38-28",
  version: 1,
  stationType: "anamnese",
  title: "Dentitio difficilis 38 und 28",
  untertitel: "Neuer Patient mit Druckschmerz hinten links",
  durationSeconds: GESPRAECHSZEIT,
  sheet: {
    kurzbeschreibung: kurz("Becker"),
    gespraechssituation: "Anamnesegespräch",
    gespraechspartner: "Herr J. Becker (Patient)",
    abschnitte: [
      { titel: "Patienteninformationen", eintraege: [{ label: "Name", wert: "J. Becker" }] },
      {
        titel: "Röntgenaufnahme (Orthopantomogramm) – Befund",
        eintraege: [
          {
            label: "Befund",
            wert: [
              "Zahn 38 vollständig retiniert, mesioanguliert im Knochen, Krone liegt an der distalen Wurzel von 37 an",
              "erweiterter Follikelraum um die Krone 38",
              "Zahn 28 retiniert, hochstehend im Oberkiefer (Tuber maxillae)",
              "18 und 48 nicht angelegt",
              "kleine kariöse Läsion an 47",
            ],
          },
        ],
      },
    ],
    aufgabentext: AUFGABEN_ANAMNESE,
  },
  roentgen: opg("opg-retiniert-38-28", 2400, 1058),
  actorCard: {
    role: "patient",
    name: "Jonas Becker",
    voice: "Achird",
    sprechweise:
      "Junger Mann, 24, Maschinenbaustudent, freundlich und etwas ungeduldig, weil bald Prüfungen sind. Spricht locker und schnell, Alltagsdeutsch („halt“, „irgendwie“, „voll“), leicht gedämpft, weil das Öffnen links unangenehm ist.",
    persona: `24 Jahre alt, studiert Maschinenbau. Hat in drei Wochen Prüfungen und möchte schnell wieder fit sein. ${PATIENT_REGELN_ANAMNESE}`,
    facts: [
      "Seit fünf Tagen dumpfer Druckschmerz ganz hinten unten links, der bis ins linke Ohr zieht.",
      "Das Zahnfleisch hinter dem letzten Backenzahn unten links ist leicht geschwollen und tut beim Kauen weh.",
      "Den Mund kann er etwas weniger weit öffnen als sonst, Schlucken geht normal.",
      "Kein Fieber, er hat gestern 37,2 °C gemessen.",
      "Oben links hinten spürt er manchmal ein Druckgefühl, das kommt und geht.",
      "Vor etwa einem Jahr hatte er schon einmal ähnliche Beschwerden, die nach ein paar Tagen weg waren.",
      "Er nimmt seit drei Tagen Ibuprofen 400 mg, zweimal täglich, das hilft ganz gut.",
      "Vorerkrankungen: keine. Er hat Heuschnupfen und nimmt im Frühjahr Cetirizin.",
      "Allergien gegen Medikamente: keine bekannt, nur Gräserpollen.",
      "Er raucht nicht, trinkt am Wochenende Alkohol, ab und zu Shisha mit Freunden.",
      "Letzter Zahnarztbesuch vor etwa zwei Jahren, da wurde nur Zahnstein entfernt.",
    ],
    followUpQuestions: [
      "Muss ich dafür ins Krankenhaus oder geht das hier in der Praxis?",
      "Wie lange bin ich danach außer Gefecht? Ich hab bald Prüfungen.",
      "Warum muss der obere auch raus? Der tut doch gar nicht richtig weh.",
    ],
  },
  rubric: {
    checklist: checklisteAnamnese([
      { id: "begleitsymptome-dd", label: "Mundöffnung, Schluckbeschwerden und Fieber erfragt", weight: 1 },
    ]),
    fachbegriffe: ["Dentitio difficilis", "retiniert", "mesioanguliert", "Follikelraum", "Osteotomie", "Unterkiefernerv", "Orthopantomogramm"],
  },
  vocabulary: [
    "Weisheitszahn", "Dentitio difficilis", "retiniert", "mesioanguliert", "Orthopantomogramm", "Ibuprofen", "Cetirizin",
    "Heuschnupfen", "Shisha", "Osteotomie", "Unterkiefernerv", "Lokalanästhesie",
  ],
  beispiele: [
    {
      zu: "Röntgenbefund laienverständlich",
      saetze: [
        "Auf dem Röntgenbild sieht man, dass Ihr unterer linker Weisheitszahn ganz im Knochen liegt und schräg gegen den Nachbarzahn drückt.",
        "Auch oben links liegt ein Weisheitszahn noch im Kiefer. Auf der rechten Seite sind keine Weisheitszähne angelegt.",
        "Am hintersten Backenzahn unten rechts ist ein kleines Loch zu sehen.",
      ],
    },
    {
      zu: "Verdachtsdiagnose und nächste Schritte",
      saetze: [
        "Ich vermute, dass Ihr Weisheitszahn keinen Platz zum Durchbrechen hat und deshalb das Zahnfleisch reizt. Das nennt man erschwerten Zahndurchbruch.",
        "Ich empfehle, die beiden linken Weisheitszähne in einem Termin unter örtlicher Betäubung zu entfernen. Vorher klären wir Sie über die Risiken auf, zum Beispiel über den Nerv im Unterkiefer.",
        "Das kleine Loch unten rechts versorgen wir mit einer Füllung.",
      ],
    },
  ],
};

export const karies25: CaseInput = {
  id: "anamnese-karies-25",
  version: 1,
  stationType: "anamnese",
  title: "Karies profunda 25 (Hashimoto)",
  untertitel: "Neue Patientin mit Zahnschmerzen oben links",
  durationSeconds: GESPRAECHSZEIT,
  sheet: {
    kurzbeschreibung: kurz("Wagner"),
    gespraechssituation: "Anamnesegespräch",
    gespraechspartner: "Frau S. Wagner (Patientin)",
    abschnitte: [
      { titel: "Patienteninformationen", eintraege: [{ label: "Name", wert: "S. Wagner" }] },
      {
        titel: "Röntgenaufnahme (Orthopantomogramm) – Befund",
        eintraege: [
          {
            label: "Befund",
            wert: [
              "tiefe Karies an Zahn 25, bis in Pulpanähe reichend",
              "keine periapikale Aufhellung an 25",
              "Zähne 18, 28, 38 und 48 retiniert; 38 mesioanguliert im Knochen",
              "36 wurzelkanalbehandelt, apikale Aufhellung an 36",
              "weitere kariöse Läsionen an 14, 16 und 35",
            ],
          },
        ],
      },
    ],
    aufgabentext: AUFGABEN_ANAMNESE,
  },
  roentgen: opg("opg-karies-25", 2400, 1122),
  actorCard: {
    role: "patient",
    name: "Sabine Wagner",
    voice: "Aoede",
    sprechweise:
      "Frau, 34, Grundschullehrerin, spricht klar und geordnet, ist es gewohnt, Dinge zu erklären. Müde, weil sie nachts wegen der Schmerzen aufgewacht ist, deshalb etwas gereizt und ungeduldig, bleibt aber höflich.",
    persona: `34 Jahre alt, Grundschullehrerin. Ist vor einem Jahr umgezogen und hat noch keinen festen Zahnarzt. ${PATIENT_REGELN_ANAMNESE}`,
    facts: [
      "Seit etwa einer Woche Zahnschmerzen oben links, sie kann den Zahn nicht genau zeigen.",
      "Am Anfang tat es nur kurz bei Kaltem und Süßem weh. Seit zwei Tagen hält der Schmerz nach kaltem Trinken mehrere Minuten an.",
      "Letzte Nacht ist sie von pochenden Schmerzen aufgewacht, Wärme macht es schlimmer.",
      "Der Schmerz zieht bis in die linke Schläfe und ins Ohr.",
      "Keine Schwellung, kein Fieber.",
      "Sie nimmt bei Bedarf Ibuprofen 400 mg, zuletzt heute Morgen, das hilft für ein paar Stunden.",
      "Vorerkrankung: Hashimoto-Thyreoiditis seit sechs Jahren, nimmt morgens nüchtern L-Thyroxin 75 µg. Die Werte waren beim letzten Check beim Hausarzt in Ordnung.",
      "Allergie: gegen Latex, sie bekommt von Latexhandschuhen Hautausschlag.",
      "Sie verhütet mit einer Kupferspirale und ist nicht schwanger.",
      "Sie raucht nicht, trinkt gelegentlich ein Glas Wein.",
      "Letzter Zahnarztbesuch vor etwa drei Jahren, vor dem Umzug.",
      "Von ihren Weisheitszähnen weiß sie nichts, die haben nie wehgetan.",
      "Unten links hat sie vor Jahren eine Wurzelbehandlung bekommen, der Zahn macht keine Beschwerden.",
    ],
    followUpQuestions: [
      "Kann man den Zahn retten oder muss er raus?",
      "Ist die Behandlung mit meiner Schilddrüse ein Problem?",
      "Und die Weisheitszähne – müssen die jetzt auch alle raus?",
    ],
  },
  rubric: {
    checklist: checklisteAnamnese([
      { id: "pulpitis-zeichen", label: "Reiz- und Nachtschmerz (Dauer nach Kältereiz) erfragt", weight: 1 },
      { id: "schilddruese", label: "Hashimoto-Thyreoiditis und L-Thyroxin genau erfragt", weight: 1 },
    ]),
    fachbegriffe: ["Karies profunda", "Pulpitis", "irreversibel", "Wurzelkanalbehandlung", "Pulpa", "retiniert", "Hashimoto-Thyreoiditis", "Kofferdam"],
  },
  vocabulary: [
    "Karies", "Pulpitis", "Wurzelkanalbehandlung", "Hashimoto", "Thyreoiditis", "L-Thyroxin", "Latexallergie",
    "Kupferspirale", "Ibuprofen", "Weisheitszähne", "retiniert", "Kofferdam", "Orthopantomogramm",
  ],
  beispiele: [
    {
      zu: "Röntgenbefund laienverständlich",
      saetze: [
        "Auf dem Röntgenbild sieht man an Ihrem zweiten kleinen Backenzahn oben links ein tiefes Loch, das schon sehr nah am Zahnnerv liegt.",
        "An der Wurzelspitze ist noch keine Entzündung im Knochen zu sehen.",
        "Außerdem liegen alle vier Weisheitszähne noch im Kiefer, und an einigen anderen Zähnen sind kleinere Löcher zu sehen.",
      ],
    },
    {
      zu: "Verdachtsdiagnose und nächste Schritte",
      saetze: [
        "Ihre Beschwerden sprechen dafür, dass der Zahnnerv dauerhaft entzündet ist. Er kann sich nicht mehr erholen.",
        "Ich empfehle eine Wurzelkanalbehandlung. Dabei entfernen wir den entzündeten Nerv, reinigen die Kanäle und füllen sie. So können wir den Zahn erhalten.",
        "Wegen Ihrer Latexallergie arbeiten wir mit latexfreien Handschuhen und latexfreiem Material. Ihre gut eingestellte Schilddrüse ist für die Behandlung kein Problem.",
      ],
    },
  ],
};

export const dentitio38Elongation28: CaseInput = {
  id: "anamnese-dentitio-38-elongation-28",
  version: 1,
  stationType: "anamnese",
  title: "Dentitio difficilis 38, 27 fehlt, 28 elongiert",
  untertitel: "Neuer Patient mit Zahnfleischschwellung hinten links",
  durationSeconds: GESPRAECHSZEIT,
  sheet: {
    kurzbeschreibung: kurz("Krüger"),
    gespraechssituation: "Anamnesegespräch",
    gespraechspartner: "Herr S. Krüger (Patient)",
    abschnitte: [
      { titel: "Patienteninformationen", eintraege: [{ label: "Name", wert: "S. Krüger" }] },
      {
        titel: "Röntgenaufnahme (Orthopantomogramm) – Befund",
        eintraege: [
          {
            label: "Befund",
            wert: [
              "Zahn 38 teilretiniert, nach mesial gekippt, distal von 37",
              "Zahn 27 fehlt; Zahn 28 ohne Gegenzahn elongiert (nach unten gewandert), Wurzeloberfläche teilweise freiliegend",
              "Zähne 36 und 46 fehlen, 37 nach mesial gekippt",
              "kein Hinweis auf eine Zyste",
            ],
          },
        ],
      },
    ],
    aufgabentext: AUFGABEN_ANAMNESE,
  },
  roentgen: opg("opg-38-elongation-28", 2400, 1091),
  actorCard: {
    role: "patient",
    name: "Stefan Krüger",
    voice: "Charon",
    sprechweise:
      "Mann, 41, Lkw-Fahrer aus Niedersachsen, ruhige, etwas tiefe Stimme, wortkarg und direkt („joa“, „passt schon“). Spricht etwas undeutlich, weil das Zahnfleisch hinten links geschwollen ist. Will eigentlich schnell wieder auf die Straße.",
    persona: `41 Jahre alt, Fernfahrer, oft die ganze Woche unterwegs. Geht nur zum Zahnarzt, wenn es wehtut. ${PATIENT_REGELN_ANAMNESE}`,
    facts: [
      "Seit einer Woche Schmerzen ganz hinten unten links, das Zahnfleisch hinter dem letzten Zahn ist geschwollen.",
      "Beim Zubeißen drückt oben links der hinterste Zahn auf das geschwollene Zahnfleisch unten, das blutet dann.",
      "Es riecht und schmeckt unangenehm aus dem Mund.",
      "Er kann den Mund etwas weniger weit öffnen, Schlucken geht.",
      "Kein Fieber.",
      "Oben links wurde vor etwa fünf Jahren ein Backenzahn gezogen. Seitdem kommt ihm der Zahn dahinter 'länger' vor, er ist am Zahnhals empfindlich bei Kaltem.",
      "Unten links und unten rechts fehlen schon lange je ein Backenzahn, die wurden vor Jahren gezogen.",
      "Er nimmt bei Bedarf Ibuprofen 600 mg, zuletzt gestern Abend.",
      "Vorerkrankung: Bluthochdruck, nimmt morgens Amlodipin 5 mg. Wegen Sodbrennen nimmt er Pantoprazol 20 mg.",
      "Allergien: keine bekannt.",
      "Er raucht etwa 20 Zigaretten am Tag, abends trinkt er ein bis zwei Bier.",
      "Letzter Zahnarztbesuch vor etwa vier Jahren.",
    ],
    followUpQuestions: [
      "Warum soll der obere Zahn raus? Der ist doch gesund.",
      "Kann ich danach gleich wieder Lkw fahren?",
      "Und was passiert mit den ganzen Lücken?",
    ],
  },
  rubric: {
    checklist: checklisteAnamnese([
      { id: "zahnverlust", label: "Frühere Zahnentfernungen und Lücken erfragt", weight: 1 },
    ]),
    fachbegriffe: ["Dentitio difficilis", "Perikoronitis", "teilretiniert", "Elongation", "Antagonist", "freiliegende Wurzeloberfläche", "Orthopantomogramm"],
  },
  vocabulary: [
    "Weisheitszahn", "Dentitio difficilis", "Perikoronitis", "Elongation", "elongiert", "Antagonist", "Amlodipin",
    "Pantoprazol", "Ibuprofen", "Bluthochdruck", "Chlorhexidin", "Brücke", "Implantat",
  ],
  beispiele: [
    {
      zu: "Röntgenbefund laienverständlich",
      saetze: [
        "Auf dem Röntgenbild sieht man, dass Ihr unterer linker Weisheitszahn nur zum Teil durchgebrochen ist und schräg nach vorne gekippt ist.",
        "Oben links fehlt ein Backenzahn. Der Weisheitszahn dahinter hat keinen Gegenspieler mehr und ist deshalb nach unten gewachsen. Ein Teil seiner Wurzel liegt frei.",
        "Unten fehlen auf beiden Seiten je ein Backenzahn, die Nachbarzähne sind in die Lücken gekippt.",
      ],
    },
    {
      zu: "Verdachtsdiagnose und nächste Schritte",
      saetze: [
        "Ich vermute einen erschwerten Durchbruch des unteren Weisheitszahns mit einer Entzündung des Zahnfleisches darum.",
        "Heute reinigen und spülen wir die Zahnfleischtasche, dazu bekommen Sie eine Mundspüllösung.",
        "Wenn die Entzündung abgeklungen ist, sollten beide linken Weisheitszähne entfernt werden. Der obere drückt auf das Zahnfleisch und ist schwer sauber zu halten. Danach besprechen wir, wie wir die Lücken versorgen.",
      ],
    },
  ],
};

export const fraktur16: CaseInput = {
  id: "anamnese-fraktur-16",
  version: 1,
  stationType: "anamnese",
  title: "Sensitivität, abgebrochener Zahn 16",
  untertitel: "Neue Patientin mit abgebrochenem Backenzahn",
  durationSeconds: GESPRAECHSZEIT,
  sheet: {
    kurzbeschreibung: kurz("Schmitt"),
    gespraechssituation: "Anamnesegespräch",
    gespraechspartner: "Frau H. Schmitt (Patientin)",
    abschnitte: [
      { titel: "Patienteninformationen", eintraege: [{ label: "Name", wert: "H. Schmitt" }] },
      {
        titel: "Röntgenaufnahme (Orthopantomogramm) – Befund",
        eintraege: [
          {
            label: "Befund",
            wert: [
              "Zahn 16: Krone weitgehend zerstört, Fraktur und Karies bis unter den Knochenrand, nicht erhaltungswürdig",
              "Zähne 17 und 18 fehlen",
              "festsitzende Brücken im Oberkiefer rechts und links, Pfeilerzähne teilweise wurzelkanalbehandelt",
              "Unterkiefer: Seitenzähne beidseits fehlend (Freiendsituation), Restbezahnung im Front- und Prämolarenbereich",
            ],
          },
        ],
      },
    ],
    aufgabentext: AUFGABEN_ANAMNESE,
  },
  roentgen: opg("opg-fraktur-16", 2400, 1120),
  actorCard: {
    role: "patient",
    name: "Helga Schmitt",
    voice: "Gacrux",
    sprechweise:
      "Frau, 71, pensionierte Bankkauffrau, gepflegtes Hochdeutsch, freundlich und etwas förmlich. Spricht ruhig und überlegt, manchmal ausführlich; ist besorgt, weil sie mit der rechten Seite nicht mehr kauen kann.",
    persona: `71 Jahre alt, Rentnerin, lebt mit ihrem Mann. Legt Wert auf ordentliche Zähne und ärgert sich über den abgebrochenen Zahn. ${PATIENT_REGELN_ANAMNESE}`,
    facts: [
      "Gestern Abend ist ihr beim Essen eines Brötchens oben rechts hinten ein großes Stück vom Zahn abgebrochen, die ganze Krone ist weg.",
      "Die scharfe Kante kratzt an der Zunge. Starke Schmerzen hat sie nicht.",
      "Der Zahn war schon seit einigen Wochen empfindlich auf Kaltes und Süßes.",
      "Auch unten vorne sind die Zahnhälse beim Zähneputzen und bei kaltem Wasser empfindlich.",
      "Keine Schwellung, kein Fieber.",
      "Unten fehlen ihr hinten auf beiden Seiten die Backenzähne. Ihre alte herausnehmbare Prothese drückte, deshalb liegt sie seit Jahren in der Schublade.",
      "Kauen kann sie nur noch schlecht, jetzt auf der rechten Seite gar nicht mehr.",
      "Vorerkrankungen: Bluthochdruck, nimmt Ramipril 5 mg morgens. Vorhofflimmern, nimmt dafür das Blutverdünnungsmittel Apixaban (Eliquis) 5 mg morgens und abends.",
      "Allergie: Pflaster, davon bekommt sie gerötete Haut.",
      "Sie raucht nicht und trinkt keinen Alkohol.",
      "Letzter Zahnarztbesuch vor etwa anderthalb Jahren zur Kontrolle.",
    ],
    followUpQuestions: [
      "Kann man den Zahn nicht einfach wieder ankleben?",
      "Muss ich mein Blutverdünnungsmittel dafür absetzen?",
      "Was für einen Zahnersatz bekomme ich dann – und was kostet das ungefähr?",
    ],
  },
  rubric: {
    checklist: checklisteAnamnese([
      { id: "blutverduenner", label: "Blutverdünner (Apixaban) genau erfragt und für die Extraktion berücksichtigt", weight: 2 },
      { id: "zahnersatz", label: "Bisherigen Zahnersatz und Kaufunktion erfragt", weight: 1 },
    ]),
    fachbegriffe: ["Kronenfraktur", "nicht erhaltungswürdig", "Extraktion", "Antikoagulation", "Dentinhypersensibilität", "Freiendsituation", "Teilprothese"],
  },
  vocabulary: [
    "Kronenfraktur", "Extraktion", "Apixaban", "Eliquis", "Vorhofflimmern", "Ramipril", "Blutverdünner", "Zahnersatz",
    "Teilprothese", "Brücke", "Implantat", "Fluoridlack", "Zahnhälse",
  ],
  beispiele: [
    {
      zu: "Röntgenbefund laienverständlich",
      saetze: [
        "Auf dem Röntgenbild sieht man, dass von Ihrem ersten großen Backenzahn oben rechts fast die ganze Krone fehlt. Der Bruch und die Karies reichen bis unter den Knochen.",
        "Oben haben Sie rechts und links Brücken. Unten fehlen auf beiden Seiten die Backenzähne.",
      ],
    },
    {
      zu: "Verdachtsdiagnose und nächste Schritte",
      saetze: [
        "Leider kann man den Zahn nicht mehr erhalten, er sollte gezogen werden.",
        "Wegen Ihres Blutverdünners sprechen wir vorher mit Ihrem Hausarzt oder Kardiologen. Bitte setzen Sie das Medikament nicht selbst ab. Wir sorgen nach dem Ziehen gut für die Blutstillung.",
        "Die empfindlichen Zahnhälse behandeln wir mit einem Fluoridlack. Danach planen wir gemeinsam einen neuen Zahnersatz, damit Sie wieder gut kauen können.",
      ],
    },
  ],
};

export const bruxismus36: CaseInput = {
  id: "anamnese-bruxismus",
  version: 1,
  stationType: "anamnese",
  title: "Bruxismus, insuffiziente Wurzelfüllung 36",
  untertitel: "Neuer Patient mit Kieferschmerzen am Morgen",
  durationSeconds: GESPRAECHSZEIT,
  sheet: {
    kurzbeschreibung: kurz("Weber"),
    gespraechssituation: "Anamnesegespräch",
    gespraechspartner: "Herr F. Weber (Patient)",
    abschnitte: [
      { titel: "Patienteninformationen", eintraege: [{ label: "Name", wert: "F. Weber" }] },
      {
        titel: "Röntgenaufnahme (Orthopantomogramm) – Befund",
        eintraege: [
          {
            label: "Befund",
            wert: [
              "Zahn 36 mit Krone versorgt und wurzelkanalbehandelt; Wurzelfüllungen zu kurz und nicht randständig (insuffizient)",
              "apikale Aufhellung an 36",
              "Zahn 46 fehlt, 47 in die Lücke nach mesial gekippt",
              "Kiefergelenke ohne grobe Auffälligkeiten",
            ],
          },
        ],
      },
    ],
    aufgabentext: AUFGABEN_ANAMNESE,
  },
  roentgen: opg("opg-wurzelfuellung-36", 2400, 1257),
  actorCard: {
    role: "patient",
    name: "Florian Weber",
    voice: "Iapetus",
    sprechweise:
      "Mann, 45, IT-Projektleiter, spricht schnell und sachlich, etwas angespannt und gestresst, reibt sich zwischendurch hörbar seufzend den Kiefer. Benutzt gern Wörter aus dem Büroalltag („Deadline“, „Meeting“).",
    persona: `45 Jahre alt, leitet ein großes IT-Projekt und steht seit Monaten unter Druck. Will wissen, was los ist, und erwartet klare Antworten. ${PATIENT_REGELN_ANAMNESE}`,
    facts: [
      "Seit etwa zwei Monaten ist sein Kiefer morgens verspannt, die Muskeln an Wangen und Schläfen tun beidseits weh.",
      "Morgens hat er oft Kopfschmerzen, die im Laufe des Vormittags besser werden.",
      "Seine Frau hört nachts, dass er mit den Zähnen knirscht.",
      "Bei der Arbeit am Bildschirm merkt er manchmal, dass er die Zähne fest aufeinanderpresst.",
      "Er hat zurzeit viel Stress im Job, ein großes Projekt muss bald fertig werden.",
      "Das linke Kiefergelenk knackt manchmal beim Öffnen, die Mundöffnung ist aber normal.",
      "Unten links hat er beim festen Zubeißen manchmal ein dumpfes Gefühl. Der Zahn wurde vor etwa acht Jahren wurzelbehandelt und bekam eine Krone.",
      "Keine Schwellung, kein Fieber.",
      "Unten rechts wurde ihm als Student ein Backenzahn gezogen, die Lücke wurde nie versorgt.",
      "Gegen die Kopfschmerzen nimmt er ab und zu Paracetamol 500 mg.",
      "Vorerkrankungen: Rückenschmerzen, dafür macht er Physiotherapie. Keine Dauermedikamente.",
      "Allergie: gegen Metamizol (Novalgin), davon bekam er Hautausschlag.",
      "Er hat vor fünf Jahren mit dem Rauchen aufgehört, trinkt fünf Tassen Kaffee am Tag und am Wochenende etwas Alkohol.",
      "Letzter Zahnarztbesuch vor etwa einem Jahr zur Kontrolle.",
    ],
    followUpQuestions: [
      "Kann man das Knirschen nicht einfach abstellen?",
      "Muss ich die Schiene jetzt für immer tragen?",
      "Und was ist mit dem Zahn unten links?",
    ],
  },
  rubric: {
    checklist: checklisteAnamnese([
      { id: "parafunktion", label: "Knirschen/Pressen, Stress und Kiefergelenkbeschwerden erfragt", weight: 2 },
    ]),
    fachbegriffe: ["Bruxismus", "Aufbissschiene", "Kaumuskulatur", "Kiefergelenk", "insuffiziente Wurzelfüllung", "apikale Parodontitis", "Revision"],
  },
  vocabulary: [
    "Bruxismus", "Knirschen", "Pressen", "Aufbissschiene", "Kaumuskulatur", "Kiefergelenk", "Paracetamol",
    "Metamizol", "Novalgin", "Wurzelfüllung", "Revision", "Physiotherapie", "Orthopantomogramm",
  ],
  beispiele: [
    {
      zu: "Röntgenbefund laienverständlich",
      saetze: [
        "Auf dem Röntgenbild sieht man an Ihrem Backenzahn unten links die Krone und die alte Wurzelfüllung. Die Füllung reicht nicht bis zur Wurzelspitze.",
        "An der Wurzelspitze ist ein dunkler Bereich zu sehen. Das deutet auf eine leichte, chronische Entzündung im Knochen hin.",
        "Die Kiefergelenke sehen auf dem Bild unauffällig aus.",
      ],
    },
    {
      zu: "Verdachtsdiagnose und nächste Schritte",
      saetze: [
        "Ihre Beschwerden sprechen dafür, dass Sie nachts mit den Zähnen knirschen und tagsüber pressen. Das nennt man Bruxismus. Dadurch sind Ihre Kaumuskeln überlastet.",
        "Ich empfehle eine Aufbissschiene aus Kunststoff, die Sie nachts tragen. Sie schützt die Zähne und entlastet Muskeln und Kiefergelenke. Auch Entspannung und Stressabbau helfen.",
        "Die alte Wurzelfüllung unten links sollten wir erneuern. Das nennt man Revision.",
      ],
    },
  ],
};

export const apikal25: CaseInput = {
  id: "anamnese-apikale-parodontitis-25",
  version: 1,
  stationType: "anamnese",
  title: "Apikale Parodontitis 25 nach Wurzelbehandlung",
  untertitel: "Neue Patientin mit Aufbissschmerz oben links",
  durationSeconds: GESPRAECHSZEIT,
  sheet: {
    kurzbeschreibung: kurz("Demir"),
    gespraechssituation: "Anamnesegespräch",
    gespraechspartner: "Frau A. Demir (Patientin)",
    abschnitte: [
      { titel: "Patienteninformationen", eintraege: [{ label: "Name", wert: "A. Demir" }] },
      {
        titel: "Röntgenaufnahme (Orthopantomogramm) – Befund",
        eintraege: [
          {
            label: "Befund",
            wert: [
              "Zahn 25: Zustand nach Wurzelkanalbehandlung, Krone tief zerstört (Wurzelrest), Wurzelfüllung unvollständig",
              "ausgedehnte apikale Aufhellung an 25",
              "Zahn 48 horizontal verlagert und retiniert; 47 fehlt",
              "Zahn 38 teilretiniert; tiefe Karies distal an 37",
            ],
          },
        ],
      },
    ],
    aufgabentext: AUFGABEN_ANAMNESE,
  },
  roentgen: opg("opg-apikal-25", 2400, 1302, "verkleinert, Rand mit Beschriftung entfernt, horizontal gespiegelt"),
  actorCard: {
    role: "patient",
    name: "Ayşe Demir",
    voice: "Sulafat",
    sprechweise:
      "Frau, 52, Schneiderin mit eigener Änderungsschneiderei, kam vor 30 Jahren aus der Türkei nach Deutschland. Spricht flüssig mit leichtem türkischem Akzent, warmherzig und gesprächig, erzählt gern etwas mehr als gefragt.",
    persona: `52 Jahre alt, führt eine kleine Änderungsschneiderei. Ist enttäuscht, dass der wurzelbehandelte Zahn wieder Ärger macht. ${PATIENT_REGELN_ANAMNESE}`,
    facts: [
      "Seit vier Tagen Schmerzen oben links, der Zahn fühlt sich 'zu lang' an und Aufbeißen tut sehr weh.",
      "Über dem Zahn ist das Zahnfleisch geschwollen. Da ist ein kleiner 'Pickel', aus dem manchmal etwas schlecht Schmeckendes kommt.",
      "Der Zahn wurde vor etwa sechs Jahren wurzelbehandelt. Später ist ein großes Stück abgebrochen, eine Krone wurde nie gemacht.",
      "Kein Fieber, die Wange ist nicht dick.",
      "Ibuprofen 400 mg hilft gut, sie nimmt es seit drei Tagen zwei- bis dreimal täglich.",
      "Vorerkrankung: Diabetes Typ 2 seit vier Jahren, nimmt Metformin 1000 mg morgens und abends. Der Hausarzt sagt, der Langzeitzucker (HbA1c) ist mit 7,2 'ganz gut'.",
      "Allergie: gegen Jod, sie bekam einmal Ausschlag nach einem Desinfektionsmittel.",
      "Sie raucht nicht und trinkt keinen Alkohol.",
      "Letzter Zahnarztbesuch vor etwa zwei Jahren.",
      "Die unteren Weisheitszähne haben nie wehgetan. Ein Zahnarzt in der Türkei hat ihr gesagt, dass sie schief liegen.",
    ],
    followUpQuestions: [
      "Warum muss der Zahn raus? Der war doch schon wurzelbehandelt!",
      "Heilt das mit meinem Zucker überhaupt gut?",
      "Was kommt dann in die Lücke?",
    ],
  },
  rubric: {
    checklist: checklisteAnamnese([
      { id: "vorbehandlung", label: "Frühere Wurzelbehandlung und Verlauf am Zahn erfragt", weight: 1 },
      { id: "diabetes", label: "Diabetes und Einstellung (HbA1c) erfragt", weight: 1 },
    ]),
    fachbegriffe: ["apikale Parodontitis", "Fistel", "Wurzelrest", "nicht erhaltungswürdig", "Extraktion", "retiniert", "Diabetes mellitus"],
  },
  vocabulary: [
    "apikale Parodontitis", "Fistel", "Wurzelrest", "Wurzelbehandlung", "Extraktion", "Metformin", "Diabetes",
    "HbA1c", "Langzeitzucker", "Jodallergie", "Ibuprofen", "Implantat", "Brücke", "Weisheitszähne",
  ],
  beispiele: [
    {
      zu: "Röntgenbefund laienverständlich",
      saetze: [
        "Auf dem Röntgenbild sieht man, dass von Ihrem wurzelbehandelten Zahn oben links nur noch die Wurzel übrig ist. Die alte Wurzelfüllung reicht nicht bis zur Spitze.",
        "An der Wurzelspitze ist ein größerer dunkler Bereich. Dort hat sich eine Entzündung im Knochen gebildet.",
        "Außerdem liegen die beiden unteren Weisheitszähne schief im Kiefer, und am Nachbarzahn des linken Weisheitszahns ist ein tiefes Loch.",
      ],
    },
    {
      zu: "Verdachtsdiagnose und nächste Schritte",
      saetze: [
        "Ich vermute eine chronische Entzündung an der Wurzelspitze, die sich über einen kleinen Kanal im Zahnfleisch entleert. Das nennt man Fistel.",
        "Der Zahn kann leider nicht mehr erhalten werden, weil zu wenig Zahn übrig ist. Wir entfernen ihn unter örtlicher Betäubung und reinigen die entzündete Stelle.",
        "Bei gut eingestelltem Diabetes heilt die Wunde in der Regel gut, wir kontrollieren sie trotzdem engmaschig. Später besprechen wir, ob ein Implantat oder eine Brücke die Lücke schließen soll.",
      ],
    },
  ],
};

export const zahnfleischbluten: CaseInput = {
  id: "anamnese-zahnfleischbluten",
  version: 1,
  stationType: "anamnese",
  title: "Zahnfleischbluten, Parodontitis",
  untertitel: "Neuer Patient mit Zahnfleischbluten und lockeren Zähnen",
  durationSeconds: GESPRAECHSZEIT,
  sheet: {
    kurzbeschreibung: kurz("Neumann"),
    gespraechssituation: "Anamnesegespräch",
    gespraechspartner: "Herr K. Neumann (Patient)",
    abschnitte: [
      { titel: "Patienteninformationen", eintraege: [{ label: "Name", wert: "K. Neumann" }] },
      {
        titel: "Röntgenaufnahme (Einzelzahnaufnahme Unterkiefer) – Befund",
        eintraege: [
          {
            label: "Befund",
            wert: [
              "ausgeprägter horizontaler und vertikaler Knochenabbau, an einzelnen Zähnen bis ins apikale Wurzeldrittel",
              "subgingivale Konkremente an den Wurzeloberflächen",
              "kariöse Läsion an einer Zahnkrone",
            ],
          },
        ],
      },
    ],
    aufgabentext: AUFGABEN_ANAMNESE,
  },
  roentgen: {
    src: "/roentgen/zahnfilm-knochenabbau.jpg",
    art: "Einzelzahnaufnahme",
    breite: 668,
    hoehe: 1000,
    quelle: {
      text: "Shaimaa Abdellatif, Wikimedia Commons",
      url: "https://commons.wikimedia.org/wiki/File:Bone_loss_in_periapical_xray.jpg",
      lizenz: "CC BY-SA 4.0",
      lizenzUrl: "https://creativecommons.org/licenses/by-sa/4.0/deed.de",
    },
  },
  actorCard: {
    role: "patient",
    name: "Klaus Neumann",
    voice: "Algenib",
    sprechweise:
      "Mann, 58, Hausmeister, raue, etwas kratzige Raucherstimme, räuspert sich ab und zu. Spricht bodenständig und direkt, ein bisschen verlegen, weil ihm der Mundgeruch peinlich ist.",
    persona: `58 Jahre alt, Hausmeister in einer Wohnanlage. Kommt, weil seine Frau ihn wegen Mundgeruch und Zahnfleischbluten geschickt hat. ${PATIENT_REGELN_ANAMNESE}`,
    facts: [
      "Seit einigen Monaten blutet sein Zahnfleisch beim Zähneputzen und beim Abbeißen, zum Beispiel von einem Apfel.",
      "Seit ein paar Wochen merkt er, dass unten vorne Zähne wackeln und die Lücken zwischen den Zähnen größer werden.",
      "Essensreste bleiben zwischen den Zähnen hängen. Seine Frau beschwert sich über Mundgeruch.",
      "Starke Schmerzen hat er nicht, das Zahnfleisch ist manchmal geschwollen und gerötet.",
      "Er putzt einmal am Tag mit einer Handzahnbürste, Zahnseide benutzt er nicht.",
      "Er raucht seit 40 Jahren etwa zwei Schachteln, also 40 Zigaretten, am Tag.",
      "Vorerkrankungen: Diabetes Typ 2, nimmt Metformin 500 mg morgens und abends; der Zucker ist 'nicht so gut eingestellt'. Bluthochdruck, nimmt Candesartan 8 mg.",
      "Nach einem Herzkatheter mit Stent vor drei Jahren nimmt er täglich ASS 100 mg.",
      "Allergien: keine bekannt.",
      "Abends trinkt er zwei bis drei Bier.",
      "Letzter Zahnarztbesuch vor etwa fünf Jahren.",
      "Sein Vater hatte 'Parodontose' und trug mit 50 schon ein Gebiss.",
    ],
    followUpQuestions: [
      "Verliere ich jetzt alle meine Zähne?",
      "Muss ich wirklich mit dem Rauchen aufhören?",
      "Zahlt das die Krankenkasse?",
    ],
  },
  rubric: {
    checklist: checklisteAnamnese([
      { id: "parodontitis-risiko", label: "Rauchen, Diabetes und Familienanamnese als Risikofaktoren erfragt", weight: 2 },
      { id: "mundhygiene", label: "Mundhygienegewohnheiten erfragt", weight: 1 },
    ]),
    fachbegriffe: ["Parodontitis", "Knochenabbau", "Konkremente", "Zahnfleischtasche", "Parodontalbehandlung", "Zahnlockerung", "Einzelzahnaufnahme"],
  },
  vocabulary: [
    "Parodontitis", "Parodontose", "Zahnfleischbluten", "Knochenabbau", "Konkremente", "Zahnstein", "Zahnfleischtasche",
    "Metformin", "Candesartan", "ASS", "Stent", "Diabetes", "Zahnseide", "Zahnreinigung",
  ],
  beispiele: [
    {
      zu: "Röntgenbefund laienverständlich",
      saetze: [
        "Auf dem Röntgenbild sieht man, dass sich der Knochen um Ihre Zähne stark zurückgebildet hat. An manchen Zähnen hält nur noch das untere Drittel der Wurzel im Knochen.",
        "An den Wurzeln sind harte Beläge zu sehen, sogenannter Zahnstein unter dem Zahnfleisch. Darin sitzen Bakterien, die die Entzündung unterhalten.",
      ],
    },
    {
      zu: "Verdachtsdiagnose und nächste Schritte",
      saetze: [
        "Ich vermute eine fortgeschrittene Entzündung des Zahnhalteapparats, eine Parodontitis. Rauchen und ein schlecht eingestellter Diabetes verstärken sie deutlich.",
        "Zuerst messen wir die Zahnfleischtaschen, zeigen Ihnen die richtige Zahnpflege und reinigen die Zähne professionell. Danach reinigen wir die Wurzeln unter dem Zahnfleisch gründlich unter örtlicher Betäubung.",
        "Sehr wichtig wären ein Rauchstopp und eine bessere Zuckereinstellung mit Ihrem Hausarzt. Danach kommen Sie regelmäßig zur Nachsorge.",
      ],
    },
  ],
};

export const uebungstest4748: CaseInput = {
  id: "anamnese-uebungstest-47-48",
  version: 1,
  stationType: "anamnese",
  title: "Übungstest: Karies profunda 47, Dentitio difficilis 48",
  untertitel: "Neue Patientin mit Zahnschmerzen unten rechts",
  durationSeconds: GESPRAECHSZEIT,
  sheet: {
    kurzbeschreibung: kurz("Nowak"),
    gespraechssituation: "Anamnesegespräch",
    gespraechspartner: "Frau K. Nowak (Patientin)",
    abschnitte: [
      { titel: "Patienteninformationen", eintraege: [{ label: "Name", wert: "K. Nowak" }] },
      {
        titel: "Röntgenaufnahme (Orthopantomogramm) – Befund",
        eintraege: [
          {
            label: "Befund",
            wert: [
              "tiefe Karies distal an Zahn 47, pulpanah",
              "Zahn 48 horizontal verlagert und retiniert, Krone liegt dem Zahnhals von 47 an",
              "Zähne 36 und 46 überkront und wurzelkanalbehandelt",
              "Zahn 38 teilretiniert",
            ],
          },
        ],
      },
    ],
    aufgabentext: AUFGABEN_ANAMNESE,
  },
  roentgen: opg("opg-karies-47-retiniert-48", 2400, 1259),
  actorCard: {
    role: "patient",
    name: "Katarina Nowak",
    voice: "Despina",
    sprechweise:
      "Frau, 31, Pflegefachfrau im Schichtdienst, polnische Wurzeln, in Deutschland aufgewachsen, spricht akzentfrei. Sachlich und medizinisch etwas vorgebildet („Ich hab schon an Pulpitis gedacht“), aber erschöpft von den Schmerzen und der Nachtschicht.",
    persona: `31 Jahre alt, arbeitet als Pflegefachfrau auf einer Intensivstation im Schichtdienst. Möchte schnell schmerzfrei werden. ${PATIENT_REGELN_ANAMNESE}`,
    facts: [
      "Seit etwa zehn Tagen Schmerzen unten rechts hinten.",
      "Zuerst tat es nur kurz bei Kaltem weh, jetzt pocht es auch nachts und hält lange an. Wärme macht es schlimmer.",
      "Der Schmerz zieht ins rechte Ohr und in die Schläfe.",
      "Zwischen den hinteren Zähnen unten rechts bleibt immer Essen hängen.",
      "Ganz hinten unten rechts ist das Zahnfleisch manchmal geschwollen und drückt. Vor einem halben Jahr war es dort schon einmal entzündet.",
      "Kein Fieber, Mundöffnung und Schlucken sind normal.",
      "Sie nimmt seit drei Tagen Ibuprofen 600 mg, dreimal täglich.",
      "Vorerkrankungen: Migräne, nimmt bei Bedarf Sumatriptan. Wegen Eisenmangel nimmt sie Eisentabletten.",
      "Sie nimmt die Pille und ist nicht schwanger.",
      "Allergie: gegen Hausstaubmilben, keine Medikamentenallergien.",
      "Sie raucht in Nachtschichten ein paar Zigaretten, etwa fünf am Tag, Alkohol selten.",
      "Letzter Zahnarztbesuch vor etwa einem Jahr, damals bekam sie Füllungen.",
    ],
    followUpQuestions: [
      "Warum muss der Nerv raus? Reicht nicht eine Füllung?",
      "Muss der Weisheitszahn auch raus?",
      "Kann ich morgen meine Nachtschicht arbeiten?",
    ],
  },
  rubric: {
    checklist: checklisteAnamnese([
      { id: "pulpitis-zeichen", label: "Reiz- und Nachtschmerz (Dauer nach Kältereiz) erfragt", weight: 1 },
      { id: "schwangerschaft", label: "Schwangerschaft vor dem Röntgen bzw. vor Medikamenten erfragt", weight: 1 },
    ]),
    fachbegriffe: ["Karies profunda", "irreversible Pulpitis", "Wurzelkanalbehandlung", "Trepanation", "Dentitio difficilis", "horizontal verlagert", "retiniert"],
  },
  vocabulary: [
    "Karies profunda", "Pulpitis", "Wurzelkanalbehandlung", "Trepanation", "Weisheitszahn", "Dentitio difficilis",
    "Ibuprofen", "Sumatriptan", "Migräne", "Eisenmangel", "Pille", "Orthopantomogramm",
  ],
  beispiele: [
    {
      zu: "Röntgenbefund laienverständlich",
      saetze: [
        "Auf dem Röntgenbild sieht man am zweiten großen Backenzahn unten rechts ein tiefes Loch an der Rückseite, das bis kurz vor den Zahnnerv reicht.",
        "Der Weisheitszahn dahinter liegt quer im Knochen und drückt genau an diese Stelle. Dort sammeln sich Speisereste und Bakterien.",
      ],
    },
    {
      zu: "Verdachtsdiagnose und nächste Schritte",
      saetze: [
        "Ihre Beschwerden sprechen für eine nicht mehr umkehrbare Entzündung des Zahnnervs.",
        "Heute öffnen wir den Zahn unter örtlicher Betäubung und entfernen den entzündeten Nerv, damit die Schmerzen nachlassen. Danach folgt die vollständige Wurzelkanalbehandlung.",
        "Der quer liegende Weisheitszahn sollte später entfernt werden, sonst entsteht das Problem am Nachbarzahn wieder.",
      ],
    },
  ],
};

export const ANAMNESE_FAELLE = [
  perikoronitis38,
  abszess46,
  dentitio3828,
  karies25,
  dentitio38Elongation28,
  fraktur16,
  bruxismus36,
  apikal25,
  zahnfleischbluten,
  uebungstest4748,
];
