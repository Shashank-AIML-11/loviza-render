import { hexToHsl, hslToHex } from "../studio/theme";

export { rgba, lum } from "../studio/theme";
export const SANS = "'Inter Tight','Inter','Noto Sans Devanagari','Segoe UI',Arial,sans-serif";
export const SERIF = "'Instrument Serif','Georgia',serif";
export const MONO = "'JetBrains Mono','Consolas',monospace";

const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));
/** The brand colour, deepened into a rich dark page colour. */
export const darkOf = (hex: string, l = 0.13): string => {
  const [h, s] = hexToHsl(hex);
  return hslToHex(h, clamp(s, 0.35, 0.8), l);
};
export const lighten = (hex: string, l: number): string => {
  const [h, s] = hexToHsl(hex);
  return hslToHex(h, s, l);
};

export interface Pal {
  bg: string;
  text: string;
  muted: string;
  card: string;
  cardText: string;
  cardMuted: string;
  edge: string;
  line: string;
}
export const PAPER: Pal = { bg: "#e9e9eb", text: "#0e1116", muted: "#6b7280", card: "#ffffff", cardText: "#0e1116", cardMuted: "#6b7280", edge: "rgba(14,17,22,.10)", line: "rgba(14,17,22,.12)" };
export const DARK = (primary: string): Pal => ({ bg: darkOf(primary), text: "#f6f8f4", muted: "rgba(246,248,244,.62)", card: "rgba(255,255,255,.07)", cardText: "#f6f8f4", cardMuted: "rgba(246,248,244,.55)", edge: "rgba(255,255,255,.14)", line: "rgba(255,255,255,.14)" });
