// Colours for the studio look: three dark palettes, each lit by the brand's own colours.
export type Look = "midnight" | "ink" | "aurora" | "cream";

export const FONT = "'Inter','Noto Sans Devanagari','Segoe UI',Arial,sans-serif";
export const MONO = "'JetBrains Mono','Consolas','Menlo',monospace";

const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

export function hexToHsl(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#", ""), 16);
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min, s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
export function hslToHex(h: number, s: number, l: number): string {
  const a = s * Math.min(l, 1 - l);
  const f = (k: number) => {
    const m = (k + h / 30) % 12;
    return Math.round(255 * (l - a * Math.max(-1, Math.min(m - 3, 9 - m, 1)))).toString(16).padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}
/** A colour that glows on a dark page: same hue, lifted to a lively lightness and saturation. */
export const vivid = (hex: string, minL = 0.5, minS = 0.6): string => {
  const [h, s, l] = hexToHsl(hex);
  return hslToHex(h, clamp(Math.max(s, minS), 0, 1), clamp(Math.max(l, minL), 0, 0.68));
};
export const rgba = (hex: string, a: number): string => {
  const n = parseInt(hex.replace("#", ""), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};
export const lum = (hex: string): number => {
  const n = parseInt(hex.replace("#", ""), 16);
  return 0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255);
};

export interface LookDef { bg: string; third: string; grid: string; panel: string; edge: string; text: string; muted: string; good: string; bad: string }
export const LOOKS: Record<Look, LookDef> = {
  midnight: { bg: "#060a18", third: "#3b6cff", grid: "rgba(150,180,255,.07)", panel: "rgba(14,20,44,.78)", edge: "rgba(160,190,255,.20)", text: "#f4f7ff", muted: "#9aa8cc", good: "#34d399", bad: "#fb7185" },
  ink: { bg: "#0a0908", third: "#ff7a45", grid: "rgba(255,220,190,.06)", panel: "rgba(30,24,20,.80)", edge: "rgba(255,225,200,.18)", text: "#fff8f2", muted: "#b9a898", good: "#4ade80", bad: "#fb7185" },
  cream: { bg: "#FAF6EE", third: "#DCE8DD", grid: "rgba(31,58,43,.05)", panel: "#ffffff", edge: "rgba(31,58,43,.14)", text: "#1F3A2B", muted: "#5b6f63", good: "#059669", bad: "#e11d48" },
  aurora: { bg: "#08071a", third: "#22d3b6", grid: "rgba(190,170,255,.07)", panel: "rgba(22,16,50,.78)", edge: "rgba(190,170,255,.20)", text: "#f6f3ff", muted: "#a9a0d0", good: "#5eead4", bad: "#fb7185" },
};
export const pickLook = (seed: string): Look => (["midnight", "ink", "aurora"] as const)[[...seed].reduce((a, c) => a + c.charCodeAt(0), 0) % 3]!;

/** Paper-white scene look: alternates with the dark looks so the reel breathes, like the best samples. */
export const LIGHT: LookDef = { bg: "#f4f2ee", third: "#c7d2fe", grid: "rgba(15,23,42,.05)", panel: "#ffffff", edge: "rgba(15,23,42,.12)", text: "#0f172a", muted: "#64748b", good: "#059669", bad: "#e11d48" };
/** The brand colour deepened so it reads on paper. */
export const deep = (hex: string): string => { const [h, s] = hexToHsl(hex); return hslToHex(h, clamp(Math.max(s, 0.6), 0, 1), 0.4); };

/** Platform safe zones for a 1080x1920 reel: Reels/Shorts/TikTok put their buttons and caption over the bottom ~22% and the right edge, and the profile row over the top ~7%. Everything that must be read lives between these lines. */
export const SAFE = { topY: 140, bottomY: 1490, pictureTop: 430, pictureH: 880, captionsY: 1350, barTop: 134 };
