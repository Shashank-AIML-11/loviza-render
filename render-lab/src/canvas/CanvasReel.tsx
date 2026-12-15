import React from 'react';
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { Icon, Mascot } from './parts';
import { RoomCard } from './rooms';
import { activeWord, captionEnd, estimateTimes } from './caption-sync';
import { snapToBeat } from './beats';
import type { CanvasSpec, CanvasTiming } from './types';

const VW = 1080, VH = 1920;
const CW = 1000, CH = 1440;            // one chapter "room" on the canvas
const GAP = 420;
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const ease = Easing.bezier(0.65, 0, 0.35, 1);
/** Blend two #rrggbb colours (t = 0 gives a, 1 gives b). Anything that is not #rrggbb is returned unchanged. */
const mixHex = (a: string, b: string, t: number): string => {
  const ok = (h: string) => /^#[0-9a-fA-F]{6}$/.test(h);
  if (!ok(a) || !ok(b)) return a;
  const v = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  return '#' + [0, 1, 2].map((i) => Math.round(v(a, i) + (v(b, i) - v(a, i)) * t).toString(16).padStart(2, '0')).join('');
};
const NOISE = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .9 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";
const rnd = (i: number) => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };

// room i sits on a snake path: 2 columns, rows going down
const roomPos = (i: number) => ({ x: (i % 2) * (CW + GAP), y: Math.floor(i / 2) * (CH + GAP) });
const roomCenter = (i: number) => { const p = roomPos(i); return { x: p.x + CW / 2, y: p.y + CH / 2 }; };

export const canvasTiming = (s: CanvasSpec): CanvasTiming => {
  if (s.timing) return s.timing;
  const hook = 2.2;
  const chapters = s.chapters.map((_, i) => ({ at: hook + i * s.chapterSec, dur: s.chapterSec }));
  const outroAt = hook + s.chapters.length * s.chapterSec;
  return { hook, chapters, outroAt, total: outroAt + 3 };
};
export const canvasDuration = (s: CanvasSpec) => Math.round(canvasTiming(s).total * s.fps);

/** Rolling caption: the current word is lit on the real word times when we have them, else spread evenly over the clip. */
const Caption: React.FC<{ text: string; from: number; dur: number; t: number; ink: string; accent: string; times?: number[] | null }> = ({ text, from, dur, t, ink, accent, times }) => {
  const words = text.split(/\s+/).filter(Boolean);
  const local = t - from;
  const useTimes = times && times.length === words.length ? times : estimateTimes(words, dur);   // measured when we have them, else estimated by word length and pauses
  if (!words.length || local < 0 || local > captionEnd(useTimes, words.length, dur)) return null;
  const cur = activeWord(useTimes, words.length, local, dur);
  const start = Math.max(0, Math.min(cur - 2, words.length - 6));
  const shown = words.slice(start, start + 6);
  return (
    <div style={{ position: 'absolute', left: 50, right: 50, bottom: 335, display: 'flex', flexWrap: 'wrap', gap: '4px 14px', justifyContent: 'center', background: '#ffffffee', borderRadius: 36, padding: '22px 32px', boxShadow: `0 12px 40px ${ink}22` }}>
      {shown.map((w, k) => <span key={start + k} style={{ fontSize: 46, fontWeight: 800, letterSpacing: -1, color: start + k === cur ? accent : ink, opacity: start + k > cur ? 0.55 : 1 }}>{w}</span>)}
    </div>
  );
};

export const CanvasReel: React.FC<{ spec: CanvasSpec }> = ({ spec }) => {
  const f = useCurrentFrame();
  const { fps, chapters: chaptersIn, brand } = spec;
  const look = spec.look ?? 'clean';
  // 'mono': one colour only, in lighter and darker steps, so the whole reel reads as one premium system
  const chapters = look === 'mono' ? chaptersIn.map((c, i) => ({ ...c, color: mixHex(chaptersIn[0]!.color, i % 2 ? '#000000' : '#ffffff', 0.1 + 0.12 * (i % 3)) })) : chaptersIn;
  const darkOf = (i: number) => look === 'neon' || (look === 'switch' && i % 2 === 1);
  const t = f / fps;
  const tm = canvasTiming(spec);
  const introEnd = tm.hook;
  const n = chapters.length;
  const outroStart = tm.outroAt;
  const worldW = 2 * CW + GAP, worldH = Math.ceil(n / 2) * (CH + GAP) - GAP;

  // camera keyframes: overview -> room 0 -> ... -> room n-1 -> overview
  const overview = { x: worldW / 2, y: worldH / 2, z: Math.min(VW / (worldW + 300), VH / (worldH + 500)) };
  const roomZ = 0.76;   // rooms sit inside the area Reels and Shorts leave free (about y 330 to 1500)
  const keys = [
    { at: 0, ...overview },
    ...chapters.map((_, i) => ({ at: Math.max(i === 0 ? 1.6 : tm.chapters[i - 1]!.at + 1.8, snapToBeat(tm.chapters[i]!.at, spec.beats)), ...roomCenter(i), z: roomZ })),
    { at: outroStart, ...overview },
  ];
  let cam = keys[0]!;
  let mv = { p: 0, to: 0, dx: 0, dy: 0 };
  for (let k = 0; k < keys.length - 1; k++) {
    const a = keys[k]!, b = keys[k + 1]!;
    const move = k === 0 ? 1.4 : 1.0;           // seconds spent travelling to the next key
    const start = b.at - move;
    if (t >= a.at && t <= b.at) {
      const p = ease(interpolate(t, [start, b.at], [0, 1], clamp));
      // a gentle zoom-out in the middle of every long move, so the viewer sees the map
      const lift = Math.sin(p * Math.PI) * (k === 0 || k === keys.length - 2 ? 0 : 0.18);
      mv = { p, to: Math.min(k, n - 1), dx: Math.sign(b.x - a.x), dy: Math.sign(b.y - a.y) };
      cam = { at: t, x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p, z: (a.z + (b.z - a.z) * p) * (1 - lift) };
    } else if (t > b.at) cam = b;
  }
  // slow drift inside a room so the frame is never still
  const drift = Math.sin(t * 0.6) * 14;
  const tx = VW / 2 - (cam.x + drift) * cam.z, ty = (VH / 2 - 25) - cam.y * cam.z;

  // how dark the screen is right now: it eases from one room's setting to the next while the camera travels
  const moving = mv.p > 0 && mv.p < 1;
  const arrived = keys.slice(1, n + 1).filter((k) => t >= k.at - 0.01).length;       // rooms the camera has reached
  const curIdx = Math.max(0, Math.min(n - 1, arrived - 1));
  const darkAmt = moving ? (darkOf(Math.max(0, mv.to - 1)) ? 1 : 0) * (1 - mv.p) + (darkOf(mv.to) ? 1 : 0) * mv.p : (darkOf(curIdx) ? 1 : 0);
  const paperBg = mixHex(brand.paper, '#0a0f1e', darkAmt);
  const withBlobs = look === 'glass' || look === 'aurora' || look === 'neon' || look === 'switch';

  // room time is stretched so a room's reveal always fits its narration, however long the line is
  const inRoom = (i: number) => (t - tm.chapters[i]!.at) * (3.6 / Math.max(2.4, tm.chapters[i]!.dur));

  return (
    <AbsoluteFill style={{ background: paperBg, fontFamily: 'Inter Tight Variable, Inter Variable, Arial, sans-serif', overflow: 'hidden' }}>
      {/* parallax: soft colour fields that travel slower than the rooms, so the camera move has depth */}
      {[0, 1, 2, 3, 4, 5].map((k) => {
        const f = k % 2 ? 0.35 : 0.6;
        const bx = (rnd(k) * (worldW + 600)) - 300, by = (rnd(k + 9) * (worldH + 600)) - 300;
        const size = 900 + rnd(k + 3) * 500;
        const col = chapters[k % n]!.color;
        const sx = VW / 2 + (bx - cam.x) * f * cam.z - size / 2, sy = VH / 2 + (by - cam.y) * f * cam.z - size / 2;
        return <div key={k} style={{ position: 'absolute', left: sx, top: sy, width: size, height: size, borderRadius: size, background: `radial-gradient(${col}1a, ${col}00 66%)` }} />;
      })}

      {/* world */}
      <div style={{ position: 'absolute', left: 0, top: 0, width: worldW, height: worldH, transformOrigin: '0 0',
        transform: `translate(${tx}px, ${ty}px) scale(${cam.z})`, filter: `saturate(1.06) contrast(1.03)${mv.p > 0.05 && mv.p < 0.95 ? ` blur(${Math.sin(mv.p * Math.PI) * 5}px)` : ''}` }}>
        {/* dotted ground */}
        {look === 'neon' || look === 'mono' || look === 'switch'
          ? <div style={{ position: 'absolute', inset: -400, opacity: look === 'switch' ? 0.35 + 0.65 * darkAmt : 1, backgroundImage: `linear-gradient(${darkAmt > 0.5 ? '#ffffff14' : brand.ink + '14'} 2px, transparent 2px), linear-gradient(90deg, ${darkAmt > 0.5 ? '#ffffff14' : brand.ink + '14'} 2px, transparent 2px)`, backgroundSize: '90px 90px' }} />
          : <div style={{ position: 'absolute', inset: -400, backgroundImage: `radial-gradient(${brand.ink}22 3px, transparent 3.5px)`, backgroundSize: '90px 90px' }} />}
        {/* colour behind the rooms: glass needs something to blur, and aurora is made of it */}
        {withBlobs && chapters.map((c, i) => {
          const p = roomPos(i), a = t * 0.35 + i * 1.7;
          return <div key={`bl${i}`} style={{ position: 'absolute', left: p.x - 330 + Math.sin(a) * 120, top: p.y - 200 + Math.cos(a * 0.8) * 140, width: CW + 660, height: CH + 400, borderRadius: CW,
            background: `radial-gradient(closest-side, ${c.color}${look === 'aurora' ? '70' : '55'}, ${c.color}00)` }} />;
        })}

        {/* connectors between rooms */}
        <svg width={worldW} height={worldH} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          {chapters.slice(1).map((c, i) => {
            const a = roomCenter(i), b = roomCenter(i + 1);
            const d = `M ${a.x} ${a.y} C ${a.x + (b.x - a.x) * 0.5} ${a.y}, ${a.x + (b.x - a.x) * 0.5} ${b.y}, ${b.x} ${b.y}`;
            const prog = interpolate(t, [tm.chapters[i + 1]!.at - 1.4, tm.chapters[i + 1]!.at - 0.3], [0, 1], clamp);
            return <path key={i} d={d} fill="none" stroke={c.color} strokeWidth={14} strokeLinecap="round" strokeDasharray="1 28" pathLength={1}
              style={{ strokeDasharray: `${prog * 3000} 3000`, opacity: 0.9 }} />;
          })}
        </svg>

        {chapters.map((c, i) => {
          const p = roomPos(i);
          const lt = inRoom(i);
          const show = interpolate(lt, [-1.2, -0.3], [0, 1], clamp);       // room appears as the camera arrives
                    return (
            <div key={i} style={{ position: 'absolute', left: p.x, top: p.y, width: CW, height: CH, opacity: 0.18 + 0.82 * show, filter: show < 1 ? `blur(${(1 - show) * 7}px)` : undefined,
              transform: `perspective(2200px) rotateY(${(-mv.dx * Math.sin(mv.p * Math.PI) * 9).toFixed(2)}deg) rotateX(${(mv.dy * Math.sin(mv.p * Math.PI) * 5).toFixed(2)}deg)` }}>
              <RoomCard c={c} lt={lt} brand={{ ...brand, look, dark: darkOf(i), ink: darkOf(i) ? '#eef2ff' : brand.ink,
                card: darkOf(i) ? '#ffffff14' : look === 'glass' ? '#ffffff59' : look === 'metal' ? '#fffdf6' : '#ffffff' }} />
            </div>
          );
        })}
      </div>

      {/* transition: three styles in turn, so a reel does not repeat one effect. Each hides the pan under the next chapter's colour. */}
      {mv.p > 0.08 && mv.p < 0.92 && (() => {
        const w = Math.sin(mv.p * Math.PI);
        const col = chapters[mv.to]!.color;
        const style = mv.to % 4;
        if (style === 1) {   // iris: a disc of the next colour opens from the middle and closes again
          const r = w * 95;
          return <AbsoluteFill style={{ pointerEvents: 'none', opacity: 0.8, background: `radial-gradient(circle at 50% 50%, ${col} ${r}%, ${col}00 ${r + 2}%)` }} />;
        }
        if (style === 2) {   // curtain: two panels of the colour close from top and bottom
          const h = w * 50;
          return <AbsoluteFill style={{ pointerEvents: 'none', opacity: 0.85, background: `linear-gradient(180deg, ${col} ${h}%, ${col}00 ${h + 1}%, ${col}00 ${99 - h}%, ${col} ${100 - h}%)` }} />;
        }
        if (style === 3) {   // match cut: the next room's icon swells until it fills the screen, then the room takes over
          const sc = interpolate(mv.p, [0.08, 0.5, 0.92], [0.4, 3.2, 6], clamp);
          return <AbsoluteFill style={{ pointerEvents: 'none', opacity: 0.92 * w, display: 'grid', placeItems: 'center', background: `${col}${Math.round(w * 200).toString(16).padStart(2, '0')}` }}>
            <div style={{ transform: `scale(${sc})` }}><Icon name={chapters[mv.to]!.icon} size={180} color="#ffffffee" /></div>
          </AbsoluteFill>;
        }
        const sweep = interpolate(mv.p, [0.08, 0.92], [-60, 160], clamp);
        return <AbsoluteFill style={{ pointerEvents: 'none', opacity: 0.55 * w, background: `linear-gradient(105deg, transparent ${sweep - 40}%, ${col} ${sweep}%, transparent ${sweep + 40}%)` }} />;
      })()}
      {/* colour grade: a faint wash of the brand's accent over everything, so every reel carries the brand's own tone */}
      <AbsoluteFill style={{ pointerEvents: 'none', mixBlendMode: 'overlay', background: brand.accent, opacity: 0.07 }} />
      {/* lighting: a soft key light from the top left over everything, so the rooms read as lit objects */}
      <AbsoluteFill style={{ pointerEvents: 'none', mixBlendMode: 'soft-light', background: 'radial-gradient(circle at 22% 12%, #ffffffaa, #ffffff00 55%)' }} />

      {/* drifting specks in front of the map, and a burst of them when the outro lands */}
      {Array.from({ length: 26 }, (_, k) => {
        const sp = 18 + rnd(k + 20) * 40;
        const x = rnd(k) * VW + Math.sin(t * 0.8 + k) * 24;
        const y = ((rnd(k + 40) * VH - t * sp) % VH + VH) % VH;
        const r = 4 + rnd(k + 60) * 9;
        return <div key={`p${k}`} style={{ position: 'absolute', left: x, top: y, width: r, height: r, borderRadius: r, background: chapters[k % n]!.color, opacity: 0.18 + rnd(k + 80) * 0.22 }} />;
      })}
      {t > outroStart && t < outroStart + 1.8 && Array.from({ length: 36 }, (_, k) => {
        const u = (t - outroStart) / 1.8, ang = rnd(k + 100) * Math.PI * 2, dist = (260 + rnd(k + 120) * 520) * Easing.out(Easing.cubic)(u);
        return <div key={`b${k}`} style={{ position: 'absolute', left: VW / 2 + Math.cos(ang) * dist, top: VH / 2 + Math.sin(ang) * dist, width: 14, height: 14, borderRadius: k % 3 ? 14 : 3, background: chapters[k % n]!.color, opacity: 1 - u, transform: `rotate(${u * 300}deg)` }} />;
      })}
      {/* colour grade: a soft vignette so the eye stays in the middle */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, transparent 70%, ${brand.ink}0f 100%)`, pointerEvents: 'none' }} />

      {/* grain: fine film texture so flat colour never looks like a template */}
      <AbsoluteFill style={{ pointerEvents: 'none', backgroundImage: NOISE, backgroundSize: '300px 300px', backgroundPosition: `${(f % 3) * 37}px ${(f % 3) * 53}px`, opacity: look === 'clean' ? 0.05 : 0.09, mixBlendMode: darkAmt > 0.5 ? 'screen' : 'multiply' }} />
      {/* hybrid scenes: a stored cinematic clip behind the opening and the ending; every room in between is drawn in code */}
      {(spec.heroClips ?? []).map((h, k) => {
        const from = h.where === 'hook' ? 0 : tm.outroAt;
        const to = h.where === 'hook' ? tm.hook + 0.5 : tm.total;
        const op = interpolate(t, [from, from + 0.4, to - 0.7, to], [0, 0.88, 0.88, 0], clamp);
        return (
          <Sequence key={`hero${k}`} from={Math.round(from * fps)} durationInFrames={Math.max(1, Math.round((to - from) * fps))}>
            <AbsoluteFill style={{ opacity: op }}>
              <OffthreadVideo src={h.src} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <AbsoluteFill style={{ background: 'linear-gradient(180deg, #0b1020b3 0%, #0b102059 45%, #0b1020cc 100%)' }} />
            </AbsoluteFill>
          </Sequence>
        );
      })}
      {/* light burst: rays turn slowly behind the opening, then fade */}
      {t < introEnd + 0.7 && <AbsoluteFill style={{ pointerEvents: 'none', opacity: interpolate(t, [0, 0.6, introEnd, introEnd + 0.7], [0, 1, 1, 0], clamp) * (look === 'clean' ? 0.2 : 0.38),
        backgroundImage: `repeating-conic-gradient(from ${t * 9}deg at 50% 36%, ${brand.accent}66 0deg 7deg, ${brand.accent}00 7deg 20deg)`,
        WebkitMaskImage: 'radial-gradient(circle at 50% 36%, #000 0%, transparent 62%)', maskImage: 'radial-gradient(circle at 50% 36%, #000 0%, transparent 62%)' }} />}

      {/* fixed layer: brand + progress + captions */}
      <div style={{ position: 'absolute', left: 56, top: 215, display: 'flex', alignItems: 'center', gap: 20, background: '#fff', borderRadius: 40, padding: '16px 30px 16px 18px', boxShadow: `0 10px 40px ${brand.ink}22` }}>
        {brand.logoUrl
          ? <Img src={brand.logoUrl} style={{ height: 62, maxWidth: 160, objectFit: 'contain', display: 'block' }} />
          : <div style={{ width: 62, height: 62, borderRadius: 20, background: brand.accent, display: 'grid', placeItems: 'center', fontSize: 38, fontWeight: 800, color: '#fff' }}>{brand.name.trim().charAt(0).toUpperCase()}</div>}
        <div style={{ fontSize: 38, fontWeight: 800, color: brand.ink }}>{brand.name}</div>
      </div>
      <div style={{ position: 'absolute', left: 56, right: 56, top: 322, display: 'flex', gap: 12 }}>
        {chapters.map((c, i) => {
          const fill = interpolate(t, [tm.chapters[i]!.at, tm.chapters[i]!.at + tm.chapters[i]!.dur], [0, 1], clamp);
          return <div key={i} style={{ flex: 1, height: 14, borderRadius: 7, background: `${brand.ink}22`, overflow: 'hidden' }}><div style={{ width: `${fill * 100}%`, height: '100%', background: c.color }} /></div>;
        })}
      </div>

      {/* intro: logo reveal, then the hook line arrives word by word */}
      {t < introEnd + 0.4 && (
        <AbsoluteFill style={{ justifyContent: 'center', padding: 70, opacity: interpolate(t, [introEnd - 0.5, introEnd + 0.3], [1, 0], clamp) }}>
          {(() => {
            const lg = interpolate(t, [0, 0.55], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.8)) });
            const ringK = interpolate(t, [0.1, 0.9], [0, 1], clamp);
            const hw = spec.hook.split(/\s+/).filter(Boolean);
            return (
              <>
                <div style={{ alignSelf: 'center', position: 'relative', width: 190, height: 190, marginBottom: 56 }}>
                  <div style={{ position: 'absolute', inset: -70 * ringK, borderRadius: 999, border: `8px solid ${brand.accent}`, opacity: 0.7 * (1 - ringK) }} />
                  <div style={{ position: 'absolute', inset: 0, borderRadius: 56, background: '#fff', boxShadow: `0 24px 70px ${brand.accent}55`, display: 'grid', placeItems: 'center', transform: `scale(${lg}) rotate(${(1 - lg) * -18}deg)`, overflow: 'hidden' }}>
                    {brand.logoUrl ? <Img src={brand.logoUrl} style={{ width: 140, height: 140, objectFit: 'contain' }} />
                      : <div style={{ fontSize: 110, fontWeight: 800, color: brand.accent }}>{brand.name.trim().charAt(0).toUpperCase()}</div>}
                    <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(105deg, transparent ${interpolate(t, [0.5, 1.2], [-30, 130], clamp)}%, #ffffffcc ${interpolate(t, [0.5, 1.2], [-20, 140], clamp)}%, transparent ${interpolate(t, [0.5, 1.2], [-10, 150], clamp)}%)` }} />
                  </div>
                </div>
                <div style={{ background: brand.ink, borderRadius: 70, padding: '64px 60px', display: 'flex', flexWrap: 'wrap', gap: '6px 26px', transform: `scale(${interpolate(t, [0.2, 0.9], [0.94, 1], { ...clamp, easing: Easing.out(Easing.cubic) })})` }}>
                  {(() => {
                    // three ways to arrive, picked from the line itself so a brand's reels differ from one another
                    const mode = [...spec.hook].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 3;
                    if (mode === 2) {   // typewriter
                      const n = Math.floor(interpolate(t, [0.4, Math.min(introEnd - 0.2, 0.4 + spec.hook.length * 0.045)], [0, spec.hook.length], clamp));
                      return <span style={{ fontSize: 100, fontWeight: 800, letterSpacing: -3, color: '#fff', lineHeight: 1.08 }}>{spec.hook.slice(0, n)}<span style={{ opacity: Math.floor(t * 3) % 2 ? 0 : 1, color: brand.accent }}>|</span></span>;
                    }
                    return hw.map((w, i) => {
                      const at = 0.45 + i * 0.17;
                      const k = interpolate(t, [at, at + 0.35], [0, 1], { ...clamp, easing: mode === 1 ? Easing.out(Easing.back(2.2)) : Easing.out(Easing.cubic) });
                      return mode === 1
                        ? <span key={i} style={{ display: 'inline-block', fontSize: 100, fontWeight: 800, letterSpacing: -3, color: '#fff', lineHeight: 1.08, opacity: k > 0 ? 1 : 0, transform: `scale(${0.3 + 0.7 * k}) rotate(${(1 - k) * -8}deg)` }}>{w}</span>
                        : <span key={i} style={{ display: 'inline-block', overflow: 'hidden', lineHeight: 1.08 }}>
                            <span style={{ display: 'inline-block', fontSize: 100, fontWeight: 800, letterSpacing: -3, color: '#fff', opacity: k, transform: `translateY(${(1 - k) * 90}px)` }}>{w}</span>
                          </span>;
                    });
                  })()}
                </div>
              </>
            );
          })()}
        </AbsoluteFill>
      )}

      {/* outro: recap of the chapters, then the call to action, over a soft panel so nothing collides with the map */}
      {t > outroStart + 0.4 && (() => {
        const k = interpolate(t, [outroStart + 0.4, outroStart + 1.1], [0, 1], clamp);
        return (
          <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: '0 60px 150px', opacity: k }}>
            <div style={{ width: '100%', background: '#ffffff', borderRadius: 80, padding: '70px 56px', boxShadow: `0 40px 120px ${brand.ink}33`, transform: `translateY(${(1 - k) * 60}px)` }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginBottom: 28, transform: `scale(${interpolate(t, [outroStart + 0.5, outroStart + 0.95], [0.6, 1], { ...clamp, easing: Easing.out(Easing.back(2)) })})`, transformOrigin: '0 50%' }}>
                {brand.logoUrl
                  ? <Img src={brand.logoUrl} style={{ height: 84, maxWidth: 220, objectFit: 'contain', display: 'block' }} />
                  : <div style={{ width: 84, height: 84, borderRadius: 26, background: brand.accent, display: 'grid', placeItems: 'center', fontSize: 52, fontWeight: 800, color: '#fff' }}>{brand.name.trim().charAt(0).toUpperCase()}</div>}
                <div style={{ fontSize: 52, fontWeight: 800, color: brand.ink, letterSpacing: -1 }}>{brand.name}</div>
                <svg width={150} height={130} viewBox="-75 -65 150 130" style={{ marginLeft: 'auto', overflow: 'visible' }}>
                  <Mascot x={0} y={0} color={brand.accent} look={0} size={84} wave={Math.max(0, t - outroStart - 1)} wow={false} />
                </svg>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
                {chapters.map((c, i) => {
                  const r = interpolate(t, [outroStart + 0.7 + i * 0.18, outroStart + 1.1 + i * 0.18], [0, 1], clamp);
                  return (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 28, opacity: r, transform: `translateX(${(1 - r) * 50}px)` }}>
                      <div style={{ width: 96, height: 96, borderRadius: 30, background: c.color, display: 'grid', placeItems: 'center', flex: 'none' }}><Icon name={c.icon} size={62} color="#fff" /></div>
                      <div style={{ fontSize: 66, fontWeight: 800, color: brand.ink, letterSpacing: -1.5 }}>{c.title}</div>
                    </div>
                  );
                })}
              </div>
              {spec.next && <div style={{ marginTop: 40, textAlign: 'center', fontSize: 44, fontWeight: 700, color: `${brand.ink}b3`, opacity: interpolate(t, [outroStart + 1.6, outroStart + 2.1], [0, 1], clamp) }}>Next: {spec.next}</div>}
              <div style={{ marginTop: 56, background: brand.accent, color: '#fff', borderRadius: 60, padding: '42px 24px', fontSize: 54, whiteSpace: 'nowrap', fontWeight: 800, textAlign: 'center', boxShadow: `0 24px 70px ${brand.accent}66` }}>{spec.cta}</div>
            </div>
          </AbsoluteFill>
        );
      })()}

      {/* narration, captions, sound */}
      {(spec.voices ?? []).map((v, i) => <Sequence key={`v${i}`} from={Math.round(v.at * fps)}><Audio src={v.src} /></Sequence>)}
      {/* sound design: music that builds, silence before a big reveal, sounds that belong to what is on screen */}
      {(() => {
        const roomT = (i: number, lt: number) => tm.chapters[i]!.at + (lt * Math.max(2.4, tm.chapters[i]!.dur)) / 3.6;
        type Fx = { at: number; f: string; v: number };
        const fx: Fx[] = [];
        const reveals: number[] = [];            // moments that get a beat of silence just before them
        chapters.forEach((c, i) => {
          const L = c.layout ?? 'steps';
          const add = (lt: number, f: string, v: number) => fx.push({ at: roomT(i, lt), f, v });
          if (L === 'stat') { reveals.push(roomT(i, 1.8)); add(1.8, 'ding', 0.2); }
          else if (L === 'price') { add(1.6, 'pop', 0.12); reveals.push(roomT(i, 3.2)); add(3.2, 'ding', 0.22); }
          else if (L === 'chart') { const last = 0.9 + 0.5 * (((c.chart ?? []).length || 1) - 1) + 1.3; reveals.push(roomT(i, last)); add(last, 'ding', 0.16); }
          else if (L === 'demo' && c.demo === 'notify') c.nodes.slice(0, 3).forEach((_, j) => add(0.9 + j * 0.8, 'ding', 0.12));
          else if (L === 'demo' && c.demo === 'search') { for (let k = 0; k < 9; k++) add(0.75 + k * 0.125, 'tick', 0.06); add(2.55, 'pop', 0.14); (c.nodes.slice(1)).forEach((_, j) => add(2.8 + j * 0.3, 'tick', 0.1)); }
          else if (L === 'demo' && c.demo === 'form') {
            const fields = Math.max(0, c.nodes.length - 1), done = 0.8 + fields * 0.9;
            for (let f = 0; f < fields; f++) for (let k = 0; k < 6; k++) add(0.85 + f * 0.9 + k * 0.1, 'tick', 0.05);
            add(done + 0.7, 'pop', 0.14); add(done + 1.1, 'ding', 0.14);
          }
          else if (L === 'stack') c.nodes.slice(0, 4).forEach((_, j) => add(0.9 + j * 0.5 + 0.25, 'pop', 0.12));
          else if (L === 'bento') c.nodes.slice(0, 4).forEach((_, j) => add(0.9 + j * 0.5, 'pop', 0.1));
          else if (L === 'versus') { add(0.5, 'pop', 0.1); (c.versus?.left.items ?? []).forEach((_, j) => { add(1.0 + j * 0.55, 'tick', 0.08); add(1.25 + j * 0.55, 'tick', 0.1); }); }
          else c.nodes.forEach((_, j) => add(0.9 + 0.5 * j, 'tick', 0.1));
        });
        // bridges: a riser builds into every move and the outro, and a soft thump lands when the camera arrives
        chapters.forEach((_, i) => {
          const arrive = keys[i + 1]!.at;
          fx.push({ at: arrive - 1.0, f: i === 0 ? 'whoosh' : 'riser', v: i === 0 ? 0.14 : 0.1 });
          fx.push({ at: arrive, f: 'hit', v: 0.1 });
        });
        fx.push({ at: outroStart - 1.0, f: 'riser', v: 0.13 }, { at: outroStart, f: 'hit', v: 0.14 });
        const wins = (spec.voices ?? []).map((v, i) => { const seg = i === 0 ? { dur: tm.hook } : i <= n ? tm.chapters[i - 1]! : { dur: tm.total - tm.outroAt }; return [v.at, v.at + seg.dur] as const; });
        const vol = (fr: number) => {
          const ts = fr / fps, prog = ts / tm.total;
          const speaking = wins.some(([a, b]) => ts >= a - 0.15 && ts <= b);
          const base = speaking ? 0.05 + 0.03 * prog : 0.12 + 0.1 * prog;                       // the track builds as the reel goes on
          const swell = 1 + 0.35 * interpolate(ts, [outroStart - 0.3, outroStart + 0.6], [0, 1], clamp);   // and opens up for the ending
          const hush = reveals.reduce((m, r) => Math.min(m, interpolate(ts, [r - 0.5, r - 0.32, r - 0.03, r + 0.12], [1, 0.15, 0.15, 1], clamp)), 1);   // a beat of near silence before a reveal
          return base * swell * hush * interpolate(ts, [0, 0.8, tm.total - 1.2, tm.total], [0, 1, 1, 0], clamp);
        };
        return (
          <>
            {spec.musicSrc ? <Audio src={spec.musicSrc} volume={vol} /> : null}
            <Audio src={staticFile('sfx/amb-pad.wav')} loop volume={(fr) => (look === 'clean' ? 0.018 : 0.03) * interpolate(fr / fps, [0, 1.5, tm.total - 1.2, tm.total], [0, 1, 1, 0], clamp)} />
            {fx.filter((e) => e.at >= 0 && e.at < tm.total - 0.2).map((e, k) => <Sequence key={`fx${k}`} from={Math.round(e.at * fps)}><Audio src={staticFile(`sfx/${e.f}.wav`)} volume={e.v} /></Sequence>)}
          </>
        );
      })()}
      {(spec.says ?? []).map((txt, i) => {
        const seg = i === 0 ? { at: 0, dur: tm.hook } : i <= n ? tm.chapters[i - 1]! : { at: tm.outroAt, dur: tm.total - tm.outroAt };
        return <Caption key={`c${i}`} text={txt} from={spec.voices?.[i]?.at ?? seg.at} dur={seg.dur} t={t} ink={brand.ink} accent={brand.accent} times={spec.wordTimes?.[i] ?? null} />;
      })}
    </AbsoluteFill>
  );
};
