import type { CaseInput } from "@/lib/cases/schema";

// ---------------------------------------------------------------------------
// Arztbrief-Fälle nach bisherigen FaMed-Prüfungen (Fakten aus „Arztbrief - Videos.docx“
// und „FaMed_Arztbrief_Pruefungsfaelle.pdf“). Namen, fehlende Altersangaben und ergänzende
// Befunde sowie Dialoge und Musterbriefe sind eigenständig formuliert.
// Gespräche: ca. 2:00–2:30 Minuten, schnelles Alltagstempo, Patient:innen mit regionaler Färbung.
// ---------------------------------------------------------------------------

const KURZ =
  "Sie hören ein Anamnesegespräch. Schreiben Sie danach einen Arztbrief. Sie können das Gespräch pausieren sowie vor- und zurückspulen. Sie haben für die gesamte Situation maximal 22 Minuten Zeit.";

function situation(patient: "einen Patienten" | "eine Patientin") {
  return `Sie arbeiten in einer Zahnarztpraxis und haben ${patient} behandelt. Schreiben Sie einen Arztbrief an die weiterbehandelnden Kolleginnen und Kollegen in ganzen Sätzen und nach fachsprachlichen Standards. Achten Sie darauf, Patientenaussagen mit einer angemessenen Distanz wiederzugeben, zum Beispiel mithilfe des Konjunktivs.`;
}

const AUFGABE = {
  einleitung: "Hören Sie das Anamnesegespräch an und verschriftlichen Sie alle Informationen. Dazu zählen:",
  punkte: [
    { text: "Name, Alter" },
    { text: "aktuelle Beschwerden und bisherige Maßnahmen" },
    { text: "zahnärztliche Vorgeschichte" },
    { text: "Vorerkrankungen und Medikamente" },
    { text: "Allergien" },
    { text: "Nikotin- und Alkoholkonsum" },
  ],
  schluss:
    "Berichten Sie außerdem von den Maßnahmen, die Sie durchgeführt haben (Untersuchung, Therapie, Procedere). Formulieren Sie die Stichpunkte in ganzen Sätzen aus.",
};

const AUFGABE_TRAUMA = {
  ...AUFGABE,
  punkte: [
    { text: "Name, Alter" },
    { text: "Unfallhergang und aktuelle Beschwerden" },
    { text: "Ausschluss von Begleitverletzungen (Bewusstlosigkeit, Übelkeit, Erbrechen, Schwindel)" },
    { text: "zahnärztliche Vorgeschichte" },
    { text: "Vorerkrankungen und Medikamente" },
    { text: "Allergien" },
    { text: "Nikotin- und Alkoholkonsum" },
  ],
};

/** Prüfpunkte, die in jedem Brief vorkommen. */
const FORM = { id: "form", label: "Briefform: Anrede, Einleitungssatz, Grußformel; ganze Sätze statt Stichpunkte", weight: 1 };
const KONJUNKTIV = {
  id: "konjunktiv",
  label: "Patientenaussagen im Konjunktiv I, eigene Befunde/Therapie im Indikativ (Passiv)",
  weight: 2,
};
const FACHSPRACHE = {
  id: "fachsprache",
  label: "Umgangssprache und Dialekt in Fachsprache übertragen (z. B. Schmerzcharakter, Lokalisation, Zahnschema)",
  weight: 1,
};

type Massnahmen = {
  extraoral: string;
  intraoral: string;
  roentgen?: { art: string; befund: string[] };
  therapie: string[];
  procedere: string;
};

/**
 * Kurze Angaben auf dem Aufgabenblatt – genau wie in der Prüfung:
 * Untersuchung (extraoral, intraoral, ggf. Röntgen), Therapie (max. 2 Punkte), Procedere (eine Zeile).
 */
function massnahmen(name: string, label: string, m: Massnahmen) {
  return [
    { titel: "Patienteninformationen", eintraege: [{ label, wert: name }] },
    {
      titel: "Untersuchung",
      eintraege: [
        { label: "Extraorale Untersuchung", wert: m.extraoral },
        { label: "Intraorale Untersuchung", wert: m.intraoral },
        ...(m.roentgen ? [{ label: `Röntgenaufnahme (${m.roentgen.art})`, wert: m.roentgen.befund }] : []),
      ],
    },
    {
      titel: "Therapie und Procedere",
      eintraege: [
        { label: "Therapie", wert: m.therapie },
        { label: "Procedere", wert: m.procedere },
      ],
    },
  ];
}

// ---------------------------------------------------------------------------
// Akuter Abszess Unterkiefer rechts (46) – Ruhrgebiet
// ---------------------------------------------------------------------------
export const schwellungUkRechts: CaseInput = {
  id: "arztbrief-schwellung-46",
  version: 2,
  stationType: "arztbrief",
  title: "Akuter Abszess Unterkiefer rechts (46)",
  untertitel: "Prüfungsfall · Herr Kowalski · Ruhrpott",
  durationSeconds: 22 * 60,
  sheet: {
    kurzbeschreibung: KURZ,
    gespraechssituation: situation("einen Patienten"),
    gespraechspartner: "Herr Kowalski",
    abschnitte: massnahmen("Herr Kowalski", "Name des Patienten", {
      extraoral: "Schwellung der rechten Wange, druckdolent; Temperatur 37,8 °C",
      intraoral: "vestibuläre, fluktuierende Schwellung regio 46; 46: insuffiziente Füllung, Vitalität negativ, Perkussion positiv",
      roentgen: { art: "Einzelzahnaufnahme", befund: ["periapikale Aufhellung (Radioluzenz) an 46"] },
      therapie: ["Inzision in Lokalanästhesie, Drainage", "Trepanation 46, Amoxicillin 1000 mg 1-1-1 (7 Tage)"],
      procedere: "Kontrolle morgen, danach Wurzelkanalbehandlung 46",
    }),
    aufgabentext: AUFGABE,
  },
  rubric: {
    checklist: [
      FORM,
      { id: "daten", label: "Name und Alter (Herr Kowalski, 63 Jahre)", weight: 1 },
      { id: "anlass", label: "seit 5 Tagen Schmerzen im rechten Unterkiefer, zunächst leicht, dann zunehmend", weight: 1 },
      { id: "charakter", label: "pochend, Verstärkung beim Aufbeißen/Druck und durch Wärme, nachts am stärksten", weight: 2 },
      { id: "schwellung", label: "Wangenschwellung seit 2 Tagen, Sprechen erschwert; Schlucken und Mundöffnung unauffällig; 37,8 °C", weight: 2 },
      { id: "vorgeschichte", label: "vor einem halben Jahr Entzündung an der Wurzelspitze festgestellt, nicht behandelt", weight: 1 },
      { id: "diabetes", label: "Diabetes mellitus Typ 2 mit Metformin 500 mg (1-0-0)", weight: 2 },
      { id: "hypertonie", label: "arterielle Hypertonie mit Ramipril (1-0-1), Dosierung unbekannt", weight: 1 },
      { id: "osteoporose", label: "Osteoporose ohne antiresorptive Therapie (keine Bisphosphonate)", weight: 1 },
      { id: "tumor", label: "Z. n. Kolonkarzinom vor 3 Jahren (Operation und Chemotherapie, keine Bestrahlung)", weight: 1 },
      { id: "allergie", label: "Allergien gegen Katzenhaare und Haselnüsse", weight: 2 },
      { id: "noxen", label: "1 Zigarette täglich, gelegentlich Bier am Wochenende", weight: 1 },
      { id: "befunde", label: "Befunde: Wangenschwellung, 37,8 °C, Abszess regio 46, Vitalität negativ, Perkussion positiv, Röntgen", weight: 2 },
      { id: "therapie", label: "Therapie: Inzision, Drainage, Trepanation 46, Amoxicillin 1000 mg 1-1-1", weight: 2 },
      { id: "procedere", label: "Procedere: Kontrolle morgen, Wurzelkanalbehandlung 46", weight: 1 },
      FACHSPRACHE,
      KONJUNKTIV,
    ],
    fachbegriffe: [],
  },
  vocabulary: [],
  beispiele: [],
  arztbrief: {
    audioSrc: "/audio/arztbrief-schwellung-46.mp3",
    sprecher: { Zahnarzt: "Kore", Patient: "Charon" },
    sprechweise: {
      Zahnarzt: "Zahnärztin um die vierzig aus dem Ruhrgebiet, freundlich und direkt, schnelles Praxistempo, sagt „mhm“ und „okay“, spricht locker und nicht übertrieben deutlich",
      Patient:
        "Mann Anfang sechzig aus dem Ruhrgebiet (Gelsenkirchen) mit SEHR STARKEM, breitem Ruhrpott-Dialekt wie ein alter Bergmann, auf keinen Fall Hochdeutsch („dat“, „wat“, „nich“, „ne?“), bodenständig und trocken; die rechte Wange ist dick, deshalb spricht er gedämpft, mit wenig Mundöffnung und ziemlich undeutlich; redet zügig und verschluckt Endungen",
    },
    dialog: [
      { sprecher: "Zahnarzt", text: "Guten Tag, Herr Kowalski, kommen Se rein, setzen Se sich. Oh, die Wange sieht ja richtig dick aus. Was is denn passiert?" },
      { sprecher: "Patient", text: "Tach. Ja, wat soll ich sagen … seit fünf Tagen hab ich hier unten rechts Schmerzen. Erst war dat nur so 'n bisschen, aber dann is dat jeden Tag schlimmer geworden.", stil: "hält die Hand an die rechte Wange, gedämpft" },
      { sprecher: "Zahnarzt", text: "Oje. Und wie fühlt sich das an, eher pochend oder eher stechend?" },
      { sprecher: "Patient", text: "Pochend. Dat pocht richtig, wie so 'n Hammer. Und wenn ich draufbeiße oder da von außen draufdrück, boah, dann is aber Schluss." },
      { sprecher: "Zahnarzt", text: "Mhm. Wann ist es denn am schlimmsten?" },
      { sprecher: "Patient", text: "Nachts. Nachts is dat am allerschlimmsten." },
      { sprecher: "Zahnarzt", text: "Haben Sie mal Kälte oder Wärme ausprobiert?" },
      { sprecher: "Patient", text: "Wärme bloß nich! Meine Frau hat mir so 'n Kirschkernkissen warm gemacht, dat war noch schlimmer." },
      { sprecher: "Zahnarzt", text: "Und die Schwellung, seit wann haben Sie die?" },
      { sprecher: "Patient", text: "Seit vorgestern so richtig. Und reden is auch schwierig, dat hören Se ja selber." },
      { sprecher: "Zahnarzt", text: "Ja. Können Sie normal schlucken? Und den Mund ganz aufmachen?" },
      { sprecher: "Patient", text: "Schlucken geht. Aufmachen auch, dat is nich dat Problem." },
      { sprecher: "Zahnarzt", text: "Hatten Sie Fieber?" },
      { sprecher: "Patient", text: "Nee, Fieber nich. Bisschen erhöht vielleicht, so siebenunddreißig acht." },
      { sprecher: "Zahnarzt", text: "Mhm. Waren Sie wegen dem Zahn schon mal beim Zahnarzt?" },
      { sprecher: "Patient", text: "Vor 'nem halben Jahr, ja. Da hat der gesagt, an der Wurzelspitze is 'ne Entzündung. Aber … ehrlich gesagt, ich hab dann nix machen lassen. Tat ja nich weh, ne?", stil: "schuldbewusst, leiser" },
      { sprecher: "Zahnarzt", text: "Verstehe. Haben Sie Vorerkrankungen?" },
      { sprecher: "Patient", text: "Zucker hab ich. Typ zwei. Da nehm ich Metformin, fünfhundert, einmal morgens." },
      { sprecher: "Zahnarzt", text: "Okay. Noch was?" },
      { sprecher: "Patient", text: "Ja, Bluthochdruck. Da nehm ich Ramipril, morgens und abends eine. Die Stärke … keine Ahnung, dat weiß meine Frau. Und Osteoporose hab ich auch noch." },
      { sprecher: "Zahnarzt", text: "Bekommen Sie gegen die Osteoporose Tabletten oder Spritzen, so was wie Bisphosphonate?" },
      { sprecher: "Patient", text: "Nee, so wat hab ich nie gekriegt." },
      { sprecher: "Zahnarzt", text: "Gut. Gab es sonst größere Erkrankungen oder Operationen?" },
      { sprecher: "Patient", text: "Ja … vor drei Jahren Darmkrebs. Operiert, dann Chemo. Bestrahlt wurd nix. Is aber alles gut jetz, sagen die Ärzte.", stil: "ruhiger, ernster" },
      { sprecher: "Zahnarzt", text: "Haben Sie Allergien?" },
      { sprecher: "Patient", text: "Katzenhaare. Und Haselnüsse." },
      { sprecher: "Zahnarzt", text: "Rauchen Sie?" },
      { sprecher: "Patient", text: "Eine am Tag noch. Eine Zigarette nach'm Essen, mehr nich." },
      { sprecher: "Zahnarzt", text: "Und Alkohol?" },
      { sprecher: "Patient", text: "Bier, ab und zu, am Wochenende." },
      { sprecher: "Zahnarzt", text: "Und wie alt sind Sie, Herr Kowalski?" },
      { sprecher: "Patient", text: "Dreiundsechzig." },
      { sprecher: "Zahnarzt", text: "Gut, danke schön. Dann schau ich mir das jetzt mal genau an, und wir machen gleich noch ein Röntgenbild." },
    ],
    musterbrief: `Sehr geehrte Kolleginnen und Kollegen,

wir berichten über unseren gemeinsamen Patienten Herrn Kowalski, 63 Jahre alt, der sich aufgrund von Schmerzen und einer Schwellung im rechten Unterkiefer in unserer Praxis vorstellte.

Der Patient berichtete, seit fünf Tagen unter zunächst leichten, dann zunehmend starken Schmerzen im rechten Unterkiefer zu leiden. Die Schmerzen seien pochend, verstärkten sich beim Aufbeißen sowie bei Druck und seien nachts am stärksten. Wärme verschlimmere die Beschwerden. Seit zwei Tagen bestehe zudem eine ausgeprägte Wangenschwellung, wodurch das Sprechen erschwert sei. Schluckbeschwerden oder eine eingeschränkte Mundöffnung wurden verneint; es habe eine leicht erhöhte Temperatur von 37,8 °C bestanden. Vor einem halben Jahr sei eine Entzündung an der Wurzelspitze festgestellt, jedoch nicht behandelt worden.

An Vorerkrankungen bestehe ein Diabetes mellitus Typ 2, der mit Metformin 500 mg (1-0-0) behandelt werde. Zudem leide der Patient an einer arteriellen Hypertonie, gegen die er Ramipril (1-0-1) einnehme; die Dosierung sei ihm nicht bekannt. Darüber hinaus bestehe eine Osteoporose; eine antiresorptive Therapie sei bisher nicht erfolgt. Vor drei Jahren sei ein Kolonkarzinom operiert und mit einer Chemotherapie behandelt worden. Es bestünden Allergien gegen Katzenhaare und Haselnüsse. Der Patient rauche eine Zigarette täglich und trinke gelegentlich am Wochenende Bier.

Bei der klinischen Untersuchung zeigte sich extraoral eine druckdolente Schwellung der rechten Wange; die Körpertemperatur betrug 37,8 °C. Intraoral zeigte sich eine vestibuläre, fluktuierende Schwellung regio 46. Der Zahn 46 wies eine insuffiziente Füllung auf; die Vitalitätsprobe war negativ, der Perkussionstest positiv.

In der Einzelzahnaufnahme zeigte sich eine periapikale Aufhellung an Zahn 46.

In Lokalanästhesie wurde der Abszess inzidiert und eine Drainage eingelegt. Zur Entlastung wurde der Zahn 46 trepaniert. Zudem wurde Amoxicillin 1000 mg (1-1-1) für sieben Tage verordnet.

Eine Kontrolle ist für morgen geplant. Anschließend ist eine Wurzelkanalbehandlung des Zahns 46 vorgesehen.

Mit freundlichen kollegialen Grüßen`,
  },
};

// ---------------------------------------------------------------------------
// Akuter Abszess Unterkiefer links (36) – Sachsen
// ---------------------------------------------------------------------------
export const schwellung36: CaseInput = {
  id: "arztbrief-schwellung-36",
  version: 2,
  stationType: "arztbrief",
  title: "Akuter Abszess Unterkiefer links (36)",
  untertitel: "Prüfungsfall · Herr Brückner · sächsisch",
  durationSeconds: 22 * 60,
  sheet: {
    kurzbeschreibung: KURZ,
    gespraechssituation: situation("einen Patienten"),
    gespraechspartner: "Herr Brückner",
    abschnitte: massnahmen("Herr Brückner", "Name des Patienten", {
      extraoral: "Schwellung linke Wange, druckdolent; Mundöffnung eingeschränkt (SKD 25 mm)",
      intraoral: "36: tief kariös, Vitalität negativ, Perkussion positiv; vestibuläre, fluktuierende Schwellung regio 36",
      roentgen: { art: "Einzelzahnaufnahme", befund: ["apikale Aufhellung an 36"] },
      therapie: ["Inzision in Lokalanästhesie, Spülung mit NaCl-Lösung", "Einlage einer Gummilasche"],
      procedere: "Kontrolle morgen, danach Wurzelkanalbehandlung oder Extraktion 36",
    }),
    aufgabentext: AUFGABE,
  },
  rubric: {
    checklist: [
      FORM,
      { id: "daten", label: "Name und Alter (Herr Brückner, 46 Jahre)", weight: 1 },
      { id: "anlass", label: "seit 2 Wochen Schmerzen an Zahn 36, anfangs leicht, seit 2 Tagen stark", weight: 2 },
      { id: "charakter", label: "Kauen auf der linken Seite kaum möglich, nachts stärker", weight: 1 },
      { id: "analgetika", label: "Ibuprofen ohne Wirkung", weight: 1 },
      { id: "schwellung", label: "Schwellung linke Wange, Mund nicht richtig zu öffnen, Sprechen schmerzhaft; keine Schluckbeschwerden, kein Fieber", weight: 2 },
      { id: "vorgeschichte", label: "keine regelmäßigen Zahnarztbesuche", weight: 1 },
      { id: "vorerkrankung", label: "Hypothyreose mit L-Thyroxin Henning 75 µg (1-0-0)", weight: 2 },
      { id: "allergie", label: "Pollenallergie", weight: 2 },
      { id: "noxen", label: "regelmäßiger Alkoholkonsum seit dem 16. Lebensjahr; früher lange geraucht, inzwischen Nichtraucher", weight: 1 },
      { id: "befunde", label: "Befunde: Wangenschwellung, Kieferklemme (SKD 25 mm), Abszess regio 36, Vitalität negativ, Perkussion positiv, Röntgen", weight: 2 },
      { id: "therapie", label: "Therapie: Inzision, Spülung, Drainage", weight: 2 },
      { id: "procedere", label: "Procedere: Kontrolle morgen, WKB oder Extraktion 36", weight: 1 },
      FACHSPRACHE,
      KONJUNKTIV,
    ],
    fachbegriffe: [],
  },
  vocabulary: [],
  beispiele: [],
  arztbrief: {
    audioSrc: "/audio/arztbrief-schwellung-36.mp3",
    sprecher: { Zahnarzt: "Orus", Patient: "Algieba" },
    sprechweise: {
      Zahnarzt: "Zahnarzt Ende vierzig, ruhig und freundlich, routiniert, zügiges Praxistempo, nicht übertrieben deutlich",
      Patient:
        "Mann Mitte vierzig aus Sachsen mit hörbarem sächsischem Dialekt (weiche Konsonanten, „nu“, „nee“, „e bissl“, „ooch“), müde und gereizt nach schlaflosen Nächten; kann den Mund kaum öffnen und spricht deshalb gepresst durch die Zähne, schnell und schwer verständlich",
    },
    dialog: [
      { sprecher: "Zahnarzt", text: "Guten Morgen, Herr Brückner. Setzen Sie sich. Was führt Sie zu mir?" },
      { sprecher: "Patient", text: "Morgen. Nu, der Zahn hier unten links … der macht mich ganz fertig. Und ich krieg den Mund nich richtig auf, sehn Se ja.", stil: "durch die Zähne, kaum Mundöffnung" },
      { sprecher: "Zahnarzt", text: "Ja, das sehe ich. Seit wann haben Sie die Beschwerden?" },
      { sprecher: "Patient", text: "Zwei Wochen ungefähr. Am Anfang war's e bissl, nich so wild. Aber seit zwei Tagen … [seufzt] richtig schlimm." },
      { sprecher: "Zahnarzt", text: "Können Sie auf der linken Seite noch kauen?" },
      { sprecher: "Patient", text: "Nee, kaum noch. Ich ess nur noch rechts, und ooch nur weiches Zeug." },
      { sprecher: "Zahnarzt", text: "Und wann ist es am schlimmsten?" },
      { sprecher: "Patient", text: "Nachts. Nachts is es am schlimmsten, da lieg ich wach und weeß nich, wie ich liegen soll." },
      { sprecher: "Zahnarzt", text: "Konnten Sie überhaupt schlafen?" },
      { sprecher: "Patient", text: "Kaum. Zwee, drei Stunden vielleicht. Meine Frau sagt schon die ganze Zeit, ich soll endlich zum Zahnarzt. Nu bin ich ja hier." },
      { sprecher: "Zahnarzt", text: "Haben Sie etwas gegen die Schmerzen genommen?" },
      { sprecher: "Patient", text: "Ibuprofen hab ich genommen. Aber das hat überhaupt nischt gebracht." },
      { sprecher: "Zahnarzt", text: "Okay. Haben Sie sonst noch etwas ausprobiert, Kühlen zum Beispiel?" },
      { sprecher: "Patient", text: "Nee, nischt weiter. Ich hab gedacht, das wird schon wieder. War wohl nischt." },
      { sprecher: "Zahnarzt", text: "Mhm. Die linke Wange ist ja auch geschwollen. Tut das Sprechen weh?" },
      { sprecher: "Patient", text: "Nu, das tut ooch weh. Deswegen red ich grad so komisch.", stil: "gequält, leise" },
      { sprecher: "Zahnarzt", text: "Haben Sie Probleme beim Schlucken? Oder Fieber?" },
      { sprecher: "Patient", text: "Schlucken geht. Fieber hab ich nich, hab gemessen." },
      { sprecher: "Zahnarzt", text: "Gut. Wie oft gehen Sie normalerweise zum Zahnarzt?" },
      { sprecher: "Patient", text: "Ach … nich so regelmäßig, ehrlich gesagt. Nur wenn was is.", stil: "etwas verlegen" },
      { sprecher: "Zahnarzt", text: "Okay. Haben Sie Vorerkrankungen?" },
      { sprecher: "Patient", text: "Schilddrüsenunterfunktion. Da nehm ich L-Thyroxin, von Henning. Fünfundsiebzig Mikrogramm, früh." },
      { sprecher: "Zahnarzt", text: "Noch andere Medikamente?" },
      { sprecher: "Patient", text: "Nee, nur das." },
      { sprecher: "Zahnarzt", text: "Haben Sie Allergien?" },
      { sprecher: "Patient", text: "Pollen. Im Frühjahr, da tropft die Nase, das ganze Programm." },
      { sprecher: "Zahnarzt", text: "Nehmen Sie dagegen etwas?" },
      { sprecher: "Patient", text: "Nee, das halt ich so aus. Is ja nur im Frühjahr." },
      { sprecher: "Zahnarzt", text: "Rauchen Sie?" },
      { sprecher: "Patient", text: "Nich mehr. Früher hab ich lange geraucht, aber jetz hab ich aufgehört. Zum Glück." },
      { sprecher: "Zahnarzt", text: "Sehr gut. Und Alkohol?" },
      { sprecher: "Patient", text: "Na ja … schon regelmäßig, sag ich mal. So seit ich sechzehn bin. Abends halt mein Bierchen.", stil: "zögert, etwas ausweichend" },
      { sprecher: "Zahnarzt", text: "Okay. Und wie alt sind Sie, Herr Brückner?" },
      { sprecher: "Patient", text: "Sechsundvierzig." },
      { sprecher: "Zahnarzt", text: "Danke. Dann schauen wir uns das jetzt an, und ich mache auch ein Röntgenbild." },
      { sprecher: "Patient", text: "Hauptsache, das hört uff. Ich kann nich mehr." },
    ],
    musterbrief: `Sehr geehrte Kolleginnen und Kollegen,

wir berichten über unseren gemeinsamen Patienten Herrn Brückner, 46 Jahre alt, der sich aufgrund von Schmerzen und einer Schwellung im Bereich des Zahns 36 in unserer Praxis vorstellte.

Der Patient gab an, seit zwei Wochen unter Schmerzen im linken Unterkiefer zu leiden. Anfangs seien die Beschwerden leicht gewesen, seit zwei Tagen seien sie jedoch stark. Das Kauen auf der linken Seite sei kaum noch möglich; nachts verstärkten sich die Schmerzen. Die Einnahme von Ibuprofen habe keine Wirkung gezeigt. Zusätzlich bestehe eine Schwellung der linken Wange; der Mund könne nicht richtig geöffnet werden und das Sprechen sei schmerzhaft. Schluckbeschwerden und Fieber wurden verneint. Der Patient gehe nicht regelmäßig zum Zahnarzt.

An Vorerkrankungen bestehe eine Hypothyreose, die mit L-Thyroxin Henning 75 µg (1-0-0) behandelt werde. Weitere Medikamente nehme der Patient nicht ein. Es bestehe eine Pollenallergie. Der Patient konsumiere seit seinem 16. Lebensjahr regelmäßig Alkohol. Er habe früher lange geraucht, sei inzwischen jedoch Nichtraucher.

Bei der klinischen Untersuchung zeigte sich extraoral eine druckdolente Schwellung der linken Wange bei eingeschränkter Mundöffnung mit einer Schneidekantendistanz von 25 mm. Intraoral zeigte sich ein tief kariöser Zahn 36 mit einer vestibulären, fluktuierenden Schwellung regio 36. Die Vitalitätsprobe an Zahn 36 war negativ, der Perkussionstest positiv.

In der Einzelzahnaufnahme zeigte sich eine apikale Aufhellung an Zahn 36.

In Lokalanästhesie wurde der Abszess inzidiert und mit Kochsalzlösung gespült. Anschließend wurde eine Gummilasche als Drainage eingelegt.

Eine Kontrolle ist für morgen geplant. Danach wird über eine Wurzelkanalbehandlung oder die Extraktion des Zahns 36 entschieden.

Mit freundlichen kollegialen Grüßen`,
  },
};

// ---------------------------------------------------------------------------
// Apikale Parodontitis mit Abszess Oberkiefer rechts (16) – Schwaben
// ---------------------------------------------------------------------------
export const schwellung16: CaseInput = {
  id: "arztbrief-schwellung-16",
  version: 2,
  stationType: "arztbrief",
  title: "Apikale Parodontitis mit Abszess Oberkiefer rechts (16)",
  untertitel: "Prüfungsfall · Frau Albrecht · schwäbisch",
  durationSeconds: 22 * 60,
  sheet: {
    kurzbeschreibung: KURZ,
    gespraechssituation: situation("eine Patientin"),
    gespraechspartner: "Frau Albrecht",
    abschnitte: massnahmen("Frau Albrecht", "Name der Patientin", {
      extraoral: "Schwellung rechte Wange bis zum Unterlid, druckdolent; Mundöffnung eingeschränkt",
      intraoral: "vestibuläre, fluktuierende Schwellung regio 16; 16: Vitalität negativ, Perkussion positiv",
      roentgen: { art: "Einzelzahnaufnahme", befund: ["periapikale Aufhellung an 16"] },
      therapie: ["Inzision in Lokalanästhesie, Drainage", "Amoxicillin 1000 mg 1-1-1 (7 Tage)"],
      procedere: "Kontrolle morgen, nach Abklingen Wurzelkanalbehandlung 16",
    }),
    aufgabentext: AUFGABE,
  },
  rubric: {
    checklist: [
      FORM,
      { id: "daten", label: "Name und Alter (Frau Albrecht, 51 Jahre)", weight: 1 },
      { id: "anlass", label: "seit mehreren Tagen Schmerzen im rechten Oberkiefer (Zahn 16)", weight: 1 },
      { id: "charakter", label: "Dauerschmerz, pochend; Kauen kaum möglich", weight: 2 },
      { id: "schwellung", label: "starke Schwellung unter dem rechten Auge, inzwischen etwas besser; Mundöffnung eingeschränkt, Schluckbeschwerden; kein Fieber, aber Abgeschlagenheit", weight: 2 },
      { id: "vorgeschichte", label: "Kontrolle vor 2 Monaten: Entzündung an der Wurzelspitze, keine Behandlung, da beschwerdefrei", weight: 2 },
      { id: "vorerkrankung", label: "arterielle Hypertonie mit Ramipril 2,5 mg (1-0-0); Z. n. Kolonkarzinom vor 3 Jahren", weight: 2 },
      { id: "allergie", label: "keine Allergien", weight: 1 },
      { id: "noxen", label: "gelegentlich eine Zigarre; seit der Tumorbehandlung kein Alkohol", weight: 1 },
      { id: "befunde", label: "Befunde: Schwellung bis Unterlid, eingeschränkte Mundöffnung, Abszess regio 16, Vitalität negativ, Perkussion positiv, Röntgen", weight: 2 },
      { id: "therapie", label: "Therapie: Inzision, Drainage, Amoxicillin 1000 mg 1-1-1 für 7 Tage", weight: 2 },
      { id: "procedere", label: "Procedere: Kontrolle morgen, danach Wurzelkanalbehandlung 16", weight: 1 },
      FACHSPRACHE,
      KONJUNKTIV,
    ],
    fachbegriffe: [],
  },
  vocabulary: [],
  beispiele: [],
  arztbrief: {
    audioSrc: "/audio/arztbrief-schwellung-16.mp3",
    sprecher: { Zahnarzt: "Callirrhoe", Patient: "Vindemiatrix" },
    sprechweise: {
      Zahnarzt: "Zahnärztin Mitte dreißig, freundlich und aufmerksam, zügiges Praxistempo, sagt „mhm“ und „okay“, nicht übertrieben deutlich",
      Patient:
        "Frau Anfang fünfzig aus Schwaben mit leichter schwäbischer Färbung (Satzmelodie, ab und zu „gell“, „a bissle“, „net“), sonst normales, lockeres Alltagsdeutsch, für Nicht-Muttersprachler gut verständlich; Dialekt nur leicht, NICHT übertreiben, erschöpft und schlapp, aber gesprächig; wegen der Schwellung spricht sie mit wenig Mundöffnung, etwas verwaschen und schnell",
    },
    dialog: [
      { sprecher: "Zahnarzt", text: "Grüß Gott, Frau Albrecht. Oje, die Backe ist ja richtig dick. Erzählen Sie mal, was ist los?" },
      { sprecher: "Patient", text: "Grüß Gott. Ja, gell, das sieht schlimm aus. Ich hab seit mehreren Tagen Schmerzen, oben rechts. Der Sechser, glaub ich.", stil: "müde, mit wenig Mundöffnung" },
      { sprecher: "Zahnarzt", text: "Wie fühlen sich die Schmerzen an?" },
      { sprecher: "Patient", text: "Das pocht. Und zwar die ganze Zeit, das hört gar nicht auf. Kauen kann ich auf der Seite kaum noch." },
      { sprecher: "Zahnarzt", text: "Und die Schwellung?" },
      { sprecher: "Patient", text: "Die ist unterm rechten Auge, da war das richtig arg geschwollen. Jetzt ist's a bissle besser, also die Schmerzen auch, ein bisschen." },
      { sprecher: "Zahnarzt", text: "Das sieht man noch gut. Wann war es am schlimmsten?" },
      { sprecher: "Patient", text: "Vorgestern. Da war das richtig dick, mein Mann hat schon gesagt, ich seh aus wie ein Hamster. [lacht kurz]" },
      { sprecher: "Zahnarzt", text: "Mhm. Können Sie den Mund gut öffnen?" },
      { sprecher: "Patient", text: "Nee, nicht richtig. Und schlucken tut auch weh, das ist so unangenehm." },
      { sprecher: "Zahnarzt", text: "Hatten Sie Fieber?" },
      { sprecher: "Patient", text: "Fieber nicht. Aber ich fühl mich so schlapp, so richtig kaputt, wissen Sie." },
      { sprecher: "Zahnarzt", text: "Das kann bei so einer Entzündung vorkommen. Konnten Sie schlafen?" },
      { sprecher: "Patient", text: "Schlecht. Das pocht ja dauernd, da kann man nicht schlafen." },
      { sprecher: "Zahnarzt", text: "Das verstehe ich. Waren Sie in letzter Zeit beim Zahnarzt?" },
      { sprecher: "Patient", text: "Vor zwei Monaten, zur Kontrolle. Da hat der gesagt, an der Wurzelspitze ist eine Entzündung. Aber ich hab ja nix gespürt, drum hat man nix gemacht.", stil: "nachdenklich" },
      { sprecher: "Zahnarzt", text: "Ohne Beschwerden ist das auch verständlich. Jetzt kümmern wir uns darum." },
      { sprecher: "Patient", text: "Ja, das hätt ich mal lieber gleich machen lassen sollen, gell." },
      { sprecher: "Zahnarzt", text: "Okay. Dann zu Ihrer allgemeinen Gesundheit. Haben Sie Vorerkrankungen?" },
      { sprecher: "Patient", text: "Bluthochdruck. Und … vor drei Jahren hab ich Darmkrebs gehabt. Der ist behandelt worden.", stil: "leiser, ernster" },
      { sprecher: "Zahnarzt", text: "Das tut mir leid. Nehmen Sie regelmäßig Medikamente?" },
      { sprecher: "Patient", text: "Ramipril, zwei Komma fünf Milligramm, morgens. Sonst nix." },
      { sprecher: "Zahnarzt", text: "Haben Sie Allergien?" },
      { sprecher: "Patient", text: "Nee, Allergien hab ich keine." },
      { sprecher: "Zahnarzt", text: "Rauchen Sie?" },
      { sprecher: "Patient", text: "Ab und zu eine Zigarre. Also keine Zigarette, gell, eine richtige Zigarre. Mit meinem Mann, auf der Terrasse. [lacht kurz] Aber wirklich nur ab und zu." },
      { sprecher: "Zahnarzt", text: "Und Alkohol?" },
      { sprecher: "Patient", text: "Seit der Tumorbehandlung gar nicht mehr. Keinen Tropfen." },
      { sprecher: "Zahnarzt", text: "Gut. Und darf ich fragen, wie alt Sie sind?" },
      { sprecher: "Patient", text: "Einundfünfzig." },
      { sprecher: "Zahnarzt", text: "Danke. Dann untersuche ich Sie jetzt, und wir machen ein Röntgenbild vom Zahn." },
      { sprecher: "Patient", text: "Ja, bitte. Ich will bloß, dass das wieder weggeht." },
      { sprecher: "Zahnarzt", text: "Verstehe ich gut. Das kriegen wir zusammen hin." },
    ],
    musterbrief: `Sehr geehrte Kolleginnen und Kollegen,

wir berichten über unsere gemeinsame Patientin Frau Albrecht, 51 Jahre alt, die sich aufgrund von Schmerzen und einer Schwellung im rechten Oberkiefer in unserer Praxis vorstellte.

Die Patientin berichtete, seit mehreren Tagen unter Schmerzen im Bereich des Zahns 16 zu leiden. Die Schmerzen seien dauerhaft vorhanden und pochend; das Kauen sei auf dieser Seite kaum möglich. Unter dem rechten Auge sei eine starke Schwellung aufgetreten; Schmerzen und Schwellung hätten sich inzwischen etwas gebessert. Zudem könne sie den Mund nicht richtig öffnen und habe Schluckbeschwerden. Fieber habe sie nicht, sie fühle sich jedoch abgeschlagen; aufgrund der Schmerzen schlafe sie schlecht. Bei einer Kontrolluntersuchung vor zwei Monaten sei eine Entzündung an der Wurzelspitze festgestellt worden; da keine Beschwerden bestanden hätten, sei keine Behandlung erfolgt.

An Vorerkrankungen bestehe eine arterielle Hypertonie, die mit Ramipril 2,5 mg (1-0-0) behandelt werde. Vor drei Jahren sei ein Kolonkarzinom behandelt worden. Allergien seien nicht bekannt. Die Patientin rauche gelegentlich eine Zigarre; seit der Tumorbehandlung trinke sie keinen Alkohol.

Bei der klinischen Untersuchung zeigte sich extraoral eine druckdolente Schwellung der rechten Wange, die bis zum Unterlid reichte; die Mundöffnung war eingeschränkt. Intraoral zeigte sich eine vestibuläre, fluktuierende Schwellung regio 16. Die Vitalitätsprobe an Zahn 16 war negativ, der Perkussionstest positiv.

In der Einzelzahnaufnahme zeigte sich eine periapikale Aufhellung an Zahn 16.

In Lokalanästhesie wurde der Abszess inzidiert und eine Drainage eingelegt. Zudem wurde Amoxicillin 1000 mg (1-1-1) für sieben Tage verordnet.

Eine Kontrolle ist für morgen geplant. Nach Abklingen der akuten Entzündung ist eine Wurzelkanalbehandlung des Zahns 16 vorgesehen.

Mit freundlichen kollegialen Grüßen`,
  },
};

// ---------------------------------------------------------------------------
// Kronenfraktur 21 nach Sturz zu Hause – Berlin
// ---------------------------------------------------------------------------
export const frontzahntrauma21: CaseInput = {
  id: "arztbrief-frontzahntrauma-21",
  version: 2,
  stationType: "arztbrief",
  title: "Kronenfraktur 21 nach Sturz zu Hause",
  untertitel: "Prüfungsfall · Herr Krause · berlinerisch",
  durationSeconds: 22 * 60,
  sheet: {
    kurzbeschreibung: KURZ,
    gespraechssituation: situation("einen Patienten"),
    gespraechspartner: "Herr Krause",
    abschnitte: massnahmen("Herr Krause", "Name des Patienten", {
      extraoral: "Oberlippe leicht geschwollen, keine Wunden",
      intraoral: "21: Schmelz-Dentin-Fraktur mesioinzisal ohne Pulpaeröffnung, Sensibilität positiv, Perkussion leicht positiv",
      roentgen: { art: "Einzelzahnaufnahme", befund: ["keine Wurzelfraktur, keine Alveolarfortsatzfraktur"] },
      therapie: ["Dentinschutz, Aufbaufüllung 21 mit Komposit"],
      procedere: "Sensibilitätskontrolle 21 in 4 Wochen",
    }),
    aufgabentext: AUFGABE_TRAUMA,
  },
  rubric: {
    checklist: [
      FORM,
      { id: "daten", label: "Name und Alter (Herr Krause, 44 Jahre)", weight: 1 },
      { id: "hergang", label: "Unfallhergang: heute Morgen zu Hause gestolpert, mit den oberen Schneidezähnen aufgeschlagen; kleines Stück abgebrochen", weight: 2 },
      { id: "schmerz", label: "anfangs starke Schmerzen, dann schmerzfrei; jetzt Schmerzen beim Beißen/Kauen, in Ruhe keine; keine Schmerzmittel", weight: 2 },
      { id: "neuro", label: "Bewusstlosigkeit und Erbrechen verneint", weight: 2 },
      { id: "vorgeschichte", label: "letzter Zahnarztbesuch vor einem Jahr, unauffällig", weight: 1 },
      { id: "vorerkrankung", label: "Asthma bronchiale seit der Kindheit, Salbutamol bei Bedarf", weight: 2 },
      { id: "allergie", label: "keine Allergien bekannt", weight: 1 },
      { id: "noxen", label: "5–6 Zigaretten täglich, gelegentlich Alkohol", weight: 1 },
      { id: "befunde", label: "Befunde: Oberlippe geschwollen, Schmelz-Dentin-Fraktur 21 ohne Pulpaeröffnung, Sensibilität positiv, Röntgen ohne Fraktur", weight: 2 },
      { id: "therapie", label: "Therapie: Dentinschutz und Kompositaufbau 21", weight: 2 },
      { id: "procedere", label: "Procedere: Sensibilitätskontrolle in 4 Wochen", weight: 1 },
      FACHSPRACHE,
      KONJUNKTIV,
    ],
    fachbegriffe: [],
  },
  vocabulary: [],
  beispiele: [],
  arztbrief: {
    audioSrc: "/audio/arztbrief-frontzahntrauma-21.mp3",
    sprecher: { Zahnarzt: "Sulafat", Patient: "Puck" },
    sprechweise: {
      Zahnarzt: "Zahnärztin Anfang vierzig, freundlich, ruhig und routiniert, zügiges Tempo, nicht übertrieben deutlich",
      Patient:
        "Mann Mitte vierzig, waschechter Berliner aus Neukölln, mit SEHR STARKER, breiter Berliner Schnauze, auf keinen Fall Hochdeutsch; jedes geschriebene „j“ statt „g“ hörbar aussprechen („ick“, „wat“, „nee“, „nüscht“, „jut“, g als j), locker, schlagfertig und etwas peinlich berührt; die Oberlippe ist geschwollen, deshalb klingen „f“, „w“ und „s“ verwaschen; redet schnell",
    },
    dialog: [
      { sprecher: "Zahnarzt", text: "Hallo, Herr Krause. Kommen Sie rein. Was ist denn passiert?" },
      { sprecher: "Patient", text: "Morjen. Ja … [lacht kurz] blöde Jeschichte. Ick bin heute Morjen zu Hause jestolpert. Über die Schuhe von meim Sohn im Flur. Und dann voll mit die Zähne vorne druff.", stil: "verlegen, schnell" },
      { sprecher: "Zahnarzt", text: "Oh je. Mit welchen Zähnen sind Sie aufgeschlagen?" },
      { sprecher: "Patient", text: "Die oberen Schneidezähne. Und hier links, da is 'n kleenet Stück abjebrochen. Sehn Se?" },
      { sprecher: "Zahnarzt", text: "Ja, ich sehe es. Haben Sie das abgebrochene Stück noch?" },
      { sprecher: "Patient", text: "Nee, keene Ahnung, wo det hin is. Wahrscheinlich hat's der Staubsauger." },
      { sprecher: "Zahnarzt", text: "Hatten Sie direkt nach dem Sturz Schmerzen?" },
      { sprecher: "Patient", text: "Am Anfang, ja, ziemlich heftig. Dann war's 'ne Weile weg, da hab ick jedacht, na jut, hat sich erledigt." },
      { sprecher: "Zahnarzt", text: "Wie lange waren die Schmerzen weg?" },
      { sprecher: "Patient", text: "Na, so 'ne Stunde vielleicht. Und beim ersten Bissen Brötchen, zack, war's wieder da." },
      { sprecher: "Zahnarzt", text: "Und jetzt?" },
      { sprecher: "Patient", text: "Jetzt tut's weh, wenn ick beiße oder kaue. Wenn ick nüscht mache, merk ick eigentlich nix." },
      { sprecher: "Zahnarzt", text: "Haben Sie etwas gegen die Schmerzen genommen?" },
      { sprecher: "Patient", text: "Nee, nüscht. War ja nich nötig bis jetzt." },
      { sprecher: "Zahnarzt", text: "Ich muss noch ein paar Fragen zum Sturz stellen. Waren Sie bewusstlos, auch nur ganz kurz?" },
      { sprecher: "Patient", text: "Nee. Ick war die janze Zeit da. Leider, sonst hätt ick's nich so jenau mitjekriegt. [lacht kurz]" },
      { sprecher: "Zahnarzt", text: "Mussten Sie sich übergeben?" },
      { sprecher: "Patient", text: "Nee, jar nich. Nur der Schreck, wa." },
      { sprecher: "Zahnarzt", text: "Gut. Wann waren Sie zuletzt beim Zahnarzt?" },
      { sprecher: "Patient", text: "Vor 'nem Jahr ungefähr. Da war allet in Ordnung." },
      { sprecher: "Zahnarzt", text: "Auch die Frontzähne?" },
      { sprecher: "Patient", text: "Jo, allet tipptopp. Deswegen ärger ick mir ja so. [seufzt]" },
      { sprecher: "Zahnarzt", text: "Haben Sie Vorerkrankungen?" },
      { sprecher: "Patient", text: "Asthma. Schon seit ick 'n kleener Junge bin." },
      { sprecher: "Zahnarzt", text: "Nehmen Sie dafür Medikamente?" },
      { sprecher: "Patient", text: "Nur so 'n Spray, wenn ick's brauche. Salbutamol." },
      { sprecher: "Zahnarzt", text: "Wie oft brauchen Sie das Spray?" },
      { sprecher: "Patient", text: "Selten. Wenn ick mir beim Sport übernehme oder wenn's draußen eisig kalt is." },
      { sprecher: "Zahnarzt", text: "Haben Sie Allergien?" },
      { sprecher: "Patient", text: "Nee, nich dass ick wüsste." },
      { sprecher: "Zahnarzt", text: "Rauchen Sie?" },
      { sprecher: "Patient", text: "[seufzt] Ja … so fünf, sechs am Tach. Ick weeß, mit Asthma is det nich so schlau.", stil: "schuldbewusst, leiser" },
      { sprecher: "Zahnarzt", text: "Und Alkohol?" },
      { sprecher: "Patient", text: "Jelegentlich. Mal 'n Bierchen am Wochenende." },
      { sprecher: "Zahnarzt", text: "Und wie alt sind Sie?" },
      { sprecher: "Patient", text: "Vierundvierzig." },
      { sprecher: "Zahnarzt", text: "Okay, danke. Dann schau ich mir den Zahn jetzt genau an, und wir machen ein Röntgenbild." },
      { sprecher: "Patient", text: "Allet klar. Hauptsache, ick kann wieder lächeln." },
      { sprecher: "Zahnarzt", text: "[lacht kurz] Das bekommen wir hin." },
    ],
    musterbrief: `Sehr geehrte Kolleginnen und Kollegen,

wir berichten über unseren gemeinsamen Patienten Herrn Krause, 44 Jahre alt, der sich nach einem häuslichen Sturz mit einer Fraktur des Zahns 21 in unserer Praxis vorstellte.

Der Patient berichtete, heute Morgen zu Hause gestolpert und mit den oberen Schneidezähnen aufgeschlagen zu sein. Dabei sei an einem oberen linken Schneidezahn ein kleines Stück abgebrochen. Unmittelbar nach dem Unfall habe er starke Schmerzen gehabt, die zwischenzeitlich abgeklungen seien. Aktuell bestünden Schmerzen beim Beißen und Kauen, in Ruhe sei er beschwerdefrei. Schmerzmittel habe er nicht eingenommen. Bewusstlosigkeit und Erbrechen wurden verneint. Der letzte Zahnarztbesuch vor einem Jahr sei unauffällig gewesen.

Der Patient leide seit der Kindheit an Asthma bronchiale, das bei Bedarf mit Salbutamol behandelt werde. Allergien seien nicht bekannt. Er rauche fünf bis sechs Zigaretten täglich und trinke gelegentlich Alkohol.

Bei der klinischen Untersuchung zeigte sich extraoral eine leichte Schwellung der Oberlippe ohne Wunden. Intraoral zeigte sich an Zahn 21 eine mesioinzisale Schmelz-Dentin-Fraktur ohne Pulpaeröffnung. Der Sensibilitätstest war positiv, die Perkussion leicht positiv.

In der Einzelzahnaufnahme zeigten sich weder eine Wurzelfraktur noch eine Alveolarfortsatzfraktur.

Nach Dentinschutz wurde der Zahn 21 mit einer Kompositfüllung aufgebaut.

Eine Sensibilitätskontrolle des Zahns 21 ist in vier Wochen geplant.

Mit freundlichen kollegialen Grüßen`,
  },
};

// ---------------------------------------------------------------------------
// Kronenfraktur 11 beim Spielen mit dem Sohn – Bayern
// ---------------------------------------------------------------------------
export const frontzahntrauma11: CaseInput = {
  id: "arztbrief-frontzahntrauma-11",
  version: 2,
  stationType: "arztbrief",
  title: "Kronenfraktur 11 beim Spielen mit dem Sohn",
  untertitel: "Prüfungsfall · Herr Weiß · bayerisch",
  durationSeconds: 22 * 60,
  sheet: {
    kurzbeschreibung: KURZ,
    gespraechssituation: situation("einen Patienten"),
    gespraechspartner: "Herr Weiß",
    abschnitte: massnahmen("Herr Weiß", "Name des Patienten", {
      extraoral: "Oberlippe angeschwollen",
      intraoral: "11: Schmelz-Dentin-Fraktur inzisal ohne Pulpaeröffnung, Sensibilität positiv",
      roentgen: { art: "Einzelzahnaufnahme", befund: ["keine Wurzelfraktur, Parodontalspalt unauffällig"] },
      therapie: ["Aufbaufüllung 11 mit Komposit (Säure-Ätz-Technik)"],
      procedere: "Sensibilitätskontrolle 11 in 4 Wochen, bis dahin weiche Kost",
    }),
    aufgabentext: AUFGABE_TRAUMA,
  },
  rubric: {
    checklist: [
      FORM,
      { id: "daten", label: "Name und Alter (Herr Weiß, 38 Jahre)", weight: 1 },
      { id: "hergang", label: "Unfallhergang: beim Spielen mit dem Sohn ausgerutscht, mit den oberen Schneidezähnen aufgeschlagen, ein Stück abgebrochen", weight: 2 },
      { id: "schmerz", label: "seitdem starke Schmerzen vorne oben, deutlich stärker beim Kauen/Beißen, in Ruhe leicht; keine Schmerzmittel", weight: 2 },
      { id: "neuro", label: "Bewusstlosigkeit, Erbrechen und Schwindel verneint", weight: 2 },
      { id: "vorgeschichte", label: "Kontrolle vor ca. 2 Monaten, unauffällig", weight: 1 },
      { id: "vorerkrankung", label: "arterielle Hypertonie mit Ramipril morgens (Dosierung unbekannt)", weight: 2 },
      { id: "allergie", label: "Katzenhaarallergie", weight: 1 },
      { id: "noxen", label: "Nichtraucher, selten Alkohol", weight: 1 },
      { id: "befunde", label: "Befunde: Oberlippe geschwollen, Schmelz-Dentin-Fraktur 11 ohne Pulpaeröffnung, Sensibilität positiv, Röntgen ohne Fraktur", weight: 2 },
      { id: "therapie", label: "Therapie: Kompositaufbau 11", weight: 2 },
      { id: "procedere", label: "Procedere: Sensibilitätskontrolle in 4 Wochen, weiche Kost", weight: 1 },
      FACHSPRACHE,
      KONJUNKTIV,
    ],
    fachbegriffe: [],
  },
  vocabulary: [],
  beispiele: [],
  arztbrief: {
    audioSrc: "/audio/arztbrief-frontzahntrauma-11.mp3",
    sprecher: { Zahnarzt: "Iapetus", Patient: "Achird" },
    sprechweise: {
      Zahnarzt: "Zahnarzt Mitte fünfzig aus München, gelassen und freundlich, leicht bairisch gefärbt, zügiges Tempo, nicht übertrieben deutlich",
      Patient:
        "Mann Ende dreißig aus Bayern mit leichter bairischer Färbung (Satzmelodie, ab und zu „Grüß Gott“, „a bissl“, „mei“), sonst normales, lockeres Alltagsdeutsch, für Nicht-Muttersprachler gut verständlich; Dialekt nur leicht, NICHT übertreiben, Familienvater, noch aufgewühlt und ärgerlich über sich selbst; die Oberlippe ist geschwollen, dadurch leicht verwaschen; erzählt lebhaft und schnell",
    },
    dialog: [
      { sprecher: "Zahnarzt", text: "Grüß Gott, Herr Weiß. Setzen Sie sich. Am Telefon hieß es, Sie hatten einen Unfall?" },
      { sprecher: "Patient", text: "Grüß Gott. Ja, mei … ich hab mit meinem Buben gespielt, im Garten, Fangen. Und dann bin ich ausgerutscht, aufm nassen Gras. Und zack, mit den oberen Schneidezähnen voll auf die Treppenkante.", stil: "lebhaft, ärgerlich über sich selbst" },
      { sprecher: "Zahnarzt", text: "Autsch. Ist dabei etwas abgebrochen?" },
      { sprecher: "Patient", text: "Ja, a Stück vom Zahn. Hier vorne rechts. Mein Bub hat's dann im Gras gefunden, aber das hab ich daheim liegen lassen." },
      { sprecher: "Zahnarzt", text: "Okay. Haben Sie Schmerzen?" },
      { sprecher: "Patient", text: "Seitdem, ja, ziemlich stark. Vorne oben. Und beim Beißen oder Kauen ist es nochmal deutlich schlimmer." },
      { sprecher: "Zahnarzt", text: "Wo genau, eher rechts oder links?" },
      { sprecher: "Patient", text: "Rechts vorne. Genau da, wo das Stück fehlt." },
      { sprecher: "Zahnarzt", text: "Und in Ruhe?" },
      { sprecher: "Patient", text: "Da tut's a bissl weh. Aber auszuhalten." },
      { sprecher: "Zahnarzt", text: "Haben Sie eine Schmerztablette genommen?" },
      { sprecher: "Patient", text: "Nein, bis jetzt noch nix." },
      { sprecher: "Zahnarzt", text: "Wann genau ist das passiert?" },
      { sprecher: "Patient", text: "Heute Vormittag, so gegen zehn. Wir haben dann gleich hier angerufen." },
      { sprecher: "Zahnarzt", text: "Ich muss noch etwas zum Sturz fragen. Waren Sie danach kurz bewusstlos?" },
      { sprecher: "Patient", text: "Nein, überhaupt nicht. Ich war voll da." },
      { sprecher: "Zahnarzt", text: "Mussten Sie sich übergeben, oder war Ihnen schwindelig?" },
      { sprecher: "Patient", text: "Nein, nix. Kein Erbrechen, kein Schwindel. Mir geht's sonst gut, wirklich. Bloß der Zahn halt." },
      { sprecher: "Zahnarzt", text: "Gut. Und Ihrem Sohn ist nichts passiert?" },
      { sprecher: "Patient", text: "Dem geht's bestens. Der hat sich eher Sorgen um mich gemacht, der Kleine. [lacht kurz]" },
      { sprecher: "Zahnarzt", text: "Gut. Wann waren Sie zuletzt beim Zahnarzt?" },
      { sprecher: "Patient", text: "Vor ungefähr zwei Monat, zur Kontrolle. Da war alles in Ordnung." },
      { sprecher: "Zahnarzt", text: "Haben Sie Vorerkrankungen?" },
      { sprecher: "Patient", text: "Bluthochdruck. Da nehm ich jeden Morgen Ramipril. Wie viel Milligramm, das weiß ich jetzt grad nicht, ehrlich gesagt." },
      { sprecher: "Zahnarzt", text: "Kein Problem. Haben Sie Allergien?" },
      { sprecher: "Patient", text: "Gegen Katzenhaare. Deswegen haben wir einen Hund. [lacht kurz]" },
      { sprecher: "Zahnarzt", text: "[lacht kurz] Gute Lösung. Rauchen Sie?" },
      { sprecher: "Patient", text: "Nein, hab ich nie." },
      { sprecher: "Zahnarzt", text: "Und Alkohol?" },
      { sprecher: "Patient", text: "Selten. Aufm Volksfest vielleicht a Maß, aber sonst kaum." },
      { sprecher: "Zahnarzt", text: "Und wie alt sind Sie, Herr Weiß?" },
      { sprecher: "Patient", text: "Achtunddreißig." },
      { sprecher: "Zahnarzt", text: "Danke. Dann schauen wir uns den Zahn jetzt genau an, und ich mache ein Röntgenbild." },
      { sprecher: "Patient", text: "Passt. Hoffentlich kriegen Sie das wieder hin." },
      { sprecher: "Zahnarzt", text: "So etwas kann man meistens schön aufbauen." },
      { sprecher: "Patient", text: "Da bin ich froh. Meine Frau hat schon gesagt, ohne Zahn gibt's kein Bussi mehr. [lacht kurz]" },
    ],
    musterbrief: `Sehr geehrte Kolleginnen und Kollegen,

wir berichten über unseren gemeinsamen Patienten Herrn Weiß, 38 Jahre alt, der sich nach einem Sturz mit einer Fraktur des Zahns 11 in unserer Praxis vorstellte.

Der Patient berichtete, heute Vormittag beim Spielen mit seinem Sohn ausgerutscht und mit den oberen Schneidezähnen aufgeschlagen zu sein. Dabei sei an einem oberen rechten Schneidezahn ein Stück abgebrochen. Seitdem bestünden starke Schmerzen im Oberkieferfrontzahnbereich, die sich beim Kauen und Beißen deutlich verstärkten; in Ruhe seien die Schmerzen gering. Schmerzmittel habe er bisher nicht eingenommen. Bewusstlosigkeit, Erbrechen und Schwindel wurden verneint. Bei der letzten Kontrolle vor etwa zwei Monaten sei der Befund unauffällig gewesen.

An Vorerkrankungen bestehe eine arterielle Hypertonie, die mit Ramipril (1-0-0) behandelt werde; die Dosierung sei dem Patienten nicht bekannt. Es bestehe eine Katzenhaarallergie. Der Patient sei Nichtraucher und trinke selten Alkohol.

Bei der klinischen Untersuchung zeigte sich extraoral eine Schwellung der Oberlippe. Intraoral zeigte sich an Zahn 11 eine inzisale Schmelz-Dentin-Fraktur ohne Pulpaeröffnung bei positiver Sensibilität.

In der Einzelzahnaufnahme zeigte sich keine Wurzelfraktur; der Parodontalspalt war unauffällig.

Der Zahn 11 wurde in Säure-Ätz-Technik mit einer Kompositfüllung aufgebaut.

Eine Sensibilitätskontrolle des Zahns 11 ist in vier Wochen geplant. Bis dahin wurde dem Patienten weiche Kost empfohlen.

Mit freundlichen kollegialen Grüßen`,
  },
};

// ---------------------------------------------------------------------------
// Gingivablutung, chronische Parodontitis – Hessen
// ---------------------------------------------------------------------------
export const parodontitis: CaseInput = {
  id: "arztbrief-parodontitis",
  version: 2,
  stationType: "arztbrief",
  title: "Gingivablutung und gelockerte Zähne",
  untertitel: "Prüfungsfall · Herr Richter · hessisch",
  durationSeconds: 22 * 60,
  sheet: {
    kurzbeschreibung: KURZ,
    gespraechssituation: situation("einen Patienten"),
    gespraechspartner: "Herr Richter",
    abschnitte: massnahmen("Herr Richter", "Name des Patienten", {
      extraoral: "unauffällig",
      intraoral: "generalisierte Gingivarötung, deutliche Blutungsneigung, mehrere Konkremente, Zahnlockerung Grad III",
      roentgen: { art: "Orthopantomogramm", befund: ["horizontaler Knochenabbau (chronische Parodontitis)"] },
      therapie: ["PZR, Mundhygieneunterweisung", "AIT"],
      procedere: "regelmäßige Kontrolltermine, Rauchverzicht empfohlen",
    }),
    aufgabentext: AUFGABE,
  },
  rubric: {
    checklist: [
      FORM,
      { id: "daten", label: "Name und Alter (Herr Richter, 45 Jahre)", weight: 1 },
      { id: "anlass", label: "seit einigen Tagen wiederholt Zahnfleischbluten mit Schmerzen, anfangs leicht, zunehmend", weight: 1 },
      { id: "blutung", label: "stärkere Blutung beim Essen und Zähneputzen", weight: 1 },
      { id: "begleit", label: "Druckschmerz, einige Zähne locker, Mundgeruch; keine Schmerzmittel", weight: 2 },
      { id: "molar", label: "zusätzlich leichte Schmerzen an einem Molaren oben links beim Kauen/Beißen, in Ruhe kaum; Zahnfleisch dort blutet gelegentlich und ist gereizt", weight: 2 },
      { id: "vorgeschichte", label: "seit langer Zeit (mind. 5 Jahre) nicht beim Zahnarzt", weight: 1 },
      { id: "vorerkrankung", label: "arterielle Hypertonie mit Ramipril 2,5 mg (1-0-0)", weight: 2 },
      { id: "allergie", label: "keine Allergien", weight: 1 },
      { id: "noxen", label: "seit ca. 20 Jahren 10 Zigaretten täglich, gelegentlich Alkohol am Wochenende", weight: 1 },
      { id: "befunde", label: "Befunde: extraoral unauffällig, Rötung, Blutungsneigung, Konkremente, Lockerung Grad III, OPG horizontaler Knochenabbau", weight: 2 },
      { id: "therapie", label: "Therapie: PZR, Mundhygieneunterweisung, AIT", weight: 2 },
      { id: "procedere", label: "Procedere: regelmäßige Kontrollen, Rauchverzicht", weight: 1 },
      FACHSPRACHE,
      KONJUNKTIV,
    ],
    fachbegriffe: [],
  },
  vocabulary: [],
  beispiele: [],
  arztbrief: {
    audioSrc: "/audio/arztbrief-parodontitis.mp3",
    sprecher: { Zahnarzt: "Aoede", Patient: "Enceladus" },
    sprechweise: {
      Zahnarzt: "Zahnärztin Ende zwanzig, freundlich und zugewandt, schnelles Tempo, sagt öfter „okay“, nicht übertrieben deutlich",
      Patient:
        "Mann Mitte vierzig aus Offenbach mit leichter hessischer Färbung (Satzmelodie, ab und zu „isch“, „net“, „e bissi“), sonst normales, lockeres Alltagsdeutsch, für Nicht-Muttersprachler gut verständlich; Dialekt nur leicht, NICHT übertreiben, Handwerker, etwas brummig und beschämt wegen der Zähne; nuschelt, verschluckt Endungen, redet schnell",
    },
    dialog: [
      { sprecher: "Zahnarzt", text: "Hallo, Herr Richter. Was führt Sie zu uns?" },
      { sprecher: "Patient", text: "Tach. Also, mein Zahnfleisch blutet immer wieder. Seit ein paar Tagen. Und weh tut's auch.", stil: "brummig, kurz angebunden" },
      { sprecher: "Zahnarzt", text: "Okay. War das von Anfang an so stark?" },
      { sprecher: "Patient", text: "Nee, am Anfang nur e bissi. Aber das ist mit der Zeit immer schlimmer geworden." },
      { sprecher: "Zahnarzt", text: "Wann blutet es denn am meisten?" },
      { sprecher: "Patient", text: "Beim Zähneputzen. Und beim Essen auch, wenn ich in einen Apfel beiß, dann … ja, sieht man dann halt." },
      { sprecher: "Zahnarzt", text: "Haben Sie auch Schmerzen?" },
      { sprecher: "Patient", text: "Wenn ich da draufdrück, ja. Und ein paar Zähne, die wackeln. Das macht mir echt Sorgen.", stil: "leiser, beschämt" },
      { sprecher: "Zahnarzt", text: "Das verstehe ich. Haben Sie schon Schmerztabletten genommen?" },
      { sprecher: "Patient", text: "Nee, bis jetzt net." },
      { sprecher: "Zahnarzt", text: "Haben Sie sonst etwas ausprobiert, eine Mundspülung vielleicht?" },
      { sprecher: "Patient", text: "Nee. Ich hab nur ein bisschen vorsichtiger geputzt, weil's ja immer blutet." },
      { sprecher: "Zahnarzt", text: "Ist Ihnen sonst noch etwas aufgefallen?" },
      { sprecher: "Patient", text: "[seufzt] Meine Frau sagt, isch hätt Mundgeruch. Ist mir selber auch schon aufgefallen." },
      { sprecher: "Zahnarzt", text: "Das hängt oft mit dem Zahnfleisch zusammen." },
      { sprecher: "Patient", text: "Echt? Ich hab gedacht, das kommt vom Essen. Vom Knoblauch und so." },
      { sprecher: "Zahnarzt", text: "Okay. Gibt es eine Stelle, die besonders weh tut?" },
      { sprecher: "Patient", text: "Ja, oben links, so ein Backenzahn. Seit ein paar Tagen tut der e bissi weh, wenn ich kau oder draufbeiß. Wenn ich nix mach, merk ich kaum was." },
      { sprecher: "Zahnarzt", text: "Blutet es da auch?" },
      { sprecher: "Patient", text: "Manchmal, beim Putzen. Und das fühlt sich da so gereizt an, so entzündet halt." },
      { sprecher: "Zahnarzt", text: "Okay, das schauen wir uns gleich genauer an." },
      { sprecher: "Zahnarzt", text: "Wann waren Sie zuletzt beim Zahnarzt?" },
      { sprecher: "Patient", text: "Oh … das ist lang her. Ich hab das echt schleifen lassen, isch weiß.", stil: "verlegen" },
      { sprecher: "Zahnarzt", text: "Ungefähr wie lange?" },
      { sprecher: "Patient", text: "Fünf Jahre bestimmt, wenn net mehr." },
      { sprecher: "Zahnarzt", text: "Gut, dass Sie jetzt da sind. Haben Sie Vorerkrankungen?" },
      { sprecher: "Patient", text: "Bluthochdruck. Da nehm ich Ramipril, zwei Komma fünf Milligramm, morgens." },
      { sprecher: "Zahnarzt", text: "Allergien?" },
      { sprecher: "Patient", text: "Nee. Keine." },
      { sprecher: "Zahnarzt", text: "Rauchen Sie?" },
      { sprecher: "Patient", text: "Ja. Zehn am Tag. Und das seit zwanzig Jahren ungefähr." },
      { sprecher: "Zahnarzt", text: "Und Alkohol?" },
      { sprecher: "Patient", text: "Am Wochenende mal einen Äppler oder ein Bier. Gelegentlich halt." },
      { sprecher: "Zahnarzt", text: "Und wie alt sind Sie?" },
      { sprecher: "Patient", text: "Fünfundvierzig." },
      { sprecher: "Zahnarzt", text: "Okay, danke. Dann schaue ich mir Ihr Zahnfleisch jetzt genau an, und wir machen eine Panoramaaufnahme." },
      { sprecher: "Patient", text: "Ist gut. Hoffentlich muss net gleich alles raus." },
      { sprecher: "Zahnarzt", text: "Keine Sorge, erst mal schauen wir, was los ist." },
    ],
    musterbrief: `Sehr geehrte Kolleginnen und Kollegen,

wir berichten über unseren gemeinsamen Patienten Herrn Richter, 45 Jahre alt, der sich aufgrund von Zahnfleischbluten und Zahnlockerungen in unserer Praxis vorstellte.

Der Patient berichtete, seit einigen Tagen wiederholt unter Zahnfleischbluten zu leiden, das auch schmerzhaft sei. Anfangs seien die Beschwerden gering gewesen, hätten sich jedoch zunehmend verstärkt. Beim Essen und Zähneputzen trete eine stärkere Blutung auf. Zudem bestünden Schmerzen bei Druck, und einige Zähne seien gelockert. Schmerzmittel habe er bisher nicht eingenommen. Außerdem sei ihm ein Foetor ex ore aufgefallen. Seit einigen Tagen bestünden zusätzlich leichte Schmerzen an einem Molaren im linken Oberkiefer, die beim Kauen und Aufbeißen aufträten und in Ruhe kaum spürbar seien. Das Zahnfleisch blute dort gelegentlich beim Zähneputzen und fühle sich gereizt an. Der letzte Zahnarztbesuch liege mindestens fünf Jahre zurück.

An Vorerkrankungen bestehe eine arterielle Hypertonie, die mit Ramipril 2,5 mg (1-0-0) behandelt werde. Allergien seien nicht bekannt. Der Patient rauche seit etwa 20 Jahren zehn Zigaretten täglich und konsumiere gelegentlich am Wochenende Alkohol.

Die extraorale Untersuchung war unauffällig. Intraoral zeigten sich eine generalisierte Rötung der Gingiva, eine deutliche Blutungsneigung sowie mehrere Konkremente. Zudem lag eine Zahnlockerung Grad III vor.

Im Orthopantomogramm zeigte sich ein horizontaler Knochenabbau im Sinne einer chronischen Parodontitis.

Es wurden eine professionelle Zahnreinigung sowie eine Mundhygieneunterweisung durchgeführt. Anschließend erfolgt eine antiinfektiöse Therapie.

Regelmäßige Kontrolltermine sind vorgesehen. Dem Patienten wurde ein Rauchverzicht empfohlen.

Mit freundlichen kollegialen Grüßen`,
  },
};

// ---------------------------------------------------------------------------
// Alveolitis sicca Unterkiefer rechts (46) – Franken
// ---------------------------------------------------------------------------
export const alveolitis46: CaseInput = {
  id: "arztbrief-alveolitis-46",
  version: 2,
  stationType: "arztbrief",
  title: "Alveolitis sicca Unterkiefer rechts (46)",
  untertitel: "Prüfungsfall · Herr Zimmermann · fränkisch",
  durationSeconds: 22 * 60,
  sheet: {
    kurzbeschreibung: KURZ,
    gespraechssituation: situation("einen Patienten"),
    gespraechspartner: "Herr Zimmermann",
    abschnitte: massnahmen("Herr Zimmermann", "Name des Patienten", {
      extraoral: "unauffällig",
      intraoral: "Alveole 46 leer, ohne Blutkoagel, Knochen freiliegend, Wundränder gerötet",
      roentgen: { art: "Einzelzahnaufnahme", befund: ["keine Wurzelreste regio 46"] },
      therapie: ["Spülung der Alveole mit NaCl-Lösung", "Einlage Alveogyl"],
      procedere: "Kontrolle in 2 Tagen, Rauchverzicht empfohlen",
    }),
    aufgabentext: AUFGABE,
  },
  rubric: {
    checklist: [
      FORM,
      { id: "daten", label: "Name und Alter (Herr Zimmermann, 36 Jahre)", weight: 1 },
      { id: "anlass", label: "Extraktion eines Molaren im rechten Unterkiefer vor 5 Tagen", weight: 2 },
      { id: "schmerz", label: "seit 2 Tagen zunächst leichte, zunehmende Schmerzen; überwiegend ziehend, teilweise stechend", weight: 2 },
      { id: "begleit", label: "seit heute erneute Blutung, unangenehmer Geschmack; kein Fieber", weight: 1 },
      { id: "analgetika", label: "Ibuprofen 600 mg mit kaum Wirkung", weight: 1 },
      { id: "vorerkrankung", label: "Diabetes mellitus mit Metformin 1000 mg (1-0-1)", weight: 2 },
      { id: "allergie", label: "Penicillinallergie (Hautausschlag)", weight: 2 },
      { id: "noxen", label: "eine Packung Zigaretten täglich, auch nach der Extraktion; selten Alkohol", weight: 1 },
      { id: "befunde", label: "Befunde: leere Alveole 46 ohne Koagel, freiliegender Knochen, gerötete Wundränder; Röntgen ohne Wurzelreste", weight: 2 },
      { id: "therapie", label: "Therapie: Spülung mit NaCl, Alveogyl", weight: 2 },
      { id: "procedere", label: "Procedere: Kontrolle in 2 Tagen, Rauchverzicht", weight: 1 },
      FACHSPRACHE,
      KONJUNKTIV,
    ],
    fachbegriffe: [],
  },
  vocabulary: [],
  beispiele: [],
  arztbrief: {
    audioSrc: "/audio/arztbrief-alveolitis-46.mp3",
    sprecher: { Zahnarzt: "Autonoe", Patient: "Schedar" },
    sprechweise: {
      Zahnarzt: "Zahnärztin Mitte vierzig, ruhig, freundlich und sachlich, zügiges Praxistempo, nicht übertrieben deutlich",
      Patient:
        "Mann Mitte dreißig aus Franken mit leichter fränkischer Färbung (rollendes r, weiche Konsonanten, ab und zu „fei“, „a weng“), sonst normales, lockeres Alltagsdeutsch, für Nicht-Muttersprachler gut verständlich; Dialekt nur leicht, NICHT übertreiben, Raucherstimme, rau und etwas heiser; genervt und erschöpft, spricht gepresst mit wenig Mundöffnung und schnell",
    },
    dialog: [
      { sprecher: "Zahnarzt", text: "Guten Tag, Herr Zimmermann. Was kann ich für Sie tun?" },
      { sprecher: "Patient", text: "Grüß Gott. Mir ist vor fünf Tagen ein Backenzahn gezogen worden. Unten rechts. Und jetzt … [seufzt] geht's mir fei schlechter als vorher.", stil: "erschöpft, rau" },
      { sprecher: "Zahnarzt", text: "Oh. Wie war es denn direkt nach dem Ziehen?" },
      { sprecher: "Patient", text: "Die ersten Tage war alles gut. Aber seit zwei Tagen fängt das an. Erst a weng, und dann immer schlimmer." },
      { sprecher: "Zahnarzt", text: "Warum wurde der Zahn denn gezogen?" },
      { sprecher: "Patient", text: "Der war kaputt, da war nix mehr zu machen, hat der Zahnarzt gesagt. Der war total zerbröselt." },
      { sprecher: "Zahnarzt", text: "Wie fühlen sich die Schmerzen an?" },
      { sprecher: "Patient", text: "Meistens ziehend. Und manchmal sticht's richtig rein, da zuck ich richtig zusammen." },
      { sprecher: "Zahnarzt", text: "Strahlen die Schmerzen irgendwohin aus?" },
      { sprecher: "Patient", text: "Nee, das bleibt eigentlich da unten. Aber das reicht mir auch." },
      { sprecher: "Zahnarzt", text: "Ist Ihnen sonst etwas aufgefallen?" },
      { sprecher: "Patient", text: "Heut blutet's wieder. Und ich hab so einen ekligen Geschmack im Mund, die ganze Zeit.", stil: "angewidert" },
      { sprecher: "Zahnarzt", text: "Wie stark blutet es?" },
      { sprecher: "Patient", text: "Nicht arg. Halt a weng, wenn ich ausspuck, ist das rot." },
      { sprecher: "Zahnarzt", text: "Hatten Sie Fieber?" },
      { sprecher: "Patient", text: "Nee, Fieber nicht." },
      { sprecher: "Zahnarzt", text: "Haben Sie etwas gegen die Schmerzen genommen?" },
      { sprecher: "Patient", text: "Ibuprofen, die Sechshunderter. Aber des hilft kaum noch, ehrlich." },
      { sprecher: "Zahnarzt", text: "Wie oft nehmen Sie die?" },
      { sprecher: "Patient", text: "Zwei, drei am Tag. Mehr trau ich mich net." },
      { sprecher: "Zahnarzt", text: "Haben Sie Vorerkrankungen?" },
      { sprecher: "Patient", text: "Zucker. Da nehm ich Metformin, ein Gramm. Also tausend Milligramm, morgens und abends." },
      { sprecher: "Zahnarzt", text: "Noch andere Medikamente?" },
      { sprecher: "Patient", text: "Nee, sonst nix." },
      { sprecher: "Zahnarzt", text: "Haben Sie Allergien?" },
      { sprecher: "Patient", text: "Penicillin. Das vertrag ich nicht." },
      { sprecher: "Zahnarzt", text: "Was passiert, wenn Sie Penicillin nehmen?" },
      { sprecher: "Patient", text: "Da krieg ich so einen Ausschlag, überall rote Flecken. Das war als Kind schon so." },
      { sprecher: "Zahnarzt", text: "Gut, dass Sie das sagen. Rauchen Sie?" },
      { sprecher: "Patient", text: "Ja … eine Schachtel am Tag. Also eine ganze Packung. Ich weiß, ich weiß.", stil: "abwehrend, etwas genervt" },
      { sprecher: "Zahnarzt", text: "Haben Sie nach dem Ziehen auch geraucht?" },
      { sprecher: "Patient", text: "Ja … schon. Am selben Abend. Das war wohl net so gescheit, gell?", stil: "kleinlaut" },
      { sprecher: "Zahnarzt", text: "Und Alkohol?" },
      { sprecher: "Patient", text: "Selten. Mal a Seidla Bier am Wochenende, mehr net." },
      { sprecher: "Zahnarzt", text: "Und wie alt sind Sie, Herr Zimmermann?" },
      { sprecher: "Patient", text: "Sechsunddreißig." },
      { sprecher: "Zahnarzt", text: "Danke. Dann schaue ich mir die Wunde jetzt an und mache ein Röntgenbild." },
      { sprecher: "Patient", text: "Passt. Hauptsache, das wird wieder." },
      { sprecher: "Zahnarzt", text: "Das kriegen wir hin. Aber mit dem Rauchen sollten Sie jetzt wirklich ein paar Tage Pause machen." },
      { sprecher: "Patient", text: "Ja, ja. Ich versuch's." },
    ],
    musterbrief: `Sehr geehrte Kolleginnen und Kollegen,

wir berichten über unseren gemeinsamen Patienten Herrn Zimmermann, 36 Jahre alt, der sich aufgrund von Schmerzen nach einer Zahnextraktion in unserer Praxis vorstellte.

Der Patient berichtete, dass ihm vor fünf Tagen ein zerstörter Molar im rechten Unterkiefer extrahiert worden sei. Seit zwei Tagen bestünden zunächst leichte, dann zunehmende Schmerzen, die überwiegend ziehend und teilweise stechend seien; eine Ausstrahlung wurde verneint. Seit heute blute die Wunde erneut leicht. Zudem bestehe ein unangenehmer Geschmack im Mund. Fieber wurde verneint. Die Einnahme von Ibuprofen 600 mg zwei- bis dreimal täglich habe kaum Linderung gebracht.

An Vorerkrankungen bestehe ein Diabetes mellitus, der mit Metformin 1000 mg (1-0-1) behandelt werde. Es bestehe eine Penicillinallergie, die sich durch einen Hautausschlag äußere. Der Patient rauche eine Packung Zigaretten täglich, auch nach der Extraktion; Alkohol konsumiere er selten.

Die extraorale Untersuchung war unauffällig. Intraoral zeigte sich eine leere Alveole 46 ohne Blutkoagel mit freiliegendem Knochen und geröteten Wundrändern.

In der Einzelzahnaufnahme zeigten sich regio 46 keine Wurzelreste.

Die Alveole wurde mit Kochsalzlösung gespült. Anschließend wurde eine medikamentöse Einlage mit Alveogyl eingebracht.

Eine Kontrolle ist in zwei Tagen geplant. Dem Patienten wurde ein Rauchverzicht empfohlen.

Mit freundlichen kollegialen Grüßen`,
  },
};

// ---------------------------------------------------------------------------
// Alveolitis sicca Oberkiefer rechts (16) – Baden
// ---------------------------------------------------------------------------
export const alveolitis16: CaseInput = {
  id: "arztbrief-alveolitis-16",
  version: 2,
  stationType: "arztbrief",
  title: "Alveolitis sicca Oberkiefer rechts (16)",
  untertitel: "Prüfungsfall · Herr Neumann · badisch",
  durationSeconds: 22 * 60,
  sheet: {
    kurzbeschreibung: KURZ,
    gespraechssituation: situation("einen Patienten"),
    gespraechspartner: "Herr Neumann",
    abschnitte: massnahmen("Herr Neumann", "Name des Patienten", {
      extraoral: "leichte Schwellung der rechten Wange",
      intraoral: "Alveole 16 leer, ohne Blutkoagel, Wundränder gerötet; Nasenblasversuch negativ",
      roentgen: { art: "Einzelzahnaufnahme", befund: ["keine Wurzelreste, keine Fremdkörper regio 16"] },
      therapie: ["Spülung und Reinigung der Alveole mit NaCl-Lösung, Alveogyl", "Ibuprofen 600 mg bei Bedarf"],
      procedere: "klinische Verlaufskontrolle in 2 Tagen",
    }),
    aufgabentext: AUFGABE,
  },
  rubric: {
    checklist: [
      FORM,
      { id: "daten", label: "Name und Alter (Herr Neumann, 36 Jahre)", weight: 1 },
      { id: "anlass", label: "Extraktion eines Molaren im rechten Oberkiefer vor 3 Tagen", weight: 2 },
      { id: "schmerz", label: "seit letzter Nacht plötzlich Schmerzen, zunehmend; pochend und dauerhaft, stärker bei kalten Getränken, Ausstrahlung ins Ohr", weight: 2 },
      { id: "begleit", label: "seit heute erneute Blutung; unangenehmer Geschmack, Mundgeruch; kein Fieber", weight: 1 },
      { id: "analgetika", label: "Ibuprofen 600 mg mit kaum Wirkung, Schlafstörung", weight: 1 },
      { id: "vorerkrankung", label: "arterielle Hypertonie mit Ramipril 2,5 mg (1-0-0)", weight: 2 },
      { id: "allergie", label: "Allergie gegen Bienenstiche (starke Schwellung, Notfallset)", weight: 2 },
      { id: "noxen", label: "Nichtraucher, täglich ein Feierabendgetränk", weight: 1 },
      { id: "befunde", label: "Befunde: Wangenschwellung, leere Alveole 16 ohne Koagel, gerötete Wundränder, Nasenblasversuch negativ; Röntgen: keine Wurzelreste, keine Fremdkörper", weight: 2 },
      { id: "therapie", label: "Therapie: Spülung/Reinigung mit NaCl, Alveogyl, Ibuprofen bei Bedarf", weight: 2 },
      { id: "procedere", label: "Procedere: klinische Verlaufskontrolle", weight: 1 },
      FACHSPRACHE,
      KONJUNKTIV,
    ],
    fachbegriffe: [],
  },
  vocabulary: [],
  beispiele: [],
  arztbrief: {
    audioSrc: "/audio/arztbrief-alveolitis-16.mp3",
    sprecher: { Zahnarzt: "Zephyr", Patient: "Alnilam" },
    sprechweise: {
      Zahnarzt: "Zahnärztin Anfang dreißig, freundlich, wach und zügig, normales bis schnelles Praxistempo, nicht übertrieben deutlich",
      Patient:
        "Mann Mitte dreißig aus Baden mit deutlichem badischem Dialekt („gell“, „e bissle“, „nit“, „jo“, „isch“), übermüdet nach einer schlaflosen Nacht und gequält; spricht mit wenig Mundöffnung, schnell und etwas undeutlich",
    },
    dialog: [
      { sprecher: "Zahnarzt", text: "Guten Morgen, Herr Neumann. Sie sehen müde aus. Was ist los?" },
      { sprecher: "Patient", text: "Morge. Jo, ich hab heut Nacht kaum gschlofe. Mir isch vor drei Dag oben rechts e Backezahn gezoge worre.", stil: "übermüdet, schnell" },
      { sprecher: "Zahnarzt", text: "Warum wurde der Zahn gezogen?" },
      { sprecher: "Patient", text: "Der war kaputt, do war e großes Loch drin, hot de Zahnarzt gsagt. Nimmer zu rette." },
      { sprecher: "Zahnarzt", text: "Okay. Und seitdem haben Sie Schmerzen?" },
      { sprecher: "Patient", text: "Nee, erscht nit. Aber seit geschtern Nacht, ganz plötzlich, und dann isch's immer schlimmer worre." },
      { sprecher: "Zahnarzt", text: "Wie fühlen sich die Schmerzen an?" },
      { sprecher: "Patient", text: "Des pocht. Die ganze Zeit, des hört gar nit uff. Und des zieht bis ins Ohr nuff. Ich hab schon gedacht, ich hab jetzt au noch was am Ohr." },
      { sprecher: "Zahnarzt", text: "Ins rechte Ohr?" },
      { sprecher: "Patient", text: "Jo, rechts. Als hätt ich e Ohreentzündung." },
      { sprecher: "Zahnarzt", text: "Mhm. Gibt es etwas, das es schlimmer macht?" },
      { sprecher: "Patient", text: "Kalte Getränke. Wenn ich e kalts Wasser trink, dann merk ich's noch deutlicher." },
      { sprecher: "Zahnarzt", text: "Und Wärme?" },
      { sprecher: "Patient", text: "Des hab ich nit ausprobiert, ehrlich gsagt. Ich trau mich grad gar nix mehr." },
      { sprecher: "Zahnarzt", text: "Ist Ihnen sonst noch etwas aufgefallen?" },
      { sprecher: "Patient", text: "Seit heut Morge blutet's wieder e bissle. Und ich hab so e ekligen Gschmack im Mund. Mei Frau sagt, ich hab Mundgeruch.", stil: "angewidert, etwas peinlich berührt" },
      { sprecher: "Zahnarzt", text: "Hatten Sie Fieber?" },
      { sprecher: "Patient", text: "Nee, Fieber nit." },
      { sprecher: "Zahnarzt", text: "Haben Sie etwas gegen die Schmerzen genommen?" },
      { sprecher: "Patient", text: "Ibuprofen, sechshundert. Aber des hat kaum gholfe. Drum hab ich jo au nit schlofe könne." },
      { sprecher: "Zahnarzt", text: "Verstehe. Haben Sie Vorerkrankungen?" },
      { sprecher: "Patient", text: "Bluthochdruck. Da nehm ich Ramipril, zwei Komma fünf Milligramm, einmal morgens." },
      { sprecher: "Zahnarzt", text: "Noch andere Medikamente?" },
      { sprecher: "Patient", text: "Nee, nur des." },
      { sprecher: "Zahnarzt", text: "Haben Sie Allergien?" },
      { sprecher: "Patient", text: "Jo, gege Bienestich. Do muss ich echt uffpasse im Summer." },
      { sprecher: "Zahnarzt", text: "Was passiert dann?" },
      { sprecher: "Patient", text: "Do schwillt alles arg an. Ich hab immer e Notfallset dabei." },
      { sprecher: "Zahnarzt", text: "Gut zu wissen. Rauchen Sie?" },
      { sprecher: "Patient", text: "Nee, hab ich nie. Mei Vadder hot geraucht, des hot mir gereicht." },
      { sprecher: "Zahnarzt", text: "Und Alkohol?" },
      { sprecher: "Patient", text: "Jeden Owe e Feierabendbier. Eins, gell, nit mehr. [lacht kurz]" },
      { sprecher: "Zahnarzt", text: "Und wie alt sind Sie, Herr Neumann?" },
      { sprecher: "Patient", text: "Sechsedreißig." },
      { sprecher: "Zahnarzt", text: "Danke. Dann schaue ich mir die Wunde jetzt an, und wir machen ein Röntgenbild." },
      { sprecher: "Patient", text: "Jo, bitte. Ich halt's nimmi aus." },
      { sprecher: "Zahnarzt", text: "Das verstehe ich. Wir helfen Ihnen gleich, und dann können Sie heute Nacht hoffentlich wieder schlafen." },
      { sprecher: "Patient", text: "Des wär schön. Danke Ihne." },
    ],
    musterbrief: `Sehr geehrte Kolleginnen und Kollegen,

wir berichten über unseren gemeinsamen Patienten Herrn Neumann, 36 Jahre alt, der sich aufgrund von Schmerzen nach einer Zahnextraktion im rechten Oberkiefer in unserer Praxis vorstellte.

Der Patient berichtete, dass ihm vor drei Tagen ein kariös zerstörter Molar im rechten Oberkiefer extrahiert worden sei. Seit der vergangenen Nacht bestünden plötzlich aufgetretene, zunehmende Schmerzen. Diese seien pochend und dauerhaft, verstärkten sich bei kalten Getränken und strahlten ins rechte Ohr aus. Seit heute blute die Wunde erneut. Zudem bestünden ein unangenehmer Geschmack im Mund sowie ein Foetor ex ore. Fieber wurde verneint. Die Einnahme von Ibuprofen 600 mg habe kaum Linderung gebracht; aufgrund der Schmerzen könne er nicht schlafen.

An Vorerkrankungen bestehe eine arterielle Hypertonie, die mit Ramipril 2,5 mg (1-0-0) behandelt werde. Es bestehe eine Allergie gegen Bienenstiche mit ausgeprägter Schwellung; er führe stets ein Notfallset mit sich. Der Patient sei Nichtraucher und trinke täglich ein Feierabendbier.

Bei der klinischen Untersuchung zeigte sich extraoral eine leichte Schwellung der rechten Wange. Intraoral zeigte sich eine leere Alveole 16 ohne Blutkoagel mit geröteten Wundrändern. Der Nasenblasversuch war negativ.

In der Einzelzahnaufnahme zeigten sich regio 16 weder Wurzelreste noch Fremdkörper.

Die Alveole wurde mit Kochsalzlösung gespült und gereinigt. Anschließend wurde eine medikamentöse Einlage mit Alveogyl eingebracht. Zur Analgesie wurde Ibuprofen 600 mg bei Bedarf empfohlen.

Eine klinische Verlaufskontrolle ist in zwei Tagen geplant.

Mit freundlichen kollegialen Grüßen`,
  },
};

// ---------------------------------------------------------------------------
// Zahnfraktur 37 unter Apixaban – Pfalz
// ---------------------------------------------------------------------------
export const zahnfraktur37: CaseInput = {
  id: "arztbrief-zahnfraktur-37",
  version: 1,
  stationType: "arztbrief",
  title: "Zahnfraktur 37 unter Blutverdünner",
  untertitel: "Prüfungsfall · Frau Vogel · pfälzisch",
  durationSeconds: 22 * 60,
  sheet: {
    kurzbeschreibung: KURZ,
    gespraechssituation: situation("eine Patientin"),
    gespraechspartner: "Frau Vogel",
    abschnitte: massnahmen("Frau Vogel", "Name der Patientin", {
      extraoral: "unauffällig",
      intraoral: "37: große mod-Füllung, linguale Wand bis subgingival frakturiert, Fragment beweglich",
      roentgen: { art: "Einzelzahnaufnahme", befund: ["Frakturlinie bis subgingival, 37 nicht erhaltungswürdig"] },
      therapie: ["Extraktion 37 in Lokalanästhesie, Apixaban weiter eingenommen", "Blutstillung mit Kollagenvlies und Naht"],
      procedere: "Kontrolle morgen, Nahtentfernung nach 7–10 Tagen",
    }),
    aufgabentext: AUFGABE,
  },
  rubric: {
    checklist: [
      FORM,
      { id: "daten", label: "Name und Alter (Frau Vogel, 48 Jahre)", weight: 1 },
      { id: "anlass", label: "gestern Nachmittag auf eine Nussschale gebissen, Knacken gehört, sofort Schmerzen an einem Molaren unten links", weight: 2 },
      { id: "charakter", label: "anfangs pochend, inzwischen ruhiger; aktuell nur beim Essen/Kauen auf dieser Seite; keine Schmerzmittel", weight: 2 },
      { id: "begleit", label: "Gefühl, dass sich ein Teil des Zahns bewegt; Mundöffnung und Schlucken unauffällig", weight: 1 },
      { id: "vorgeschichte", label: "Kontrolle vor einem Jahr, unauffällig", weight: 1 },
      { id: "vorerkrankung", label: "Vorhofflimmern seit ca. 3 Jahren mit Apixaban 2,5 mg (1-0-1), heute Morgen eingenommen", weight: 2 },
      { id: "allergie", label: "Katzenhaarallergie", weight: 2 },
      { id: "noxen", label: "Nichtraucherin, ab und zu abends ein Glas Wein", weight: 1 },
      { id: "befunde", label: "Befunde: große mod-Füllung 37, Fraktur bis subgingival, bewegliches Fragment; Röntgen: nicht erhaltungswürdig", weight: 2 },
      { id: "therapie", label: "Therapie: Extraktion 37 unter Apixaban, Kollagenvlies, Naht", weight: 2 },
      { id: "procedere", label: "Procedere: Kontrolle morgen, Nahtentfernung nach 7–10 Tagen", weight: 1 },
      FACHSPRACHE,
      KONJUNKTIV,
    ],
    fachbegriffe: [],
  },
  vocabulary: [],
  beispiele: [],
  arztbrief: {
    audioSrc: "/audio/arztbrief-zahnfraktur-37.mp3",
    sprecher: { Zahnarzt: "Rasalgethi", Patient: "Achernar" },
    sprechweise: {
      Zahnarzt: "Zahnarzt Ende fünfzig, gelassen und freundlich, ruhig, aber zügig, nicht übertrieben deutlich",
      Patient:
        "Frau Ende vierzig aus der Pfalz mit leichter pfälzischer Färbung (Satzmelodie, ab und zu „ei jo“, „net“, „isch“), sonst normales, lockeres Alltagsdeutsch, für Nicht-Muttersprachler gut verständlich; Dialekt nur leicht, NICHT übertreiben, herzlich und redselig, etwas aufgeregt wegen des Blutverdünners; redet schnell, Endungen verschluckt",
    },
    dialog: [
      { sprecher: "Zahnarzt", text: "Guten Tag, Frau Vogel. Kommen Sie, setzen Sie sich. Was ist passiert?" },
      { sprecher: "Patient", text: "Ei, gude! Also, ich hab gestern Nachmittag Nüsse geknackt, und dann hab ich auf ein Stück Schale gebissen. Und dann hat's geknackt, aber net die Nuss, sondern mein Zahn!", stil: "aufgeregt, schnell, ein bisschen lachend" },
      { sprecher: "Zahnarzt", text: "Oje. Welcher Zahn ist es denn?" },
      { sprecher: "Patient", text: "Unten links, so ein Backenzahn. Das hat sofort weh getan, isch hab fast geheult." },
      { sprecher: "Zahnarzt", text: "Wie waren die Schmerzen?" },
      { sprecher: "Patient", text: "Erst hat's gepocht, richtig arg. Mit der Zeit ist's ruhiger geworden. Jetzt tut's nur noch weh, wenn ich ess oder auf der Seite kau." },
      { sprecher: "Zahnarzt", text: "Wie lange hat das Pochen gedauert?" },
      { sprecher: "Patient", text: "So bis zum Abend ungefähr. Dann ist's besser geworden." },
      { sprecher: "Zahnarzt", text: "Haben Sie etwas gegen die Schmerzen genommen?" },
      { sprecher: "Patient", text: "Nee, nix. Ging ja dann." },
      { sprecher: "Zahnarzt", text: "Ist Ihnen sonst noch etwas aufgefallen?" },
      { sprecher: "Patient", text: "Ja, ich hab das Gefühl, da bewegt sich ein Teil vom Zahn. Wenn ich mit der Zunge drankomm, dann wackelt da was.", stil: "besorgt" },
      { sprecher: "Zahnarzt", text: "Haben Sie versucht, das Stück selbst herauszunehmen?" },
      { sprecher: "Patient", text: "Nee! Da hab isch mich net getraut. Wegen dem Blutverdünner, da blut ich ja wie verrückt." },
      { sprecher: "Zahnarzt", text: "Können Sie den Mund normal öffnen? Und schlucken?" },
      { sprecher: "Patient", text: "Ja, das geht alles. Da hab ich keine Probleme." },
      { sprecher: "Zahnarzt", text: "Gut. Wann waren Sie zuletzt beim Zahnarzt?" },
      { sprecher: "Patient", text: "Vor einem Jahr zur Kontrolle. Da war alles in Ordnung." },
      { sprecher: "Zahnarzt", text: "Haben Sie Vorerkrankungen?" },
      { sprecher: "Patient", text: "Ich hab Vorhofflimmern. Und deswegen nehm ich einen Blutverdünner." },
      { sprecher: "Zahnarzt", text: "Seit wann haben Sie das Vorhofflimmern?" },
      { sprecher: "Patient", text: "Seit drei Jahren ungefähr." },
      { sprecher: "Zahnarzt", text: "Welchen denn, und wie viel?" },
      { sprecher: "Patient", text: "Apixaban. Zwei Komma fünf Milligramm, morgens und abends.", stil: "die Dosis „zwei Komma fünf Milligramm“ klar und vollständig sagen" },
      { sprecher: "Zahnarzt", text: "Haben Sie die Tablette heute Morgen schon genommen?" },
      { sprecher: "Patient", text: "Ja, heut morgen, wie immer." },
      { sprecher: "Zahnarzt", text: "Mhm. Sonst noch Medikamente?" },
      { sprecher: "Patient", text: "Nee, nur das." },
      { sprecher: "Zahnarzt", text: "Haben Sie Allergien?" },
      { sprecher: "Patient", text: "Gegen Katzenhaare. Da krieg ich sofort rote Augen." },
      { sprecher: "Zahnarzt", text: "Rauchen Sie?" },
      { sprecher: "Patient", text: "Nee, noch nie." },
      { sprecher: "Zahnarzt", text: "Und Alkohol?" },
      { sprecher: "Patient", text: "Ab und zu abends ein Glas Wein. Wir sind ja in der Pfalz, gell. [lacht kurz]" },
      { sprecher: "Zahnarzt", text: "[lacht kurz] Natürlich. Und wie alt sind Sie, Frau Vogel?" },
      { sprecher: "Patient", text: "Achtundvierzig." },
      { sprecher: "Zahnarzt", text: "Danke. Dann schaue ich mir den Zahn jetzt an und mache ein Röntgenbild." },
      { sprecher: "Patient", text: "Muss der raus? Wegen dem Blutverdünner hab ich da e bissel Bammel.", stil: "unsicher" },
      { sprecher: "Zahnarzt", text: "Das schauen wir uns gleich an. Mit dem Blutverdünner kommen wir gut zurecht, keine Sorge." },
      { sprecher: "Patient", text: "Da bin isch aber froh." },
    ],
    musterbrief: `Sehr geehrte Kolleginnen und Kollegen,

wir berichten über unsere gemeinsame Patientin Frau Vogel, 48 Jahre alt, die sich aufgrund einer Zahnfraktur im linken Unterkiefer in unserer Praxis vorstellte.

Die Patientin berichtete, gestern Nachmittag auf eine Nussschale gebissen und dabei ein Knacken gehört zu haben. Sofort seien Schmerzen an einem Molaren im linken Unterkiefer aufgetreten. Diese seien zunächst pochend gewesen und mit der Zeit abgeklungen; aktuell bestünden Schmerzen nur noch beim Essen und Kauen auf dieser Seite. Schmerzmittel habe sie nicht eingenommen. Zudem habe sie das Gefühl, dass sich ein Teil des Zahns bewege. Beschwerden bei der Mundöffnung oder beim Schlucken wurden verneint. Bei der letzten Kontrolluntersuchung vor einem Jahr sei der Befund unauffällig gewesen.

An Vorerkrankungen bestehe seit etwa drei Jahren ein Vorhofflimmern, das mit Apixaban 2,5 mg (1-0-1) behandelt werde; die heutige Morgendosis habe sie eingenommen. Es bestehe eine Katzenhaarallergie. Die Patientin sei Nichtraucherin und trinke ab und zu abends ein Glas Wein.

Die extraorale Untersuchung war unauffällig. Intraoral zeigte sich an Zahn 37 eine große mod-Füllung mit einer Fraktur der lingualen Wand bis unter den Gingivarand; das Fragment war beweglich.

In der Einzelzahnaufnahme zeigte sich eine Frakturlinie bis subgingival; der Zahn 37 ist nicht erhaltungswürdig.

Der Zahn 37 wurde in Lokalanästhesie unter fortgeführter Apixaban-Einnahme extrahiert. Zur lokalen Blutstillung wurden ein Kollagenvlies eingebracht und die Wunde vernäht.

Eine Kontrolle ist für morgen geplant, die Nahtentfernung nach sieben bis zehn Tagen.

Mit freundlichen kollegialen Grüßen`,
  },
};

// ---------------------------------------------------------------------------
// Lokalisierte Parodontitis 26 – Rheinland
// ---------------------------------------------------------------------------
export const parodontitis26: CaseInput = {
  id: "arztbrief-parodontitis-26",
  version: 2,
  stationType: "arztbrief",
  title: "Lokalisierte Parodontitis Oberkiefer links (26)",
  untertitel: "Prüfungsfall · Herr Becker · kölsch",
  durationSeconds: 22 * 60,
  sheet: {
    kurzbeschreibung: KURZ,
    gespraechssituation: situation("einen Patienten"),
    gespraechspartner: "Herr Becker",
    abschnitte: massnahmen("Herr Becker", "Name des Patienten", {
      extraoral: "unauffällig",
      intraoral: "26: Gingiva gerötet, Sondierungstiefen bis 6 mm, Blutung auf Sondierung, Lockerung Grad I, Vitalität positiv",
      roentgen: { art: "Einzelzahnaufnahme", befund: ["horizontaler Knochenabbau ca. 30 % regio 26"] },
      therapie: ["supragingivale Reinigung, Mundhygieneunterweisung", "CHX-Spülung 0,12 % 2× täglich (1 Woche)"],
      procedere: "Parodontalbefund in 2 Wochen, danach AIT, Rauchverzicht empfohlen",
    }),
    aufgabentext: AUFGABE,
  },
  rubric: {
    checklist: [
      FORM,
      { id: "daten", label: "Name und Alter (Herr Becker, 45 Jahre)", weight: 1 },
      { id: "anlass", label: "seit einigen Tagen leichte Schmerzen an einem Molaren im linken Oberkiefer", weight: 1 },
      { id: "charakter", label: "hauptsächlich beim Kauen/Zubeißen, in Ruhe kaum Beschwerden", weight: 2 },
      { id: "begleit", label: "Zahn etwas locker; Zahnfleisch blutet gelegentlich beim Putzen und fühlt sich gereizt an; keine Interdentalreinigung", weight: 2 },
      { id: "vorgeschichte", label: "letzter Zahnarztbesuch vor 3–4 Jahren", weight: 1 },
      { id: "vorerkrankung", label: "arterielle Hypertonie, gut eingestellt, mit Ramipril 5 mg (1-0-0)", weight: 2 },
      { id: "allergie", label: "keine Allergien", weight: 1 },
      { id: "noxen", label: "ca. 10 Zigaretten täglich seit 20 Jahren, gelegentlich Alkohol", weight: 1 },
      { id: "befunde", label: "Befunde: Rötung, ST bis 6 mm, BOP, Lockerung I, Vitalität positiv, Röntgen ca. 30 % Knochenabbau", weight: 2 },
      { id: "therapie", label: "Therapie: supragingivale Reinigung, MHU, CHX 0,12 %", weight: 2 },
      { id: "procedere", label: "Procedere: Parodontalbefund, AIT, Rauchverzicht", weight: 1 },
      FACHSPRACHE,
      KONJUNKTIV,
    ],
    fachbegriffe: [],
  },
  vocabulary: [],
  beispiele: [],
  arztbrief: {
    audioSrc: "/audio/arztbrief-parodontitis-26.mp3",
    sprecher: { Zahnarzt: "Erinome", Patient: "Zubenelgenubi" },
    sprechweise: {
      Zahnarzt: "Zahnärztin Anfang dreißig, freundlich und locker, schnelles Tempo, nicht übertrieben deutlich",
      Patient:
        "Mann Mitte vierzig aus Köln mit leichter rheinischer Färbung (rheinischer Singsang, ab und zu „nä“, „dat“, „ne?“), sonst normales, lockeres Alltagsdeutsch, für Nicht-Muttersprachler gut verständlich; Dialekt nur leicht, NICHT übertreiben, entspannt und flapsig, spielt die Beschwerden herunter; redet schnell und beiläufig, rheinischer Singsang",
    },
    dialog: [
      { sprecher: "Zahnarzt", text: "Hallo, Herr Becker. Was kann ich für Sie tun?" },
      { sprecher: "Patient", text: "Tach! Also, is nix Dramatisches, ne. Oben links, so 'n Backenzahn, der tut seit 'n paar Tagen 'n bisschen weh.", stil: "locker, spielt es herunter" },
      { sprecher: "Zahnarzt", text: "Okay. Wann merken Sie das denn?" },
      { sprecher: "Patient", text: "Beim Kauen halt. Wenn ich da draufbeiß. Wenn ich nix mach, merk ich eigentlich kaum was." },
      { sprecher: "Zahnarzt", text: "Können Sie mir den Zahn zeigen?" },
      { sprecher: "Patient", text: "Der hier, oben links. So 'n großer Backenzahn, ziemlich weit hinten." },
      { sprecher: "Zahnarzt", text: "Mhm. Ist Ihnen sonst noch etwas aufgefallen?" },
      { sprecher: "Patient", text: "Jo, irgendwie fühlt der sich 'n bisschen locker an. Nich viel, aber so 'n bisschen." },
      { sprecher: "Zahnarzt", text: "Seit wann ungefähr?" },
      { sprecher: "Patient", text: "Dat weiß ich nich genau. Is mir erst jetzt so richtig aufgefallen, wo der wehtut." },
      { sprecher: "Zahnarzt", text: "Blutet das Zahnfleisch manchmal?" },
      { sprecher: "Patient", text: "Jo, beim Zähneputzen, da an der Stelle. Nich immer, aber ab und zu. Fühlt sich auch so gereizt an da." },
      { sprecher: "Zahnarzt", text: "Putzen Sie auch zwischen den Zähnen, mit Zahnseide oder kleinen Bürstchen?" },
      { sprecher: "Patient", text: "Ehrlich gesagt, nä. Nur so normal mit der Bürste, morgens und abends." },
      { sprecher: "Zahnarzt", text: "Haben Sie deswegen schon etwas genommen oder gemacht?" },
      { sprecher: "Patient", text: "Nä. Ich dacht, das geht von alleine wieder weg. Geht's aber nich." },
      { sprecher: "Zahnarzt", text: "Wann waren Sie zuletzt beim Zahnarzt?" },
      { sprecher: "Patient", text: "Puh, dat is 'n paar Jährchen her. Drei, vier Jahre bestimmt." },
      { sprecher: "Zahnarzt", text: "Okay. Haben Sie Vorerkrankungen?" },
      { sprecher: "Patient", text: "Bluthochdruck. Aber der is gut eingestellt, sagt mein Hausarzt." },
      { sprecher: "Zahnarzt", text: "Was nehmen Sie dafür?" },
      { sprecher: "Patient", text: "Ramipril. Fünf Milligramm, morgens.", stil: "die Dosis „fünf Milligramm“ klar sagen" },
      { sprecher: "Zahnarzt", text: "Und der Blutdruck ist stabil?" },
      { sprecher: "Patient", text: "Jo, der Hausarzt is zufrieden. Der misst dat alle drei Monate." },
      { sprecher: "Zahnarzt", text: "Noch andere Medikamente?" },
      { sprecher: "Patient", text: "Nä, sonst nix." },
      { sprecher: "Zahnarzt", text: "Haben Sie Allergien?" },
      { sprecher: "Patient", text: "Nä, keine." },
      { sprecher: "Zahnarzt", text: "Auch keine Unverträglichkeiten bei Medikamenten?" },
      { sprecher: "Patient", text: "Nä, nix. Ich vertrag alles." },
      { sprecher: "Zahnarzt", text: "Rauchen Sie?" },
      { sprecher: "Patient", text: "Jo … zehn am Tag. Seit zwanzig Jahren ungefähr. [lacht kurz] Ich weiß schon, wat jetzt kommt." },
      { sprecher: "Zahnarzt", text: "[lacht kurz] Dazu sag ich gleich noch was. Und Alkohol?" },
      { sprecher: "Patient", text: "Gelegentlich. Am Wochenende mal 'n Kölsch oder zwei, mehr nich." },
      { sprecher: "Zahnarzt", text: "Und wie alt sind Sie, Herr Becker?" },
      { sprecher: "Patient", text: "Fünfundvierzig." },
      { sprecher: "Zahnarzt", text: "Gut, danke. Dann schaue ich mir den Zahn und das Zahnfleisch jetzt genau an." },
      { sprecher: "Patient", text: "Alles klar. Et hätt noch immer jot jejange, ne? [lacht kurz]" },
      { sprecher: "Zahnarzt", text: "[lacht kurz] Genau. Und danach reden wir übers Rauchen, versprochen." },
      { sprecher: "Patient", text: "Ich wusst es. Meine Frau sagt dat auch jeden Tag. [lacht kurz]" },
    ],
    musterbrief: `Sehr geehrte Kolleginnen und Kollegen,

wir berichten über unseren gemeinsamen Patienten Herrn Becker, 45 Jahre alt, der sich aufgrund von Schmerzen, einer Zahnlockerung und Zahnfleischbluten im linken Oberkiefer in unserer Praxis vorstellte.

Der Patient berichtete über seit einigen Tagen bestehende leichte Schmerzen an einem Molaren im linken Oberkiefer. Die Beschwerden träten hauptsächlich beim Kauen bzw. Zubeißen auf; in Ruhe bestünden kaum Beschwerden. Zusätzlich habe er das Gefühl, dass der Zahn etwas locker sei. Beim Zähneputzen blute das Zahnfleisch in diesem Bereich gelegentlich und fühle sich gereizt an. Er putze zweimal täglich mit der Zahnbürste, reinige die Zahnzwischenräume jedoch nicht. Bisher habe er nichts gegen die Beschwerden unternommen. Der letzte Zahnarztbesuch liege drei bis vier Jahre zurück.

An Vorerkrankungen bestehe eine gut eingestellte arterielle Hypertonie, die mit Ramipril 5 mg (1-0-0) behandelt werde. Allergien seien nicht bekannt. Der Patient rauche seit etwa 20 Jahren ca. zehn Zigaretten täglich und trinke gelegentlich am Wochenende Alkohol.

Die extraorale Untersuchung war unauffällig. Intraoral zeigte sich an Zahn 26 eine gerötete Gingiva mit Sondierungstiefen bis 6 mm und positiver Blutung auf Sondierung. Der Zahn wies einen Lockerungsgrad I auf; die Vitalitätsprobe war positiv.

In der Einzelzahnaufnahme zeigte sich regio 26 ein horizontaler Knochenabbau von ca. 30 %.

Es wurden eine supragingivale Reinigung sowie eine Mundhygieneunterweisung durchgeführt. Zudem wurde eine Spülung mit Chlorhexidin-Lösung 0,12 % zweimal täglich für eine Woche empfohlen.

In zwei Wochen ist die Erhebung eines Parodontalbefundes geplant, im Anschluss eine antiinfektiöse Therapie. Dem Patienten wurde ein Rauchverzicht empfohlen.

Mit freundlichen kollegialen Grüßen`,
  },
};

// ---------------------------------------------------------------------------
// Läsion an der Zunge – Thüringen
// ---------------------------------------------------------------------------
export const laesionZunge: CaseInput = {
  id: "arztbrief-laesion-zunge",
  version: 1,
  stationType: "arztbrief",
  title: "Weiße Läsion am Zungenrand",
  untertitel: "Prüfungsfall · Herr Wagner · thüringisch",
  durationSeconds: 22 * 60,
  sheet: {
    kurzbeschreibung: KURZ,
    gespraechssituation: situation("einen Patienten"),
    gespraechspartner: "Herr Wagner",
    abschnitte: massnahmen("Herr Wagner", "Name des Patienten", {
      extraoral: "unauffällig, Lymphknoten nicht tastbar",
      intraoral: "Zungenrand links: weißliche, raue, verdickte Läsion 15 x 10 mm, nicht abwischbar, leicht blutend",
      therapie: ["Fotodokumentation", "Überweisung in die MKG-Chirurgie zur Probeexzision"],
      procedere: "zeitnahe histologische Abklärung, Rauch- und Alkoholverzicht empfohlen",
    }),
    aufgabentext: AUFGABE,
  },
  rubric: {
    checklist: [
      FORM,
      { id: "daten", label: "Name und Alter (Herr Wagner, 58 Jahre)", weight: 1 },
      { id: "anlass", label: "seit ca. 2 Jahren weiße, raue Stelle am seitlichen Zungenrand", weight: 2 },
      { id: "verlauf", label: "anfangs klein und lange unverändert; seit ca. 2 Monaten Gefühl der Vergrößerung und Verdickung", weight: 2 },
      { id: "begleit", label: "keine Schmerzen, aber gelegentliche Blutung; keine Probleme beim Essen, Sprechen oder Schlucken; keine Behandlung", weight: 2 },
      { id: "vorgeschichte", label: "seit mehreren Jahren nicht beim Zahnarzt", weight: 1 },
      { id: "vorerkrankung", label: "arterielle Hypertonie mit Amlodipin 5 mg (1-0-0)", weight: 2 },
      { id: "allergie", label: "keine Allergien bekannt", weight: 1 },
      { id: "noxen", label: "Rauchen seit dem 20. Lebensjahr, eine Packung täglich; abends meist ein Glas Schnaps", weight: 2 },
      { id: "befunde", label: "Befunde: extraoral unauffällig, Läsion am linken Zungenrand mit Beschreibung (weißlich, nicht abwischbar, rau, verdickt, ca. 15 x 10 mm, blutend)", weight: 2 },
      { id: "therapie", label: "Therapie: Fotodokumentation, Überweisung zur Probeexzision", weight: 2 },
      { id: "procedere", label: "Procedere: histologische Abklärung, Rauch- und Alkoholverzicht", weight: 1 },
      FACHSPRACHE,
      KONJUNKTIV,
    ],
    fachbegriffe: [],
  },
  vocabulary: [],
  beispiele: [],
  arztbrief: {
    audioSrc: "/audio/arztbrief-laesion-zunge.mp3",
    sprecher: { Zahnarzt: "Leda", Patient: "Algenib" },
    sprechweise: {
      Zahnarzt: "Zahnärztin um die vierzig, freundlich, aufmerksam und sachlich, zügiges Tempo, nicht übertrieben deutlich",
      Patient:
        "Mann Ende fünfzig aus Thüringen mit leichter thüringischer Färbung (weiche Konsonanten, ab und zu „nu“, „nee“), sonst normales, lockeres Alltagsdeutsch, für Nicht-Muttersprachler gut verständlich; Dialekt nur leicht, NICHT übertreiben, tiefe, raue Raucherstimme; wortkarg, spielt das Problem herunter, ist aber insgeheim besorgt; spricht schnell und brummelnd",
    },
    dialog: [
      { sprecher: "Zahnarzt", text: "Guten Tag, Herr Wagner. Was führt Sie zu uns?" },
      { sprecher: "Patient", text: "Tach. Nu, meine Frau hat mich geschickt, wenn ich ehrlich bin. Ich hab da so 'ne weiße Stelle an der Zunge. Hier, an der Seite, links.", stil: "brummig, etwas widerwillig" },
      { sprecher: "Zahnarzt", text: "Okay. Seit wann haben Sie die?" },
      { sprecher: "Patient", text: "Ach, schon lange. Zwei Jahre ungefähr. Die is so weiß und so rau, wenn ich mit der Zunge an die Zähne komm." },
      { sprecher: "Zahnarzt", text: "Haben Sie sich die Stelle mal selbst angeschaut?" },
      { sprecher: "Patient", text: "Meine Frau hat mal mit der Taschenlampe geguckt. Die hat gesagt, das sieht nicht gut aus." },
      { sprecher: "Zahnarzt", text: "Hat sie sich in der Zeit verändert?" },
      { sprecher: "Patient", text: "Am Anfang war die ganz klein. Und lange is da auch nichts passiert. Aber seit zwei Monaten oder so, da hab ich das Gefühl, die wird größer. Und dicker irgendwie." },
      { sprecher: "Zahnarzt", text: "Mhm. Haben Sie Schmerzen an der Stelle?" },
      { sprecher: "Patient", text: "Nee, wehtun tut's nicht. Aber manchmal blutet's e bissel. Beim Zähneputzen oder wenn ich was Hartes ess." },
      { sprecher: "Zahnarzt", text: "Wie oft kommt das vor?" },
      { sprecher: "Patient", text: "Na, so einmal die Woche vielleicht. Nur e bissel." },
      { sprecher: "Zahnarzt", text: "Haben Sie Probleme beim Essen, Sprechen oder Schlucken?" },
      { sprecher: "Patient", text: "Nee, gar nicht. Essen geht, reden geht, schlucken auch." },
      { sprecher: "Zahnarzt", text: "Haben Sie schon etwas dagegen gemacht?" },
      { sprecher: "Patient", text: "Nee, nichts. Ich dacht, das geht von alleine weg." },
      { sprecher: "Zahnarzt", text: "Hat sich die Farbe verändert, ist es irgendwo rot geworden?" },
      { sprecher: "Patient", text: "Ich glaub, am Rand is es ein bisschen rötlich. Aber da bin ich nicht sicher." },
      { sprecher: "Zahnarzt", text: "Wann waren Sie zuletzt beim Zahnarzt?" },
      { sprecher: "Patient", text: "Puh … das is Jahre her. Mehrere Jahre. Ich bin nicht so der Zahnarzt-Typ.", stil: "etwas verlegen" },
      { sprecher: "Zahnarzt", text: "Okay. Haben Sie Vorerkrankungen?" },
      { sprecher: "Patient", text: "Bluthochdruck. Da nehm ich Amlodipin, fünf Milligramm." },
      { sprecher: "Zahnarzt", text: "Einmal am Tag?" },
      { sprecher: "Patient", text: "Nu, früh eine." },
      { sprecher: "Zahnarzt", text: "Noch andere Medikamente?" },
      { sprecher: "Patient", text: "Nee." },
      { sprecher: "Zahnarzt", text: "Haben Sie Allergien?" },
      { sprecher: "Patient", text: "Nicht dass ich wüsste." },
      { sprecher: "Zahnarzt", text: "Rauchen Sie?" },
      { sprecher: "Patient", text: "Nu ja. Seit ich zwanzig bin. Eine Schachtel am Tag.", stil: "knapp" },
      { sprecher: "Zahnarzt", text: "Haben Sie mal versucht aufzuhören?" },
      { sprecher: "Patient", text: "Zweimal. Hat nicht geklappt. Auf Arbeit rauchen alle." },
      { sprecher: "Zahnarzt", text: "Und Alkohol?" },
      { sprecher: "Patient", text: "Abends meistens e Gläschen Schnaps. Zum Runterkommen, nach der Arbeit." },
      { sprecher: "Zahnarzt", text: "Und wie alt sind Sie, Herr Wagner?" },
      { sprecher: "Patient", text: "Achtundfünfzig." },
      { sprecher: "Zahnarzt", text: "Danke. Dann schaue ich mir die Stelle jetzt genau an." },
      { sprecher: "Patient", text: "Is doch nichts Schlimmes, oder?", stil: "plötzlich unsicher, leiser" },
      { sprecher: "Zahnarzt", text: "Das schauen wir uns jetzt in Ruhe an, und dann besprechen wir alles zusammen." },
    ],
    musterbrief: `Sehr geehrte Kolleginnen und Kollegen,

wir berichten über unseren gemeinsamen Patienten Herrn Wagner, 58 Jahre alt, der sich aufgrund einer Veränderung der Zungenschleimhaut in unserer Praxis vorstellte.

Der Patient berichtete, seit etwa zwei Jahren eine weiße, raue Stelle am seitlichen Zungenrand links zu bemerken. Diese sei anfangs klein gewesen und lange unverändert geblieben. Seit etwa zwei Monaten habe er jedoch das Gefühl, dass die Stelle größer und dicker werde. Schmerzen bestünden nicht, etwa einmal pro Woche komme es jedoch zu einer leichten Blutung. Beschwerden beim Essen, Sprechen oder Schlucken wurden verneint. Eine Behandlung sei bisher nicht erfolgt. Der Patient sei seit mehreren Jahren nicht beim Zahnarzt gewesen.

An Vorerkrankungen bestehe eine arterielle Hypertonie, die mit Amlodipin 5 mg (1-0-0) behandelt werde. Allergien seien nicht bekannt. Der Patient rauche seit seinem 20. Lebensjahr eine Packung Zigaretten täglich; zwei Rauchstoppversuche seien erfolglos geblieben. Abends trinke er meist ein Glas Schnaps.

Die extraorale Untersuchung war unauffällig; die Lymphknoten waren nicht tastbar. Intraoral zeigte sich am linken Zungenrand eine weißliche, nicht abwischbare, raue und verdickte Läsion von ca. 15 x 10 mm, die bei Berührung leicht blutete.

Der Befund wurde fotodokumentiert. Der Patient wurde zur Probeexzision in die Mund-, Kiefer- und Gesichtschirurgie überwiesen.

Eine zeitnahe histologische Abklärung ist erforderlich. Dem Patienten wurde ein Rauch- und Alkoholverzicht dringend empfohlen.

Mit freundlichen kollegialen Grüßen`,
  },
};

// ---------------------------------------------------------------------------
// Läsion an der Wange – Hamburg
// ---------------------------------------------------------------------------
export const laesionWange: CaseInput = {
  id: "arztbrief-laesion-wange",
  version: 1,
  stationType: "arztbrief",
  title: "Weiße Läsion an der Wangenschleimhaut",
  untertitel: "Prüfungsfall · Frau Schulz · hamburgisch",
  durationSeconds: 22 * 60,
  sheet: {
    kurzbeschreibung: KURZ,
    gespraechssituation: situation("eine Patientin"),
    gespraechspartner: "Frau Schulz",
    abschnitte: massnahmen("Frau Schulz", "Name der Patientin", {
      extraoral: "unauffällig, Lymphknoten nicht tastbar",
      intraoral: "Wangenschleimhaut rechts: weißliche, raue Läsion 10 x 8 mm, nicht abwischbar, nicht druckdolent, keine Ulzeration",
      therapie: ["Fotodokumentation", "Bürstenbiopsie"],
      procedere: "Kontrolle mit Befundbesprechung in 2 Wochen, Rauchverzicht empfohlen",
    }),
    aufgabentext: AUFGABE,
  },
  rubric: {
    checklist: [
      FORM,
      { id: "daten", label: "Name und Alter (Frau Schulz, 53 Jahre)", weight: 1 },
      { id: "anlass", label: "seit 4 Wochen weiße, raue Stelle an der rechten Wange", weight: 2 },
      { id: "verlauf", label: "Größe unverändert, aber auffällige Veränderung der Wangenschleimhaut", weight: 1 },
      { id: "negativ", label: "keine Schmerzen, keine Probleme beim Sprechen oder Schlucken, keine Gewichtsabnahme, kein Fieber", weight: 2 },
      { id: "vorgeschichte", label: "Kontrolle vor einem Jahr, unauffällig", weight: 1 },
      { id: "vorerkrankung", label: "Diabetes mellitus Typ 2, gut eingestellt, mit Metformin 1000 mg (1-0-1)", weight: 2 },
      { id: "allergie", label: "Penicillinallergie (Hautausschlag)", weight: 2 },
      { id: "noxen", label: "seit ca. 35 Jahren ca. 10 Zigaretten täglich; am Wochenende Bier", weight: 1 },
      { id: "befunde", label: "Befunde: extraoral unauffällig, Läsion Wangenschleimhaut rechts mit Beschreibung (weißlich, nicht abwischbar, rau, ca. 10 x 8 mm)", weight: 2 },
      { id: "therapie", label: "Therapie: Fotodokumentation, Bürstenbiopsie", weight: 2 },
      { id: "procedere", label: "Procedere: Kontrolle in 2 Wochen, Rauchverzicht", weight: 1 },
      FACHSPRACHE,
      KONJUNKTIV,
    ],
    fachbegriffe: [],
  },
  vocabulary: [],
  beispiele: [],
  arztbrief: {
    audioSrc: "/audio/arztbrief-laesion-wange.mp3",
    sprecher: { Zahnarzt: "Umbriel", Patient: "Pulcherrima" },
    sprechweise: {
      Zahnarzt: "Zahnarzt Mitte vierzig, ruhig, freundlich und sachlich, zügiges Tempo, nicht übertrieben deutlich",
      Patient:
        "Frau Anfang fünfzig aus Hamburg mit deutlicher hamburgischer Färbung (spitzes „s-tein“, „moin“, „nö“, „büschen“, „ne?“, „schnacken“), direkt und pragmatisch, ein bisschen nervös; Raucherstimme, redet schnell",
    },
    dialog: [
      { sprecher: "Zahnarzt", text: "Moin, Frau Schulz. Setzen Sie sich. Was kann ich für Sie tun?" },
      { sprecher: "Patient", text: "Moin. Also, ich hab da so 'ne weiße Stelle in der Wange. Rechts, innen. Und die is so rau, wenn ich mit der Zunge drübergeh.", stil: "direkt, schnell" },
      { sprecher: "Zahnarzt", text: "Seit wann haben Sie die?" },
      { sprecher: "Patient", text: "Seit vier Wochen ungefähr. Mir ist das beim Zähneputzen aufgefallen, im Spiegel. Erst dacht ich, das is 'n Essensrest, aber das ging nich weg, auch nich mit Spülen." },
      { sprecher: "Zahnarzt", text: "Beißen Sie sich manchmal auf die Wange, oder drückt da etwas?" },
      { sprecher: "Patient", text: "Nö, eigentlich nich. Da is auch keine scharfe Kante oder so, hab ich mit der Zunge schon gesucht." },
      { sprecher: "Zahnarzt", text: "Ist sie in der Zeit größer geworden?" },
      { sprecher: "Patient", text: "Nö, größer eigentlich nich. Aber das sieht irgendwie komisch aus da, so verändert. Das gefällt mir nich, ehrlich gesagt.", stil: "nervös" },
      { sprecher: "Zahnarzt", text: "Haben Sie Schmerzen an der Stelle?" },
      { sprecher: "Patient", text: "Nö, gar nich. Tut überhaupt nich weh." },
      { sprecher: "Zahnarzt", text: "Brennt es beim Essen, zum Beispiel bei scharfen Sachen?" },
      { sprecher: "Patient", text: "Nö, auch nich. Ich ess aber auch nich so scharf." },
      { sprecher: "Zahnarzt", text: "Haben Sie Probleme beim Sprechen oder beim Schlucken?" },
      { sprecher: "Patient", text: "Nö. Schnacken geht, wie Sie hören. [lacht kurz] Schlucken auch." },
      { sprecher: "Zahnarzt", text: "Haben Sie in letzter Zeit ungewollt abgenommen? Oder hatten Sie Fieber?" },
      { sprecher: "Patient", text: "Nö, leider nich abgenommen. [lacht kurz] Und Fieber hatte ich auch nich." },
      { sprecher: "Zahnarzt", text: "Wann waren Sie zuletzt beim Zahnarzt?" },
      { sprecher: "Patient", text: "Vor 'nem Jahr. Da war alles gut, da war auch nix an der Wange." },
      { sprecher: "Zahnarzt", text: "Okay. Haben Sie Vorerkrankungen?" },
      { sprecher: "Patient", text: "Zucker. Typ zwei. Da nehm ich Metformin, tausend Milligramm, morgens und abends." },
      { sprecher: "Zahnarzt", text: "Und wie ist Ihr Zucker eingestellt?" },
      { sprecher: "Patient", text: "Ganz gut, sagt meine Hausärztin. Ich geh alle drei Monate zur Kontrolle." },
      { sprecher: "Zahnarzt", text: "Noch andere Medikamente?" },
      { sprecher: "Patient", text: "Nö, nur das." },
      { sprecher: "Zahnarzt", text: "Haben Sie Allergien?" },
      { sprecher: "Patient", text: "Penicillin. Das vertrag ich nich." },
      { sprecher: "Zahnarzt", text: "Was passiert dann?" },
      { sprecher: "Patient", text: "Ausschlag. Am ganzen Körper, das war echt nich schön." },
      { sprecher: "Zahnarzt", text: "Rauchen Sie?" },
      { sprecher: "Patient", text: "Ja … seit fünfunddreißig Jahren schon. So zehn Zigaretten am Tag, ungefähr.", stil: "etwas schuldbewusst" },
      { sprecher: "Zahnarzt", text: "Und Alkohol?" },
      { sprecher: "Patient", text: "Am Wochenende 'n Bier, mal zwei. In der Woche eigentlich nich." },
      { sprecher: "Zahnarzt", text: "Und wie alt sind Sie, Frau Schulz?" },
      { sprecher: "Patient", text: "Dreiundfünfzig." },
      { sprecher: "Zahnarzt", text: "Danke. Dann schaue ich mir die Stelle jetzt genau an." },
      { sprecher: "Patient", text: "Na, denn man tau. Hoffentlich is das nix Schlimmes." },
      { sprecher: "Zahnarzt", text: "Das klären wir jetzt in Ruhe ab, Frau Schulz. Gut, dass Sie so früh gekommen sind." },
      { sprecher: "Patient", text: "Na ja, meine Tochter hat gedrängelt. Die is da sehr hinterher. Die hat gesagt, Mama, geh da hin, sonst mach ich dir selbst 'n Termin." },
    ],
    musterbrief: `Sehr geehrte Kolleginnen und Kollegen,

wir berichten über unsere gemeinsame Patientin Frau Schulz, 53 Jahre alt, die sich aufgrund einer Veränderung der Wangenschleimhaut in unserer Praxis vorstellte.

Die Patientin berichtete, seit etwa vier Wochen eine weiße, raue Stelle an der rechten Wangeninnenseite zu bemerken. Die Größe habe sich bisher nicht verändert, die Stelle sehe jedoch auffällig verändert aus. Eine mechanische Reizung, etwa durch Wangenbeißen oder scharfe Kanten, sei ihr nicht bekannt. Schmerzen oder Brennen bestünden nicht. Beschwerden beim Sprechen oder Schlucken, eine Gewichtsabnahme sowie Fieber wurden verneint. Bei der letzten Kontrolluntersuchung vor einem Jahr sei der Befund unauffällig gewesen.

An Vorerkrankungen bestehe ein gut eingestellter Diabetes mellitus Typ 2, der mit Metformin 1000 mg (1-0-1) behandelt werde. Es bestehe eine Penicillinallergie, die sich durch einen generalisierten Hautausschlag äußere. Die Patientin rauche seit etwa 35 Jahren ca. zehn Zigaretten täglich und trinke am Wochenende Bier.

Die extraorale Untersuchung war unauffällig; die Lymphknoten waren nicht tastbar. Intraoral zeigte sich an der rechten Wangenschleimhaut eine weißliche, nicht abwischbare, raue Läsion von ca. 10 x 8 mm, die nicht druckdolent war und keine Ulzeration aufwies.

Der Befund wurde fotodokumentiert, und es wurde eine Bürstenbiopsie entnommen.

Eine Kontrolle mit Besprechung des Befundes ist in zwei Wochen geplant. Der Patientin wurde ein Rauchverzicht empfohlen.

Mit freundlichen kollegialen Grüßen`,
  },
};

// ---------------------------------------------------------------------------
// Furkationsbefall 36 – Saarland
// ---------------------------------------------------------------------------
export const furkation36: CaseInput = {
  id: "arztbrief-furkation-36",
  version: 1,
  stationType: "arztbrief",
  title: "Furkationsbefall und Zahnlockerung 36",
  untertitel: "Prüfungsfall · Frau Lange · saarländisch",
  durationSeconds: 22 * 60,
  sheet: {
    kurzbeschreibung: KURZ,
    gespraechssituation: situation("eine Patientin"),
    gespraechspartner: "Frau Lange",
    abschnitte: massnahmen("Frau Lange", "Name der Patientin", {
      extraoral: "unauffällig",
      intraoral: "36: elongiert, Lockerung Grad III, Furkationsbefall Grad III, Sondierungstiefen bis 8 mm, Blutung auf Sondierung",
      roentgen: { art: "Einzelzahnaufnahme", befund: ["Knochenabbau im Furkationsbereich 36 bis ins apikale Drittel"] },
      therapie: ["Extraktion 36 in Lokalanästhesie", "Wundversorgung mit Naht"],
      procedere: "Nahtentfernung nach 10 Tagen, danach systematische Parodontitistherapie",
    }),
    aufgabentext: AUFGABE,
  },
  rubric: {
    checklist: [
      FORM,
      { id: "daten", label: "Name und Alter (Frau Lange, 46 Jahre)", weight: 1 },
      { id: "anlass", label: "Gefühl, dass ein Zahn im linken Unterkiefer länger geworden sei; stark gelockert, zunehmend", weight: 2 },
      { id: "schmerz", label: "seit ca. 3 Monaten Schmerzen beim Aufbeißen und Kauen, in Ruhe beschwerdefrei", weight: 2 },
      { id: "vorgeschichte", label: "seit längerer Zeit nicht beim Zahnarzt", weight: 1 },
      { id: "vorerkrankung", label: "Diabetes mellitus Typ 1 seit der Kindheit, Insulin, gut eingestellt", weight: 2 },
      { id: "allergie", label: "Katzenhaarallergie", weight: 2 },
      { id: "noxen", label: "ca. 4 Zigaretten täglich (Rauchstopp-Versuch), kein Alkohol", weight: 1 },
      { id: "befunde", label: "Befunde: Elongation, Lockerung III, ST bis 8 mm, BOP, Furkation III; Röntgen: Knochenabbau bis apikal", weight: 2 },
      { id: "therapie", label: "Therapie: Extraktion 36, Naht", weight: 2 },
      { id: "procedere", label: "Procedere: Nahtentfernung nach 10 Tagen, systematische PA-Therapie", weight: 1 },
      FACHSPRACHE,
      KONJUNKTIV,
    ],
    fachbegriffe: [],
  },
  vocabulary: [],
  beispiele: [],
  arztbrief: {
    audioSrc: "/audio/arztbrief-furkation-36.mp3",
    sprecher: { Zahnarzt: "Fenrir", Patient: "Laomedeia" },
    sprechweise: {
      Zahnarzt: "Zahnarzt Anfang vierzig, freundlich, energisch und zügig, schnelles Praxistempo, nicht übertrieben deutlich",
      Patient:
        "Frau Mitte vierzig aus dem Saarland mit leichter saarländischer Färbung (Singsang, ab und zu „ei jo“, „gell“, „isch“), sonst normales, lockeres Alltagsdeutsch, für Nicht-Muttersprachler gut verständlich; Dialekt nur leicht, NICHT übertreiben, freundlich und gesprächig, leicht verunsichert; redet schnell mit Singsang, Endungen verschluckt",
    },
    dialog: [
      { sprecher: "Zahnarzt", text: "Guten Tag, Frau Lange. Was führt Sie zu uns?" },
      { sprecher: "Patient", text: "Ei, gude. Also, ich hab da unten links so einen Backenzahn, gell, der fühlt sich an, als wär der länger geworden. Komisch, oder?", stil: "freundlich, etwas verunsichert, schnell" },
      { sprecher: "Zahnarzt", text: "Nicht komisch, das kommt vor. Welcher Zahn ist es genau?" },
      { sprecher: "Patient", text: "Der da, unten links. Der Sechser, hat mein Mann gemeint." },
      { sprecher: "Zahnarzt", text: "Ist der Zahn auch locker?" },
      { sprecher: "Patient", text: "Ei jo, und wie! Der wackelt richtig. Und das ist mit der Zeit immer schlimmer geworden." },
      { sprecher: "Zahnarzt", text: "Seit wann merken Sie das?" },
      { sprecher: "Patient", text: "Das weiß ich gar net genau. Erst ein bisschen, und dann immer mehr, über Monate. Am Anfang hab ich gedacht, das bild ich mir nur ein." },
      { sprecher: "Zahnarzt", text: "Haben Sie Schmerzen?" },
      { sprecher: "Patient", text: "Wenn ich draufbeiß oder kau, ja. Das geht jetzt so seit drei Monaten ungefähr. Wenn ich nix mach, tut's net weh." },
      { sprecher: "Zahnarzt", text: "Mhm. Haben Sie schon etwas dagegen genommen?" },
      { sprecher: "Patient", text: "Nee, ich kau halt auf der anderen Seite. [lacht kurz] Geht ja auch. Nur beim Brot ist das blöd, gell." },
      { sprecher: "Zahnarzt", text: "Wackeln andere Zähne auch?" },
      { sprecher: "Patient", text: "Nee, nur der eine. Die anderen sind fest, glaub ich." },
      { sprecher: "Zahnarzt", text: "Wann waren Sie zuletzt beim Zahnarzt?" },
      { sprecher: "Patient", text: "Oh … das ist schon ein bisschen länger her. Isch hab das immer weiter rausgeschoben.", stil: "verlegen" },
      { sprecher: "Zahnarzt", text: "Gut, dass Sie jetzt da sind. Haben Sie Vorerkrankungen?" },
      { sprecher: "Patient", text: "Ei jo, ich hab Diabetes, Typ eins. Schon seit ich ein Kind war." },
      { sprecher: "Zahnarzt", text: "Wie wird der behandelt?" },
      { sprecher: "Patient", text: "Mit Insulin. Ich spritz, das ist für mich ganz normal." },
      { sprecher: "Zahnarzt", text: "Und wie ist Ihr Zucker eingestellt?" },
      { sprecher: "Patient", text: "Meistens gut. Meine Diabetologin ist zufrieden, auch mit dem Langzeitwert." },
      { sprecher: "Zahnarzt", text: "Nehmen Sie noch andere Medikamente?" },
      { sprecher: "Patient", text: "Nee, nur das Insulin." },
      { sprecher: "Zahnarzt", text: "Haben Sie Allergien?" },
      { sprecher: "Patient", text: "Katzenhaare. Da fängt die Nase sofort an zu laufen." },
      { sprecher: "Zahnarzt", text: "Rauchen Sie?" },
      { sprecher: "Patient", text: "Ja, leider … so vier am Tag. Ich versuch grad aufzuhören, ehrlich.", stil: "etwas schuldbewusst" },
      { sprecher: "Zahnarzt", text: "Das ist gut, dabei unterstützen wir Sie gern. Und Alkohol?" },
      { sprecher: "Patient", text: "Nee, gar net. Kein Tropfen. Wegen dem Zucker, da pass ich auf." },
      { sprecher: "Zahnarzt", text: "Und wie alt sind Sie, Frau Lange?" },
      { sprecher: "Patient", text: "Sechsundvierzig." },
      { sprecher: "Zahnarzt", text: "Danke. Dann schaue ich mir den Zahn jetzt genau an, und wir machen ein Röntgenbild." },
      { sprecher: "Patient", text: "Ei jo. Ich hoff, Sie können den noch retten." },
      { sprecher: "Zahnarzt", text: "Das schauen wir uns jetzt gemeinsam an." },
      { sprecher: "Patient", text: "Ei jo, merci. Ich bin ja froh, dass ich endlich hier bin. Mein Mann hat schon die ganze Zeit gemeckert, isch soll endlich gehen." },
      { sprecher: "Zahnarzt", text: "Das ist gut so. Dann legen Sie sich mal bequem hin." },
    ],
    musterbrief: `Sehr geehrte Kolleginnen und Kollegen,

wir berichten über unsere gemeinsame Patientin Frau Lange, 46 Jahre alt, die sich aufgrund einer Lockerung eines Zahns im linken Unterkiefer in unserer Praxis vorstellte.

Die Patientin berichtete, sie habe das Gefühl, dass der Zahn 36 länger geworden sei. Der Zahn sei stark gelockert; die Lockerung habe über Monate zugenommen. Weitere gelockerte Zähne seien ihr nicht aufgefallen. Seit etwa drei Monaten bestünden Schmerzen beim Aufbeißen und Kauen, in Ruhe sei sie beschwerdefrei. Die Patientin sei seit längerer Zeit nicht mehr beim Zahnarzt gewesen.

An Vorerkrankungen bestehe seit der Kindheit ein gut eingestellter Diabetes mellitus Typ 1, der mit Insulin behandelt werde. Weitere Medikamente nehme die Patientin nicht ein. Es bestehe eine Katzenhaarallergie. Die Patientin rauche etwa vier Zigaretten täglich und versuche, das Rauchen aufzugeben; Alkohol trinke sie nicht.

Die extraorale Untersuchung war unauffällig. Intraoral zeigte sich ein elongierter Zahn 36 mit einem Lockerungsgrad III, Sondierungstiefen bis 8 mm und positiver Blutung auf Sondierung. Zudem lag ein Furkationsbefall Grad III vor.

In der Einzelzahnaufnahme zeigte sich ein ausgeprägter Knochenabbau im Furkationsbereich des Zahns 36, der bis ins apikale Drittel reichte.

Der nicht erhaltungswürdige Zahn 36 wurde in Lokalanästhesie extrahiert und die Wunde mit einer Naht versorgt.

Die Nahtentfernung ist nach zehn Tagen geplant. Anschließend ist eine systematische Parodontitistherapie vorgesehen.

Mit freundlichen kollegialen Grüßen`,
  },
};

// ---------------------------------------------------------------------------
// Höckerfraktur 46 nach Biss auf einen Olivenkern – Mecklenburg
// (Anamnese nach Prüfungsnotizen; Untersuchung, Therapie und Procedere ergänzt)
// ---------------------------------------------------------------------------
export const hoeckerfraktur46: CaseInput = {
  id: "arztbrief-hoeckerfraktur-46",
  version: 1,
  stationType: "arztbrief",
  title: "Höckerfraktur 46 nach Biss auf einen Olivenkern",
  untertitel: "Prüfungsfall · Frau Vogel · mecklenburgisch",
  durationSeconds: 22 * 60,
  sheet: {
    kurzbeschreibung: KURZ,
    gespraechssituation: situation("eine Patientin"),
    gespraechspartner: "Frau Vogel",
    abschnitte: massnahmen("Frau Vogel", "Name der Patientin", {
      extraoral: "unauffällig",
      intraoral: "46: mo-Füllung gelockert, mesiolingualer Höcker frakturiert; Perkussion leicht positiv, Vitalität positiv",
      roentgen: { art: "Einzelzahnaufnahme", befund: ["Frakturlinie supragingival, kein periapikaler Befund an 46"] },
      therapie: [
        "Entfernung der Füllung und des Höckerfragments in Lokalanästhesie, latexfreie Behandlung",
        "Aufbaufüllung 46 aus Komposit",
      ],
      procedere: "Präparation einer Teilkrone 46 in zwei Wochen",
    }),
    aufgabentext: AUFGABE,
  },
  rubric: {
    checklist: [
      FORM,
      { id: "daten", label: "Name und Alter (Frau Vogel, 66 Jahre)", weight: 1 },
      { id: "anlass", label: "gestern Abend beim Salatessen auf einen Olivenkern gebissen, Knackgeräusch, seitdem anhaltende Schmerzen an einem Backenzahn unten rechts", weight: 2 },
      { id: "charakter", label: "Füllung nicht mehr fest; stärkere, stechende Schmerzen beim Aufbeißen, sonst dumpf ziehend", weight: 2 },
      { id: "medikation-akut", label: "Ibuprofen 400 mg (gestern Abend und heute Morgen) ohne Wirkung", weight: 1 },
      { id: "vorgeschichte", label: "letzter Zahnarztbesuch vor 6 Monaten, ohne Befund", weight: 1 },
      { id: "vorerkrankung", label: "Z. n. Myokardinfarkt vor 3 Jahren; ASS 100 mg (1-0-0) und Bisoprolol 5 mg (1-0-0)", weight: 2 },
      { id: "allergie", label: "Latexallergie (Hautausschlag)", weight: 2 },
      { id: "noxen", label: "Nichtraucherin; früher Alkohol, seit dem Herzinfarkt keinen mehr", weight: 1 },
      { id: "befunde", label: "Befunde: gelockerte mo-Füllung 46, Fraktur des mesiolingualen Höckers, Perkussion leicht positiv, vital; Röntgen: supragingival, kein periapikaler Befund", weight: 2 },
      { id: "therapie", label: "Therapie: Füllung und Fragment entfernt (LA, latexfrei), Kompositaufbau 46", weight: 2 },
      { id: "procedere", label: "Procedere: Teilkrone 46 in zwei Wochen", weight: 1 },
      FACHSPRACHE,
      KONJUNKTIV,
    ],
    fachbegriffe: [],
  },
  vocabulary: [],
  beispiele: [],
  arztbrief: {
    audioSrc: "/audio/arztbrief-hoeckerfraktur-46.mp3",
    sprecher: { Zahnarzt: "Sadaltager", Patient: "Sulafat" },
    sprechweise: {
      Zahnarzt: "Zahnarzt Mitte vierzig, freundlich, ruhig und routiniert, zügiges Praxistempo, nicht übertrieben deutlich",
      Patient:
        "Frau Mitte sechzig aus Mecklenburg-Vorpommern, etwas tiefere, ältere Stimme, mit leichter norddeutscher Färbung (gedehnte Vokale, „nich“, „nä“, „jo“, „'n büschen“, „dat“, „wat“, „S-tein“ mit getrenntem s-t), sonst normales Alltagsdeutsch, für Nicht-Muttersprachler gut verständlich; Dialekt nur leicht, NICHT übertreiben; trocken-humorvoll, etwas wortkarg, aber freundlich; spricht ein bisschen vorsichtig, weil der Zahn wehtut",
    },
    dialog: [
      { sprecher: "Zahnarzt", text: "Guten Tag, Frau Vogel. Nehmen Sie Platz. Was kann ich für Sie tun?" },
      { sprecher: "Patient", text: "Moin. Jo, also … gestern Abend hab ich Salat gegessen, mit Oliven. Und da war noch 'n Kern drin. Da bin ich voll draufgebissen.", stil: "trocken, etwas vorsichtig sprechend" },
      { sprecher: "Zahnarzt", text: "Oh, das tut weh. Was ist dann passiert?" },
      { sprecher: "Patient", text: "Dat hat richtig geknackt. Wie wenn man auf 'n S-tein beißt. Und seitdem tut mir der Backenzahn weh, unten rechts. Dat hört einfach nich auf." },
      { sprecher: "Zahnarzt", text: "Ganz hinten, oder eher in der Mitte?" },
      { sprecher: "Patient", text: "So hinten, aber nich ganz hinten. Der große da." },
      { sprecher: "Zahnarzt", text: "Wie fühlt sich der Schmerz an?" },
      { sprecher: "Patient", text: "Meistens so 'n Ziehen, so dumpf. Aber wenn ich draufbeiß, dann sticht dat richtig. Viel schlimmer." },
      { sprecher: "Zahnarzt", text: "Ist Ihnen am Zahn selbst etwas aufgefallen?" },
      { sprecher: "Patient", text: "Jo, die Füllung. Die is nich mehr fest. Wenn ich mit der Zunge drangeh, dann bewegt sich da wat.", stil: "besorgt" },
      { sprecher: "Zahnarzt", text: "Haben Sie etwas gegen die Schmerzen genommen?" },
      { sprecher: "Patient", text: "Ibuprofen, vierhundert Milligramm. Gestern Abend eine und heut Morgen noch eine. Hat aber nix gebracht.", stil: "„vierhundert Milligramm“ klar und vollständig sagen" },
      { sprecher: "Zahnarzt", text: "Gar nicht?" },
      { sprecher: "Patient", text: "Nä. Vielleicht 'n büschen, aber eigentlich nich." },
      { sprecher: "Zahnarzt", text: "Wann waren Sie zuletzt beim Zahnarzt?" },
      { sprecher: "Patient", text: "Vor 'nem halben Jahr, zur Kontrolle. Da war alles in Ordnung." },
      { sprecher: "Zahnarzt", text: "Gut. Haben Sie Vorerkrankungen?" },
      { sprecher: "Patient", text: "Ich hatte vor drei Jahren 'n Herzinfarkt. Dat war 'n ganz schöner Schreck." },
      { sprecher: "Zahnarzt", text: "Das glaube ich. Nehmen Sie seitdem Medikamente?" },
      { sprecher: "Patient", text: "Jo, zwei. ASS hundert, also hundert Milligramm. Und Bisoprolol, fünf Milligramm.", stil: "Medikamentennamen und Dosierungen deutlich sagen: „A-S-S hundert“, „Bisoprolol, fünf Milligramm“" },
      { sprecher: "Zahnarzt", text: "Wann nehmen Sie die?" },
      { sprecher: "Patient", text: "Beide morgens. Jeden Tag eine." },
      { sprecher: "Zahnarzt", text: "Und heute Morgen auch?" },
      { sprecher: "Patient", text: "Jo, klar. Die vergess ich nie." },
      { sprecher: "Zahnarzt", text: "Haben Sie Allergien?" },
      { sprecher: "Patient", text: "Gegen Latex. Wenn ich solche Handschuhe anhab, krieg ich gleich so 'n roten Ausschlag an den Händen." },
      { sprecher: "Zahnarzt", text: "Gut, dass Sie das sagen. Dann nehmen wir latexfreie Handschuhe. Rauchen Sie?" },
      { sprecher: "Patient", text: "Nä, nie geraucht." },
      { sprecher: "Zahnarzt", text: "Und Alkohol?" },
      { sprecher: "Patient", text: "Früher schon mal 'n Gläschen. Aber seit dem Herzinfarkt gar nich mehr. Dat hat mein Kardiologe so gesagt." },
      { sprecher: "Zahnarzt", text: "Sehr vernünftig. Und wie alt sind Sie, Frau Vogel?" },
      { sprecher: "Patient", text: "Sechsundsechzig." },
      { sprecher: "Zahnarzt", text: "Danke. Dann schaue ich mir den Zahn jetzt an, und wir machen ein Röntgenbild." },
      { sprecher: "Patient", text: "Jo. Hauptsache, der Zahn bleibt drin. Den brauch ich noch.", stil: "trocken, ein bisschen lachend" },
      { sprecher: "Zahnarzt", text: "Das schauen wir uns jetzt gemeinsam an." },
    ],
    musterbrief: `Sehr geehrte Kolleginnen und Kollegen,

wir berichten über unsere gemeinsame Patientin Frau Vogel, 66 Jahre alt, die sich aufgrund von Schmerzen an einem Zahn im rechten Unterkiefer in unserer Praxis vorstellte.

Die Patientin berichtete, gestern Abend beim Salatessen auf einen Olivenkern gebissen und dabei ein Knackgeräusch gehört zu haben. Seitdem bestünden anhaltende Schmerzen an einem Molaren im rechten Unterkiefer. Die Schmerzen seien meist dumpf ziehend; beim Aufbeißen träten deutlich stärkere, stechende Schmerzen auf. Zudem sei die Füllung des Zahns nicht mehr fest. Die Einnahme von Ibuprofen 400 mg gestern Abend und heute Morgen habe keine Besserung gebracht. Bei der letzten zahnärztlichen Kontrolle vor sechs Monaten sei der Befund unauffällig gewesen.

An Vorerkrankungen bestehe ein Zustand nach Myokardinfarkt vor drei Jahren. Seitdem nehme die Patientin ASS 100 mg (1-0-0) und Bisoprolol 5 mg (1-0-0) ein; beide Medikamente habe sie heute Morgen eingenommen. Es bestehe eine Latexallergie, die sich durch einen Hautausschlag äußere. Die Patientin sei Nichtraucherin. Früher habe sie gelegentlich Alkohol getrunken, seit dem Herzinfarkt verzichte sie vollständig darauf.

Die extraorale Untersuchung war unauffällig. Intraoral zeigten sich an Zahn 46 eine gelockerte mo-Füllung sowie eine Fraktur des mesiolingualen Höckers. Der Perkussionstest war leicht positiv, die Vitalitätsprobe positiv.

In der Einzelzahnaufnahme zeigte sich eine supragingival verlaufende Frakturlinie; ein periapikaler Befund an Zahn 46 lag nicht vor.

In Lokalanästhesie wurden die gelockerte Füllung und das Höckerfragment entfernt; aufgrund der Latexallergie erfolgte die Behandlung latexfrei. Anschließend wurde der Zahn 46 mit einer Aufbaufüllung aus Komposit versorgt.

In zwei Wochen ist die Präparation einer Teilkrone an Zahn 46 geplant.

Mit freundlichen kollegialen Grüßen`,
  },
};

export const ARZTBRIEF_PRUEFUNG = [
  schwellungUkRechts,
  schwellung36,
  schwellung16,
  frontzahntrauma21,
  frontzahntrauma11,
  parodontitis,
  parodontitis26,
  alveolitis46,
  alveolitis16,
  zahnfraktur37,
  laesionZunge,
  laesionWange,
  furkation36,
  hoeckerfraktur46,
];
