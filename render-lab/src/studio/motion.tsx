import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

/** 0 -> 1 spring that starts at reel second `at` (springy by default). */
export function useSpring(at: number, config = { damping: 13, stiffness: 190, mass: 0.7 }): number {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!Number.isFinite(at)) return 0;
  return spring({ frame: frame - Math.round(at * fps), fps, config });
}
/** Same spring as useSpring but a plain function (safe after an early return or inside a list that changes length). */
export function springAt(frame: number, fps: number, at: number, config = { damping: 13, stiffness: 190, mass: 0.7 }): number {
  if (!Number.isFinite(at)) return 0;
  return spring({ frame: frame - Math.round(at * fps), fps, config });
}
export const useT = (): number => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};
/** Linear 0..1 between two reel seconds. */
export const span01 = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
/** Second an inner item appears: its own heard time, else spread after the scene starts. */
export const itemAt = (card: { at: number; times?: number[] }, i: number, step = 0.6) => card.times?.[i] ?? card.at + 0.55 + i * step;

/** Indian-grouped number text. */
export const inr = (n: number) => Math.round(n).toLocaleString("en-IN");

/** "₹1,200" / "40%" / "20 per cent" -> parts so the number can count up. */
export function splitNumber(v: string): { pre: string; n: number; post: string } | null {
  const m = String(v).match(/^([^\d]*)(\d[\d,]*(?:\.\d+)?)(.*)$/);
  if (!m) return null;
  return { pre: m[1]!, n: Number(m[2]!.replace(/,/g, "")), post: m[3]! };
}
export const countText = (v: string, p: number): string => {
  const s = splitNumber(v);
  if (!s) return v;
  const eased = 1 - Math.pow(1 - Math.min(1, Math.max(0, p)), 3);
  const val = s.n * eased;
  return `${s.pre}${Number.isInteger(s.n) ? inr(val) : val.toFixed(1)}${s.post}`;
};

/** Deterministic pseudo random 0..1 from an integer. */
export const rand = (i: number): number => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Characters of `text` typed by now, `cps` characters a second from reel second `at`. */
export const typed = (text: string, t: number, at: number, cps = 26): string => text.slice(0, Math.max(0, Math.floor((t - at) * cps)));
export const Fill: React.FC<React.PropsWithChildren<{ style?: React.CSSProperties }>> = ({ children, style }) => (
  <div style={{ position: "absolute", left: 0, top: 0, right: 0, bottom: 0, ...style }}>{children}</div>
);
