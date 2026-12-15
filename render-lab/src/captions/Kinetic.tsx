import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export interface CaptionWord { w: string; s: number; e: number }

/** Short lines of up to `max` words, broken early at punctuation. Each line is shown from its first word's start. */
export function kineticLines(words: CaptionWord[], max = 3): Array<{ from: number; to: number; s: number }> {
  const out: Array<{ from: number; to: number; s: number }> = [];
  let from = 0;
  words.forEach((w, i) => {
    const endsLine = /[.,!?;:।]$/.test(w.w) || i - from + 1 >= max;
    if (endsLine || i === words.length - 1) {
      out.push({ from, to: i, s: words[from]!.s });
      from = i + 1;
    }
  });
  return out;
}

/**
 * Word-by-word captions that pop: the line slides in, the word being said sits on a brand-coloured pill and bounces in,
 * words already said stay white, the next ones are dimmed. Text has a dark outline so it reads on any background.
 */
export const KineticCaptions: React.FC<{
  words: CaptionWord[];
  accent: string;
  onAccent: string;
  y: number;
  fontFamily: string;
  fontSize?: number;
}> = ({ words, accent, onAccent, y, fontFamily, fontSize = 74 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const lines = React.useMemo(() => kineticLines(words), [words]);
  let cur = -1;
  for (let i = 0; i < lines.length; i += 1) if (t >= lines[i]!.s) cur = i;
  if (cur < 0) return null;
  const line = lines[cur]!;
  const lastEnd = words[words.length - 1]!.e;
  // fade the final line out shortly after the last word
  const out = cur === lines.length - 1 ? interpolate(t, [lastEnd + 0.5, lastEnd + 0.9], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  if (out <= 0) return null;
  const enter = spring({ frame: frame - Math.round(line.s * fps), fps, config: { damping: 15, stiffness: 220, mass: 0.6 } });
  let active = line.from;
  for (let i = line.from; i <= line.to; i += 1) if (t >= words[i]!.s) active = i;
  return (
    <div
      style={{
        position: "absolute", left: 50, right: 50, top: y, display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: "10px 14px",
        fontFamily, fontWeight: 900, fontSize, lineHeight: 1.15, letterSpacing: -1,
        opacity: Math.min(1, enter * 1.6) * out, transform: `translateY(${(1 - Math.min(1, enter)) * 26}px)`, filter: `blur(${(1 - Math.min(1, enter)) * 6}px)`,
      }}
    >
      {words.slice(line.from, line.to + 1).map((w, k) => {
        const i = line.from + k;
        const on = i === active;
        const said = i <= active;
        const pop = spring({ frame: frame - Math.round(w.s * fps), fps, config: { damping: 9, stiffness: 260, mass: 0.5 } });
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              padding: on ? "2px 22px 6px" : "2px 6px 6px",
              borderRadius: 24,
              background: on ? accent : "transparent",
              color: on ? onAccent : "#fff",
              opacity: said ? 1 : 0.5,
              transform: on ? `scale(${0.86 + 0.14 * Math.min(1.25, pop)}) rotate(${(1 - Math.min(1, pop)) * -2}deg)` : "none",
              WebkitTextStroke: on ? undefined : "9px #0f172a",
              paintOrder: "stroke fill",
              boxShadow: on ? "0 10px 26px rgba(15,23,42,.35)" : undefined,
            }}
          >
            {w.w}
          </span>
        );
      })}
    </div>
  );
};
