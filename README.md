# FitFürFaMed – Prüfungstraining Zahnmedizin

Web-App zur Vorbereitung auf die FaMed Zahnmedizin (Fachsprachenprüfung): alle vier Prüfungssituationen wie im offiziellen Übungstest, Gespräche per Mikrofon mit KI-Gesprächspartnern, echtes Prüfungstiming, Auswertung nach den Bewertungskriterien.

> Unabhängiges Trainingsangebot, nicht verbunden mit digiFORT.

Planung und Hintergründe: [docs/PLANUNG.md](docs/PLANUNG.md)

## Inhalte

| Nr. | Situation | Bereich | Zeit | Fälle |
|---|---|---|---|---|
| 1 | Anamnesegespräch (inkl. Röntgenbefund erklären) | Zahnarzt-Patienten-Kommunikation | 11 Min. | 2 |
| 2 | Aufklärungsgespräch | Zahnarzt-Patienten-Kommunikation | 11 Min. | 8 (aus eigenen Unterlagen, inkl. Übungstest-WKB) |
| 3 | Patientenvorstellung | Zahnarzt-Zahnarzt-Kommunikation | 11 Min. | 9 (7 aus den Unterlagen „Fälle/PV“, inkl. 2 aus dem Übungstest) |
| 4 | Arztbrief (Gespräch anhören, Brief schreiben) | Schriftliche Station | 22 Min. | 17 (3 nach den FaMed-Arztbriefvideos, 13 nach bisherigen Prüfungsfällen, 1 eigener) |

- Fälle: `src/content/cases/` (je Station eine Datei, Aufgabenblatt wie im Übungstest, verdeckte Rollenkarte, Bewertungs-Checkliste, Beispielformulierungen). Prüfungsfälle Arztbrief: `arztbrief-pruefung.ts`, Patientenvorstellungen aus den Unterlagen: `vorstellung-unterlagen.ts`
- Gespräche: **Gemini Live API** (Audio rein/raus, Live-Transkript). Jede Rolle hat eine eigene `sprechweise` (Alter, Färbung, Stimmung, körperlicher Zustand); dazu allgemeine Regeln für gesprochene Alltagssprache, damit die Stimmen menschlich und nicht überdeutlich klingen. Stimmen per Casting ausgewählt.
- Rollenverhalten wie in der FaMed: Bei Aufklärung und Patientenvorstellung redet der Prüfling; die Rolle schweigt bei Sprechpausen (`proactiveAudio`, 1,6 s Pausentoleranz) und stellt meist 1–2, höchstens 4 kurze, einfache Rückfragen – erst an natürlichen Stellen (`src/lib/live/actor-prompt.ts`).
- Auswertung: **Gemini Flash** mit Ausweichkette – vier Kriteriencluster mit Bandbeschreibungen, Bewertungsbogen mit den fünf Leitfragen der FaMed-Bewertenden, Checkliste, Fehlerliste, Faktenfehler, Laiensprache-Check, Beispielformulierungen bzw. Musterbrief
- Feste Prüfungsregeln im Code (`src/lib/evaluation/regeln.ts`), unabhängig vom Modell: Bestehen ab 60 %, Deckel bei zu wenig Sprachprobe, geringer Aufgabenerfüllung, hoher Fehlerdichte und falsch übertragenen Angaben; im Arztbrief zusätzlich Stichpunkte, fehlende Briefform, zu kurzer Text und Indikativ statt Konjunktiv I bei Patientenaussagen. Faktenfehler und Fachbegriffe zählen nur, wenn sie wörtlich belegt sind. Kulanz: insgesamt etwa 5 % lockerer (Punkte des Modells +5 %, Schwellen greifen etwas später; `KULANZ` in `regeln.ts`).
- Arztbrief-Audio: einmalig mit Gemini TTS erzeugt (`npm run audio:arztbrief`, einzelner Fall: `-- --nur=<fall-id>`), liegt in `public/audio/`. Natürliche Sprechweise über `sprechweise` je Sprecher, `stil` je Zeile und Geräusche wie `[seufzt]` im Text. Prüfungsfälle: Gespräche 2:00–2:30 Minuten (ca. 340 Wörter), schnelles Alltagstempo, Patient:innen mit leichter, gut verständlicher regionaler Färbung (Ruhrpott, Sachsen, Schwaben, Berlin, Bayern, Hessen, Rheinland, Franken, Baden, Pfalz, Thüringen, Hamburg, Saarland, Münsterland). Angaben neben dem Video kurz wie in der Prüfung: Untersuchung, Therapie, Procedere. Kostenlose TTS-Stufe: max. 10 Audios pro Tag.
- Arztbrief-Korrektur: Aufbau und Regeln nach dem FaMed-Musterbrief (Konjunktiv I für Patientenaussagen, Indikativ/Passiv für eigene Befunde, ganze Sätze, Fachsprache)

Alles läuft über die **kostenlose** Gemini-API-Stufe.

## Einrichtung

1. **Gemini-API-Key erstellen** (kostenlos): <https://aistudio.google.com/apikey>
2. Datei `.env.example` kopieren und als `.env.local` speichern, Key eintragen:
   ```
   GEMINI_API_KEY=dein-key
   ```
   `.env.local` wird nie ins Git übernommen. Den Key niemals weitergeben.
3. Abhängigkeiten installieren (einmalig) und starten:
   ```bash
   npm install
   ```
   ```bash
   npm run dev
   ```
4. <http://localhost:3000> öffnen (Firefox, Chrome oder Edge), Mikrofon erlauben, **Kopfhörer** verwenden.

## Zugangscodes

- **Master-Code** (`MASTER_CODE`): gilt für immer, mehrere Geräte erlaubt, öffnet die Verwaltung unter `/admin`.
- **Persönliche Codes** werden in der Verwaltung erstellt (Testzugang 24 h, 7 Tage, 30 Tage oder frei) und per WhatsApp weitergegeben.
  - Laufzeit beginnt mit der ersten Anmeldung.
  - Ein Code gilt nur auf einem Gerät: Eine neue Anmeldung meldet das vorherige Gerät ab (spätestens nach ca. 1 Minute).
  - Verlängern, Gerät abmelden, sperren, löschen: in der Verwaltung.
- Gespeichert in Neon-Postgres (`DATABASE_URL`, Projekt `dentsim`, Frankfurt). Tabelle wird automatisch angelegt.
- Lokal ohne `MASTER_CODE` ist die App offen (nur für Entwicklung). In Produktion ist sie ohne `MASTER_CODE` gesperrt.

## Vorübergehend über den eigenen PC teilen

Doppelklick auf `App-teilen.cmd` → Link `https://….trycloudflare.com` erscheint. Funktioniert nur, solange PC und Fenster laufen.

## Dauerhaft online (Render, kostenlos)

Konfiguration: [`render.yaml`](render.yaml) (Region Frankfurt, Free-Plan, Node 24 über `.node-version`).

1. Code in ein **privates** GitHub-Repository hochladen.
2. Auf <https://dashboard.render.com> mit GitHub anmelden → **New → Blueprint** → Repository auswählen.
3. Render fragt nach `GEMINI_API_KEY`, `MASTER_CODE` und `DATABASE_URL` (gepoolte Neon-Adresse) → eintragen → **Deploy**.
4. Nach ca. 5 Minuten ist die App unter `https://dentsim-fsp….onrender.com` erreichbar.

Jeder neue Commit auf `main` wird automatisch neu veröffentlicht. Geheimwerte später im Render-Dashboard unter **Environment** ändern.
Kostenlose Stufe: Nach 15 Minuten ohne Nutzung schläft die App ein, das erste Öffnen dauert dann ca. 1 Minute.

## Befehle

| Befehl | Zweck |
|---|---|
| `npm run dev` | Entwicklungsserver |
| `npm test` | Unit-Tests (Vitest) |
| `npm run typecheck` | TypeScript prüfen |
| `npm run lint` | ESLint |
| `npm run build` | Produktions-Build |
| `npm run stimmprobe` | Stimmprobe aller Gesprächsrollen über den laufenden Dev-Server, mit KI-Bewertung der Natürlichkeit (Ergebnisse in `.stimmproben/`). Stimmen-Casting: `npm run stimmprobe -- <fall-id> --stimmen=Puck,Achird` |

## Struktur

```
src/
  app/
    page.tsx                    Startseite
    training/[caseId]/page.tsx  Station (Aufgabenblatt + Gespräch)
    api/live-token/route.ts     Ephemeral Token für Gemini Live (Key bleibt am Server)
    api/evaluate/route.ts       Auswertung der Aufnahme mit Gemini
  components/                   UI (StationRunner, EvaluationReport)
  content/cases/                Fälle (eigene Inhalte, Zod-validiert)
  lib/
    audio/                      PCM-Verarbeitung, Mikrofon, Wiedergabe
    live/                       Gesprächs-Hook, Rollen-Prompt, Transkript
    evaluation/                 Bewertungsschema und -prompt
    server/env.ts               Server-Konfiguration
public/worklets/pcm-capture.js  AudioWorklet fürs Mikrofon
```

## Datenschutz (Entwicklungsphase)

- Aufnahmen bleiben im Browser. Zur Auswertung werden sie kurz an Gemini hochgeladen und danach sofort wieder gelöscht.
- In der kostenlosen Stufe darf Google Inhalte zur Produktverbesserung nutzen. Deshalb nur eigene Testaufnahmen verwenden, keine echten Patientendaten.

## Hinweis zu OneDrive

Der Projektordner liegt in OneDrive. `node_modules` und `.next` enthalten zehntausende Dateien, die OneDrive mitsynchronisiert. Das kann den Rechner bremsen. Falls das passiert, das Projekt in einen Ordner außerhalb von OneDrive verschieben, zum Beispiel `C:\dev\famed`.
