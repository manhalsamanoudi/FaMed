import { PGlite } from "@electric-sql/pglite";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createCode, deleteCode } from "@/lib/access/store";
import type { Db } from "@/lib/db/client";
import type { EvaluateResponse } from "@/lib/evaluation/schema";
import { fasseZusammen, tendenz, zaehleGesamtpruefungen } from "./report";
import { listeErgebnisse, speichereErgebnis } from "./store";

// Eingebettete Datenbank: im vollen, parallelen Testlauf deutlich langsamer als allein.
vi.setConfig({ testTimeout: 30_000 });

let db: Db;

beforeEach(async () => {
  const pg = new PGlite();
  db = { query: async (text, params) => (await pg.query(text, params as unknown[])).rows as never };
});

function antwort(overall: number, station: EvaluateResponse["station"] = "arztbrief"): EvaluateResponse {
  const p = (punkte: number) => ({ punkte, begruendung: "x" });
  return {
    station,
    overall,
    bestanden: overall >= 60,
    coverage: 80,
    hinweise: ["Regel A"],
    evaluation: {
      cluster: { textsorte: p(overall + 4), pragmatik: p(overall), strukturell: p(overall - 10), global: p(overall) },
      fehlerAnzahl: 7,
      empfehlungen: ["Mehr Konjunktiv I", "Fachbegriffe erklären", "Absätze bilden"],
    },
  } as unknown as EvaluateResponse;
}

const T0 = new Date("2026-12-01T10:00:00Z");
const g1 = "00000000-0000-4000-8000-0000000000aa";
const tag = (d: number) => new Date(T0.getTime() + d * 86_400_000);

describe("Ergebnisse speichern", () => {
  it("speichert nur Zahlen und Hinweise und liefert sie älteste zuerst", async () => {
    const c = await createCode(db, { label: "Dr. A", kind: "nutzer", durationHours: 720 });
    await speichereErgebnis(db, c.id, "brief-1", antwort(72), tag(1));
    await speichereErgebnis(db, c.id, "gespraech-1", antwort(48, "anamnese"), tag(0));
    const liste = await listeErgebnisse(db, c.id);
    expect(liste.map((e) => e.gesamt)).toEqual([48, 72]);
    expect(liste[1]).toMatchObject({
      caseId: "brief-1",
      station: "arztbrief",
      bestanden: true,
      abdeckung: 80,
      cluster: { textsorte: 76, pragmatik: 72, strukturell: 62, global: 72 },
      fehlerAnzahl: 7,
      hinweise: ["Regel A"],
      empfehlungen: ["Mehr Konjunktiv I", "Fachbegriffe erklären", "Absätze bilden"],
    });
  });

  it("löscht die Ergebnisse zusammen mit dem Code", async () => {
    const c = await createCode(db, { label: "Dr. B", kind: "test", durationHours: 24 });
    const andere = await createCode(db, { label: "Dr. C", kind: "test", durationHours: 24 });
    await speichereErgebnis(db, c.id, "f", antwort(70), T0);
    await speichereErgebnis(db, andere.id, "f", antwort(70), T0);
    await deleteCode(db, c.id);
    const rest = await listeErgebnisse(db);
    expect(rest.map((e) => e.codeId)).toEqual([andere.id]);
  });
});

describe("Report", () => {
  it("Tendenz erst ab 4 Versuchen, mit 5 Punkten Spielraum", () => {
    expect(tendenz([40, 50, 60])).toBe("offen");
    expect(tendenz([40, 45, 55, 60])).toBe("steigend");
    expect(tendenz([70, 66, 64, 70])).toBe("gleich");
    expect(tendenz([80, 75, 60, 62, 58])).toBe("fallend");
  });

  it("fasst Schnitt, Quote, Stationen und schwächsten Bereich zusammen", async () => {
    const c = await createCode(db, { label: "Dr. D", kind: "nutzer", durationHours: 720 });
    await speichereErgebnis(db, c.id, "a", antwort(50, "anamnese"), tag(0));
    await speichereErgebnis(db, c.id, "a", antwort(65, "anamnese"), tag(1));
    await speichereErgebnis(db, c.id, "b", antwort(80), tag(2));
    const z = fasseZusammen(await listeErgebnisse(db, c.id));
    expect(z).toMatchObject({
      anzahl: 3,
      schnitt: 65,
      bestanden: 2,
      quote: 67,
      bester: 80,
      letzter: 80,
      tendenz: "offen",
      proStation: { anamnese: { anzahl: 2, schnitt: 58, bestanden: 1 }, arztbrief: { anzahl: 1, schnitt: 80, bestanden: 1 } },
      schwaechsterBereich: "strukturell",
    });
    expect(z.zuletzt).toBe(tag(2).toISOString());
  });

  it("zählt nur durchgezogene Gesamtprüfungen, bestanden nur mit allen fünf Aufgaben", async () => {
    const c = await createCode(db, { label: "Dr. E", kind: "nutzer", durationHours: 720 });
    const g = (n: number) => `00000000-0000-4000-8000-00000000000${n}`;
    const aufgaben = ["vorstellung", "anamnese", "vorstellung", "aufklaerung", "arztbrief"] as const;
    for (const [i, s] of aufgaben.entries()) {
      await speichereErgebnis(db, c.id, "f", antwort(70, s), tag(i), g(1)); // alles bestanden
      await speichereErgebnis(db, c.id, "f", antwort(s === "arztbrief" ? 50 : 70, s), tag(i), g(2)); // Brief < 60
      if (i !== 2) await speichereErgebnis(db, c.id, "f", antwort(70, s), tag(i), g(3)); // eine Aufgabe leer
    }
    await speichereErgebnis(db, c.id, "f", antwort(90, "anamnese"), tag(5), g(4)); // abgebrochen
    await speichereErgebnis(db, c.id, "f", antwort(90, "anamnese"), tag(6)); // einzeln geübt
    const liste = await listeErgebnisse(db, c.id);
    expect(liste.filter((e) => e.gesamtpruefungId === g(1))).toHaveLength(5);
    expect(zaehleGesamtpruefungen(liste)).toEqual({ anzahl: 3, bestanden: 1 });
  });

  it("übernimmt die alte Spalte generalprobe_id samt Daten", async () => {
    const pg = new PGlite();
    const alt: Db = { query: async (text, params) => (await pg.query(text, params as unknown[])).rows as never };
    await alt.query(`create table access_codes (id uuid primary key default gen_random_uuid(), code text not null,
      label text not null, kind text not null, duration_hours integer not null, created_at timestamptz not null default now(),
      activated_at timestamptz, expires_at timestamptz, revoked_at timestamptz, session_hash text,
      session_started_at timestamptz, last_seen_at timestamptz, login_count integer not null default 0)`);
    await alt.query(`create table ergebnisse (id uuid primary key default gen_random_uuid(),
      code_id uuid not null references access_codes(id) on delete cascade, case_id text not null, station text not null,
      erstellt_at timestamptz not null default now(), gesamt integer not null, bestanden boolean not null,
      abdeckung integer not null, textsorte integer not null, pragmatik integer not null, strukturell integer not null,
      global integer not null, fehler_anzahl integer not null, hinweise jsonb not null default '[]'::jsonb,
      empfehlungen jsonb not null default '[]'::jsonb, generalprobe_id uuid)`);
    const [code] = await alt.query<{ id: string }>(
      `insert into access_codes (code, label, kind, duration_hours) values ('A-1-B', 'X', 'test', 1) returning id`,
    );
    await alt.query(
      `insert into ergebnisse (code_id, case_id, station, gesamt, bestanden, abdeckung, textsorte, pragmatik,
        strukturell, global, fehler_anzahl, generalprobe_id) values ($1, 'f', 'arztbrief', 70, true, 1, 1, 1, 1, 1, 1, $2)`,
      [code.id, g1],
    );
    const liste = await listeErgebnisse(alt, code.id); // führt die Schema-Anpassung aus
    expect(liste[0].gesamtpruefungId).toBe(g1);
  });

  it("übernimmt die alte Spalte auch, wenn die neue schon angelegt war", async () => {
    const c = await createCode(db, { label: "X", kind: "nutzer", durationHours: 24 }); // Schema anlegen
    await db.query(`alter table ergebnisse add column generalprobe_id uuid`);
    await db.query(
      `insert into ergebnisse (code_id, case_id, station, gesamt, bestanden, abdeckung, textsorte, pragmatik,
        strukturell, global, fehler_anzahl, generalprobe_id) values ($1, 'f', 'arztbrief', 70, true, 1, 1, 1, 1, 1, 1, $2)`,
      [c.id, g1],
    );
    const frisch: Db = { query: (text, params) => db.query(text, params) }; // neuer Prozess: Schema läuft erneut
    const liste = await listeErgebnisse(frisch, c.id);
    expect(liste[0].gesamtpruefungId).toBe(g1);
    const spalten = await db.query<{ column_name: string }>(
      `select column_name from information_schema.columns where table_name = 'ergebnisse' and column_name like '%_id'`,
    );
    expect(spalten.map((r) => r.column_name)).not.toContain("generalprobe_id");
  });

  it("kommt ohne Versuche aus", () => {
    expect(fasseZusammen([])).toMatchObject({
      anzahl: 0,
      schnitt: null,
      quote: null,
      cluster: null,
      tendenz: "offen",
      gesamtpruefungen: { anzahl: 0, bestanden: 0 },
    });
  });
});
