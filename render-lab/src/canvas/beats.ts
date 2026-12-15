import { getAudioData } from '@remotion/media-utils';

/** Finds the beats of a music track (seconds): loud onsets in the sound, at least 0.3 s apart. Returns [] when the track cannot be read. */
export const detectBeats = async (src: string, maxSec = 60): Promise<number[]> => {
  try {
    const data = await getAudioData(src);
    const wave = data.channelWaveforms[0];
    if (!wave) return [];
    const rate = data.sampleRate;
    const win = Math.floor(rate * 0.02);
    const env: number[] = [];
    for (let i = 0; i + win < Math.min(wave.length, rate * maxSec); i += win) {
      let e = 0;
      for (let k = 0; k < win; k++) e += wave[i + k]! * wave[i + k]!;
      env.push(Math.sqrt(e / win));
    }
    // onset strength: how much louder this slice is than the average of the last 0.3 s
    const lag = 15;
    const onset = env.map((v, i) => {
      let m = 0;
      for (let k = Math.max(0, i - lag); k < i; k++) m += env[k]!;
      return Math.max(0, v - m / Math.max(1, Math.min(lag, i)));
    });
    const mean = onset.reduce((a, b) => a + b, 0) / Math.max(1, onset.length);
    const sd = Math.sqrt(onset.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(1, onset.length));
    const beats: number[] = [];
    for (let i = 1; i < onset.length - 1; i++) {
      const t = (i * win) / rate;
      if (onset[i]! > mean + 1.2 * sd && onset[i]! >= onset[i - 1]! && onset[i]! >= onset[i + 1]! && (!beats.length || t - beats[beats.length - 1]! >= 0.3)) beats.push(+t.toFixed(3));
    }
    return beats;
  } catch {
    return [];
  }
};

/** The nearest beat within `reach` seconds of t, else t itself. */
export const snapToBeat = (t: number, beats: number[] | undefined, reach = 0.4): number => {
  if (!beats?.length) return t;
  let best = t, d = reach;
  for (const b of beats) { const x = Math.abs(b - t); if (x < d) { d = x; best = b; } }
  return best;
};
