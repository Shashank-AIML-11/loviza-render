import React from 'react';
import { spring, interpolate } from 'remotion';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** Spring physics in room time: springs in with overshoot and settles. 0 before `delay`, about 1 once settled. */
export const springIn = (lt: number, delay = 0, damping = 11, stiffness = 130): number =>
  spring({ frame: Math.max(0, (lt - delay) * 30), fps: 30, config: { damping, stiffness, mass: 0.8 } });

/** Anticipation and follow-through: a small dip first, then a push past full size, then settle. k runs 0 to 1. */
export const pop = (k: number): number => interpolate(k, [0, 0.18, 0.6, 1], [0.82, 0.76, 1.08, 1], clamp);

/**
 * A rolling (odometer) number. Takes the final text as written, such as "26 years", "₹4,000", "98%" or "4.5x",
 * keeps the words and symbols, and rolls each digit up to its final value as k goes from 0 to 1.
 */
export const Roll: React.FC<{ text: string; k: number; size: number; color: string; weight?: number; spacing?: number }> = ({ text, k, size, color, weight = 800, spacing = -3 }) => {
  const m = /^(\D*?)(\d[\d,]*(?:\.\d+)?)(.*)$/.exec(text.trim());
  if (!m) return <span style={{ fontSize: size, fontWeight: weight, color, letterSpacing: spacing }}>{text}</span>;
  const [, pre = '', num = '', post = ''] = m;
  const target = parseFloat(num.replace(/,/g, ''));
  const cur = target * k;
  const dot = num.indexOf('.');
  const intLen = (dot < 0 ? num : num.slice(0, dot)).replace(/,/g, '').length;
  const lh = size * 1.1;
  let seen = 0;                                   // digits met so far, left to right
  const cells = num.split('').map((ch, idx) => {
    if (!/\d/.test(ch)) return <span key={idx} style={{ opacity: k > 0.05 ? 1 : 0 }}>{ch}</span>;
    const place = intLen - 1 - seen;               // 10^place; negative after the decimal point
    seen += 1;
    const scaled = cur / Math.pow(10, place);
    const r = k >= 0.999 ? Number(ch) : ((scaled % 10) + 10) % 10;
    const live = place < 0 || scaled >= 1 || k >= 0.999 || place === 0;   // leading zeros stay hidden until the number reaches them
    return (
      <span key={idx} style={{ display: 'inline-block', height: lh, overflow: 'hidden', opacity: live ? 1 : 0, verticalAlign: 'top' }}>
        <span style={{ display: 'block', transform: `translateY(${-r * lh}px)` }}>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d, i) => <span key={i} style={{ display: 'block', height: lh, lineHeight: `${lh}px` }}>{d}</span>)}
        </span>
      </span>
    );
  });
  return (
    <span style={{ display: 'inline-flex', alignItems: 'flex-start', fontSize: size, fontWeight: weight, color, letterSpacing: spacing, lineHeight: `${lh}px`, height: lh, whiteSpace: 'pre' }}>
      {pre && <span>{pre}</span>}{cells}{post && <span>{post}</span>}
    </span>
  );
};
