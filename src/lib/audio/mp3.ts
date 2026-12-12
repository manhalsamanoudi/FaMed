import { Mp3Encoder } from "@breezystack/lamejs";

/**
 * Bitrate für die Gesprächsaufnahme (16 kHz, mono). 48 kbit/s ist für Sprache praktisch
 * verlustfrei hörbar; Gemini rechnet Audio intern ohnehin auf 16 kbit/s herunter.
 * 9 Minuten: ca. 3,2 MB statt 17 MB als WAV.
 */
export const MP3_KBPS = 48;

/** Samples pro Durchgang (Vielfaches der MP3-Rahmengröße 1152), ca. 1,4 s bei 16 kHz. */
const BLOCK = 1152 * 20;

/** Liest eine WAV-Datei, wie encodeWav sie schreibt (16-bit PCM, mono). Sonst null. */
export function wavSamples(bytes: Uint8Array): { samples: Int16Array; sampleRate: number } | null {
  if (bytes.length < 44) return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const tag = (o: number) => String.fromCharCode(...bytes.subarray(o, o + 4));
  if (tag(0) !== "RIFF" || tag(8) !== "WAVE" || tag(12) !== "fmt " || tag(36) !== "data") return null;
  const pcm = view.getUint16(20, true) === 1;
  const mono = view.getUint16(22, true) === 1;
  const bits16 = view.getUint16(34, true) === 16;
  if (!pcm || !mono || !bits16) return null;
  const sampleRate = view.getUint32(24, true);
  const n = Math.floor(Math.min(view.getUint32(40, true), bytes.length - 44) / 2);
  const samples = new Int16Array(n);
  for (let i = 0; i < n; i++) samples[i] = view.getInt16(44 + 2 * i, true);
  return { samples, sampleRate };
}

/** Kodiert Mono-Samples als MP3. Gibt zwischendurch den Browser frei, damit die Seite bedienbar bleibt. */
export async function encodeMp3(samples: Int16Array, sampleRate: number, kbps = MP3_KBPS): Promise<Blob> {
  const encoder = new Mp3Encoder(1, sampleRate, kbps);
  const teile: Uint8Array[] = [];
  for (let i = 0, block = 0; i < samples.length; i += BLOCK, block++) {
    const out = encoder.encodeBuffer(samples.subarray(i, i + BLOCK));
    if (out.length > 0) teile.push(Uint8Array.from(out, (b) => b & 0xff));
    if (block % 3 === 2) await new Promise((res) => setTimeout(res, 0));
  }
  const rest = encoder.flush();
  if (rest.length > 0) teile.push(Uint8Array.from(rest, (b) => b & 0xff));
  return new Blob(teile as BlobPart[], { type: "audio/mpeg" });
}

/** WAV-Aufnahme → MP3. Bei unbekanntem Format oder Fehler null (dann wird das WAV verschickt). */
export async function wavZuMp3(wav: Blob): Promise<Blob | null> {
  try {
    const gelesen = wavSamples(new Uint8Array(await wav.arrayBuffer()));
    if (!gelesen || gelesen.samples.length === 0) return null;
    return await encodeMp3(gelesen.samples, gelesen.sampleRate);
  } catch {
    return null;
  }
}
