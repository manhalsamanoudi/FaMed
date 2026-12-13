import type { CaseInput } from "@/lib/cases/schema";
import { KOLLEGE_ROLLE } from "./vorstellung";
import { vorstellungsFall } from "./vorstellung-unterlagen";

// ---------------------------------------------------------------------------
// Patientenvorstellungen 1–17 aus der Fallsammlung „All PV“ (Stand 12.12.2026),
// Fälle 4, 6, 16 und 17 in der überarbeiteten Fassung. Reihenfolge wie in der Liste.
// ---------------------------------------------------------------------------

/** Kollegialer Einstieg; `patientin` steuert „einen Patienten“ / „eine Patientin“. */
function einstieg(kollege: string, patientin: boolean) {
  return `Guten Tag, ${kollege}, haben Sie kurz Zeit? Ich würde Ihnen gerne ${
    patientin ? "eine Patientin" : "einen Patienten"
  } vorstellen, ${patientin ? "die" : "den"} ich heute behandelt habe, und mit Ihnen das weitere Vorgehen besprechen.`;
}

const DANKE = "Ich wäre Ihnen dankbar für Ihre Einschätzung. Haben Sie noch Fragen zu dem Fall?";

// ---------------------------------------------------------------------------
// 1. Anteriore Diskusverlagerung
// ---------------------------------------------------------------------------
export const diskusverlagerung: CaseInput = vorstellungsFall({
  id: "vorstellung-diskusverlagerung",
  version: 2,
  title: "Anteriore Diskusverlagerung rechts",
  untertitel: "Kiefergelenk mit Reposition, Bruxismus, Hashimoto, Michigan-Schiene",
  anrede: "Frau Dr. Brenner",
  partner: "Dr. Brenner (Kollegin)",
  info: {
    diagnose: "Anteriore Diskusverlagerung des rechten Kiefergelenks mit Reposition",
    name: "Frau Katharina Winterfeld, 49 Jahre",
    anamnese: [
      "seit ca. 6 Wochen zunehmende Schmerzen vor dem rechten Ohr",
      "Schmerzen beim Kauen, Gähnen und bei der Mundöffnung",
      "häufiges Knacken im rechten Kiefergelenk beim Öffnen und Schließen des Mundes",
      "der Partner hört nachts Zähneknirschen",
      "beim Öffnen weiche der Unterkiefer kurz zur rechten Seite ab",
      "morgendliche Verspannungen im Wangen- und Schläfenbereich",
      "Beschwerdezunahme bei Stress und längerem Kauen",
      "subjektives Gefühl einer veränderten Bisslage",
      "nur kurzfristige Beschwerdelinderung durch Ibuprofen 400 mg",
    ],
    vorerkrankungen: ["Hashimoto-Thyreoiditis", "Migräne"],
    medikation: ["Ibuprofen 400 mg bei Bedarf", "L-Thyroxin 75 µg (1–0–0)"],
    allergien: "keine",
    risikofaktoren: [
      "Bruxismus, parafunktionelle Aktivität (Pressen)",
      "Stress",
      "habituelle Fehlbelastung des Kiefergelenks (Kaugummikauen)",
    ],
    familienanamnese: "unauffällig",
  },
  diagnostik: [
    {
      label: "Extraorale Untersuchung",
      wert: [
        "Druckdolenz im Bereich des rechten Kiefergelenks",
        "reziprokes Knacken des rechten Kiefergelenks bei Mundöffnung und -schluss",
        "Palpationsschmerz der Mm. masseter und temporalis rechts",
        "keine zervikale Lymphadenopathie",
      ],
    },
    {
      label: "Intraorale Untersuchung",
      wert: [
        "unauffällige Zahnhartsubstanz, regelrechte Zahnstellung",
        "leichte Schlifffacetten an den Frontzähnen",
        "leicht dysbalancierte okklusale Kontakte",
        "Mundöffnung 42 mm, Deviation des Unterkiefers nach rechts",
        "keine Schleimhautauffälligkeiten",
      ],
    },
    {
      label: "MRT der Kiefergelenke",
      wert: [
        "anteriore Diskusverlagerung rechts mit Reposition bei Mundöffnung",
        "geringer Gelenkerguss",
        "keine relevanten degenerativen knöchernen Veränderungen",
      ],
    },
  ],
  neueMedikation: "keine",
  procedere: [
    "Aufklärung über das Krankheitsbild und Verhaltensmodifikation",
    "Schienentherapie mit einer Michigan-Schiene",
    "physiotherapeutische Mitbehandlung",
    "NSAR bei Bedarf zur Schmerztherapie",
    "Eigenübungen für die Kaumuskulatur und Kiefergelenkschonung (weiche Kost, weite Mundöffnung vermeiden)",
    "Reevaluation nach 4–6 Wochen",
    "bei persistierenden Beschwerden: Überweisung zur kiefergelenkchirurgischen Abklärung, ggf. Arthrozentese oder Arthroskopie",
  ],
  actor: {
    role: "kollege",
    name: "Dr. Julia Brenner",
    voice: "Kore",
    sprechweise:
      "Kollegin Ende dreißig, Funktionsdiagnostik ist ihr Steckenpferd; freundlich, interessiert und zügig; sagt „okay“, „mhm, klingt typisch“ und fragt kurz nach. Locker kollegial, nicht überdeutlich.",
    persona: `${KOLLEGE_ROLLE} Du interessierst dich besonders für Kiefergelenke und Funktionsstörungen.`,
    facts: [
      "Achte darauf, dass die Seite (rechts), die Diskusverlagerung MIT Reposition und das MRT genannt werden.",
      "Achte auf die korrekte Dosierung L-Thyroxin 75 µg morgens, das reziproke Knacken und die Mundöffnung von 42 mm mit Deviation nach rechts.",
    ],
    followUpQuestions: [
      "Welche bildgebende Untersuchung eignet sich am besten zur Diagnostik einer Diskusverlagerung – und warum?",
      "Wann greifen wir auf eine chirurgische Behandlung zurück?",
      "Wie wird eine Diskusverlagerung klinisch festgestellt?",
      "Was haben Sie der Patientin für zu Hause empfohlen?",
    ],
  },
  vocabulary: [
    "Diskusverlagerung", "anterior", "Reposition", "Kiefergelenk", "Bruxismus", "Parafunktion", "Hashimoto-Thyreoiditis",
    "Migräne", "L-Thyroxin", "Ibuprofen", "Druckdolenz", "Musculus masseter", "Musculus temporalis", "Schlifffacetten",
    "okklusal", "MRT", "Gelenkerguss", "degenerativ", "Michigan-Schiene", "NSAR", "Arthrozentese", "Arthroskopie",
    "Reevaluation", "Lymphadenopathie", "reziprok", "Deviation",
  ],
  beispiele: [
    {
      zu: "Einstieg und Anamnese",
      saetze: [
        einstieg("Frau Dr. Brenner", true),
        "Es handelt sich um Frau Katharina Winterfeld, 49 Jahre alt, mit einer anterioren Diskusverlagerung des rechten Kiefergelenks mit Reposition.",
        "Die Patientin stellte sich aufgrund seit etwa sechs Wochen zunehmender Schmerzen präaurikulär rechts vor. Die Schmerzen träten beim Kauen, Gähnen und bei der Mundöffnung auf.",
        "Das rechte Kiefergelenk knacke häufig beim Öffnen und Schließen des Mundes; beim Öffnen weiche der Unterkiefer kurz zur rechten Seite ab.",
        "Ihr Partner höre nachts Zähneknirschen. Morgens habe sie Verspannungen im Wangen- und Schläfenbereich; bei Stress und längerem Kauen nähmen die Beschwerden zu.",
        "Außerdem habe sie das Gefühl, dass sich ihr Biss verändert habe. Ibuprofen 400 mg lindere die Beschwerden nur kurzfristig.",
      ],
    },
    {
      zu: "Vorgeschichte und Risikofaktoren",
      saetze: [
        "In der Allgemeinanamnese seien eine Hashimoto-Thyreoiditis und eine Migräne bekannt. Sie nehme L-Thyroxin 75 µg morgens sowie bei Bedarf Ibuprofen 400 mg ein.",
        "Allergien seien nicht bekannt, die Familienanamnese sei unauffällig.",
        "Als Risikofaktoren sind ein Bruxismus mit Pressen, Stress sowie eine habituelle Fehlbelastung des Kiefergelenks durch häufiges Kaugummikauen zu nennen.",
      ],
    },
    {
      zu: "Bisherige Diagnostik",
      saetze: [
        "Extraoral zeigten sich eine Druckdolenz des rechten Kiefergelenks, ein reziprokes Knacken bei Mundöffnung und -schluss sowie ein Palpationsschmerz der Mm. masseter und temporalis rechts. Eine zervikale Lymphadenopathie lag nicht vor.",
        "Intraoral waren Zahnhartsubstanz und Zahnstellung unauffällig. Es fanden sich leichte Schlifffacetten an den Frontzähnen und leicht dysbalancierte okklusale Kontakte; die Mundöffnung betrug 42 mm mit einer Deviation des Unterkiefers nach rechts.",
        "Im MRT zeigte sich eine anteriore Diskusverlagerung rechts mit Reposition bei Mundöffnung sowie ein geringer Gelenkerguss, jedoch keine relevanten degenerativen knöchernen Veränderungen.",
      ],
    },
    {
      zu: "Medikation und Procedere",
      saetze: [
        "Eine neue Medikation wurde nicht angesetzt; bei Bedarf kann die Patientin weiterhin NSAR einnehmen.",
        "Zunächst wird die Patientin über das Krankheitsbild aufgeklärt und zu einer Verhaltensänderung angeleitet. Anschließend erhält sie eine Michigan-Schiene.",
        "Begleitend sind Physiotherapie, Eigenübungen für die Kaumuskulatur und eine Schonung des Kiefergelenks mit weicher Kost vorgesehen; weite Mundöffnungen soll sie vermeiden.",
        "Nach vier bis sechs Wochen ist eine Reevaluation geplant. Bei persistierenden Beschwerden überweisen wir sie zur kiefergelenkchirurgischen Abklärung, gegebenenfalls zur Arthrozentese oder Arthroskopie.",
        DANKE,
      ],
    },
    {
      zu: "Mögliche Rückfragen",
      saetze: [
        "Am besten eignet sich die MRT, weil sie Weichgewebe wie den Diskus darstellt und dabei keine Strahlenbelastung verursacht; ein OPG oder DVT zeigt nur die knöchernen Strukturen.",
        "Chirurgisch behandeln wir erst, wenn die konservative Therapie mit Schiene, Physiotherapie und Medikamenten nach mehreren Monaten nicht ausreicht oder eine Kiefersperre besteht.",
        "Klinisch stellt man sie durch Palpation und Auskultation der Kiefergelenke, das Messen der Mundöffnung und die Analyse der Unterkieferbewegung fest – typisch ist ein reziprokes Knacken.",
      ],
    },
  ],
});

// ---------------------------------------------------------------------------
// 2. Dentitio difficilis 38, 48 → Extraktion
// ---------------------------------------------------------------------------
export const dentitioDifficilis: CaseInput = vorstellungsFall({
  id: "vorstellung-dentitio-difficilis-38-48",
  version: 2,
  title: "Dentitio difficilis 38 und 48",
  untertitel: "Teilretinierte Weisheitszähne, Asthma, Ibuprofenallergie, Extraktion",
  anrede: "Frau Dr. Lorenz",
  partner: "Dr. Lorenz (Kollegin)",
  info: {
    diagnose: "Dentitio difficilis bei teilretinierten Zähnen 38 und 48",
    name: "Herr Mehmet Yılmaz, 23 Jahre",
    anamnese: [
      "seit ein paar Tagen zunehmende Schmerzen im hinteren Unterkiefer beidseits, rechts ausgeprägter",
      "geschwollenes und gerötetes Zahnfleisch",
      "eingeschränkte Mundöffnung seit 2 Tagen",
      "unangenehmer Geschmack und Mundgeruch",
      "seit mehreren Monaten wiederkehrende Schmerzepisoden, dazwischen beschwerdefrei",
    ],
    vorerkrankungen: ["Asthma bronchiale", "atopische Dermatitis"],
    medikation: "Budesonid/Formoterol-Inhalator (1–0–1)",
    allergien: "Ibuprofenallergie",
    risikofaktoren: [
      "Teilretention der Zähne 38 und 48",
      "erschwerte Mundhygiene",
      "Nikotinkonsum: ca. 10 Zigaretten täglich",
    ],
    familienanamnese: "unauffällig",
  },
  diagnostik: [
    {
      label: "Extraorale Untersuchung",
      wert: ["keine sichtbare Schwellung", "druckdolente submandibuläre Lymphknoten"],
    },
    {
      label: "Intraorale Untersuchung",
      wert: [
        "gerötete und ödematöse perikoronale Gingiva",
        "purulente Sekretion",
        "Nahrungsretention unter dem Schleimhautdeckel",
        "maximale Mundöffnung 30 mm",
        "Zähne 38 und 48 perkussionsempfindlich; Zähne 37 und 47 unauffällig",
      ],
    },
    {
      label: "Orthopantomogramm (OPG)",
      wert: [
        "Teilretention 38 und 48",
        "mesioanguläre Position beider Zähne",
        "enge Lagebeziehung des Zahnes 38 zum Canalis mandibulae",
        "keine Zystenbildung, keine Wurzelresorption",
      ],
    },
  ],
  neueMedikation: ["Paracetamol 500 mg bei Bedarf, maximal 6× täglich", "Chlorhexidin 0,2 % (1–0–1) für 7 Tage"],
  procedere: [
    "Spülung und Reinigung der Perikoronaltaschen",
    "lokales Debridement und antiseptische Lokalbehandlung",
    "Mundhygieneinstruktion",
    "nach Abklingen der Entzündung: Extraktion 38 und 48",
    "postoperative Wundversorgung, ggf. Naht",
    "Verhaltensregeln: weiche Kost, Schonung, kein Rauchen, keine kräftigen Mundspülungen",
    "klinische Kontrolle nach 48 Stunden, Nahtentfernung nach ca. 7 Tagen",
  ],
  actor: {
    role: "kollege",
    name: "Dr. Sabine Lorenz",
    voice: "Sulafat",
    sprechweise:
      "Erfahrene Zahnärztin Mitte fünfzig, freundlich, aber im Stress zwischen zwei Patienten: spricht zügig und beiläufig; wenn sie dran ist, knapp mit „okay“ oder „ja, und?“; hört sonst ruhig zu; klingt wie jemand, der nebenbei noch in die Akte schaut.",
    persona: `${KOLLEGE_ROLLE} Du bist freundlich, aber zeitlich knapp, und erwartest eine strukturierte Vorstellung.`,
    facts: [
      "Achte auf die Ibuprofenallergie (deshalb Paracetamol) und die enge Lagebeziehung von 38 zum Canalis mandibulae.",
      "Achte darauf, ob Zahnangaben (38, 48, 37, 47) und Dosierungen präzise genannt werden; frage nach, wenn etwas ungenau ist.",
    ],
    followUpQuestions: [
      "Warum bekommt der Patient Paracetamol und kein Ibuprofen?",
      "Was hat das OPG gezeigt?",
      "Worüber müssen Sie ihn vor der Extraktion von 38 besonders aufklären?",
      "Wann ziehen Sie die Zähne?",
    ],
  },
  vocabulary: [
    "Dentitio difficilis", "Perikoronitis", "teilretiniert", "mesioangulär", "Orthopantomogramm", "submandibulär",
    "druckdolent", "perikoronal", "ödematös", "purulent", "Debridement", "Chlorhexidin", "Paracetamol",
    "Budesonid", "Formoterol", "Asthma bronchiale", "atopische Dermatitis", "Canalis mandibulae",
    "Nervus alveolaris inferior", "Ibuprofenallergie",
  ],
  beispiele: [
    {
      zu: "Einstieg und Anamnese",
      saetze: [
        einstieg("Frau Dr. Lorenz", false),
        "Es handelt sich um Herrn Mehmet Yılmaz, 23 Jahre alt, mit einer Dentitio difficilis bei teilretinierten Zähnen 38 und 48.",
        "Der Patient stellte sich aufgrund seit einigen Tagen zunehmender Schmerzen im retromolaren Bereich beidseits vor, rechts stärker als links.",
        "Er berichte über eine gerötete und geschwollene Gingiva, eine seit zwei Tagen eingeschränkte Mundöffnung sowie einen unangenehmen Geschmack und Halitosis.",
        "Seit mehreren Monaten habe er immer wieder Schmerzepisoden gehabt, dazwischen sei er beschwerdefrei gewesen.",
      ],
    },
    {
      zu: "Vorgeschichte und Risikofaktoren",
      saetze: [
        "In der Allgemeinanamnese seien ein Asthma bronchiale und eine atopische Dermatitis bekannt. Er verwende zweimal täglich einen Budesonid-Formoterol-Inhalator.",
        "Es bestehe eine Ibuprofenallergie; die Familienanamnese sei unauffällig.",
        "Als Risikofaktoren sind die Teilretention von 38 und 48, die dadurch erschwerte Mundhygiene sowie ein Nikotinkonsum von etwa zehn Zigaretten täglich zu nennen.",
      ],
    },
    {
      zu: "Bisherige Diagnostik",
      saetze: [
        "Extraoral zeigte sich keine sichtbare Schwellung, die submandibulären Lymphknoten waren jedoch druckdolent.",
        "Intraoral zeigte sich eine gerötete, ödematöse perikoronale Gingiva mit purulenter Sekretion und Nahrungsretention unter dem Schleimhautdeckel. Die maximale Mundöffnung betrug 30 mm.",
        "Die Zähne 38 und 48 waren perkussionsempfindlich, die Zähne 37 und 47 unauffällig.",
        "Im OPG zeigten sich eine Teilretention und eine mesioanguläre Position von 38 und 48 sowie eine enge Lagebeziehung von 38 zum Canalis mandibulae. Zysten oder Wurzelresorptionen lagen nicht vor.",
      ],
    },
    {
      zu: "Medikation und Procedere",
      saetze: [
        "Wegen der Ibuprofenallergie wurde Paracetamol 500 mg bei Bedarf, maximal sechsmal täglich, verordnet, zusätzlich Chlorhexidin 0,2 % zweimal täglich für sieben Tage.",
        "Zunächst werden die Perikoronaltaschen gespült und gereinigt; es folgen ein lokales Debridement, eine antiseptische Behandlung und eine Mundhygieneinstruktion.",
        "Nach Abklingen der Entzündung ist die Extraktion von 38 und 48 geplant, anschließend die Wundversorgung, gegebenenfalls mit Naht.",
        "Der Patient soll weiche Kost essen, sich schonen, nicht rauchen und nicht kräftig spülen. Eine Kontrolle ist nach 48 Stunden, die Nahtentfernung nach etwa sieben Tagen vorgesehen.",
        DANKE,
      ],
    },
    {
      zu: "Mögliche Rückfragen",
      saetze: [
        "Wegen der engen Lagebeziehung zum Canalis mandibulae kläre ich ihn besonders über eine mögliche Verletzung des Nervus alveolaris inferior mit Taubheitsgefühl der Unterlippe auf; gegebenenfalls ist vorher ein DVT sinnvoll.",
      ],
    },
  ],
});

// ---------------------------------------------------------------------------
// 3. Akuter apikaler Abszess 46 → Extraktion
// ---------------------------------------------------------------------------
export const abszessExtraktion46: CaseInput = vorstellungsFall({
  id: "vorstellung-abszess-extraktion-46",
  version: 2,
  title: "Akuter apikaler Abszess an Zahn 46",
  untertitel: "Inzision und Extraktion, Penicillinallergie, Gastritis",
  anrede: "Frau Dr. Hoffmann",
  partner: "Dr. Hoffmann (Kollegin)",
  info: {
    diagnose: "Akuter apikaler Abszess an Zahn 46",
    name: "Herr Markus Klein, 47 Jahre",
    anamnese: [
      "seit drei Tagen zunehmende Zahnschmerzen im rechten Unterkiefer",
      "seit gestern deutliche Schwellung im Bereich des rechten Unterkiefers",
      "starke Schmerzen beim Zubeißen, Schmerzintensität 8/10",
      "Zahn fühlt sich „zu hoch“ an",
      "unangenehmer Geschmack im Mund und Eiteraustritt",
      "Ibuprofen 400 mg mit nur kurzfristiger Wirkung",
    ],
    vorerkrankungen: ["arterielle Hypertonie", "chronische Gastritis"],
    medikation: ["Ramipril 5 mg (1–0–0)", "Pantoprazol 40 mg (1–0–0)"],
    allergien: "Penicillinallergie",
    risikofaktoren: [
      "unregelmäßige zahnärztliche Kontrollen",
      "unzureichende Mundhygiene",
      "ausgeprägte kariöse Läsion an Zahn 46",
    ],
    familienanamnese: "unauffällig",
  },
  diagnostik: [
    {
      label: "Extraorale Untersuchung",
      wert: [
        "deutliche Schwellung und Druckdolenz im rechten Unterkieferbereich",
        "leicht druckdolente submandibuläre Lymphknoten rechts",
        "leichte Einschränkung der Mundöffnung",
        "keine Sensibilitätsstörungen",
      ],
    },
    {
      label: "Intraorale Untersuchung",
      wert: [
        "Zahn 46 stark kariös und substanzgeschwächt",
        "vestibuläre Schwellung mit Fluktuation regio 46",
        "purulente Sekretion",
        "Zahn 46 stark perkussionsempfindlich",
        "Vitalitätsprobe an Zahn 46 negativ",
      ],
    },
    {
      label: "Einzelzahnaufnahme",
      wert: [
        "ausgedehnte kariöse Destruktion an Zahn 46",
        "große periapikale Aufhellung an den Wurzeln von Zahn 46",
        "verbreiterter Parodontalligamentspalt",
        "kein Hinweis auf eine Zahnfraktur, keine Beteiligung des Canalis mandibulae",
      ],
    },
  ],
  neueMedikation: [
    "Clindamycin 600 mg (1–1–1)",
    "Paracetamol 500–1000 mg bei Bedarf, maximal 4 g pro Tag",
  ],
  procedere: [
    "Inzision und Drainage des Abszesses",
    "Extraktion des Zahnes 46",
    "Spülung und Versorgung der Abszesshöhle",
    "postoperative antibiotische Therapie",
    "klinische Kontrolle nach zwei bis drei Tagen",
    "nach Abklingen der Akutphase: Planung der definitiven prothetischen Versorgung",
  ],
  actor: {
    role: "kollege",
    name: "Dr. Petra Hoffmann",
    voice: "Gacrux",
    sprechweise:
      "Erfahrene Zahnärztin Anfang sechzig, warm, aber direkt; etwas rauchige, tiefere Stimme; spricht im normalen Praxistempo, quittiert knapp („okay, klassisch“), wenn sie dran ist, und fragt knapp nach. Kein Nachrichtensprecher-Ton.",
    persona: `${KOLLEGE_ROLLE} Du bist erfahren in der Chirurgie und achtest besonders auf Allergien und Antibiotika.`,
    facts: [
      "Achte darauf, ob die Penicillinallergie erwähnt und das Antibiotikum (Clindamycin 600 mg dreimal täglich) korrekt genannt wird.",
      "Achte auf die korrekte Zahnangabe 46 und die Reihenfolge Inzision → Extraktion → Kontrolle.",
    ],
    followUpQuestions: [
      "Hat der Patient Allergien?",
      "Welches Antibiotikum bekommt er?",
      "Warum Paracetamol und nicht Ibuprofen?",
      "Was hat die Röntgenaufnahme gezeigt?",
      "Wann sehen Sie ihn wieder?",
    ],
  },
  vocabulary: [
    "apikal", "Abszess", "Inzision", "Drainage", "Extraktion", "Fluktuation", "purulent", "perkussionsempfindlich",
    "Vitalitätsprobe", "Einzelzahnaufnahme", "periapikal", "Parodontalligamentspalt", "Canalis mandibulae", "submandibulär",
    "druckdolent", "Clindamycin", "Paracetamol", "Ramipril", "Pantoprazol", "Gastritis", "Penicillinallergie", "Dysgeusie",
  ],
  beispiele: [
    {
      zu: "Einstieg und Anamnese",
      saetze: [
        einstieg("Frau Dr. Hoffmann", false),
        "Es handelt sich um Herrn Markus Klein, 47 Jahre alt, mit einem akuten apikalen Abszess an Zahn 46.",
        "Der Patient stellte sich mit seit drei Tagen zunehmenden Zahnschmerzen im rechten Unterkiefer vor. Seit gestern bestehe zudem eine deutliche Schwellung in diesem Bereich.",
        "Er gab starke Schmerzen beim Zubeißen mit einer Intensität von 8 von 10 an; außerdem habe er das Gefühl, der Zahn sei „zu hoch“.",
        "Weiterhin berichtete er über einen unangenehmen Geschmack und Eiteraustritt. Ibuprofen 400 mg habe nur kurzfristig geholfen.",
      ],
    },
    {
      zu: "Vorgeschichte und Risikofaktoren",
      saetze: [
        "In der Allgemeinanamnese seien eine arterielle Hypertonie sowie eine chronische Gastritis bekannt. Der Patient nehme Ramipril 5 mg und Pantoprazol 40 mg jeweils morgens ein.",
        "Es bestehe eine Penicillinallergie, die bei der antibiotischen Therapie berücksichtigt werden muss. Die Familienanamnese sei unauffällig.",
        "Als Risikofaktoren sind unregelmäßige zahnärztliche Kontrollen, eine unzureichende Mundhygiene und die ausgeprägte kariöse Läsion an Zahn 46 zu nennen.",
      ],
    },
    {
      zu: "Bisherige Diagnostik",
      saetze: [
        "Extraoral zeigten sich eine deutliche Schwellung und Druckdolenz im rechten Unterkieferbereich, leicht druckdolente submandibuläre Lymphknoten rechts sowie eine leicht eingeschränkte Mundöffnung. Sensibilitätsstörungen lagen nicht vor.",
        "Intraoral zeigte sich ein stark kariöser, substanzgeschwächter Zahn 46 mit vestibulärer, fluktuierender Schwellung und purulenter Sekretion. Der Zahn war stark perkussionsempfindlich, die Vitalitätsprobe negativ.",
        "In der Einzelzahnaufnahme zeigten sich eine ausgedehnte kariöse Destruktion, eine große periapikale Aufhellung an den Wurzeln von 46 und ein verbreiterter Parodontalligamentspalt. Eine Fraktur oder eine Beteiligung des Canalis mandibulae lag nicht vor.",
      ],
    },
    {
      zu: "Medikation und Procedere",
      saetze: [
        "Wegen der Penicillinallergie wurde Clindamycin 600 mg dreimal täglich verordnet, zur Schmerztherapie Paracetamol 500 bis 1000 mg bei Bedarf, maximal 4 g pro Tag.",
        "Zunächst erfolgen die Inzision und Drainage des Abszesses. Anschließend wird der nicht erhaltungswürdige Zahn 46 extrahiert und die Abszesshöhle gespült und versorgt.",
        "Die antibiotische Therapie wird postoperativ fortgeführt. Eine Kontrolle ist nach zwei bis drei Tagen geplant; nach Abklingen der Akutphase planen wir die prothetische Versorgung.",
        DANKE,
      ],
    },
    {
      zu: "Mögliche Rückfragen",
      saetze: [
        "Paracetamol haben wir wegen der chronischen Gastritis gewählt, da NSAR wie Ibuprofen die Magenschleimhaut zusätzlich reizen können.",
      ],
    },
  ],
});

// ---------------------------------------------------------------------------
// 4. Submuköser Abszess regio 11 → Drainage (überarbeitete Fassung)
// ---------------------------------------------------------------------------
export const submukoeserAbszess11: CaseInput = vorstellungsFall({
  id: "vorstellung-submukoeser-abszess-11",
  version: 2,
  title: "Submuköser Abszess regio 11",
  untertitel: "Inzision und Drainage, Schilddrüsenunterfunktion, Zöliakie",
  anrede: "Frau Dr. Wolff",
  partner: "Dr. Wolff (Kollegin)",
  info: {
    diagnose: "Submuköser Abszess regio 11",
    name: "Frau Sophie Hartmann, 38 Jahre",
    anamnese: [
      "seit drei Tagen zunehmende Schmerzen im rechten oberen Schneidezahn",
      "pochender Schmerz, besonders beim Zubeißen",
      "seit gestern Schwellung am Zahnfleisch oberhalb des Zahnes",
      "Zahn fühlt sich etwas locker bzw. „anders“ an",
      "Mundgeruch",
      "Ibuprofen 400 mg nur mit kurzfristiger Wirkung",
    ],
    vorerkrankungen: ["Schilddrüsenunterfunktion", "Zöliakie"],
    medikation: "L-Thyroxin 75 µg (1–0–0)",
    allergien: "keine",
    risikofaktoren: [
      "tiefe kariöse Läsion an Zahn 11",
      "unbehandelte odontogene Infektion",
      "insuffiziente Mundhygiene",
      "unregelmäßige zahnärztliche Kontrollen",
    ],
    familienanamnese: "unauffällig",
  },
  diagnostik: [
    {
      label: "Extraorale Untersuchung",
      wert: [
        "geringe Schwellung der Oberlippe rechts",
        "leichte Druckdolenz über der rechten Oberkieferfront",
        "keine Lymphknotenschwellung, keine Sensibilitätsstörungen",
      ],
    },
    {
      label: "Intraorale Untersuchung",
      wert: [
        "kariös destruierter Zahn 11",
        "deutliche vestibuläre Schwellung regio 11, fluktuierend und druckdolent",
        "purulente Sekretion",
        "Zahn 11 geringfügig gelockert, Lockerungsgrad I",
        "Zahn 11 stark perkussionsempfindlich, Vitalitätsprobe negativ",
      ],
    },
    {
      label: "Periapikale Röntgenaufnahme",
      wert: [
        "tiefe kariöse Destruktion an Zahn 11",
        "ausgeprägte periapikale Aufhellung",
        "verbreiterter Parodontalligamentspalt",
        "keine Wurzelfraktur, keine Alveolarfortsatzfraktur",
      ],
    },
  ],
  neueMedikation: ["Ibuprofen 600 mg bei Bedarf, maximal 3× täglich", "Amoxicillin 1 g (1–0–1)"],
  procedere: [
    "Lokalanästhesie",
    "Inzision des submukösen Abszesses",
    "Entleerung des purulenten Exsudats und Spülung des Abszessraumes",
    "Einlage einer Drainage zur weiteren Sekretableitung",
    "zeitnahe Einleitung der endodontischen Behandlung des Zahnes 11",
    "Wundkontrolle nach zwei bis drei Tagen, ggf. Entfernung der Drainage",
    "weitere endodontische und radiologische Verlaufskontrollen",
  ],
  actor: {
    role: "kollege",
    name: "Dr. Katrin Wolff",
    voice: "Autonoe",
    sprechweise:
      "Kollegin Mitte dreißig, lebhaft und freundlich, spricht schnell und locker, sagt „okay, super“, „mhm“, „und dann?“; manchmal schon halb bei der nächsten Patientin. Natürlich, nicht überdeutlich.",
    persona: `${KOLLEGE_ROLLE} Du bist freundlich und schnell und möchtest vor allem wissen, wie es mit dem Zahn weitergeht.`,
    facts: [
      "Achte auf die korrekte Zahnangabe 11 sowie die Dosierungen (Ibuprofen 600 mg maximal dreimal täglich, Amoxicillin 1 g zweimal täglich, L-Thyroxin 75 µg).",
    ],
    followUpQuestions: [
      "Welche Auswirkungen hat eine Schilddrüsenunterfunktion auf die zahnärztliche Behandlung?",
      "Was hat die Röntgenaufnahme gezeigt?",
      "Welche Medikamente bekommt sie jetzt?",
      "Wann kontrollieren Sie die Drainage?",
    ],
  },
  vocabulary: [
    "submukös", "Abszess", "regio 11", "Inzision", "Drainage", "fluktuierend", "druckdolent", "purulent", "Exsudat",
    "Lavage", "perkussionsempfindlich", "Vitalitätsprobe", "Lockerungsgrad", "periapikal", "Aufhellung",
    "Parodontalligamentspalt", "Wurzelfraktur", "Alveolarfortsatzfraktur", "endodontisch", "L-Thyroxin",
    "Hypothyreose", "Zöliakie", "Amoxicillin", "Ibuprofen", "odontogen",
  ],
  beispiele: [
    {
      zu: "Einstieg und Anamnese",
      saetze: [
        einstieg("Frau Dr. Wolff", true),
        "Es handelt sich um Frau Sophie Hartmann, 38 Jahre alt, mit einem submukösen Abszess regio 11.",
        "Die Patientin stellte sich mit seit drei Tagen zunehmenden Schmerzen am Zahn 11 vor. Die Schmerzen seien pochend und träten besonders beim Zubeißen auf.",
        "Seit gestern bestehe eine Schwellung der Gingiva oberhalb des Zahnes; außerdem fühle sich der Zahn etwas locker an. Zudem klage sie über Foetor ex ore.",
        "Ibuprofen 400 mg habe nur kurzfristig geholfen.",
      ],
    },
    {
      zu: "Vorgeschichte und Risikofaktoren",
      saetze: [
        "An Vorerkrankungen seien eine Schilddrüsenunterfunktion und eine Zöliakie bekannt. Sie nehme L-Thyroxin 75 µg morgens ein. Allergien seien nicht bekannt, die Familienanamnese sei unauffällig.",
        "Als Risikofaktoren sind die tiefe kariöse Läsion an Zahn 11, die unbehandelte odontogene Infektion, eine insuffiziente Mundhygiene sowie unregelmäßige zahnärztliche Kontrollen zu nennen.",
      ],
    },
    {
      zu: "Bisherige Diagnostik",
      saetze: [
        "Extraoral zeigten sich eine geringe Schwellung der Oberlippe rechts und eine leichte Druckdolenz über der rechten Oberkieferfront; Lymphknotenschwellungen oder Sensibilitätsstörungen lagen nicht vor.",
        "Intraoral zeigte sich ein kariös destruierter Zahn 11 mit einer deutlichen, fluktuierenden und druckdolenten vestibulären Schwellung und purulenter Sekretion.",
        "Zahn 11 war stark perkussionsempfindlich und geringfügig gelockert, Lockerungsgrad I; die Vitalitätsprobe war negativ.",
        "In der periapikalen Röntgenaufnahme zeigten sich eine tiefe kariöse Destruktion, eine ausgeprägte periapikale Aufhellung und ein verbreiterter Parodontalligamentspalt. Eine Wurzel- oder Alveolarfortsatzfraktur lag nicht vor.",
      ],
    },
    {
      zu: "Medikation und Procedere",
      saetze: [
        "Neu angesetzt wurden Ibuprofen 600 mg bei Bedarf, maximal dreimal täglich, sowie Amoxicillin 1 g zweimal täglich.",
        "In Lokalanästhesie erfolgen die Inzision des Abszesses, die Entleerung des Eiters und die Spülung des Abszessraumes; anschließend wird eine Drainage eingelegt.",
        "Zeitnah wird die Wurzelkanalbehandlung an Zahn 11 eingeleitet. Nach zwei bis drei Tagen kontrollieren wir die Wunde und entfernen gegebenenfalls die Drainage; weitere endodontische und radiologische Kontrollen folgen.",
        DANKE,
      ],
    },
    {
      zu: "Mögliche Rückfragen",
      saetze: [
        "Bei gut eingestellter Schilddrüsenunterfunktion kann normal behandelt werden. Bei unbehandelter Hypothyreose sind Wundheilung und Infektabwehr verzögert, und Sedativa wirken stärker; deshalb fragen wir nach der Einstellung und den aktuellen Werten.",
      ],
    },
  ],
});

// ---------------------------------------------------------------------------
// 5. Odontogener Mundbodenabszess 47 → Drainage
// ---------------------------------------------------------------------------
export const mundbodenabszess47: CaseInput = vorstellungsFall({
  id: "vorstellung-mundbodenabszess-47",
  title: "Odontogener Mundbodenabszess (Zahn 47)",
  untertitel: "Notfall: Atemweg, stationäre Einweisung, Clindamycinallergie",
  anrede: "Herrn Dr. Engel",
  partner: "Dr. Engel (Kollege)",
  info: {
    diagnose: "Odontogener Mundbodenabszess rechts, ausgehend von Zahn 47",
    name: "Herr Andreas Keller, 47 Jahre",
    anamnese: [
      "seit fünf Tagen zunehmende Schmerzen im Bereich des rechten Unterkiefers",
      "starke, pulsierende Schmerzen, nachts verstärkt",
      "initial leichte Schwellung im rechten Unterkiefer",
      "in den letzten zwei Tagen Ausdehnung der Schwellung nach submandibulär und submental rechts",
      "ausgeprägte Schluckbeschwerden und Schmerzen beim Schlucken",
      "kloßige Sprache, deutlich eingeschränkte Mundöffnung",
      "Fieber bis 38,5 °C, Schüttelfrost und allgemeine Abgeschlagenheit",
      "Ibuprofen 400 mg brachte nur kurzfristige Linderung",
    ],
    vorerkrankungen: "keine",
    medikation: "keine",
    allergien: "Clindamycinallergie",
    risikofaktoren: [
      "unzureichende Mundhygiene",
      "tief kariös zerstörter Zahn 47",
      "langjähriger Nikotinkonsum (ca. 20 Zigaretten täglich)",
    ],
    familienanamnese: "unauffällig",
  },
  diagnostik: [
    {
      label: "Extraorale Untersuchung",
      wert: [
        "ausgeprägte Schwellung des rechten Unterkiefers mit Ausdehnung in die submandibuläre und submentale Loge",
        "Hautrötung und Überwärmung, hochgradige Druckdolenz",
        "schmerzhafte zervikale und submandibuläre Lymphadenopathie rechts",
        "Kieferklemme, maximale Mundöffnung ca. 20 mm",
      ],
    },
    {
      label: "Intraorale Untersuchung",
      wert: [
        "Zahn 47 tief kariös zerstört; Perkussionstest deutlich positiv, Vitalitätsprobe negativ",
        "vestibuläre und linguale Weichteilschwellung regio 47",
        "ausgeprägte Vorwölbung und Rötung des rechten Mundbodens, hochgradig druckdolent",
        "Zunge nach kranial und zur Gegenseite verdrängt",
        "eitrige Sekretion aus dem Sulkus distal von Zahn 47",
      ],
    },
    {
      label: "Orthopantomogramm (OPG)",
      wert: [
        "Zahn 47 tief destruiert",
        "deutliche periapikale Radioluzenz, vollständige Unterbrechung der Lamina dura",
        "kein Hinweis auf eine Kieferfraktur",
      ],
    },
  ],
  neueMedikation: "keine (intravenöse Antibiose in der Klinik)",
  procedere: [
    "sofortige stationäre Einweisung in die MKG-Chirurgie",
    "sofortige Beurteilung und ggf. Sicherung der Atemwege",
    "kontrastmittelgestützte CT zur Beurteilung der Infektionsausdehnung",
    "intravenöse antibiotische Therapie (Clindamycinallergie beachten)",
    "Inzision und Drainage des Mundbodenabszesses in Allgemeinanästhesie",
    "mikrobiologische Untersuchung des Eiters",
    "Extraktion des Zahnes 47",
    "engmaschige klinische Verlaufskontrollen",
  ],
  actor: {
    role: "kollege",
    name: "Dr. Thomas Engel",
    voice: "Fenrir",
    sprechweise:
      "Kieferchirurgisch erfahrener Kollege Mitte vierzig, wird bei diesem Fall sofort ernst und konzentriert; spricht zügig, knapp, mit „okay“, „verstehe“, „und die Atmung?“; nicht überdeutlich.",
    persona: `${KOLLEGE_ROLLE} Du erkennst sofort, dass es ein Notfall ist, und willst wissen, ob die Atemwege gefährdet sind.`,
    facts: [
      "Achte darauf, dass die Gefahr für die Atemwege (Zunge verdrängt, kloßige Sprache, Schluckbeschwerden) und die sofortige stationäre Einweisung genannt werden.",
      "Achte auf die Clindamycinallergie und darauf, dass NICHT in der Praxis inzidiert wird, sondern in der Klinik in Allgemeinanästhesie.",
    ],
    followUpQuestions: [
      "Hat der Patient Atemnot oder Schluckbeschwerden?",
      "Wie unterscheidet man zwischen einem odontogenen und einem nicht odontogenen Abszess?",
      "Reicht das OPG, oder brauchen wir noch eine weitere Bildgebung?",
      "Welches Antibiotikum kommt bei der Clindamycinallergie in Frage?",
    ],
  },
  vocabulary: [
    "Mundbodenabszess", "odontogen", "submandibulär", "submental", "Loge", "Dysphagie", "Odynophagie", "kloßige Sprache",
    "Kieferklemme", "Trismus", "Lymphadenopathie", "Überwärmung", "Vitalitätsprobe", "Sulkus", "Radioluzenz", "Lamina dura",
    "kontrastmittelgestützte Computertomographie", "Atemwegssicherung", "Allgemeinanästhesie", "Inzision", "Drainage",
    "mikrobiologisch", "Clindamycinallergie", "Ampicillin", "Sulbactam", "stationär",
  ],
  beispiele: [
    {
      zu: "Einstieg und Anamnese",
      saetze: [
        "Guten Tag, Herr Dr. Engel, haben Sie kurz Zeit? Ich habe hier einen dringenden Fall und möchte das Vorgehen sofort mit Ihnen besprechen.",
        "Es handelt sich um Herrn Andreas Keller, 47 Jahre alt, mit einem odontogenen Mundbodenabszess rechts, ausgehend von Zahn 47.",
        "Der Patient berichtete über seit fünf Tagen zunehmende, pulsierende Schmerzen im rechten Unterkiefer, nachts verstärkt. Anfangs sei die Schwellung nur leicht gewesen; in den letzten zwei Tagen habe sie sich nach submandibulär und submental ausgedehnt.",
        "Er klage über eine ausgeprägte Dysphagie und Odynophagie, eine kloßige Sprache sowie eine deutlich eingeschränkte Mundöffnung.",
        "Zudem habe er Fieber bis 38,5 °C, Schüttelfrost und fühle sich abgeschlagen. Ibuprofen 400 mg habe nur kurzfristig geholfen.",
      ],
    },
    {
      zu: "Vorgeschichte und Risikofaktoren",
      saetze: [
        "Vorerkrankungen seien nicht bekannt, er nehme keine Medikamente ein. Es bestehe jedoch eine Clindamycinallergie.",
        "Als Risikofaktoren sind eine unzureichende Mundhygiene, der tief kariös zerstörte Zahn 47 und ein langjähriger Nikotinkonsum von etwa 20 Zigaretten täglich zu nennen. Die Familienanamnese sei unauffällig.",
      ],
    },
    {
      zu: "Bisherige Diagnostik",
      saetze: [
        "Extraoral zeigte sich eine ausgeprägte Schwellung des rechten Unterkiefers mit Ausdehnung in die submandibuläre und submentale Loge, mit Rötung, Überwärmung und hochgradiger Druckdolenz. Die zervikalen und submandibulären Lymphknoten rechts waren schmerzhaft vergrößert; es bestand eine Kieferklemme mit einer Mundöffnung von etwa 20 mm.",
        "Intraoral war Zahn 47 tief kariös zerstört, perkussionsempfindlich und avital. Es zeigten sich eine vestibuläre und linguale Schwellung, eine deutliche Vorwölbung und Rötung des rechten Mundbodens sowie Eiteraustritt aus dem Sulkus distal von 47.",
        "Besonders wichtig: Die Zunge war nach kranial und zur Gegenseite verdrängt.",
        "Im OPG zeigten sich eine tiefe Destruktion von 47 mit deutlicher periapikaler Radioluzenz und vollständiger Unterbrechung der Lamina dura, jedoch kein Hinweis auf eine Fraktur.",
      ],
    },
    {
      zu: "Medikation und Procedere",
      saetze: [
        "Eine Medikation haben wir in der Praxis nicht angesetzt, da der Patient sofort stationär eingewiesen wird.",
        "In der Klinik werden zunächst die Atemwege beurteilt und, falls nötig, gesichert. Zur Beurteilung der Ausdehnung ist eine kontrastmittelgestützte CT vorgesehen.",
        "Danach erfolgen eine intravenöse Antibiose unter Beachtung der Clindamycinallergie sowie die Inzision und Drainage des Abszesses in Allgemeinanästhesie mit mikrobiologischer Untersuchung des Eiters.",
        "Zahn 47 wird als Ursache extrahiert; anschließend sind engmaschige Verlaufskontrollen geplant.",
        DANKE,
      ],
    },
    {
      zu: "Mögliche Rückfragen",
      saetze: [
        "Für einen odontogenen Abszess spricht ein eindeutiger Zahnbefund als Ursache, hier der avitale, tief zerstörte Zahn 47 mit periapikaler Läsion. Nicht odontogene Abszesse entstehen zum Beispiel aus Lymphknoten, Speicheldrüsen oder Hautverletzungen, ohne Bezug zu einem Zahn.",
        "Das OPG zeigt nur die Ursache am Zahn. Die Ausbreitung in die Logen beurteilen wir mit einer kontrastmittelgestützten CT.",
        "Bei Clindamycinallergie kommt zum Beispiel Ampicillin mit Sulbactam intravenös in Frage, sofern keine Penicillinallergie besteht.",
      ],
    },
  ],
});

// ---------------------------------------------------------------------------
// 6. Alveolitis sicca 15 → Kürettage (überarbeitete Fassung)
// ---------------------------------------------------------------------------
export const alveolitis15: CaseInput = vorstellungsFall({
  id: "vorstellung-alveolitis-15",
  version: 2,
  title: "Alveolitis sicca regio 15",
  untertitel: "Rauchen direkt nach Extraktion, Diabetes, Penicillinallergie, Alveogyl",
  anrede: "Herrn Dr. Seidel",
  partner: "Dr. Seidel (Kollege)",
  info: {
    diagnose: "Alveolitis sicca an Zahn 15 nach Zahnextraktion",
    name: "Frau Sabine Keller, 47 Jahre",
    anamnese: [
      "Zahn 15 vor etwa fünf Tagen gezogen, direkt nach der Sitzung geraucht",
      "seit 2 Tagen zunehmende starke Schmerzen, stechend und pochend",
      "Zahnfleisch gerötet und geschwollen",
      "unangenehmer Geschmack im Mund, starker Mundgeruch",
      "Schmerzmittel helfen nur kurzzeitig",
    ],
    vorerkrankungen: ["arterielle Hypertonie", "Diabetes mellitus"],
    medikation: ["Ramipril 5 mg (1–0–0)", "Metformin 500 mg (1–0–0)"],
    allergien: "Penicillinallergie",
    risikofaktoren: ["Nikotinkonsum, ca. 10 Zigaretten täglich", "arterielle Hypertonie", "Diabetes mellitus"],
    familienanamnese: "unauffällig",
  },
  diagnostik: [
    {
      label: "Extraorale Untersuchung",
      wert: ["extraoraler Befund unauffällig", "keine Weichteilschwellung, keine zervikale Lymphadenopathie"],
    },
    {
      label: "Intraorale Untersuchung",
      wert: [
        "weitgehend leere Extraktionsalveole regio 15",
        "fehlendes Blutkoagulum",
        "freiliegende Alveolenwand, grauweißlicher Belag",
        "ausgeprägte Druckdolenz der Extraktionsalveole",
      ],
    },
    {
      label: "Zahnfilm regio 15",
      wert: [
        "keine relevanten ossären Auffälligkeiten",
        "kein Hinweis auf verbliebenes Wurzelfragment",
        "kein Nachweis eines Fremdkörpers",
      ],
    },
  ],
  neueMedikation: "Ibuprofen 600 mg bei Bedarf",
  procedere: [
    "Aufklärung über die Diagnose Alveolitis sicca",
    "Lokalanästhesie regio 15",
    "vorsichtige Wundreinigung (Kürettage) und Spülung mit steriler NaCl-Lösung 0,9 %",
    "medikamentöse Einlage (Alveogyl)",
    "Optimierung der Mundhygiene, Rauchverzicht, weiche Kost",
    "Verlaufskontrolle nach 24–48 Stunden; bei persistierenden Schmerzen Wechsel der Einlage",
  ],
  actor: {
    role: "kollege",
    name: "Dr. Frank Seidel",
    voice: "Schedar",
    sprechweise:
      "Kollege Mitte fünfzig, entspannt und trocken-humorvoll, tiefe, etwas brummige Stimme; spricht locker und eher langsam, sagt öfter „na ja“, „hm, typisch“; nicht überdeutlich.",
    persona: `${KOLLEGE_ROLLE} Du bist entspannt, legst aber Wert auf saubere Diagnostik und klare Patientenführung.`,
    facts: [
      "Achte darauf, ob die Röntgenkontrolle (Ausschluss Wurzelrest/Fremdkörper), der Rauchverzicht und die Penicillinallergie erwähnt werden.",
      "Achte auf Metformin 500 mg einmal täglich und Ramipril 5 mg.",
    ],
    followUpQuestions: [
      "Wann wurde der Zahn gezogen?",
      "Was hat der Zahnfilm gezeigt?",
      "Was legen Sie in die Alveole ein?",
      "Was machen Sie, wenn die Schmerzen bleiben?",
    ],
  },
  vocabulary: [
    "Alveolitis sicca", "Dry Socket", "Extraktionsalveole", "Blutkoagulum", "Alveolenwand", "Zahnfilm", "ossär",
    "Wurzelfragment", "Fremdkörper", "zervikale Lymphadenopathie", "Kürettage", "Kochsalzlösung", "Alveogyl",
    "Metformin", "Ramipril", "Ibuprofen", "Diabetes mellitus", "Penicillinallergie", "regio 15", "Foetor ex ore",
  ],
  beispiele: [
    {
      zu: "Einstieg und Anamnese",
      saetze: [
        einstieg("Herr Dr. Seidel", true),
        "Es handelt sich um Frau Sabine Keller, 47 Jahre alt, mit einer Alveolitis sicca regio 15 nach Zahnextraktion.",
        "Der Zahn 15 sei vor etwa fünf Tagen extrahiert worden; direkt nach der Sitzung habe die Patientin geraucht.",
        "Seit zwei Tagen habe sie zunehmende, starke, stechende und pochende Schmerzen. Das Zahnfleisch sei gerötet und geschwollen.",
        "Außerdem klage sie über einen unangenehmen Geschmack und einen ausgeprägten Foetor ex ore. Schmerzmittel hülfen nur kurzzeitig.",
      ],
    },
    {
      zu: "Vorgeschichte und Risikofaktoren",
      saetze: [
        "An Vorerkrankungen seien eine arterielle Hypertonie und ein Diabetes mellitus bekannt. Sie nehme Ramipril 5 mg und Metformin 500 mg jeweils morgens ein.",
        "Es bestehe eine Penicillinallergie, die Familienanamnese sei unauffällig.",
        "Als Risikofaktoren sind der Nikotinkonsum von etwa zehn Zigaretten täglich – insbesondere das Rauchen direkt nach der Extraktion – sowie die Hypertonie und der Diabetes mellitus zu nennen.",
      ],
    },
    {
      zu: "Bisherige Diagnostik",
      saetze: [
        "Der extraorale Befund war unauffällig, ohne Schwellung oder zervikale Lymphadenopathie.",
        "Intraoral zeigte sich eine weitgehend leere Extraktionsalveole regio 15 ohne Blutkoagulum, mit freiliegender Alveolenwand und grauweißlichem Belag; die Alveole war ausgeprägt druckdolent.",
        "Im Zahnfilm regio 15 zeigten sich keine relevanten ossären Auffälligkeiten; ein Wurzelfragment oder Fremdkörper war nicht nachweisbar.",
      ],
    },
    {
      zu: "Medikation und Procedere",
      saetze: [
        "Zur Schmerztherapie wurde Ibuprofen 600 mg bei Bedarf angesetzt.",
        "Nach der Aufklärung über die Diagnose erfolgen in Lokalanästhesie eine vorsichtige Wundreinigung und die Spülung der Alveole mit steriler Kochsalzlösung 0,9 %; danach legen wir Alveogyl ein.",
        "Die Patientin soll ihre Mundhygiene verbessern, nicht rauchen und weiche Kost essen.",
        "Nach 24 bis 48 Stunden kontrollieren wir die Wundheilung; bei anhaltenden Schmerzen wird die Einlage gewechselt.",
        DANKE,
      ],
    },
  ],
});

// ---------------------------------------------------------------------------
// 7. Postoperative Nachblutung nach Extraktion 14 → Kürettage, Blutstillung
// ---------------------------------------------------------------------------
export const nachblutung14: CaseInput = vorstellungsFall({
  id: "vorstellung-nachblutung-14",
  version: 2,
  title: "Postoperative Nachblutung nach Extraktion 14",
  untertitel: "Sickerblutung unter Apixaban, Vorhofflimmern, Naht",
  anrede: "Frau Dr. Simon",
  partner: "Dr. Simon (Kollegin)",
  info: {
    diagnose: "Postoperative Nachblutung nach Extraktion des Zahnes 14",
    name: "Herr Werner Schneider, 68 Jahre",
    anamnese: [
      "Zahn 14 vor 5 Tagen entfernt",
      "seit 2 Tagen Blutung aus der Wunde, durch Aufbeißen auf eine Kompresse kurzfristig kontrollierbar",
      "anhaltende Sickerblutung",
      "keine Schmerzen",
      "mehrfaches Spülen mit Kamillentee",
      "Allgemeinzustand gut, kein Schwindel, keine Kreislaufbeschwerden",
    ],
    vorerkrankungen: ["Vorhofflimmern", "arterielle Hypertonie"],
    medikation: ["Ramipril 2,5 mg (1–0–0)", "Apixaban 5 mg (1–0–1)"],
    allergien: "Heuschnupfen",
    risikofaktoren: [
      "Antikoagulation mit Apixaban",
      "wiederholte mechanische Irritation der Wunde",
      "intensive Mundspülungen",
      "arterielle Hypertonie",
    ],
    familienanamnese: "unauffällig",
  },
  diagnostik: [
    {
      label: "Extraorale Untersuchung",
      wert: [
        "Allgemeinzustand stabil, keine Zeichen einer Kreislaufinstabilität",
        "keine relevante Weichteilschwellung",
        "keine zervikale Lymphadenopathie",
      ],
    },
    {
      label: "Intraorale Untersuchung",
      wert: [
        "frische Nachblutung aus der Extraktionsalveole regio 14",
        "fragiles, teilweise gelöstes Blutkoagulum",
        "aktive Sickerblutung",
        "keine ausgeprägten Entzündungszeichen",
      ],
    },
    {
      label: "Orthopantomogramm (OPG)",
      wert: [
        "regelrechte Extraktionsalveole regio 14",
        "kein Hinweis auf verbliebenes Wurzelfragment oder Fremdkörper",
        "keine relevante ossäre Auffälligkeit",
      ],
    },
  ],
  neueMedikation: "keine",
  procedere: [
    "Lokalanästhesie",
    "Entfernung des insuffizienten Koagulums und vorsichtige Kürettage der Alveole",
    "Blutstillung mit einem Hämostyptikum (z. B. Kollagenvlies)",
    "Wundadaptation mit Naht, erneute Kompression",
    "Verhaltensregeln: kein Alkohol und Tabak, weiche Kost, körperliche Schonung, keine kräftigen Mundspülungen",
    "Antikoagulation nicht eigenständig absetzen",
    "Verlaufskontrolle am nächsten Tag, Nahtentfernung nach 7–10 Tagen",
  ],
  actor: {
    role: "kollege",
    name: "Dr. Ulrike Simon",
    voice: "Leda",
    sprechweise:
      "Kollegin Mitte vierzig, ruhig, routiniert und pragmatisch; spricht im normalen Praxistempo, sagt „okay“, „gut“, „und der Kreislauf?“; nicht überdeutlich, eher beiläufig.",
    persona: `${KOLLEGE_ROLLE} Du achtest besonders auf Blutverdünner und den Kreislauf des Patienten.`,
    facts: [
      "Achte darauf, dass die Antikoagulation mit Apixaban als wichtigster Risikofaktor genannt wird und dass der Patient kreislaufstabil ist.",
      "Achte auf die korrekte Zahnangabe 14 und die Dosierungen Ramipril 2,5 mg und Apixaban 5 mg zweimal täglich.",
    ],
    followUpQuestions: [
      "Nimmt der Patient Blutverdünner?",
      "Ist er kreislaufstabil?",
      "Soll er das Apixaban jetzt absetzen?",
      "Wann sehen Sie ihn wieder?",
    ],
  },
  vocabulary: [
    "Nachblutung", "postoperativ", "Sickerblutung", "Extraktionsalveole", "Blutkoagulum", "Koagel", "Kürettage",
    "Hämostyptikum", "Kollagenvlies", "Wundadaptation", "Naht", "Kompression", "Apixaban", "Antikoagulation",
    "Vorhofflimmern", "Ramipril", "arterielle Hypertonie", "Kreislaufinstabilität", "Kamillentee", "regio 14",
  ],
  beispiele: [
    {
      zu: "Einstieg und Anamnese",
      saetze: [
        einstieg("Frau Dr. Simon", false),
        "Es handelt sich um Herrn Werner Schneider, 68 Jahre alt, mit einer postoperativen Nachblutung nach Extraktion des Zahnes 14.",
        "Der Zahn 14 sei vor fünf Tagen entfernt worden. Seit zwei Tagen blute die Wunde; durch Aufbeißen auf eine Kompresse habe er die Blutung jeweils kurzfristig kontrollieren können, es bestehe aber eine anhaltende Sickerblutung.",
        "Schmerzen habe er keine. Er habe mehrfach mit Kamillentee gespült.",
        "Sein Allgemeinzustand sei gut; Schwindel oder Kreislaufbeschwerden verneine er.",
      ],
    },
    {
      zu: "Vorgeschichte und Risikofaktoren",
      saetze: [
        "In der Allgemeinanamnese seien ein Vorhofflimmern und eine arterielle Hypertonie bekannt. Er nehme Ramipril 2,5 mg morgens sowie Apixaban 5 mg zweimal täglich ein.",
        "Er leide unter Heuschnupfen; die Familienanamnese sei unauffällig.",
        "Als Risikofaktoren sind vor allem die Antikoagulation mit Apixaban, die wiederholte mechanische Irritation der Wunde, die intensiven Mundspülungen sowie die Hypertonie zu nennen.",
      ],
    },
    {
      zu: "Bisherige Diagnostik",
      saetze: [
        "Der Patient war kreislaufstabil; extraoral zeigten sich weder eine relevante Schwellung noch eine zervikale Lymphadenopathie.",
        "Intraoral zeigte sich eine frische Nachblutung aus der Alveole regio 14 mit fragilem, teilweise gelöstem Koagel und aktiver Sickerblutung, jedoch ohne ausgeprägte Entzündungszeichen.",
        "Im OPG zeigte sich eine regelrechte Extraktionsalveole ohne Wurzelfragment, Fremdkörper oder relevante ossäre Auffälligkeiten.",
      ],
    },
    {
      zu: "Medikation und Procedere",
      saetze: [
        "Eine neue Medikation wurde nicht angesetzt.",
        "In Lokalanästhesie entfernen wir das insuffiziente Koagel und kürettieren die Alveole vorsichtig. Anschließend erfolgen die Blutstillung mit einem Hämostyptikum, die Wundadaptation mit Naht und eine erneute Kompression.",
        "Der Patient soll auf Alkohol und Tabak verzichten, weiche Kost essen, sich körperlich schonen und nicht kräftig spülen. Das Apixaban setzt er nicht eigenständig ab.",
        "Eine Kontrolle ist für morgen geplant, die Nahtentfernung nach sieben bis zehn Tagen.",
        DANKE,
      ],
    },
    {
      zu: "Mögliche Rückfragen",
      saetze: [
        "Nein, das Apixaban soll er wegen des Vorhofflimmerns nicht eigenmächtig absetzen; wir behandeln die Blutung lokal. Eine Pause wäre nur in Absprache mit dem Hausarzt oder Kardiologen möglich.",
      ],
    },
  ],
});

// ---------------------------------------------------------------------------
// 8. Medikamentenassoziierte Osteonekrose → Überweisung MKG
// ---------------------------------------------------------------------------
export const osteonekrose: CaseInput = vorstellungsFall({
  id: "vorstellung-osteonekrose",
  version: 2,
  title: "Medikamentenassoziierte Osteonekrose (MRONJ)",
  untertitel: "Nach Bisphosphonat i. v. und Extraktion, Mammakarzinom, Überweisung MKG",
  anrede: "Frau Dr. Arnold",
  partner: "Dr. Arnold (Kollegin)",
  info: {
    diagnose: "Medikamentenassoziierte Osteonekrose des Kiefers (MRONJ) im linken Unterkiefer",
    name: "Frau Claudia Weber, 63 Jahre",
    anamnese: [
      "Zahnextraktion im linken Unterkiefer vor etwa drei Monaten",
      "seit mehreren Wochen Schmerzen im linken Unterkiefer",
      "freiliegender Knochen im linken Unterkiefer",
      "unangenehmer Geschmack und starker Mundgeruch",
      "gelegentlicher Eiteraustritt aus dem betroffenen Bereich",
      "wunde Stelle am Zahnfleisch mit verzögerter Heilung nach der Extraktion",
      "zunehmende Beschwerden trotz bisheriger Behandlung",
    ],
    vorerkrankungen: ["Z. n. Therapie eines Mammakarzinoms", "arterielle Hypertonie"],
    medikation: [
      "intravenöse Bisphosphonattherapie, zuletzt vor etwa 4 Monaten, aktuell pausiert",
      "Ramipril 5 mg (1–0–0)",
      "Analgetika bei Bedarf",
    ],
    allergien: "keine",
    risikofaktoren: ["vorausgegangene intravenöse Bisphosphonattherapie", "vorausgegangene Zahnextraktion"],
    familienanamnese: "unauffällig",
  },
  diagnostik: [
    {
      label: "Extraorale Untersuchung",
      wert: [
        "lokale Druckdolenz im linken Unterkiefer",
        "keine ausgeprägte extraorale Schwellung",
        "keine zervikale Lymphadenopathie, keine Sensibilitätsstörungen",
      ],
    },
    {
      label: "Intraorale Untersuchung",
      wert: [
        "freiliegender nekrotischer Knochen im linken Unterkiefer",
        "gerötete und entzündlich veränderte Umgebungsmukosa",
        "ulzerierte Schleimhautareale mit fibrinösen Belägen",
        "purulente Sekretion bei Druck",
        "verzögerte lokale Schleimhautheilung",
      ],
    },
    {
      label: "Orthopantomogramm (OPG)",
      wert: [
        "irreguläre Knochenstruktur im betroffenen Unterkieferareal",
        "osteolytische und sklerotische Knochenveränderungen",
        "Verdacht auf Sequesterbildung",
        "Ausdehnung im OPG nur eingeschränkt beurteilbar",
      ],
    },
  ],
  neueMedikation: ["antiseptische Mundspüllösung, z. B. Chlorhexidin", "ggf. antibiotische Therapie bei Superinfektion"],
  procedere: [
    "Aufklärung über das Krankheitsbild, die Entstehung und den Zusammenhang mit der Bisphosphonattherapie",
    "Überweisung an die Mund-, Kiefer- und Gesichtschirurgie",
    "DVT bzw. CT zur Beurteilung der Ausdehnung, interdisziplinäre Abstimmung mit der Onkologie",
    "antiseptische Lokaltherapie",
    "definitive chirurgische Sanierung durch die MKG-Chirurgie: ggf. Sequestrektomie mit Débridement, Glättung scharfer Knochenkanten und plastischer Weichteildeckung",
    "engmaschige klinische Kontrolle der Wundheilung und der Infektzeichen",
  ],
  actor: {
    role: "kollege",
    name: "Dr. Monika Arnold",
    voice: "Aoede",
    sprechweise:
      "Kollegin Anfang vierzig, aufmerksam und ernst bei diesem Thema, aber kollegial-locker im Ton; spricht zügig, mit kurzen „okay“, „hm“, und hakt präzise nach. Nicht wie eine Vorleserin.",
    persona: `${KOLLEGE_ROLLE} Du kennst dich mit Kieferosteonekrosen gut aus und willst sicher sein, dass das auslösende Medikament benannt wird.`,
    facts: [
      "Achte darauf, ob die intravenöse Bisphosphonattherapie als Ursache genannt wird. Wenn nicht, frage gezielt danach.",
      "Achte darauf, dass keine weitere Extraktion oder Kürettage in der Praxis geplant wird, sondern die Überweisung in die MKG-Chirurgie.",
    ],
    followUpQuestions: [
      "Welche Medikamente hat die Patientin bekommen?",
      "Wann war die letzte Bisphosphonat-Infusion?",
      "Reicht das OPG für die Beurteilung?",
      "Wie geht es jetzt weiter?",
    ],
  },
  vocabulary: [
    "Osteonekrose", "MRONJ", "medikamentenassoziiert", "Bisphosphonat", "intravenös", "Mammakarzinom", "nekrotisch",
    "Umgebungsmukosa", "ulzeriert", "fibrinös", "purulent", "osteolytisch", "sklerotisch", "Sequester",
    "Sequestrektomie", "Débridement", "plastische Deckung", "MKG-Chirurgie", "DVT", "Onkologie", "Chlorhexidin",
    "Superinfektion", "Ramipril", "Lymphadenopathie",
  ],
  beispiele: [
    {
      zu: "Einstieg und Anamnese",
      saetze: [
        einstieg("Frau Dr. Arnold", true),
        "Es handelt sich um Frau Claudia Weber, 63 Jahre alt, mit Verdacht auf eine medikamentenassoziierte Osteonekrose des Kiefers im linken Unterkiefer.",
        "Vor etwa drei Monaten sei ihr im linken Unterkiefer ein Zahn entfernt worden. Seitdem heile die Wunde verzögert, und seit mehreren Wochen habe sie dort Schmerzen.",
        "Ihr sei freiliegender Knochen aufgefallen; zudem klage sie über einen unangenehmen Geschmack, starken Foetor ex ore und gelegentlichen Eiteraustritt. Die Beschwerden hätten trotz bisheriger Behandlung zugenommen.",
      ],
    },
    {
      zu: "Vorgeschichte und Risikofaktoren",
      saetze: [
        "In der Allgemeinanamnese seien ein behandeltes Mammakarzinom und eine arterielle Hypertonie bekannt.",
        "Sie habe eine intravenöse Bisphosphonattherapie erhalten, zuletzt vor etwa vier Monaten; aktuell sei diese pausiert. Außerdem nehme sie Ramipril 5 mg morgens und bei Bedarf Analgetika ein.",
        "Allergien seien nicht bekannt, die Familienanamnese sei unauffällig. Die entscheidenden Risikofaktoren sind die intravenöse Bisphosphonattherapie und die vorausgegangene Extraktion.",
      ],
    },
    {
      zu: "Bisherige Diagnostik",
      saetze: [
        "Extraoral zeigte sich eine lokale Druckdolenz im linken Unterkiefer, ohne ausgeprägte Schwellung, Lymphadenopathie oder Sensibilitätsstörungen.",
        "Intraoral zeigte sich freiliegender nekrotischer Knochen mit geröteter, entzündlich veränderter Umgebungsmukosa, ulzerierten Arealen mit fibrinösen Belägen und purulenter Sekretion bei Druck.",
        "Im OPG zeigten sich eine irreguläre Knochenstruktur mit osteolytischen und sklerotischen Veränderungen und der Verdacht auf eine Sequesterbildung; die Ausdehnung ist im OPG jedoch nur eingeschränkt beurteilbar.",
      ],
    },
    {
      zu: "Medikation und Procedere",
      saetze: [
        "Neu angesetzt wurde eine antiseptische Mundspüllösung mit Chlorhexidin; bei einer Superinfektion ist gegebenenfalls eine Antibiose nötig.",
        "Wir klären die Patientin über das Krankheitsbild und den Zusammenhang mit der Bisphosphonattherapie auf und überweisen sie an die Mund-, Kiefer- und Gesichtschirurgie.",
        "Dort sind eine DVT oder CT zur Ausdehnungsbeurteilung und die Abstimmung mit der Onkologie vorgesehen. Die definitive Sanierung erfolgt durch die MKG-Chirurgie, gegebenenfalls mit Sequestrektomie, Débridement, Glättung scharfer Knochenkanten und plastischer Deckung.",
        "Bis dahin erfolgen eine antiseptische Lokaltherapie und engmaschige Kontrollen.",
        DANKE,
      ],
    },
  ],
});

// ---------------------------------------------------------------------------
// 9. Plattenepithelkarzinom der Zunge → Überweisung MKG
// ---------------------------------------------------------------------------
export const zungenkarzinom: CaseInput = vorstellungsFall({
  id: "vorstellung-zungenkarzinom",
  title: "Verdacht auf Plattenepithelkarzinom der Zunge",
  untertitel: "Ulkus am linken Zungenrand, Raucher, dringende Überweisung MKG",
  anrede: "Herrn Dr. Roth",
  partner: "Dr. Roth (Kollege)",
  info: {
    diagnose: "Verdacht auf Plattenepithelkarzinom am linken lateralen Zungenrand",
    name: "Herr Daniel Weber, 54 Jahre",
    anamnese: [
      "seit etwa 10 Wochen wunde Stelle am linken Zungenrand",
      "anfangs nur Schmerzen bei scharfen Speisen, inzwischen auch in Ruhe",
      "gelegentliche Blutung der Wunde bei Berührung",
      "zunehmendes Fremdkörpergefühl im Bereich der Zunge",
      "Beschwerden beim Schlucken",
    ],
    vorerkrankungen: "keine bekannt",
    medikation: "keine Dauermedikation",
    allergien: "Heuschnupfen",
    risikofaktoren: ["Nikotinkonsum: ca. 25 Packungsjahre", "regelmäßiger Alkoholkonsum"],
    familienanamnese: "unauffällig",
  },
  diagnostik: [
    {
      label: "Extraorale Untersuchung",
      wert: [
        "keine Gesichtsschwellung",
        "submandibulärer Lymphknoten links tastbar, wenig verschieblich und schmerzlos",
        "keine weiteren zervikalen Lymphknotenvergrößerungen",
        "stabiler Allgemeinzustand",
      ],
    },
    {
      label: "Intraorale Untersuchung",
      wert: [
        "ulzerierende Läsion am linken lateralen Zungenrand, ca. 2,5 × 1,5 cm",
        "unscharfe, derbe Läsionsränder",
        "zentraler nekrotischer Belag mit fibrinösen Auflagerungen",
        "Kontaktblutung",
        "eingeschränkte Zungenbeweglichkeit nach links",
      ],
    },
    {
      label: "Orthopantomogramm (OPG)",
      wert: ["kein Hinweis auf eine odontogene Ursache", "keine eindeutige knöcherne Destruktion"],
    },
  ],
  neueMedikation: "keine",
  procedere: [
    "Aufklärung über den dringenden Karzinomverdacht",
    "zeitnahe Überweisung an die Mund-, Kiefer- und Gesichtschirurgie",
    "Inzisionsbiopsie zur histopathologischen Diagnosesicherung",
    "weiterführende Bildgebung (CT/MRT) zur Beurteilung der Tumorausdehnung und zum TNM-Staging",
    "interdisziplinäre Tumorkonferenz",
    "bei Bestätigung: Tumorresektion, ggf. partielle Glossektomie und Neck Dissection",
    "Nikotin- und Alkoholkarenz, engmaschige Nachsorge",
  ],
  actor: {
    role: "kollege",
    name: "Dr. Christian Roth",
    voice: "Umbriel",
    sprechweise:
      "Erfahrener Kollege Mitte fünfzig, wird bei diesem Befund sehr aufmerksam und ernst; spricht ruhig, aber zügig, mit „hm“, „okay“, „wie groß genau?“; kollegial, nicht überdeutlich.",
    persona: `${KOLLEGE_ROLLE} Du nimmst Schleimhautveränderungen sehr ernst und willst eine schnelle Abklärung.`,
    facts: [
      "Achte darauf, dass Größe (2,5 × 1,5 cm), Lokalisation (linker lateraler Zungenrand) und der tastbare, wenig verschiebliche Lymphknoten submandibulär links genannt werden.",
      "Achte darauf, dass NICHT in der Praxis biopsiert oder abgewartet wird, sondern zeitnah an die MKG-Chirurgie überwiesen wird.",
    ],
    followUpQuestions: [
      "Wie lange besteht die Läsion schon?",
      "Wie groß ist die Läsion genau, und wie sieht sie aus?",
      "Wie sind die Lymphknoten?",
      "Welche Risikofaktoren hat der Patient?",
    ],
  },
  vocabulary: [
    "Plattenepithelkarzinom", "Karzinomverdacht", "lateraler Zungenrand", "ulzerierend", "Läsion", "derb", "nekrotisch",
    "fibrinös", "Kontaktblutung", "Zungenbeweglichkeit", "submandibulär", "zervikal", "Lymphknoten", "Packungsjahre",
    "Inzisionsbiopsie", "histopathologisch", "TNM-Staging", "Tumorkonferenz", "Tumorresektion", "Glossektomie",
    "Neck Dissection", "Nikotinkarenz", "odontogen",
  ],
  beispiele: [
    {
      zu: "Einstieg und Anamnese",
      saetze: [
        einstieg("Herr Dr. Roth", false),
        "Es handelt sich um Herrn Daniel Weber, 54 Jahre alt, mit dringendem Verdacht auf ein Plattenepithelkarzinom am linken lateralen Zungenrand.",
        "Der Patient berichtete über eine seit etwa zehn Wochen bestehende wunde Stelle am linken Zungenrand. Anfangs habe sie nur bei scharfen Speisen geschmerzt, inzwischen auch in Ruhe.",
        "Bei Berührung blute die Stelle gelegentlich. Zudem habe er ein zunehmendes Fremdkörpergefühl an der Zunge und Beschwerden beim Schlucken.",
      ],
    },
    {
      zu: "Vorgeschichte und Risikofaktoren",
      saetze: [
        "Vorerkrankungen seien nicht bekannt, eine Dauermedikation bestehe nicht. Er leide unter Heuschnupfen; die Familienanamnese sei unauffällig.",
        "Als Risikofaktoren sind ein Nikotinkonsum von etwa 25 Packungsjahren und ein regelmäßiger Alkoholkonsum zu nennen.",
      ],
    },
    {
      zu: "Bisherige Diagnostik",
      saetze: [
        "Extraoral zeigte sich keine Gesichtsschwellung. Submandibulär links war ein Lymphknoten tastbar, wenig verschieblich und schmerzlos; weitere zervikale Lymphknoten waren nicht vergrößert. Der Allgemeinzustand war stabil.",
        "Intraoral zeigte sich am linken lateralen Zungenrand eine ulzerierende Läsion von etwa 2,5 × 1,5 cm mit unscharfen, derben Rändern, einem zentralen nekrotischen Belag mit fibrinösen Auflagerungen und Kontaktblutung. Die Zungenbeweglichkeit nach links war eingeschränkt.",
        "Im OPG fand sich kein Hinweis auf eine odontogene Ursache und keine eindeutige knöcherne Destruktion.",
      ],
    },
    {
      zu: "Medikation und Procedere",
      saetze: [
        "Eine Medikation wurde nicht angesetzt.",
        "Wir haben den Patienten über den dringenden Karzinomverdacht aufgeklärt und überweisen ihn zeitnah an die Mund-, Kiefer- und Gesichtschirurgie.",
        "Dort erfolgen eine Inzisionsbiopsie zur histopathologischen Sicherung sowie eine CT oder MRT zur Beurteilung der Ausdehnung und zum TNM-Staging; anschließend wird der Fall in der interdisziplinären Tumorkonferenz besprochen.",
        "Bei Bestätigung ist eine Tumorresektion, gegebenenfalls mit partieller Glossektomie und Neck Dissection, vorgesehen. Der Patient soll auf Nikotin und Alkohol verzichten; eine engmaschige Nachsorge ist geplant.",
        DANKE,
      ],
    },
  ],
});

// ---------------------------------------------------------------------------
// 10. Leukoplakie → Biopsie + Überweisung MKG
// ---------------------------------------------------------------------------
export const leukoplakie: CaseInput = vorstellungsFall({
  id: "vorstellung-leukoplakie",
  title: "Leukoplakie der ventralen Zungenfläche",
  untertitel: "Nicht abstreifbare weiße Läsion, Raucher, Biopsie und Überweisung MKG",
  anrede: "Frau Dr. Krämer",
  partner: "Dr. Krämer (Kollegin)",
  info: {
    diagnose: "Leukoplakie der ventralen Zungenfläche",
    name: "Herr Michael Bauer, 58 Jahre",
    anamnese: [
      "weißlicher Fleck an der Unterseite der Zunge, seit mehreren Wochen bestehend",
      "Stelle im Verlauf härter und rauer geworden, keine Druckempfindlichkeit",
      "Brennen bei scharfen Speisen",
      "Zungenbewegung, Sprechen und Schlucken problemlos",
    ],
    vorerkrankungen: ["arterielle Hypertonie", "chronische Bronchitis"],
    medikation: "Amlodipin 5 mg (1–0–0)",
    allergien: "Heuschnupfen",
    risikofaktoren: [
      "Nikotinkonsum: ca. 10 Zigaretten täglich seit 25 Jahren",
      "regelmäßiger Alkoholkonsum",
      "verzögerte zahnärztliche Abklärung",
    ],
    familienanamnese: "Vater: Tumorerkrankung unklarer Genese",
  },
  diagnostik: [
    {
      label: "Extraorale Untersuchung",
      wert: ["extraoraler Befund unauffällig", "zervikale Lymphknoten schmerzlos, nicht vergrößert", "keine Schwellung"],
    },
    {
      label: "Intraorale Untersuchung",
      wert: [
        "weißliche, nicht abstreifbare Läsion ventral an der Zunge, ca. 1 × 1 cm",
        "derbe Konsistenz bei Palpation, raue Oberfläche, unscharfe Begrenzung",
        "keine eindeutige Ulzeration, keine Druckdolenz",
      ],
    },
    {
      label: "Orthopantomogramm (OPG)",
      wert: ["kein Hinweis auf eine odontogene Ursache", "keine eindeutige knöcherne Destruktion"],
    },
    { label: "Differenzialdiagnosen", wert: ["Plattenepithelkarzinom", "Lichen planus", "Candidose"] },
  ],
  neueMedikation: "keine",
  procedere: [
    "Verzicht auf Nikotin und Reduktion des Alkoholkonsums",
    "Inzisionsbiopsie in Lokalanästhesie, histopathologische Untersuchung",
    "Überweisung an die Mund-, Kiefer- und Gesichtschirurgie",
    "ggf. CT/MRT zur Ausdehnungsdiagnostik bei Verdacht auf ein invasives Karzinom",
    "regelmäßige klinische Verlaufskontrollen",
  ],
  actor: {
    role: "kollege",
    name: "Dr. Nadine Krämer",
    voice: "Callirrhoe",
    sprechweise:
      "Kollegin Anfang fünfzig, sachlich, freundlich und genau; spricht im normalen Praxistempo, sagt „mhm“, „okay“, „abstreifbar?“; kollegial, nicht überdeutlich.",
    persona: `${KOLLEGE_ROLLE} Du achtest bei Schleimhautbefunden auf genaue Beschreibung und Differenzialdiagnosen.`,
    facts: [
      "Achte darauf, dass die Läsion als NICHT abstreifbar beschrieben wird (Abgrenzung zur Candidose) und die Größe 1 × 1 cm genannt wird.",
      "Achte auf die Familienanamnese (Vater mit Tumorerkrankung) und die Risikofaktoren Rauchen und Alkohol.",
    ],
    followUpQuestions: [
      "Ließ sich der Belag abstreifen?",
      "An welche Differenzialdiagnosen denken Sie?",
      "Warum ist eine Biopsie nötig?",
      "Gibt es Auffälligkeiten in der Familienanamnese?",
    ],
  },
  vocabulary: [
    "Leukoplakie", "ventrale Zungenfläche", "Läsion", "abstreifbar", "Palpation", "derb", "Ulzeration", "Druckdolenz",
    "Differenzialdiagnose", "Plattenepithelkarzinom", "Lichen planus", "Candidose", "Inzisionsbiopsie", "histopathologisch",
    "präkanzerös", "Amlodipin", "chronische Bronchitis", "Genese", "Ausdehnungsdiagnostik",
  ],
  beispiele: [
    {
      zu: "Einstieg und Anamnese",
      saetze: [
        einstieg("Frau Dr. Krämer", false),
        "Es handelt sich um Herrn Michael Bauer, 58 Jahre alt, mit einer Leukoplakie der ventralen Zungenfläche.",
        "Der Patient berichtete über einen seit mehreren Wochen bestehenden weißlichen Fleck an der Zungenunterseite. Die Stelle sei im Verlauf härter und rauer geworden, sei aber nicht druckempfindlich.",
        "Bei scharfen Speisen brenne sie. Zungenbewegung, Sprechen und Schlucken seien unauffällig.",
      ],
    },
    {
      zu: "Vorgeschichte und Risikofaktoren",
      saetze: [
        "An Vorerkrankungen seien eine arterielle Hypertonie und eine chronische Bronchitis bekannt; er nehme Amlodipin 5 mg morgens ein. Er leide unter Heuschnupfen.",
        "In der Familienanamnese sei eine Tumorerkrankung des Vaters unklarer Genese bekannt.",
        "Als Risikofaktoren sind ein Nikotinkonsum von etwa zehn Zigaretten täglich seit 25 Jahren, ein regelmäßiger Alkoholkonsum sowie die verzögerte zahnärztliche Abklärung zu nennen.",
      ],
    },
    {
      zu: "Bisherige Diagnostik",
      saetze: [
        "Der extraorale Befund war unauffällig; die zervikalen Lymphknoten waren schmerzlos und nicht vergrößert.",
        "Intraoral zeigte sich ventral an der Zunge eine weißliche, nicht abstreifbare Läsion von etwa 1 × 1 cm mit derber Konsistenz, rauer Oberfläche und unscharfer Begrenzung, ohne eindeutige Ulzeration und ohne Druckdolenz.",
        "Im OPG fand sich kein Hinweis auf eine odontogene Ursache und keine knöcherne Destruktion.",
        "Differenzialdiagnostisch kommen ein Plattenepithelkarzinom, ein Lichen planus und eine Candidose in Frage.",
      ],
    },
    {
      zu: "Medikation und Procedere",
      saetze: [
        "Eine Medikation wurde nicht angesetzt.",
        "Der Patient soll auf Nikotin verzichten und den Alkoholkonsum reduzieren. Zur Abklärung ist eine Inzisionsbiopsie in Lokalanästhesie mit histopathologischer Untersuchung vorgesehen; außerdem überweisen wir ihn an die MKG-Chirurgie.",
        "Bei Verdacht auf ein invasives Karzinom ist gegebenenfalls eine CT oder MRT zur Ausdehnungsdiagnostik nötig. Anschließend sind regelmäßige Verlaufskontrollen geplant.",
        DANKE,
      ],
    },
    {
      zu: "Mögliche Rückfragen",
      saetze: [
        "Eine Leukoplakie ist eine Ausschlussdiagnose und gilt als potenziell maligne Veränderung; nur die histopathologische Untersuchung zeigt, ob Dysplasien oder bereits ein Karzinom vorliegen.",
      ],
    },
  ],
});

// ---------------------------------------------------------------------------
// 11. Laterale Luxation 21 → Reposition und Schienung
// ---------------------------------------------------------------------------
export const lateraleLuxation21: CaseInput = vorstellungsFall({
  id: "vorstellung-laterale-luxation-21",
  title: "Laterale Luxation Zahn 21",
  untertitel: "Skateboard-Sturz, Reposition und Schienung, Schilddrüsenunterfunktion",
  anrede: "Herrn Dr. Hahn",
  partner: "Dr. Hahn (Kollege)",
  info: {
    diagnose: "Laterale Luxation des Zahnes 21",
    name: "Herr Jonas Müller, 24 Jahre",
    anamnese: [
      "heute Nachmittag beim Skateboardfahren gestürzt und mit dem Gesicht aufgeschlagen",
      "anfangs starke Schmerzen, aktuell Schmerzen beim Zubeißen; Zubeißen nicht mehr richtig möglich",
      "Druckempfindlichkeit, leichte Blutung am Zahnfleisch",
      "Ibuprofen mit geringer Wirkung",
      "Tetanusauffrischung vor 4 Jahren",
      "kein Erbrechen, keine Bewusstlosigkeit",
    ],
    vorerkrankungen: "Schilddrüsenunterfunktion",
    medikation: "L-Thyroxin 75 µg (1–0–0)",
    allergien: "Pollenallergie",
    risikofaktoren: ["regelmäßiges Skateboardfahren", "kein Mundschutz beim Sport"],
    familienanamnese: "unauffällig",
  },
  diagnostik: [
    {
      label: "Extraorale Untersuchung",
      wert: ["Schürfwunde an der Oberlippe", "leichte Schwellung der Oberlippe", "keine Sensibilitätsstörungen"],
    },
    {
      label: "Intraorale Untersuchung",
      wert: [
        "Zahn 21 nach palatinal verschoben",
        "feine Schmelzrisse an Zahn 21",
        "Zahn 21: Perkussionstest positiv, Vitalitätsprobe positiv",
        "Gingiva regio 21 gerötet und geschwollen",
        "keine Fremdkörper, keine Zahnfraktur",
      ],
    },
    {
      label: "Einzelzahnaufnahme",
      wert: [
        "keine Zahnfraktur, kein Hinweis auf eine Alveolarfortsatzfraktur",
        "keine periapikale Aufhellung",
        "leicht verbreiterter Parodontalspalt",
      ],
    },
  ],
  neueMedikation: "Ibuprofen 600 mg bei Bedarf",
  procedere: [
    "Lokalanästhesie",
    "Reposition des Zahnes 21 und flexible Schienung (ca. 4 Wochen)",
    "weiche Kost, körperliche Schonung",
    "engmaschige Kontrollen nach 1 Woche, 2 Wochen, 4 Wochen, 6 Monaten und 1 Jahr (inkl. Vitalitätsprobe)",
    "bei stärkeren Beschwerden: sofortige Wiedervorstellung",
  ],
  actor: {
    role: "kollege",
    name: "Dr. Felix Hahn",
    voice: "Puck",
    sprechweise:
      "Junger, sportlicher Kollege Anfang dreißig, locker und gut gelaunt, spricht schnell, sagt „ah, okay“, „klassisch Skateboard“, „und die Schiene?“; kollegial, nicht überdeutlich.",
    persona: `${KOLLEGE_ROLLE} Du interessierst dich für Zahntraumata und willst wissen, ob an alles gedacht wurde.`,
    facts: [
      "Achte darauf, dass die Richtung der Verschiebung (nach palatinal), der Tetanusschutz und der Ausschluss einer Bewusstlosigkeit genannt werden.",
      "Achte auf die korrekte Zahnangabe 21 und auf L-Thyroxin 75 µg.",
    ],
    followUpQuestions: [
      "Ist der Tetanusschutz aktuell?",
      "War der Patient bewusstlos?",
      "Wie lange bleibt die Schiene drin?",
      "Worauf achten Sie bei den Kontrollen?",
    ],
  },
  vocabulary: [
    "laterale Luxation", "Reposition", "Schienung", "flexible Schiene", "palatinal", "disloziert", "Schmelzinfraktion",
    "Perkussionstest", "Vitalitätsprobe", "Gingiva", "Einzelzahnaufnahme", "Alveolarfortsatzfraktur", "periapikal",
    "Parodontalspalt", "Tetanus", "L-Thyroxin", "Pollenallergie", "Pulpanekrose", "Ankylose", "Mundschutz",
  ],
  beispiele: [
    {
      zu: "Einstieg und Anamnese",
      saetze: [
        einstieg("Herr Dr. Hahn", false),
        "Es handelt sich um Herrn Jonas Müller, 24 Jahre alt, mit einer lateralen Luxation des Zahnes 21.",
        "Der Patient sei heute Nachmittag beim Skateboardfahren gestürzt und mit dem Gesicht aufgeschlagen. Anfangs habe er starke Schmerzen gehabt; aktuell schmerze der Zahn beim Zubeißen, richtig zubeißen könne er nicht mehr.",
        "Zudem bestünden eine Druckempfindlichkeit und eine leichte Zahnfleischblutung. Ibuprofen habe kaum geholfen.",
        "Bewusstlosigkeit oder Erbrechen verneine er; die letzte Tetanusauffrischung sei vor vier Jahren gewesen.",
      ],
    },
    {
      zu: "Vorgeschichte und Risikofaktoren",
      saetze: [
        "An Vorerkrankungen sei eine Schilddrüsenunterfunktion bekannt, die mit L-Thyroxin 75 µg morgens behandelt werde. Es bestehe eine Pollenallergie; die Familienanamnese sei unauffällig.",
        "Als Risikofaktor ist das regelmäßige Skateboardfahren ohne Mundschutz zu nennen.",
      ],
    },
    {
      zu: "Bisherige Diagnostik",
      saetze: [
        "Extraoral zeigten sich eine Schürfwunde und eine leichte Schwellung der Oberlippe, jedoch keine Sensibilitätsstörungen.",
        "Intraoral war der Zahn 21 nach palatinal disloziert und wies feine Schmelzrisse auf. Der Perkussionstest war positiv, die Vitalitätsprobe ebenfalls positiv; die Gingiva regio 21 war gerötet und geschwollen. Fremdkörper oder eine Zahnfraktur lagen nicht vor.",
        "In der Einzelzahnaufnahme zeigten sich weder eine Zahn- noch eine Alveolarfortsatzfraktur und keine periapikale Aufhellung, aber ein leicht verbreiterter Parodontalspalt.",
      ],
    },
    {
      zu: "Medikation und Procedere",
      saetze: [
        "Zur Schmerztherapie wurde Ibuprofen 600 mg bei Bedarf verordnet.",
        "In Lokalanästhesie wird der Zahn 21 reponiert und mit einer flexiblen Schiene für etwa vier Wochen stabilisiert.",
        "Der Patient soll weiche Kost essen und sich körperlich schonen.",
        "Kontrollen mit Vitalitätsprobe sind nach einer, zwei und vier Wochen sowie nach sechs Monaten und einem Jahr geplant; bei stärkeren Beschwerden soll er sich sofort wieder vorstellen.",
        DANKE,
      ],
    },
    {
      zu: "Mögliche Rückfragen",
      saetze: [
        "Bei den Kontrollen achten wir vor allem auf Zeichen einer Pulpanekrose, auf Wurzelresorptionen und auf eine Ankylose; deshalb prüfen wir jedes Mal die Vitalität und röntgen bei Bedarf.",
      ],
    },
  ],
});

// ---------------------------------------------------------------------------
// 12. Kronenfraktur 12 nach Trauma → Kompositfüllung
// ---------------------------------------------------------------------------
export const kronenfraktur12: CaseInput = vorstellungsFall({
  id: "vorstellung-kronenfraktur-12",
  title: "Kronenfraktur Zahn 12 nach Trauma",
  untertitel: "Schmelz-Dentin-Fraktur nach Sturz, Kompositaufbau",
  anrede: "Frau Dr. Busch",
  partner: "Dr. Busch (Kollegin)",
  info: {
    diagnose: "Unkomplizierte Kronenfraktur (Schmelz-Dentin-Fraktur) des Zahnes 12 nach Trauma",
    name: "Frau Laura Schneider, 20 Jahre",
    anamnese: [
      "vor etwa drei Stunden beim Inlineskaten gestürzt und mit dem Gesicht aufgeschlagen",
      "Stück vom rechten oberen Schneidezahn abgebrochen",
      "scharfe Kante am Zahn, stört an der Lippe",
      "Zahn empfindlich bei kalten Getränken",
      "leichte Schmerzen beim Zubeißen",
      "kein Zahnfleischbluten, keine Bewusstlosigkeit, keine Übelkeit, kein Erbrechen",
    ],
    vorerkrankungen: "keine",
    medikation: "keine",
    allergien: "keine",
    risikofaktoren: ["häufiges Inlineskaten ohne Mundschutz", "kleine Füllung an Zahn 12"],
    familienanamnese: "unauffällig",
  },
  diagnostik: [
    {
      label: "Extraorale Untersuchung",
      wert: [
        "leichte Schwellung der Oberlippe",
        "leichter Druckschmerz des labialen Weichgewebes",
        "keine sichtbaren Weichteilverletzungen der Oberlippe",
      ],
    },
    {
      label: "Intraorale Untersuchung",
      wert: [
        "Zahn 12: Fraktur der Schneidekante, Schmelz-Dentin-Fraktur, auf die Krone begrenzt",
        "keine Eröffnung der Pulpa, keine erhöhte Zahnbeweglichkeit",
        "Zahn 12: Perkussionstest leicht positiv, starke Reaktion auf Kälte",
        "Gingiva regio 12 intakt",
      ],
    },
    {
      label: "Einzelzahnaufnahme",
      wert: [
        "Fraktur auf den Kronenbereich begrenzt",
        "keine Wurzelfraktur, kein Hinweis auf eine Alveolarfortsatzfraktur",
        "keine periapikale Aufhellung",
        "leicht verbreiterter Parodontalspalt",
      ],
    },
  ],
  neueMedikation: "Ibuprofen 600 mg bei Bedarf",
  procedere: [
    "Lokalanästhesie",
    "Glättung und Abrundung der scharfen Frakturkante",
    "ggf. indirekte Überkappung bei pulpanaher Fraktur",
    "Rekonstruktion der fehlenden Zahnhartsubstanz mit Komposit (alternativ adhäsive Wiederbefestigung des Fragments, falls vorhanden)",
    "Ausarbeitung und Politur, Okklusions- und Ästhetikkontrolle",
    "Aufklärung über mögliche pulpale Komplikationen nach dem Trauma",
    "regelmäßige Verlaufskontrollen; bei Pulpanekrose ggf. Wurzelkanalbehandlung",
  ],
  actor: {
    role: "kollege",
    name: "Dr. Miriam Busch",
    voice: "Zephyr",
    sprechweise:
      "Kollegin Anfang dreißig, ästhetisch orientiert, freundlich und munter; spricht zügig, sagt „okay, super“, „und die Pulpa?“; kollegial, nicht überdeutlich.",
    persona: `${KOLLEGE_ROLLE} Du arbeitest viel mit Komposit und interessierst dich für Pulpa und Ästhetik.`,
    facts: [
      "Achte darauf, dass klar gesagt wird, dass die Pulpa NICHT eröffnet ist und keine Wurzelfraktur vorliegt.",
      "Achte auf die korrekte Zahnangabe 12 (nicht 11 oder 21).",
    ],
    followUpQuestions: [
      "Ist die Pulpa eröffnet?",
      "Hat die Patientin das abgebrochene Stück noch?",
      "Was machen Sie, wenn der Zahn später avital wird?",
      "Wann kontrollieren Sie den Zahn?",
    ],
  },
  vocabulary: [
    "Kronenfraktur", "Schmelz-Dentin-Fraktur", "unkompliziert", "Schneidekante", "Pulpa", "pulpanah", "indirekte Überkappung",
    "Komposit", "adhäsiv", "Fragment", "Okklusion", "Politur", "Perkussionstest", "labial", "Einzelzahnaufnahme",
    "Wurzelfraktur", "Alveolarfortsatzfraktur", "Parodontalspalt", "Pulpanekrose", "Wurzelkanalbehandlung",
  ],
  beispiele: [
    {
      zu: "Einstieg und Anamnese",
      saetze: [
        einstieg("Frau Dr. Busch", true),
        "Es handelt sich um Frau Laura Schneider, 20 Jahre alt, mit einer unkomplizierten Kronenfraktur des Zahnes 12 nach einem Trauma.",
        "Die Patientin sei vor etwa drei Stunden beim Inlineskaten gestürzt und mit dem Gesicht aufgeschlagen. Dabei sei ein Stück vom rechten oberen seitlichen Schneidezahn abgebrochen.",
        "Die scharfe Kante störe an der Lippe; der Zahn sei bei kalten Getränken empfindlich und schmerze leicht beim Zubeißen.",
        "Zahnfleischbluten, Bewusstlosigkeit, Übelkeit oder Erbrechen verneine sie.",
      ],
    },
    {
      zu: "Vorgeschichte und Risikofaktoren",
      saetze: [
        "Vorerkrankungen, Medikamente und Allergien seien nicht bekannt; die Familienanamnese sei unauffällig.",
        "Als Risikofaktoren sind das häufige Inlineskaten ohne Mundschutz und eine kleine vorbestehende Füllung an Zahn 12 zu nennen.",
      ],
    },
    {
      zu: "Bisherige Diagnostik",
      saetze: [
        "Extraoral zeigten sich eine leichte Schwellung der Oberlippe und ein leichter Druckschmerz labial, aber keine sichtbaren Weichteilverletzungen.",
        "Intraoral zeigte sich an Zahn 12 eine auf die Krone begrenzte Schmelz-Dentin-Fraktur der Schneidekante ohne Eröffnung der Pulpa und ohne erhöhte Beweglichkeit. Der Perkussionstest war leicht positiv, auf Kälte reagierte der Zahn stark; die Gingiva war intakt.",
        "Die Einzelzahnaufnahme bestätigte eine auf die Krone begrenzte Fraktur ohne Wurzel- oder Alveolarfortsatzfraktur und ohne periapikale Aufhellung; der Parodontalspalt war leicht verbreitert.",
      ],
    },
    {
      zu: "Medikation und Procedere",
      saetze: [
        "Zur Schmerztherapie wurde Ibuprofen 600 mg bei Bedarf verordnet.",
        "In Lokalanästhesie glätten wir zunächst die scharfe Frakturkante; bei pulpanaher Fraktur erfolgt eine indirekte Überkappung.",
        "Anschließend rekonstruieren wir den Zahn mit Komposit – falls das Fragment vorhanden ist, alternativ durch adhäsive Wiederbefestigung – und kontrollieren Okklusion und Ästhetik.",
        "Die Patientin wird über mögliche pulpale Komplikationen aufgeklärt; regelmäßige Kontrollen sind geplant, bei einer Pulpanekrose wäre eine Wurzelkanalbehandlung nötig.",
        DANKE,
      ],
    },
  ],
});

// ---------------------------------------------------------------------------
// 13. Irreversible Pulpitis nach Kronenpräparation 46 → Wurzelkanalbehandlung
// ---------------------------------------------------------------------------
export const pulpitis46: CaseInput = vorstellungsFall({
  id: "vorstellung-pulpitis-46",
  title: "Irreversible Pulpitis nach Kronenpräparation 46",
  untertitel: "Provisorium, Nachtschmerzen, Penicillinallergie, Wurzelkanalbehandlung",
  anrede: "Herrn Dr. Vogt",
  partner: "Dr. Vogt (Kollege)",
  info: {
    diagnose: "Irreversible Pulpitis an Zahn 46 nach Kronenpräparation",
    name: "Frau Anna Becker, 37 Jahre",
    anamnese: [
      "seit etwa 2 Tagen pochende Zahnschmerzen im rechten Unterkiefer",
      "Kauen kaum möglich",
      "Nachtschmerzen; Kälte und Wärme verstärken die Schmerzen",
      "Kronenpräparation an Zahn 46 vor fünf Tagen, mit Provisorium versorgt",
      "Ibuprofen hilft nur kurzzeitig",
    ],
    vorerkrankungen: ["arterielle Hypertonie", "Schilddrüsenunterfunktion"],
    medikation: ["Ramipril 5 mg (1–0–0)", "L-Thyroxin 175 µg (1–0–0)"],
    allergien: "Penicillinallergie",
    risikofaktoren: ["ausgedehnte kariöse Läsion an Zahn 46", "umfangreiche Kronenpräparation"],
    familienanamnese: "unauffällig",
  },
  diagnostik: [
    {
      label: "Extraorale Untersuchung",
      wert: ["extraoraler Befund unauffällig", "keine Weichteilschwellung", "keine zervikale Lymphadenopathie"],
    },
    {
      label: "Intraorale Untersuchung",
      wert: [
        "Zahn 46 mit provisorischer Krone versorgt",
        "reizlose Schleimhautverhältnisse",
        "Zahn 46 perkussionsempfindlich, Vitalitätsprobe stark positiv",
      ],
    },
    {
      label: "Zahnfilm regio 46",
      wert: [
        "Verschattung regio 46, vereinbar mit dem Provisorium",
        "keine periapikale Aufhellung",
        "leicht verbreiterter Desmodontalspalt, vereinbar mit beginnender Entzündung",
        "kein Hinweis auf eine Wurzelfraktur",
      ],
    },
  ],
  neueMedikation: "Ibuprofen 600 mg bei Bedarf",
  procedere: [
    "Lokalanästhesie",
    "Einleitung der Wurzelkanalbehandlung: Trepanation, Darstellung der Wurzelkanäle, initiale Aufbereitung",
    "medikamentöse Einlage (Ledermix) und provisorischer Verschluss",
    "Vermeidung harter Nahrung",
    "klinische Verlaufskontrolle",
  ],
  actor: {
    role: "kollege",
    name: "Dr. Jan Vogt",
    voice: "Enceladus",
    sprechweise:
      "Kollege Ende dreißig, Endodontie-begeistert, ruhig und freundlich, spricht zügig, sagt „mhm“, „okay“, „und der Kältetest?“; kollegial, nicht überdeutlich.",
    persona: `${KOLLEGE_ROLLE} Du bist endodontisch interessiert und willst wissen, warum die Pulpitis irreversibel ist.`,
    facts: [
      "Achte darauf, dass die Zeichen der Irreversibilität (Nachtschmerz, Schmerz auf Wärme, langanhaltend) genannt werden.",
      "Achte auf die Penicillinallergie und die Dosierungen Ramipril 5 mg und L-Thyroxin 175 µg.",
    ],
    followUpQuestions: [
      "Woran erkennen Sie, dass die Pulpitis irreversibel ist?",
      "Was hat der Zahnfilm gezeigt?",
      "Hat die Patientin Allergien?",
      "Wie geht es nach der Einlage weiter?",
    ],
  },
  vocabulary: [
    "irreversible Pulpitis", "Kronenpräparation", "Provisorium", "Nachtschmerz", "perkussionsempfindlich", "Vitalitätsprobe",
    "Zahnfilm", "Verschattung", "periapikal", "Desmodontalspalt", "Wurzelfraktur", "Trepanation", "Wurzelkanalbehandlung",
    "Aufbereitung", "Ledermix", "provisorischer Verschluss", "Ramipril", "L-Thyroxin", "Penicillinallergie", "Ibuprofen",
  ],
  beispiele: [
    {
      zu: "Einstieg und Anamnese",
      saetze: [
        einstieg("Herr Dr. Vogt", true),
        "Es handelt sich um Frau Anna Becker, 37 Jahre alt, mit einer irreversiblen Pulpitis an Zahn 46 nach Kronenpräparation.",
        "Die Patientin berichtete über seit etwa zwei Tagen bestehende pochende Schmerzen im rechten Unterkiefer; Kauen sei kaum möglich.",
        "Sie habe Nachtschmerzen, und sowohl Kälte als auch Wärme verstärkten die Schmerzen. Vor fünf Tagen sei Zahn 46 für eine Krone präpariert und mit einem Provisorium versorgt worden.",
        "Ibuprofen helfe nur kurzzeitig.",
      ],
    },
    {
      zu: "Vorgeschichte und Risikofaktoren",
      saetze: [
        "An Vorerkrankungen seien eine arterielle Hypertonie und eine Schilddrüsenunterfunktion bekannt. Sie nehme Ramipril 5 mg und L-Thyroxin 175 µg jeweils morgens ein.",
        "Es bestehe eine Penicillinallergie; die Familienanamnese sei unauffällig.",
        "Als Risikofaktoren sind die ausgedehnte kariöse Läsion an Zahn 46 und die umfangreiche Kronenpräparation zu nennen.",
      ],
    },
    {
      zu: "Bisherige Diagnostik",
      saetze: [
        "Extraoral war der Befund unauffällig, ohne Schwellung oder Lymphadenopathie.",
        "Intraoral war Zahn 46 mit einer provisorischen Krone versorgt, die Schleimhaut war reizlos. Der Zahn war perkussionsempfindlich und reagierte stark positiv auf die Vitalitätsprobe.",
        "Im Zahnfilm zeigten sich eine Verschattung durch das Provisorium, keine periapikale Aufhellung und ein leicht verbreiterter Desmodontalspalt als Zeichen einer beginnenden Entzündung; eine Wurzelfraktur lag nicht vor.",
      ],
    },
    {
      zu: "Medikation und Procedere",
      saetze: [
        "Zur Schmerztherapie wurde Ibuprofen 600 mg bei Bedarf verordnet.",
        "In Lokalanästhesie leiten wir die Wurzelkanalbehandlung ein: Trepanation, Darstellung der Kanäle und initiale Aufbereitung, danach eine medikamentöse Einlage mit Ledermix und ein provisorischer Verschluss.",
        "Die Patientin soll harte Nahrung vermeiden; eine klinische Verlaufskontrolle ist vorgesehen.",
        DANKE,
      ],
    },
    {
      zu: "Mögliche Rückfragen",
      saetze: [
        "Für eine irreversible Pulpitis sprechen die spontanen, pochenden Nachtschmerzen, die Verstärkung durch Wärme und die lang anhaltende Reaktion auf Temperaturreize.",
      ],
    },
  ],
});

// ---------------------------------------------------------------------------
// 14. Insuffiziente Wurzelkanalbehandlung 16 → WSR oder Revision
// ---------------------------------------------------------------------------
export const insuffizienteWkb16: CaseInput = vorstellungsFall({
  id: "vorstellung-insuffiziente-wkb-16",
  version: 2,
  title: "Insuffiziente Wurzelkanalbehandlung an Zahn 16",
  untertitel: "Apikale Parodontitis, Revision oder Wurzelspitzenresektion, Sertralin",
  anrede: "Herrn Dr. Kühn",
  partner: "Dr. Kühn (Kollege)",
  info: {
    diagnose: "Apikale Parodontitis an Zahn 16 bei insuffizienter Wurzelkanalbehandlung",
    name: "Herr Thomas Wagner, 52 Jahre",
    anamnese: [
      "seit 2 Wochen Schmerzen an Zahn 16 beim Aufbeißen und Kauen",
      "zunehmender Schmerzverlauf, in Ruhe keine Schmerzen",
      "Wurzelkanalbehandlung an diesem Zahn vor etwa 1,5 Jahren",
      "Zahn fühlt sich etwas länger an",
      "keine Schwellung am Zahnfleisch",
    ],
    vorerkrankungen: "Depression",
    medikation: "Sertralin 50 mg (1–0–0)",
    allergien: "keine",
    risikofaktoren: [
      "insuffiziente Wurzelkanalbehandlung",
      "persistierende apikale Entzündung",
    ],
    familienanamnese: "unauffällig",
  },
  diagnostik: [
    { label: "Extraorale Untersuchung", wert: "unauffällig" },
    {
      label: "Intraorale Untersuchung",
      wert: [
        "Zahn 16 mit Krone und Stiftaufbau versorgt, Krone suffizient",
        "keine Schwellung der Gingiva",
        "keine erhöhte Zahnbeweglichkeit, keine Fistel",
        "Zahn 16: Sensibilitätstest negativ, perkussionsempfindlich",
      ],
    },
    {
      label: "Zahnfilm regio 16",
      wert: [
        "insuffiziente Wurzelkanalfüllung, Stiftaufbau in der palatinalen Wurzel",
        "periapikale Osteolyse an Zahn 16",
        "verbreiterter Parodontalspalt",
        "kein Hinweis auf eine Wurzelfraktur",
      ],
    },
  ],
  neueMedikation: "Ibuprofen 600 mg bei Bedarf",
  procedere: [
    "Aufklärung über die apikale Parodontitis und die Therapieoptionen (Revision der Wurzelkanalbehandlung oder Wurzelspitzenresektion)",
    "geplant: Wurzelspitzenresektion in Lokalanästhesie",
    "Schnittführung und Bildung eines Mukoperiostlappens",
    "Resektion der Wurzelspitzen und Entfernung des entzündlichen Gewebes",
    "dichter retrograder Verschluss der Wurzelkanäle",
    "Wundspülung und Nahtverschluss",
    "klinische und radiologische Verlaufskontrollen",
  ],
  actor: {
    role: "kollege",
    name: "Dr. Andreas Kühn",
    voice: "Algenib",
    sprechweise:
      "Kollege Ende vierzig, Endodontie-Fan, interessiert und etwas kritisch; spricht zügig, hört aufmerksam zu und fragt knapp nach („hm, okay … und der Zahnfilm?“); nicht überdeutlich.",
    persona: `${KOLLEGE_ROLLE} Du bist auf Endodontie spezialisiert und diskutierst gern Revision gegen Wurzelspitzenresektion.`,
    facts: [
      "Achte darauf, dass beide Therapieoptionen (Revision oder Wurzelspitzenresektion) genannt werden und die Zahnangabe 16 stimmt.",
      "Achte auf die Dauermedikation Sertralin 50 mg morgens.",
    ],
    followUpQuestions: [
      "Wann wurde die Wurzelbehandlung gemacht?",
      "Was hat der Zahnfilm gezeigt?",
      "Warum keine Revision von koronal?",
      "Muss man beim Sertralin etwas beachten?",
    ],
  },
  vocabulary: [
    "apikale Parodontitis", "Wurzelkanalbehandlung", "Wurzelkanalfüllung", "insuffizient", "koronal", "Restauration",
    "Sensibilitätstest", "perkussionsempfindlich", "Fistel", "periapikale Osteolyse", "Parodontalspalt", "Revision",
    "Wurzelspitzenresektion", "Mukoperiostlappen", "retrograd", "Nahtverschluss", "Sertralin", "Depression", "Stiftaufbau",
  ],
  beispiele: [
    {
      zu: "Einstieg und Anamnese",
      saetze: [
        einstieg("Herr Dr. Kühn", false),
        "Es handelt sich um Herrn Thomas Wagner, 52 Jahre alt, mit einer apikalen Parodontitis an Zahn 16 bei insuffizienter Wurzelkanalbehandlung.",
        "Der Patient berichtete über seit zwei Wochen bestehende, zunehmende Schmerzen an Zahn 16 beim Aufbeißen und Kauen; in Ruhe habe er keine Schmerzen.",
        "Der Zahn sei vor etwa eineinhalb Jahren wurzelkanalbehandelt worden und fühle sich etwas länger an. Eine Schwellung am Zahnfleisch habe er nicht bemerkt.",
      ],
    },
    {
      zu: "Vorgeschichte und Risikofaktoren",
      saetze: [
        "An Vorerkrankungen sei eine Depression bekannt, die mit Sertralin 50 mg morgens behandelt werde. Allergien seien nicht bekannt, die Familienanamnese sei unauffällig.",
        "Als Risikofaktoren sind die insuffiziente Wurzelkanalbehandlung und die persistierende apikale Entzündung zu nennen.",
      ],
    },
    {
      zu: "Bisherige Diagnostik",
      saetze: [
        "Die extraorale Untersuchung war unauffällig.",
        "Intraoral war Zahn 16 mit einer suffizienten Krone und einem Stiftaufbau versorgt; es zeigten sich weder eine Schwellung noch eine Fistel oder eine erhöhte Beweglichkeit. Der Sensibilitätstest war negativ, der Zahn perkussionsempfindlich.",
        "Im Zahnfilm zeigten sich eine insuffiziente Wurzelkanalfüllung mit Stiftaufbau in der palatinalen Wurzel, eine periapikale Osteolyse an Zahn 16 und ein verbreiterter Parodontalspalt, jedoch kein Hinweis auf eine Wurzelfraktur.",
      ],
    },
    {
      zu: "Medikation und Procedere",
      saetze: [
        "Zur Schmerztherapie wurde Ibuprofen 600 mg bei Bedarf verordnet.",
        "Wir haben den Patienten über die apikale Parodontitis und die Möglichkeiten aufgeklärt: eine Revision der Wurzelkanalbehandlung oder eine Wurzelspitzenresektion.",
        "Geplant ist eine Wurzelspitzenresektion in Lokalanästhesie: Bildung eines Mukoperiostlappens, Resektion der Wurzelspitzen, Entfernung des entzündlichen Gewebes und ein dichter retrograder Verschluss der Kanäle, anschließend Wundspülung und Naht.",
        "Klinische und radiologische Verlaufskontrollen sind vorgesehen.",
        DANKE,
      ],
    },
    {
      zu: "Mögliche Rückfragen",
      saetze: [
        "Eine Revision von koronal wäre grundsätzlich die erste Wahl; da der Zahn jedoch mit einer suffizienten Krone und einem Stiftaufbau versorgt ist, deren Entfernung den Zahn gefährden würde, haben wir uns hier für die Wurzelspitzenresektion entschieden.",
        "Sertralin kann zusammen mit NSAR wie Ibuprofen die Blutungsneigung etwas erhöhen; deshalb verordnen wir Ibuprofen nur kurzfristig und achten beim Eingriff auf eine gute Blutstillung.",
      ],
    },
  ],
});

// ---------------------------------------------------------------------------
// 15. Insuffiziente partielle Modellgussprothese im Oberkiefer
// ---------------------------------------------------------------------------
export const modellgussprothese: CaseInput = vorstellungsFall({
  id: "vorstellung-modellgussprothese",
  title: "Insuffiziente Modellgussprothese im Oberkiefer",
  untertitel: "Druckstellen, gelockerte Pfeilerzähne, Diabetes, Unterfütterung",
  anrede: "Herrn Dr. Pohl",
  partner: "Dr. Pohl (Kollege)",
  info: {
    diagnose: "Insuffiziente partielle Modellgussprothese im Oberkiefer mit parodontal geschädigten Pfeilerzähnen",
    name: "Herr Karl Neumann, 68 Jahre",
    anamnese: [
      "seit ca. 6 Monaten schlechter Sitz der Oberkieferprothese",
      "Prothese rutscht beim Sprechen und Kauen hin und her",
      "schmerzhafte Druckstellen vestibulär an den Pfeilerzähnen, Prothese kaum noch tragbar",
      "ungewollter Gewichtsverlust von ca. 5 kg in den letzten 5 Wochen (eingeschränkte Kaufunktion)",
      "zunehmendes Lockerheitsgefühl der Pfeilerzähne",
      "keine kloßige Sprache",
    ],
    vorerkrankungen: "Diabetes mellitus Typ 2",
    medikation: "Metformin 1000 mg (1–0–1)",
    allergien: "keine",
    risikofaktoren: [
      "Tragedauer der Prothese ca. 12 Jahre",
      "insuffiziente Mund- und Prothesenhygiene",
      "parodontale Vorschädigung der Pfeilerzähne",
      "Diabetes mellitus",
    ],
    familienanamnese: "unauffällig",
  },
  diagnostik: [
    { label: "Extraorale Untersuchung", wert: ["extraoraler Befund unauffällig", "Allgemeinzustand stabil"] },
    {
      label: "Intraorale Untersuchung",
      wert: [
        "partielle Modellgussprothese im Oberkiefer, Totalprothese im Unterkiefer",
        "unzureichende Retention und Stabilität der Oberkieferprothese, Unterkieferprothese ausreichend",
        "schmerzhafte Druckulzerationen vestibulär regio 25 und 26",
        "Pfeilerzähne mit erhöhten Sondierungstiefen, Lockerungsgrad II und Blutung auf Sondierung",
      ],
    },
    {
      label: "Orthopantomogramm (OPG)",
      wert: [
        "generalisierter horizontaler Knochenabbau",
        "vertikale Knochendefekte an den Pfeilerzähnen",
        "reduzierte alveoläre Restknochenhöhe",
        "keine periapikalen Läsionen",
      ],
    },
  ],
  neueMedikation: "keine",
  procedere: [
    "Entlastung der Druckstellen und provisorische Unterfütterung der Oberkieferprothese",
    "initiale antiinfektiöse Parodontaltherapie",
    "Beurteilung der Erhaltungswürdigkeit der Pfeilerzähne, Extraktion nicht erhaltungswürdiger Zähne",
    "Reevaluation der parodontalen Situation und der angepassten Oberkieferprothese",
    "ggf. Planung einer neuen Prothese",
    "Kontrolltermin nach 1 Woche",
  ],
  actor: {
    role: "kollege",
    name: "Dr. Gerhard Pohl",
    voice: "Iapetus",
    sprechweise:
      "Älterer Kollege Anfang sechzig, Prothetiker, gemütlich und freundlich, tiefe Stimme; spricht ruhig, aber nicht langsam, sagt „hm“, „aha“, „und die Pfeiler?“; kollegial, nicht überdeutlich.",
    persona: `${KOLLEGE_ROLLE} Du bist Prothetiker und interessierst dich für den Zustand der Pfeilerzähne und den Prothesenhalt.`,
    facts: [
      "Achte darauf, dass der Gewichtsverlust, der Lockerungsgrad II der Pfeilerzähne und die Druckulzerationen regio 25 und 26 genannt werden.",
      "Achte auf die Dosierung Metformin 1000 mg zweimal täglich.",
    ],
    followUpQuestions: [
      "Wie alt ist die Prothese?",
      "In welchem Zustand sind die Pfeilerzähne?",
      "Welche Rolle spielt der Diabetes?",
      "Machen Sie gleich eine neue Prothese?",
    ],
  },
  vocabulary: [
    "Modellgussprothese", "partielle Prothese", "Totalprothese", "Retention", "Stabilität", "Pfeilerzahn", "Druckstelle",
    "Druckulzeration", "vestibulär", "Sondierungstiefe", "Lockerungsgrad", "Blutung auf Sondierung", "horizontaler Knochenabbau",
    "vertikaler Knochendefekt", "Restknochenhöhe", "Unterfütterung", "antiinfektiöse Parodontaltherapie",
    "Erhaltungswürdigkeit", "Reevaluation", "Metformin", "Diabetes mellitus",
  ],
  beispiele: [
    {
      zu: "Einstieg und Anamnese",
      saetze: [
        einstieg("Herr Dr. Pohl", false),
        "Es handelt sich um Herrn Karl Neumann, 68 Jahre alt, mit einer insuffizienten partiellen Modellgussprothese im Oberkiefer.",
        "Der Patient berichtete, dass die Oberkieferprothese seit etwa sechs Monaten schlecht sitze und beim Sprechen und Kauen hin und her rutsche.",
        "An den Pfeilerzähnen habe er schmerzhafte Druckstellen; die Prothese sei kaum noch tragbar. Wegen der eingeschränkten Kaufunktion habe er in den letzten fünf Wochen ungewollt etwa fünf Kilogramm abgenommen.",
        "Zudem habe er das Gefühl, dass die Pfeilerzähne zunehmend locker würden. Eine kloßige Sprache verneine er.",
      ],
    },
    {
      zu: "Vorgeschichte und Risikofaktoren",
      saetze: [
        "An Vorerkrankungen sei ein Diabetes mellitus Typ 2 bekannt, den er mit Metformin 1000 mg zweimal täglich behandle. Allergien seien nicht bekannt, die Familienanamnese sei unauffällig.",
        "Als Risikofaktoren sind die lange Tragedauer der Prothese von etwa zwölf Jahren, eine insuffiziente Mund- und Prothesenhygiene, die parodontale Vorschädigung der Pfeilerzähne und der Diabetes mellitus zu nennen.",
      ],
    },
    {
      zu: "Bisherige Diagnostik",
      saetze: [
        "Der extraorale Befund war unauffällig, der Allgemeinzustand stabil.",
        "Intraoral zeigten sich eine partielle Modellgussprothese im Oberkiefer und eine Totalprothese im Unterkiefer. Die Oberkieferprothese hatte keinen ausreichenden Halt, die Unterkieferprothese saß ausreichend.",
        "Vestibulär regio 25 und 26 fanden sich schmerzhafte Druckulzerationen. Die Pfeilerzähne wiesen erhöhte Sondierungstiefen, einen Lockerungsgrad II und Blutung auf Sondierung auf.",
        "Im OPG zeigten sich ein generalisierter horizontaler Knochenabbau, vertikale Defekte an den Pfeilerzähnen und eine reduzierte Restknochenhöhe, jedoch keine periapikalen Läsionen.",
      ],
    },
    {
      zu: "Medikation und Procedere",
      saetze: [
        "Eine neue Medikation wurde nicht angesetzt.",
        "Zunächst entlasten wir die Druckstellen und unterfüttern die Oberkieferprothese provisorisch. Parallel beginnen wir mit der antiinfektiösen Parodontaltherapie.",
        "Danach beurteilen wir die Erhaltungswürdigkeit der Pfeilerzähne und extrahieren nicht erhaltungswürdige Zähne. Nach einer Reevaluation planen wir gegebenenfalls eine neue Prothese.",
        "Ein Kontrolltermin ist nach einer Woche vorgesehen.",
        DANKE,
      ],
    },
    {
      zu: "Mögliche Rückfragen",
      saetze: [
        "Der Diabetes verschlechtert die parodontale Situation und die Wundheilung; umgekehrt erschwert eine Parodontitis die Blutzuckereinstellung. Deshalb ist eine gute Einstellung wichtig, und wir fragen nach dem HbA1c-Wert.",
        "Nein, eine neue Prothese planen wir erst, wenn die Parodontaltherapie abgeschlossen ist und feststeht, welche Pfeilerzähne erhalten werden können.",
      ],
    },
  ],
});

// ---------------------------------------------------------------------------
// 16. Periimplantitis regio 46 (überarbeitete Fassung)
// ---------------------------------------------------------------------------
export const periimplantitis46: CaseInput = vorstellungsFall({
  id: "vorstellung-periimplantitis-46",
  title: "Periimplantitis regio 46",
  untertitel: "Raucher, Parodontitis, Knochenabbau 50 %, ggf. Explantation",
  anrede: "Frau Dr. Franke",
  partner: "Dr. Franke (Kollegin)",
  info: {
    diagnose: "Periimplantitis am Implantat regio 46",
    name: "Herr Andreas Neumann, 61 Jahre",
    anamnese: [
      "seit ca. 3 Wochen Druckempfindlichkeit und Schmerzen beim Aufbeißen",
      "Zahnfleischbluten beim Zähneputzen am Implantat, ab und zu Schmerzen",
      "gelegentlicher Eiteraustritt, unangenehmer Geschmack",
      "Implantation regio 46 vor vier Jahren",
    ],
    vorerkrankungen: ["generalisierte Parodontitis", "arterielle Hypertonie"],
    medikation: "Ramipril 5 mg (1–0–0)",
    allergien: "Heuschnupfen",
    risikofaktoren: ["Nikotinkonsum: ca. 20 Zigaretten täglich", "generalisierte Parodontitis", "arterielle Hypertonie"],
    familienanamnese: "Mutter mit generalisierter Parodontitis",
  },
  diagnostik: [
    {
      label: "Extraorale Untersuchung",
      wert: ["keine Gesichtsasymmetrie, keine extraorale Schwellung", "keine Vergrößerung der submandibulären Lymphknoten"],
    },
    {
      label: "Intraorale Untersuchung",
      wert: [
        "Implantat regio 46",
        "periimplantäre Mukosa gerötet und geschwollen",
        "Sondierungstiefen bis 8 mm mit positivem BOP",
        "eitrige Sekretion",
      ],
    },
    {
      label: "Einzelzahnaufnahme",
      wert: [
        "Implantat regio 46",
        "periimplantärer Knochenabbau bis ca. 50 % der Implantatlänge",
        "zirkulärer Knochenverlust mesial und distal",
        "keine Implantatfraktur",
      ],
    },
  ],
  neueMedikation: ["Chlorhexidin 0,2 % Mundspüllösung", "Ibuprofen 600 mg bei Bedarf, maximal 3× täglich"],
  procedere: [
    "Mundhygieneinstruktion und Motivation zur Verbesserung der Mundhygiene",
    "professionelle Reinigung des Implantats, Entfernung von Biofilm und Belägen",
    "antiseptische Spülung mit Chlorhexidin 0,2 % für 10–14 Tage",
    "zur Verbesserung der Prognose: Rauchverzicht, gründliche Implantathygiene, regelmäßige Kontrollen, Vermeidung einer Überbelastung des Implantats",
    "bei persistierenden Beschwerden: Explantation",
  ],
  actor: {
    role: "kollege",
    name: "Dr. Sandra Franke",
    voice: "Erinome",
    sprechweise:
      "Kollegin Mitte vierzig, Implantologin, sachlich, freundlich und zügig; sagt „okay“, „mhm, und der Knochen?“; kollegial, nicht überdeutlich.",
    persona: `${KOLLEGE_ROLLE} Du setzt selbst Implantate und interessierst dich für Knochenabbau und Risikofaktoren.`,
    facts: [
      "Achte darauf, dass Sondierungstiefen bis 8 mm mit BOP, Pus und der Knochenabbau von ca. 50 % genannt werden.",
      "Achte auf die Risikofaktoren Rauchen (20 Zigaretten täglich) und generalisierte Parodontitis sowie die Familienanamnese (Mutter).",
    ],
    followUpQuestions: [
      "Wann wurde das Implantat gesetzt?",
      "Wie viel Knochen ist schon verloren?",
      "Welche Risikofaktoren hat der Patient?",
      "Wann würden Sie das Implantat entfernen?",
    ],
  },
  vocabulary: [
    "Periimplantitis", "Implantat", "periimplantär", "Mukosa", "Sondierungstiefe", "BOP", "Blutung auf Sondierung",
    "Suppuration", "Einzelzahnaufnahme", "Knochenabbau", "zirkulär", "Implantatfraktur", "Biofilm", "Chlorhexidin",
    "Explantation", "generalisierte Parodontitis", "Ramipril", "Ibuprofen", "Überbelastung",
  ],
  beispiele: [
    {
      zu: "Einstieg und Anamnese",
      saetze: [
        einstieg("Frau Dr. Franke", false),
        "Es handelt sich um Herrn Andreas Neumann, 61 Jahre alt, mit einer Periimplantitis am Implantat regio 46.",
        "Der Patient berichtete über seit etwa drei Wochen bestehende Druckempfindlichkeit und Schmerzen beim Aufbeißen. Beim Zähneputzen blute das Zahnfleisch am Implantat; ab und zu habe er Schmerzen.",
        "Zudem trete gelegentlich Eiter aus, und er habe einen unangenehmen Geschmack. Das Implantat regio 46 sei vor vier Jahren gesetzt worden.",
      ],
    },
    {
      zu: "Vorgeschichte und Risikofaktoren",
      saetze: [
        "An Vorerkrankungen seien eine generalisierte Parodontitis und eine arterielle Hypertonie bekannt; er nehme Ramipril 5 mg morgens ein. Er leide unter Heuschnupfen.",
        "In der Familienanamnese sei eine generalisierte Parodontitis der Mutter bekannt.",
        "Als Risikofaktoren sind ein Nikotinkonsum von etwa 20 Zigaretten täglich, die generalisierte Parodontitis und die Hypertonie zu nennen.",
      ],
    },
    {
      zu: "Bisherige Diagnostik",
      saetze: [
        "Extraoral zeigten sich weder eine Asymmetrie noch eine Schwellung; die submandibulären Lymphknoten waren nicht vergrößert.",
        "Intraoral war die periimplantäre Mukosa regio 46 gerötet und geschwollen, mit Sondierungstiefen bis 8 mm, positiver Blutung auf Sondierung und eitriger Sekretion.",
        "In der Einzelzahnaufnahme zeigte sich ein zirkulärer periimplantärer Knochenabbau mesial und distal bis etwa 50 % der Implantatlänge, jedoch keine Implantatfraktur.",
      ],
    },
    {
      zu: "Medikation und Procedere",
      saetze: [
        "Neu angesetzt wurden eine Chlorhexidin-Mundspüllösung 0,2 % sowie Ibuprofen 600 mg bei Bedarf, maximal dreimal täglich.",
        "Zunächst erhält der Patient eine Mundhygieneinstruktion; anschließend reinigen wir das Implantat professionell und entfernen Biofilm und Beläge. Er spült 10 bis 14 Tage mit Chlorhexidin 0,2 %.",
        "Für eine bessere Prognose soll er mit dem Rauchen aufhören, das Implantat gründlich pflegen, regelmäßig zur Kontrolle kommen und eine Überbelastung vermeiden.",
        "Bei persistierenden Beschwerden ist die Explantation vorgesehen.",
        DANKE,
      ],
    },
  ],
});

// ---------------------------------------------------------------------------
// 17. Mund-Antrum-Verbindung nach Extraktion 15 (überarbeitete Fassung)
// ---------------------------------------------------------------------------
export const mav15: CaseInput = vorstellungsFall({
  id: "vorstellung-mav-15",
  version: 2,
  title: "Mund-Antrum-Verbindung nach Extraktion 15",
  untertitel: "Positiver Nasenblasversuch, Morbus Crohn, Azathioprin, Rehrmann-Plastik",
  anrede: "Herrn Dr. Brandt",
  partner: "Dr. Brandt (Kollege)",
  info: {
    diagnose: "Mund-Antrum-Verbindung (MAV) nach Extraktion des Zahnes 15",
    name: "Herr Michael Weber, 49 Jahre",
    anamnese: [
      "Extraktion von Zahn 15 vor 5 Tagen",
      "seit der Extraktion Austritt von Flüssigkeit über die Nase beim Trinken",
      "beim Schnäuzen Luftaustritt durch die Wunde",
      "„pfeifendes“ Geräusch beim Sprechen",
      "Nase läuft, rechte Nasenseite verstopft",
    ],
    vorerkrankungen: ["Morbus Crohn", "chronische Rhinosinusitis"],
    medikation: "Azathioprin 50 mg (1–0–0)",
    allergien: "keine",
    risikofaktoren: [
      "ausgeprägte Pneumatisation des Sinus maxillaris",
      "enge Lagebeziehung der Wurzel von 15 zum Sinus maxillaris",
      "chronische Rhinosinusitis",
      "schwierige bzw. traumatische Extraktion",
    ],
    familienanamnese: "unauffällig",
  },
  diagnostik: [
    { label: "Extraorale Untersuchung", wert: ["keine extraorale Schwellung", "keine zervikale Lymphadenopathie"] },
    {
      label: "Intraorale Untersuchung",
      wert: [
        "Extraktionsalveole regio 15",
        "Wundränder an der Extraktionsstelle gerötet",
        "positiver Nasenblasversuch (Valsalva-Manöver)",
        "Luftdurchtritt über die Extraktionsalveole",
      ],
    },
    {
      label: "Orthopantomogramm (OPG)",
      wert: [
        "ausgeprägte Pneumatisation des Sinus maxillaris",
        "Eröffnung des Sinusbodens im Extraktionsbereich",
        "keine verbliebenen Wurzelreste oder dislozierten Zahnfragmente",
        "keine Fremdkörper",
      ],
    },
  ],
  neueMedikation: [
    "Chlorhexidin-Mundspüllösung 0,2 %",
    "Xylometazolin-Nasenspray (abschwellend) 3× täglich",
  ],
  procedere: [
    "Aufklärung über die Mund-Antrum-Verbindung",
    "plastischer Wundverschluss mit Rehrmann-Lappen (vestibulärer Mukoperiostlappen)",
    "für ca. zwei Wochen: Schnäuzverbot, Niesen mit geöffnetem Mund, kein Tauchen, möglichst kein Fliegen, keine kräftigen Mundspülungen",
    "klinische Wundkontrolle nach drei Tagen, Nahtentfernung nach 10 Tagen",
    "bei zunehmender Schwellung, Fieber oder eitrigem Nasensekret: sofortige Wiedervorstellung",
  ],
  actor: {
    role: "kollege",
    name: "Dr. Martin Brandt",
    voice: "Sadaltager",
    sprechweise:
      "Erfahrener Kollege Anfang sechzig, ruhig und bedächtig, tiefe Stimme; denkt hörbar nach („hm … verstehe … und wie war das mit …?“); spricht nicht schnell, aber auch nicht wie ein Nachrichtensprecher, sondern locker kollegial.",
    persona: `${KOLLEGE_ROLLE} Du bist ruhig und genau und fragst gezielt nach Risiken und Medikamenten.`,
    facts: [
      "Achte auf die korrekte Zahnangabe 15, den positiven Nasenblasversuch und das Immunsuppressivum Azathioprin 50 mg.",
      "Achte darauf, dass die Verhaltensregeln (Schnäuzverbot, Niesen mit offenem Mund) genannt werden.",
    ],
    followUpQuestions: [
      "Welche Auswirkungen hat der Morbus Crohn auf die Behandlung?",
      "Wie haben Sie die Verbindung nachgewiesen?",
      "Was hat das OPG gezeigt?",
      "Was darf der Patient in den nächsten zwei Wochen nicht machen?",
    ],
  },
  vocabulary: [
    "Mund-Antrum-Verbindung", "Sinus maxillaris", "Kieferhöhle", "Pneumatisation", "Rhinosinusitis", "Nasenblasversuch",
    "Valsalva-Manöver", "Extraktionsalveole", "Sinusboden", "Rehrmann-Lappen", "Rehrmann-Plastik", "Mukoperiostlappen",
    "vestibulär", "Xylometazolin", "Chlorhexidin", "Azathioprin", "Morbus Crohn", "Immunsuppressivum", "Schnäuzverbot",
  ],
  beispiele: [
    {
      zu: "Einstieg und Anamnese",
      saetze: [
        einstieg("Herr Dr. Brandt", false),
        "Es handelt sich um Herrn Michael Weber, 49 Jahre alt, mit einer Mund-Antrum-Verbindung nach Extraktion des Zahnes 15.",
        "Der Zahn 15 sei vor fünf Tagen extrahiert worden. Seitdem trete beim Trinken Flüssigkeit über die Nase aus, und beim Schnäuzen entweiche Luft durch die Wunde.",
        "Beim Sprechen bemerke er ein pfeifendes Geräusch. Außerdem laufe die Nase, und die rechte Nasenseite sei verstopft.",
      ],
    },
    {
      zu: "Vorgeschichte und Risikofaktoren",
      saetze: [
        "An Vorerkrankungen seien ein Morbus Crohn, der mit Azathioprin 50 mg morgens behandelt werde, sowie eine chronische Rhinosinusitis bekannt. Allergien seien nicht bekannt, die Familienanamnese sei unauffällig.",
        "Als Risikofaktoren sind eine ausgeprägte Pneumatisation der Kieferhöhle, die enge Lagebeziehung der Wurzel von 15 zum Sinus, eine chronische Rhinosinusitis sowie die schwierige, traumatische Extraktion zu nennen.",
      ],
    },
    {
      zu: "Bisherige Diagnostik",
      saetze: [
        "Extraoral zeigten sich weder eine Schwellung noch eine zervikale Lymphadenopathie.",
        "Intraoral zeigte sich die Extraktionsalveole regio 15 mit geröteten Wundrändern. Der Nasenblasversuch war positiv, und es trat Luft über die Alveole aus.",
        "Im OPG zeigten sich eine ausgeprägte Pneumatisation des Sinus maxillaris und eine Eröffnung des Sinusbodens im Extraktionsbereich; Wurzelreste, Zahnfragmente oder Fremdkörper lagen nicht vor.",
      ],
    },
    {
      zu: "Medikation und Procedere",
      saetze: [
        "Neu angesetzt wurden eine Chlorhexidin-Mundspüllösung 0,2 % und ein abschwellendes Xylometazolin-Nasenspray dreimal täglich.",
        "Nach der Aufklärung erfolgt der plastische Verschluss mit einem Rehrmann-Lappen, also einem vestibulären Mukoperiostlappen.",
        "Etwa zwei Wochen lang darf der Patient nicht schnäuzen, soll mit offenem Mund niesen, nicht tauchen, möglichst nicht fliegen und nicht kräftig spülen.",
        "Die Wundkontrolle ist nach drei Tagen, die Nahtentfernung nach zehn Tagen geplant; bei Schwellung, Fieber oder eitrigem Nasensekret soll er sich sofort wieder vorstellen.",
        DANKE,
      ],
    },
    {
      zu: "Mögliche Rückfragen",
      saetze: [
        "Durch das Immunsuppressivum Azathioprin sind die Infektabwehr und die Wundheilung beeinträchtigt; deshalb achten wir besonders auf Infektzeichen und halten gegebenenfalls Rücksprache mit dem Gastroenterologen.",
        "Die Verbindung haben wir mit dem Nasenblasversuch nachgewiesen: Beim Ausatmen gegen die zugehaltene Nase trat Luft über die Alveole aus.",
      ],
    },
  ],
});

/** Reihenfolge wie in der Fallliste 1–17. */
export const VORSTELLUNG_LISTE = [
  diskusverlagerung,
  dentitioDifficilis,
  abszessExtraktion46,
  submukoeserAbszess11,
  mundbodenabszess47,
  alveolitis15,
  nachblutung14,
  osteonekrose,
  zungenkarzinom,
  leukoplakie,
  lateraleLuxation21,
  kronenfraktur12,
  pulpitis46,
  insuffizienteWkb16,
  modellgussprothese,
  periimplantitis46,
  mav15,
];
