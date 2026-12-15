import React from 'react';
import { AbsoluteFill, Img, interpolate, useCurrentFrame } from 'remotion';
import { RoomCard } from './rooms';
import { Icon } from './parts';
import type { CanvasChapter } from './types';

export type PostSpec = {
  brand: { name: string; ink: string; paper: string; accent: string; logoUrl?: string | null };
  chapter: CanvasChapter;
  cta: string;
  fps: number;
  seconds: number;
};
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const postDuration = (s: PostSpec) => Math.round(s.seconds * s.fps);

/** One room as a 3:4 post: the same components as the reel, so posters and reels look like one brand system. The last frame is the finished poster. */
export const CanvasPost: React.FC<{ spec: PostSpec }> = ({ spec }) => {
  const f = useCurrentFrame();
  const t = f / spec.fps;
  const { brand, chapter: c } = spec;
  const lt = (t / Math.max(3, spec.seconds - 1)) * 4.6;      // all steps are in before the hold at the end
  const k = interpolate(t, [0, 0.6], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: brand.paper, fontFamily: 'Inter Tight Variable, Inter Variable, Arial, sans-serif', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, backgroundImage: `radial-gradient(${brand.ink}1c 3px, transparent 3.5px)`, backgroundSize: '90px 90px' }} />
      <div style={{ position: 'absolute', left: -200, top: -200, width: 900, height: 900, borderRadius: 900, background: `radial-gradient(${c.color}22, ${c.color}00 66%)` }} />
      <div style={{ position: 'absolute', left: 56, top: 44, display: 'flex', alignItems: 'center', gap: 18, background: '#fff', borderRadius: 40, padding: '12px 28px 12px 14px', boxShadow: `0 10px 40px ${brand.ink}22` }}>
        {brand.logoUrl
          ? <Img src={brand.logoUrl} style={{ height: 54, maxWidth: 150, objectFit: 'contain', display: 'block' }} />
          : <div style={{ width: 54, height: 54, borderRadius: 18, background: brand.accent, display: 'grid', placeItems: 'center', fontSize: 34, fontWeight: 800, color: '#fff' }}>{brand.name.trim().charAt(0).toUpperCase()}</div>}
        <div style={{ fontSize: 34, fontWeight: 800, color: brand.ink }}>{brand.name}</div>
      </div>
      <div style={{ position: 'absolute', left: 155, top: 140, width: 1000, height: 1440, transformOrigin: "0 0", transform: `scale(0.77) translateY(${(1 - k) * 40}px)`, opacity: k }}>
        <RoomCard c={c} lt={lt} brand={brand} />
      </div>
      <div style={{ position: 'absolute', left: 60, right: 60, bottom: 46, background: brand.accent, color: '#fff', borderRadius: 56, padding: '30px 24px', fontSize: 46, fontWeight: 800, textAlign: 'center', whiteSpace: 'nowrap', boxShadow: `0 20px 60px ${brand.accent}55`, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20 }}>
        <Icon name="phone-call" size={50} color="#fff" />{spec.cta}
      </div>
    </AbsoluteFill>
  );
};
