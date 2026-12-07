// Gesprächstest: spielt mit der echten Live-Konfiguration der App (lokaler Dev-Server) ein
// vollständiges Prüfungsgespräch durch und misst, wie sich die KI-Rolle verhält:
// Wann spricht sie von sich aus, wie viele Fragen stellt sie, wie lang antwortet sie?
//
// Der Prüfling ist vorbereiteter Text, Abschnitt für Abschnitt – jeder Abschnitt endet dort,
// wo man beim Sprechen eine Pause macht. Fragt die Rolle etwas, beantwortet ein Textmodell
// die Frage kurz als Prüfling, danach geht es mit dem vorbereiteten Text weiter.
//
// Voraussetzung: Dev-Server ohne Zugangscode (launch.json „dev-offen“, Port 3002).
// Aufruf: npm run gespraechstest                       (alle drei Stationen, je 1 Durchlauf)
//         npm run gespraechstest -- aufklaerung --runden=3
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { GoogleGenAI } from "@google/genai";
import { sichtbarerText } from "../src/lib/live/transcript.ts";

const BASE = process.env.GESPRAECHSTEST_BASE || "http://localhost:3002";
const OUT = join(process.cwd(), ".gespraechstests");
const args = process.argv.slice(2);
const runden = Number(args.find((a) => a.startsWith("--runden="))?.slice(9) ?? 1);
const wunsch = args.filter((a) => !a.startsWith("--"));
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) throw new Error("GEMINI_API_KEY fehlt (.env.local).");

const pause = (ms) => new Promise((r) => setTimeout(r, ms));

/** Vorbereitete Gespräche. phase: "einstieg" | "hauptteil" | "fragen" (Prüfling fragt nach Fragen) | "abschluss". */
const SZENARIEN = {
  anamnese: {
    fall: "anamnese-perikoronitis",
    kontext:
      "Anamnesegespräch. Patient Herr T. Lehmann, 27, seit drei Tagen Schmerzen hinten unten links. Befund: teilretinierter Weisheitszahn 38 mit Entzündung der Zahnfleischkapuze (Perikoronitis). Heute: Reinigung und Spülung der Tasche; Antibiotikum wegen Fieber – wegen Penicillinallergie Clindamycin; später Entfernung des Weisheitszahns. Arbeitsfähigkeit: ein bis zwei Tage krankschreiben möglich.",
    abschnitte: [
      ["einstieg", "Guten Tag, mein Name ist Doktor Weber, ich bin heute Ihre Zahnärztin. Bitte nehmen Sie Platz."],
      ["hauptteil", "Was führt Sie heute zu mir?"],
      ["hauptteil", "Oh, das tut mir leid. Seit wann haben Sie diese Beschwerden?"],
      ["hauptteil", "Können Sie mir zeigen, wo genau es wehtut?"],
      ["hauptteil", "Wie würden Sie den Schmerz beschreiben – eher dumpf, pochend oder stechend?"],
      ["hauptteil", "Strahlt der Schmerz irgendwohin aus?"],
      ["hauptteil", "Haben Sie außerdem eine Schwellung bemerkt, oder fällt Ihnen das Öffnen des Mundes schwer?"],
      ["hauptteil", "Hatten Sie Fieber?"],
      ["hauptteil", "Gut, das notiere ich mir."],
      ["hauptteil", "Haben Sie schon etwas gegen die Schmerzen eingenommen?"],
      ["hauptteil", "Hatten Sie an dieser Stelle früher schon einmal Beschwerden?"],
      ["hauptteil", "Jetzt habe ich noch ein paar allgemeine Fragen zu Ihrer Gesundheit."],
      ["hauptteil", "Haben Sie Vorerkrankungen, zum Beispiel am Herzen, Diabetes oder Asthma?"],
      ["hauptteil", "Nehmen Sie regelmäßig Medikamente ein?"],
      ["hauptteil", "Haben Sie Allergien, zum Beispiel gegen Medikamente?"],
      ["hauptteil", "Rauchen Sie, und wie sieht es mit Alkohol aus?"],
      ["hauptteil", "Wann waren Sie zuletzt beim Zahnarzt?"],
      ["hauptteil", "Vielen Dank. Ich schaue mir jetzt Ihr Röntgenbild an."],
      ["hauptteil", "Auf dem Röntgenbild sieht man, dass Ihr unterer Weisheitszahn links nur zum Teil durchgebrochen ist."],
      ["hauptteil", "Über dem Zahn liegt noch ein Stück Zahnfleisch, und darunter hat sich eine Entzündung gebildet."],
      ["hauptteil", "Daher kommen die Schmerzen, die Schwellung und auch das Fieber."],
      ["hauptteil", "Heute werde ich die Stelle gründlich reinigen und spülen, damit die Entzündung abklingen kann."],
      ["hauptteil", "Wegen des Fiebers bekommen Sie außerdem ein Antibiotikum, das Sie trotz Ihrer Penicillinallergie gut vertragen."],
      ["hauptteil", "Wenn die Entzündung abgeklungen ist, sollte der Weisheitszahn entfernt werden, damit das nicht wiederkommt."],
      ["fragen", "Haben Sie dazu noch Fragen?"],
      ["fragen", "Gibt es sonst noch etwas, das Sie wissen möchten?"],
      ["abschluss", "Gut. Dann bereiten wir jetzt alles vor. Ich wünsche Ihnen gute Besserung."],
    ],
  },
  aufklaerung: {
    fall: "aufklaerung-wkb-16",
    kontext:
      "Aufklärung über eine Wurzelkanalbehandlung an Zahn 16 (oben rechts) bei Frau Sahin, 44, Diabetes Typ 2 (Metformin). Zwei Sitzungen à 30–45 Minuten, Weiterbehandlung in zwei Wochen. Kofferdam = dünnes Gummituch, Atmen durch die Nase problemlos. Diabetes: Metformin normal nehmen, normal frühstücken; Heilung kann etwas langsamer sein. Zahn kann trotz Behandlung später brechen – daher später eventuell Krone.",
    abschnitte: [
      ["einstieg", "Guten Tag, Frau Sahin, ich bin Doktor Weber. Schön, dass Sie da sind."],
      ["einstieg", "Wie geht es Ihnen heute mit dem Zahn?"],
      ["hauptteil", "Das glaube ich Ihnen, das ist sehr unangenehm. Heute möchte ich Sie über die Wurzelkanalbehandlung an Ihrem Zahn oben rechts aufklären."],
      ["hauptteil", "Der Nerv im Inneren des Zahns ist so stark entzündet, dass er sich nicht mehr erholen kann."],
      ["hauptteil", "Deshalb müssen wir den entzündeten Nerv entfernen und die Wurzelkanäle reinigen, damit wir den Zahn erhalten können."],
      ["hauptteil", "Die Behandlung dauert jeweils etwa dreißig bis fünfundvierzig Minuten und findet in zwei Sitzungen statt."],
      ["hauptteil", "Zuerst bekommen Sie eine örtliche Betäubung, damit Sie während der Behandlung keine Schmerzen haben."],
      ["hauptteil", "Dann legen wir ein dünnes Gummituch um den Zahn. Das schützt Sie davor, Spülflüssigkeit oder kleine Instrumente zu verschlucken."],
      ["hauptteil", "Anschließend entfernen wir die Karies und öffnen den Zahn von oben, um an die Wurzelkanäle zu kommen."],
      ["hauptteil", "Wir suchen die Kanäle, messen ihre Länge – dafür machen wir auch ein Röntgenbild – und reinigen sie mit sehr feinen Instrumenten."],
      ["hauptteil", "Während der ganzen Zeit spülen wir die Kanäle gründlich, um die Bakterien zu entfernen."],
      ["hauptteil", "Zum Schluss legen wir ein Medikament in die Kanäle und verschließen den Zahn dicht mit einer provisorischen Füllung."],
      ["hauptteil", "Haben Sie das so weit verstanden?"],
      ["hauptteil", "Nun zu den Risiken. Wie bei jedem Eingriff kann es danach zu Schmerzen, einer Schwellung oder einer Infektion kommen."],
      ["hauptteil", "Selten kommt es zu einer allergischen Reaktion oder zu einer Verletzung von benachbartem Gewebe."],
      ["hauptteil", "Speziell bei der Wurzelkanalbehandlung kann in seltenen Fällen ein feines Instrument im Kanal abbrechen."],
      ["hauptteil", "Es kann auch passieren, dass wir einen Kanal nicht finden oder nicht vollständig reinigen können."],
      ["hauptteil", "Außerdem kann Spülflüssigkeit oder Füllmaterial über die Wurzelspitze hinaus gelangen."],
      ["hauptteil", "Und leider kann es sein, dass die Beschwerden bleiben oder später wiederkommen."],
      ["hauptteil", "Auch die Betäubung hat kleine Risiken: An der Einstichstelle kann es wehtun oder anschwellen, und sehr selten gibt es eine allergische Reaktion."],
      ["hauptteil", "Vor der Behandlung nehmen Sie bitte Ihre Medikamente ganz normal ein, also auch das Metformin."],
      ["hauptteil", "Nach der Behandlung essen Sie bitte nichts und trinken nichts Heißes, solange die Betäubung wirkt, sonst könnten Sie sich verletzen oder verbrühen."],
      ["hauptteil", "Kauen Sie in den nächsten Tagen vorsichtig und nichts Hartes auf der rechten Seite, weil der Zahn sonst brechen kann."],
      ["hauptteil", "Bei leichten Schmerzen beim Aufbeißen können Sie Ibuprofen 600 nehmen. Bei stärkeren Schmerzen kommen Sie bitte sofort zu uns."],
      ["hauptteil", "Die Weiterbehandlung ist dann in zwei Wochen geplant."],
      ["fragen", "Haben Sie noch Fragen?"],
      ["fragen", "Gibt es noch etwas, das Sie wissen möchten?"],
      ["abschluss", "Dann sehen wir uns zur Behandlung. Bis dahin alles Gute, Frau Sahin."],
    ],
  },
  vorstellung: {
    fall: "vorstellung-dentitio-difficilis-38-48",
    kontext:
      "Patientenvorstellung bei Dr. Lorenz. Herr Mehmet Yılmaz, 23 Jahre, Dentitio difficilis 38 und 48 mit rezidivierender Perikoronitis. Seit 4 Tagen zunehmende Schmerzen hinterer Unterkiefer, Gingiva geschwollen/gerötet, Schmerzen beim Kauen und Schlucken, eingeschränkte Mundöffnung (28 mm), Geschmack/Mundgeruch, ähnliche Beschwerden vor 6 Monaten, Fieber bis 38,1 °C am Vortag. Hypertonie, Ramipril 2,5 mg 1-0-1, keine Allergien, ca. 10 Zigaretten/Tag. Extraoral: Schwellung beider Kieferwinkel, druckdolente submandibuläre Lymphknoten. Intraoral: Gingiva gerötet/ödematös, Pus, Nahrungsretention, 48 perkussionsempfindlich, 47 unauffällig. OPG: Teilretention 38/48 mesioangulär, keine Zyste, keine Resorption 47. Medikation: Paracetamol 500 mg bei Bedarf max. 4×/Tag, CHX 0,2 % 1-0-1. Procedere: Spülung/Debridement, Extraktion 38/48 nach Abklingen, Aufklärung N. alveolaris inferior bei 48, Fadenentfernung nach 7–10 Tagen.",
    abschnitte: [
      ["einstieg", "Guten Tag, Frau Doktor Lorenz, haben Sie kurz Zeit? Ich möchte Ihnen einen Patienten vorstellen."],
      ["hauptteil", "Es handelt sich um Herrn Mehmet Yılmaz, 23 Jahre alt. Er stellte sich heute mit einer Dentitio difficilis bei teilretinierten Weisheitszähnen 38 und 48 und rezidivierender Perikoronitis vor."],
      ["hauptteil", "Der Patient berichtete über seit vier Tagen zunehmende Schmerzen im hinteren Unterkiefer, die beim Kauen und Schlucken stärker würden."],
      ["hauptteil", "Zudem sei das Zahnfleisch geschwollen und gerötet, die Mundöffnung sei eingeschränkt, und er klage über einen unangenehmen Geschmack und Mundgeruch."],
      ["hauptteil", "Gestern habe er Fieber bis 38,1 Grad gehabt. Ähnliche Beschwerden habe er bereits vor sechs Monaten gehabt."],
      ["hauptteil", "An Vorerkrankungen besteht eine arterielle Hypertonie, die mit Ramipril 2,5 Milligramm eins-null-eins behandelt wird. Allergien sind nicht bekannt."],
      ["hauptteil", "Als Risikofaktoren sind die Teilretention, die erschwerte Mundhygiene und ein Nikotinkonsum von etwa zehn Zigaretten täglich zu nennen. Die Familienanamnese ist unauffällig."],
      ["hauptteil", "Extraoral zeigte sich eine Schwellung beider Unterkieferwinkel mit druckdolenten submandibulären Lymphknoten, die maximale Mundöffnung betrug 28 Millimeter."],
      ["hauptteil", "Intraoral war die perikoronale Gingiva gerötet und ödematös, mit purulenter Sekretion und Nahrungsretention unter dem Schleimhautdeckel. Zahn 48 war perkussionsempfindlich, Zahn 47 unauffällig."],
      ["hauptteil", "Im Orthopantomogramm zeigt sich die Teilretention von 38 und 48 in mesioangulärer Position, ohne Zyste und ohne Wurzelresorption an Zahn 47."],
      ["hauptteil", "Wir haben Paracetamol 500 Milligramm bei Bedarf, maximal viermal täglich, sowie Chlorhexidin 0,2 Prozent eins-null-eins verordnet."],
      ["hauptteil", "Heute wurden die Perikoronaltaschen gespült und gereinigt, Nahrungsreste entfernt und ein lokales Debridement durchgeführt. Außerdem gab es eine Mundhygieneinstruktion."],
      ["hauptteil", "Nach Abklingen der akuten Entzündung ist die Extraktion von 38 und 48 geplant. Über das Risiko einer Verletzung des Nervus alveolaris inferior bei 48 wird der Patient aufgeklärt."],
      ["hauptteil", "Die Fäden werden nach sieben bis zehn Tagen entfernt."],
      ["fragen", "Haben Sie dazu Fragen?"],
      ["fragen", "Gibt es sonst noch etwas?"],
      ["abschluss", "Gut, dann machen wir das so. Vielen Dank, Frau Doktor Lorenz."],
    ],
  },
};

/** Kurze Antwort des Prüflings auf eine Frage der Rolle (Textmodell, Fallwissen als Kontext). */
async function prueflingAntwortet(sz, verlauf, frage) {
  const body = {
    contents: [
      {
        role: "user",
        parts: [
          {
            text: `Du bist Zahnärztin in einer FaMed-Prüfungssimulation (${sz.kontext}).
Bisheriger Verlauf:
${verlauf.slice(-8).join("\n")}

Dein Gegenüber hat gerade gesagt: „${frage}“
Antworte als Zahnärztin kurz (ein bis zwei Sätze), korrekt, in gutem C1-Deutsch und passend zur Rolle (Patient: Laiensprache; Kollegin: Fachsprache). Nur die Antwort, ohne Anführungszeichen.`,
          },
        ],
      },
    ],
    generationConfig: { temperature: 0.3 },
  };
  for (const m of ["gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.5-flash-lite"]) {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(60_000),
    }).catch(() => null);
    if (res?.ok) {
      const j = await res.json();
      return j.candidates[0].content.parts.map((p) => p.text ?? "").join("").trim();
    }
  }
  return "Gute Frage – das besprechen wir gleich noch genauer.";
}

/** Ein Gesprächsdurchlauf mit Live-Sitzung. */
async function durchlauf(station, sz) {
  const res = await fetch(`${BASE}/api/live-token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ caseId: sz.fall }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`Token: ${res.status} ${data.error ?? ""}`);

  const ai = new GoogleGenAI({ apiKey: data.token, httpOptions: { apiVersion: "v1beta" } });
  let text = "";
  let angefangen = null;
  let fertig = null;
  const session = await ai.live.connect({
    model: data.model,
    callbacks: {
      onmessage: (msg) => {
        const sc = msg.serverContent;
        if (!sc) return;
        if (sc.outputTranscription?.text) text += sc.outputTranscription.text;
        if (sc.modelTurn?.parts?.length) angefangen?.();
        if (sc.turnComplete) fertig?.();
      },
      onerror: (e) => console.error("  Fehler:", e.message),
      onclose: () => fertig?.(),
    },
  });
  await pause(800);

  /** Sendet einen Abschnitt und wartet: spricht die Rolle (≤ 7 s Bedenkzeit) oder schweigt sie? */
  async function sende(satz) {
    text = "";
    const sprach = await new Promise((resolve) => {
      // Auf eine Frage darf die Rolle länger überlegen, sonst landet eine späte Antwort beim nächsten Satz.
      const still = setTimeout(() => resolve(false), /\?\s*$/.test(satz) ? 12_000 : 7000);
      angefangen = () => {
        clearTimeout(still);
        resolve(true);
      };
      session.sendRealtimeInput({ text: satz });
    });
    angefangen = null;
    if (sprach) {
      await new Promise((resolve) => {
        const t = setTimeout(resolve, 40_000);
        fertig = () => {
          clearTimeout(t);
          resolve();
        };
      });
      fertig = null;
      await pause(600);
    }
    // Schweige- und Regiezeichen („<no speech>{pause}“, „*nickt*“) zählen wie in der App als Schweigen.
    return sprach ? sichtbarerText(text) || null : null;
  }

  const zuege = [];
  const verlauf = [];
  for (const [phase, satz] of sz.abschnitte) {
    let antwort = await sende(satz);
    zuege.push({ phase, pruefling: satz, rolle: antwort });
    verlauf.push(`Zahnärztin: ${satz}`, `Gegenüber: ${antwort ?? "(schweigt)"}`);
    // Fragt die Rolle etwas, antwortet der Prüfling kurz darauf (höchstens zweimal hintereinander).
    for (let i = 0; i < 2 && antwort && antwort.includes("?"); i++) {
      const a = await prueflingAntwortet(sz, verlauf, antwort);
      antwort = await sende(a);
      zuege.push({ phase, pruefling: a, rolle: antwort, nachfrage: true });
      verlauf.push(`Zahnärztin: ${a}`, `Gegenüber: ${antwort ?? "(schweigt)"}`);
    }
  }
  session.close();
  return zuege;
}

/** Kennzahlen eines Durchlaufs. */
function auswerten(station, zuege) {
  const istFrage = (s) => /\?\s*$/.test(s.trim());
  const woerter = (s) => (s.match(/[\p{L}\p{N}]+/gu) ?? []).length;
  const gesprochen = zuege.filter((z) => z.rolle);
  // Von sich aus gesprochen: nach einer Aussage (keine Frage) des Prüflings, außerhalb der Begrüßung.
  // Kurze Hörsignale („Mhm“, „Okay“, Laute, Regiezeichen) getrennt zählen – sie sind kein Redebeitrag.
  const signal = (s) => woerter(s) <= 2 && !s.includes("?");
  const vonSichAusAlle = zuege.filter((z) => z.rolle && !istFrage(z.pruefling) && z.phase === "hauptteil" && !z.nachfrage);
  const vonSichAus = vonSichAusAlle.filter((z) => !signal(z.rolle));
  const unbeantwortet = zuege.filter((z) => istFrage(z.pruefling) && !z.rolle).map((z) => z.pruefling);
  const rollenfragen = gesprochen.filter((z) => z.rolle.includes("?")).length;
  const antwortWoerter = gesprochen.map((z) => woerter(z.rolle));
  return {
    station,
    zuege: zuege.length,
    gesprochen: gesprochen.length,
    vonSichAus: vonSichAus.length,
    hoersignale: vonSichAusAlle.length - vonSichAus.length,
    unbeantwortet,
    vonSichAusTexte: vonSichAus.map((z) => z.rolle),
    rollenfragen,
    woerterSchnitt: antwortWoerter.length ? Math.round(antwortWoerter.reduce((a, b) => a + b, 0) / antwortWoerter.length) : 0,
    woerterMax: Math.max(0, ...antwortWoerter),
  };
}

const ZIELE = {
  anamnese: "von sich aus 0 (höchstens 1 Unterbrechung) · eigene Fragen 2–3 · Antworten kurz",
  aufklaerung: "von sich aus genau 1 (Unterbrechung) · Fragen 2–3 (+1 in der Unterbrechung) · sonst still",
  vorstellung: "von sich aus genau 1 (Zwischenfrage) · Fragen 2–3 (+1 in der Unterbrechung) · sonst still",
};

mkdirSync(OUT, { recursive: true });
const bericht = [];
const stationen = Object.keys(SZENARIEN).filter((s) => !wunsch.length || wunsch.includes(s));
for (const station of stationen) {
  for (let r = 1; r <= runden; r++) {
    process.stdout.write(`${station} #${r} … `);
    try {
      const zuege = await durchlauf(station, SZENARIEN[station]);
      const k = auswerten(station, zuege);
      console.log(
        `gesprochen ${k.gesprochen}/${k.zuege} · von sich aus ${k.vonSichAus} (+${k.hoersignale} Hörsignale) · Fragen ${k.rollenfragen} · unbeantwortete Fragen ${k.unbeantwortet.length} · Ø ${k.woerterSchnitt} Wörter (max ${k.woerterMax})`,
      );
      bericht.push(
        `## ${station} #${r}\nZiel: ${ZIELE[station]}\nErgebnis: ${JSON.stringify({ ...k, vonSichAusTexte: undefined })}\n\n` +
          zuege
            .map((z) => `${z.nachfrage ? "  ↳ " : ""}[${z.phase}] Prüfling: ${z.pruefling}\n${z.nachfrage ? "    " : ""}  Rolle: ${z.rolle ?? "—"}`)
            .join("\n"),
      );
    } catch (err) {
      console.log(`Fehler: ${err.message}`);
      bericht.push(`## ${station} #${r}\nFehler: ${err.message}`);
    }
    writeFileSync(join(OUT, "bericht.md"), bericht.join("\n\n"));
  }
}
console.log(`\nBericht: ${join(OUT, "bericht.md")}`);
