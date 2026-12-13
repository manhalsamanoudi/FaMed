import { sichtbarerText } from "./transcript";

/**
 * Wie lange Ton ohne jedes Transkript höchstens zurückgehalten wird, bevor er doch abgespielt
 * wird (falls die Transkription einmal ausfällt). Die „stillen“ Ausrutscher der Rolle sind
 * kürzer und enden vorher mit turnComplete.
 */
export const MAX_HALTEN_MS = 2_500;

/** Enthält der bisherige Text echte Worte (nicht nur Markierungen wie „<no speech>“, „___“)? */
export function hatWorte(text: string): boolean {
  return /[a-zäöüß]{2,}/i.test(sichtbarerText(text));
}

/**
 * Hält den Ton der Rolle zurück, bis das Transkript echte Worte bestätigt.
 *
 * Live-Tests (13.12.2026) zeigten: In Momenten, in denen die Rolle schweigen soll, sendet das
 * Modell oft trotzdem 0,7–2 s hörbaren Ton – „schön“, „na klar“, „kein Schweigen“ (seine
 * Schweige-Markierung „no speech“) oder sogar englische Sätze –, während das Transkript leer
 * bleibt oder nur „<no speech>{pause}“, „___“ oder „$$\cdot$$“ zeigt. Solche Züge werden
 * verworfen; echte Antworten kommen mit Text und werden abgespielt.
 */
export class TonSperre {
  private offen = false;
  private puffer: Int16Array[] = [];
  private bisherigerText = "";
  private ersterTonAt: number | null = null;

  constructor(
    private readonly abspielen: (pcm: Int16Array) => void,
    private readonly maxHaltenMs = MAX_HALTEN_MS,
  ) {}

  /** Ein Ton-Block der Rolle ist angekommen. */
  ton(pcm: Int16Array, jetzt: number): void {
    if (this.offen) return this.abspielen(pcm);
    this.puffer.push(pcm);
    this.ersterTonAt ??= jetzt;
  }

  /** Ein Stück Transkript der Rolle ist angekommen. */
  text(fragment: string): void {
    this.bisherigerText += fragment;
    if (!this.offen && hatWorte(this.bisherigerText)) this.oeffnen();
  }

  /** Regelmäßig aufrufen: Rückfallweg, falls zu Ton gar kein Transkript kommt. */
  tick(jetzt: number): void {
    if (
      !this.offen &&
      this.ersterTonAt !== null &&
      this.bisherigerText === "" &&
      jetzt - this.ersterTonAt >= this.maxHaltenMs
    ) {
      this.oeffnen();
    }
  }

  /** Zug der Rolle zu Ende (turnComplete) oder unterbrochen: Zurückgehaltenes verwerfen. */
  zugEnde(): number {
    const verworfen = this.puffer.reduce((n, p) => n + p.length, 0);
    this.offen = false;
    this.puffer = [];
    this.bisherigerText = "";
    this.ersterTonAt = null;
    return verworfen;
  }

  private oeffnen(): void {
    this.offen = true;
    const puffer = this.puffer;
    this.puffer = [];
    for (const p of puffer) this.abspielen(p);
  }
}
