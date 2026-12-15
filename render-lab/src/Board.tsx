import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

// word times as an aligner (or the voice provider) would return them: [word, startSeconds]
const script = "Every AI agent a dental clinic needs on one page. Front desk answers every call and books the slot. Recalls remind patients when the checkup is due. No shows get a same hour follow up. Treatment plans get explained and followed up. Reviews are asked for from happy patients.".split(' ');
const starts = script.map((_, i) => 0.3 + i * 0.36);
export const timings = {total: starts[starts.length - 1] + 1.2};
const cards = [
  {t: 'FRONT DESK', d: 'Call answer · Booking · Confirm text', c: '#f97316', key: 'front'},
  {t: 'RECALLS', d: 'Recall sender · Reminder', c: '#8b5cf6', key: 'recalls'},
  {t: 'NO-SHOWS', d: 'Same-hour follow-up · Gap filler', c: '#ef4444', key: 'no'},
  {t: 'TREATMENT', d: 'Quote sender · Explainer', c: '#ec4899', key: 'treatment'},
  {t: 'REVIEWS', d: 'Review asker · Unhappy catch', c: '#06b6d4', key: 'reviews'},
];
const cardStart = cards.map((c) => { const i = script.findIndex((w) => w.toLowerCase().startsWith(c.key)); return starts[i]; });

export const Board: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const active = cardStart.reduce((a, s, i) => (t >= (s as number) ? i : a), -1);
  const wi = starts.reduce((a, s, i) => (t >= s ? i : a), -1);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#050505,#15151a)', fontFamily: 'Arial', color: '#fff'}}>
      <div style={{position: 'absolute', top: 140, left: 60, right: 60, fontSize: 76, fontWeight: 800, lineHeight: 1.1}}>Every AI agent a <span style={{color: '#f97316'}}>dental clinic</span> needs</div>
      <div style={{position: 'absolute', top: 420, left: 60, right: 60, display: 'grid', gap: 22}}>
        {cards.map((c, i) => {
          const on = i === active;
          const s = spring({frame: f - Math.round((cardStart[i] as number) * fps), fps, config: {damping: 14}});
          const scale = on ? 1 + 0.06 * s : 1;
          return (
            <div key={c.t} style={{background: c.c, color: '#0f172a', borderRadius: 28, padding: '26px 34px', fontWeight: 800, fontSize: 46, opacity: interpolate(on ? 1 : 0, [0, 1], [0.45, 1]), transform: `scale(${scale})`, boxShadow: on ? `0 0 0 6px ${c.c}, 0 24px 60px rgba(0,0,0,.4)` : 'none'}}>
              {c.t}<div style={{fontSize: 30, fontWeight: 600, marginTop: 6}}>{c.d}</div>
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', bottom: 150, left: 60, right: 60, textAlign: 'center', fontSize: 50, fontWeight: 800, lineHeight: 1.3}}>
        {script.map((w, i) => i >= wi - 5 && i <= wi + 6 ? <span key={i} style={{color: i === wi ? '#f97316' : i < wi ? '#fff' : 'rgba(255,255,255,.35)'}}>{w} </span> : null)}
      </div>
    </AbsoluteFill>
  );
};
