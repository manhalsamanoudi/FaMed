import { describe, expect, it } from "vitest";
import { MP3_KBPS, encodeMp3, wavSamples, wavZuMp3 } from "./mp3";
import { INPUT_SAMPLE_RATE, encodeWav, geminiAudioTyp } from "./pcm";

/** Sprachähnliches Testsignal: zwei Töne mit wechselnder Lautstärke. */
function testsignal(sekunden: number, rate = INPUT_SAMPLE_RATE): Int16Array {
  const s = new Int16Array(sekunden * rate);
  for (let i = 0; i < s.length; i++) {
    const t = i / rate;
    const huelle = 0.5 + 0.5 * Math.sin(2 * Math.PI * 3 * t);
    s[i] = Math.round(8000 * huelle * (Math.sin(2 * Math.PI * 220 * t) + 0.5 * Math.sin(2 * Math.PI * 880 * t)));
  }
  return s;
}

describe("wavSamples", () => {
  it("liest genau das zurück, was encodeWav geschrieben hat", () => {
    const original = testsignal(1);
    const gelesen = wavSamples(encodeWav([original.subarray(0, 5000), original.subarray(5000)], 16000));
    expect(gelesen?.sampleRate).toBe(16000);
    expect(gelesen?.samples).toEqual(original);
  });

  it("lehnt Nicht-WAV ab", () => {
    expect(wavSamples(new Uint8Array(100))).toBeNull();
    expect(wavSamples(new Uint8Array(10))).toBeNull();
  });
});

describe("encodeMp3", () => {
  it("erzeugt gültiges MP3 mit der erwarteten Größe (48 kbit/s)", async () => {
    const sekunden = 20;
    const mp3 = new Uint8Array(await (await encodeMp3(testsignal(sekunden), 16000)).arrayBuffer());
    // MP3-Rahmen beginnt mit 11 gesetzten Sync-Bits
    expect(mp3[0]).toBe(0xff);
    expect(mp3[1] & 0xe0).toBe(0xe0);
    const erwartet = (MP3_KBPS * 1000 * sekunden) / 8;
    expect(mp3.length).toBeGreaterThan(erwartet * 0.9);
    expect(mp3.length).toBeLessThan(erwartet * 1.1);
  });
});

describe("wavZuMp3", () => {
  it("macht eine 9-Minuten-Aufnahme etwa 5-mal kleiner", async () => {
    const wav = new Blob([encodeWav([testsignal(9 * 60)], 16000) as BlobPart], { type: "audio/wav" });
    const mp3 = await wavZuMp3(wav);
    expect(mp3?.type).toBe("audio/mpeg");
    expect(wav.size / mp3!.size).toBeGreaterThan(5);
  }, 60_000);

  it("liefert null bei unbekanntem Format (dann geht das WAV raus)", async () => {
    expect(await wavZuMp3(new Blob(["kein wav"]))).toBeNull();
  });
});

describe("geminiAudioTyp", () => {
  it("erkennt MP3 und fällt sonst auf WAV zurück", () => {
    expect(geminiAudioTyp("audio/mpeg")).toBe("audio/mp3");
    expect(geminiAudioTyp("audio/mp3")).toBe("audio/mp3");
    expect(geminiAudioTyp("audio/wav")).toBe("audio/wav");
    expect(geminiAudioTyp("")).toBe("audio/wav");
  });
});
