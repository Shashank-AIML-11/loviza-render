/**
 * Which caption word is being spoken. Pure.
 *
 * With real word times (one start second per script word, measured from the start of the voice clip) the lit word follows the voice.
 * Without them (speech-to-text failed or is off) the words are spread evenly over the clip, which is the old behaviour.
 */
export function activeWord(times: number[] | null | undefined, count: number, local: number, dur: number): number {
  if (count <= 0) return -1;
  if (times && times.length === count) {
    let cur = 0;
    for (let i = 0; i < count; i += 1) if (local >= times[i]! - 0.04) cur = i;   // light a word a moment before its sound so the eye leads the ear
    return cur;
  }
  return Math.min(count - 1, Math.max(0, Math.floor((local / Math.max(0.5, dur)) * count)));
}

/** Seconds, from the start of the clip, after which the caption can go: just after the last word. */
export function captionEnd(times: number[] | null | undefined, count: number, dur: number): number {
  if (times && times.length === count && count > 0) return Math.min(dur + 0.3, times[count - 1]! + 1.1);
  return dur + 0.3;
}

/**
 * Estimated start second of each word when no measured times exist: longer words take longer, and a comma or full stop adds a pause.
 * Much closer to real speech than an even spread. Pure.
 */
export function estimateTimes(words: string[], dur: number): number[] {
  if (!words.length) return [];
  const usable = Math.max(0.5, dur) * 0.96;
  const weight = (w: string) => Math.max(2, w.replace(/[^\p{L}\p{N}]/gu, "").length) + (/[.?!।]$/.test(w) ? 5 : /[,;:]$/.test(w) ? 3 : 0);
  const ws = words.map(weight);
  const total = ws.reduce((a, b) => a + b, 0);
  let acc = 0;
  return ws.map((w) => { const s = (acc / total) * usable; acc += w; return Math.round(s * 1000) / 1000; });
}
