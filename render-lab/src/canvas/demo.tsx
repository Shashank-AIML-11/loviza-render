import React from 'react';
import { Easing, interpolate } from 'remotion';
import { Icon } from './parts';
import { springIn, Roll } from './motion';
import type { CanvasChapter, CanvasLook } from './types';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
type Brand = { ink: string; accent: string; card?: string; look?: CanvasLook; dark?: boolean };
type P = { c: CanvasChapter; lt: number; brand: Brand };
const card = (b: Brand) => b.card ?? '#fff';

/** A pointer that glides to a spot and taps: a ripple opens when `press` runs 0 to 1. */
const Cursor: React.FC<{ x: number; y: number; press: number; color: string }> = ({ x, y, press, color }) => (
  <div style={{ position: 'absolute', left: x, top: y, zIndex: 50, pointerEvents: 'none' }}>
    {press > 0 && press < 1 && <div style={{ position: 'absolute', left: -40 + 6, top: -40 + 4, width: 80, height: 80, borderRadius: 40, border: `6px solid ${color}`, opacity: 1 - press, transform: `scale(${0.4 + press * 1.2})` }} />}
    <svg width={70} height={70} viewBox="0 0 24 24" style={{ transform: `scale(${1 - 0.15 * Math.sin(Math.min(1, press) * Math.PI)})`, filter: 'drop-shadow(0 6px 8px #0000004d)' }}>
      <path d="M4 2 L4 19 L8.6 14.8 L11.6 21.4 L14.2 20.2 L11.3 13.8 L17.6 13.4 Z" fill="#111" stroke="#fff" strokeWidth={1.4} strokeLinejoin="round" />
    </svg>
  </div>
);

const Typed: React.FC<{ text: string; from: number; to: number; lt: number; size: number; color: string; caret?: boolean }> = ({ text, from, to, lt, size, color, caret = true }) => {
  const n = Math.floor(interpolate(lt, [from, to], [0, text.length], clamp));
  const typing = lt >= from && lt < to + 0.4;
  return <span style={{ fontSize: size, fontWeight: 600, color, letterSpacing: -0.5 }}>{text.slice(0, n)}{caret && typing && <span style={{ opacity: Math.floor(lt * 4) % 2 ? 0 : 1 }}>|</span>}</span>;
};

const Magnifier: React.FC<{ color: string; size: number }> = ({ color, size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.6} strokeLinecap="round"><circle cx={10.5} cy={10.5} r={6.5} /><path d="M15.5 15.5 L21 21" /></svg>
);

/** A phone frame. The screen is `children`, laid out in a 440 x 830 box. */
const Phone: React.FC<{ c: CanvasChapter; brand: Brand; dark?: boolean; children: React.ReactNode }> = ({ c, brand, dark, children }) => (
  <div style={{ position: 'absolute', left: 280, top: 480, width: 440, height: 850, borderRadius: 74, background: '#10131c', padding: 14, boxShadow: `0 40px 90px ${c.color}44, 0 0 0 3px #ffffff22 inset` }}>
    <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: 62, overflow: 'hidden', background: dark ? `linear-gradient(170deg, ${c.color}, ${brand.ink})` : card(brand) }}>
      <div style={{ position: 'absolute', left: 150, top: 14, width: 140, height: 36, borderRadius: 18, background: '#10131c', zIndex: 10 }} />
      {children}
    </div>
  </div>
);

const Search: React.FC<P> = ({ c, lt, brand }) => {
  const q = c.nodes[0]?.label ?? '';
  const results = c.nodes.slice(1);
  const typed = interpolate(lt, [0.7, 1.9], [0, 1], clamp);
  const press = interpolate(lt, [2.55, 2.9], [0, 1], clamp);
  const cx = interpolate(lt, [1.9, 2.5], [640, 715], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const cy = interpolate(lt, [1.9, 2.5], [1180, 590], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <div style={{ position: 'absolute', left: 70, top: 480, width: 860, height: 820, borderRadius: 44, background: card(brand), border: `5px solid ${c.color}44`, boxShadow: `0 30px 80px ${c.color}33`, overflow: 'hidden' }}>
      <div style={{ height: 70, background: `${c.color}18`, display: 'flex', alignItems: 'center', gap: 12, padding: '0 28px' }}>
        {[0, 1, 2].map((d) => <div key={d} style={{ width: 20, height: 20, borderRadius: 10, background: `${c.color}${d ? '66' : 'cc'}` }} />)}
      </div>
      <div style={{ position: 'absolute', left: 50, top: 110, width: 760, height: 100, borderRadius: 50, border: `5px solid ${c.color}`, display: 'flex', alignItems: 'center', gap: 20, padding: '0 28px', background: card(brand) }}>
        <Magnifier color={c.color} size={46} />
        <div style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden' }}><Typed text={q} from={0.7} to={1.9} lt={lt} size={44} color={brand.ink} /></div>
        <div style={{ borderRadius: 40, padding: '12px 30px', background: c.color, color: '#fff', fontSize: 36, fontWeight: 800, transform: `scale(${1 - 0.1 * Math.sin(press * Math.PI)})` }}>Search</div>
      </div>
      <div style={{ position: 'absolute', left: 50, right: 50, top: 250 }}>
        {results.map((nd, j) => {
          const k = springIn(lt, 2.8 + j * 0.3);
          return (
            <div key={j} style={{ display: 'flex', alignItems: 'center', gap: 26, height: 190, marginBottom: 20, borderRadius: 40, background: `${c.color}10`, border: `4px solid ${c.color}22`, padding: '0 34px', opacity: Math.min(1, k), transform: `translateY(${(1 - Math.min(1, k)) * 50}px)` }}>
              <div style={{ width: 100, height: 100, borderRadius: 32, background: `${c.color}1f`, display: 'grid', placeItems: 'center', flex: 'none' }}><Icon name={nd.icon} size={64} color={c.color} /></div>
              <div><div style={{ fontSize: 50, fontWeight: 800, color: brand.ink, letterSpacing: -1 }}>{nd.label}</div>{nd.note && <div style={{ fontSize: 34, color: `${brand.ink}b3`, marginTop: 6, lineHeight: 1.15 }}>{nd.note}</div>}</div>
            </div>
          );
        })}
      </div>
      {typed > 0 && <Cursor x={cx} y={cy} press={press} color={c.color} />}
    </div>
  );
};

const Form: React.FC<P> = ({ c, lt, brand }) => {
  const fields = c.nodes.slice(0, -1), btn = c.nodes[c.nodes.length - 1]!;
  const per = 0.9;
  const doneAt = 0.8 + fields.length * per;
  const press = interpolate(lt, [doneAt + 0.7, doneAt + 1.05], [0, 1], clamp);
  const cx = interpolate(lt, [doneAt, doneAt + 0.65], [560, 330], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const cy = interpolate(lt, [doneAt, doneAt + 0.65], [1230, 1160], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const sent = springIn(lt, doneAt + 1.1);
  return (
    <Phone c={c} brand={brand}>
      <div style={{ position: 'absolute', left: 36, right: 36, top: 84, fontSize: 54, fontWeight: 800, color: brand.ink, letterSpacing: -1.5 }}>{c.title}</div>
      {fields.map((nd, j) => {
        const st = 0.8 + j * per;
        const k = interpolate(lt, [st - 0.2, st], [0, 1], clamp);
        return (
          <div key={j} style={{ position: 'absolute', left: 36, right: 36, top: 190 + j * 190, opacity: k }}>
            <div style={{ fontSize: 30, fontWeight: 700, color: `${brand.ink}99`, marginBottom: 10 }}>{nd.label}</div>
            <div style={{ height: 96, borderRadius: 26, border: `4px solid ${lt >= st && lt < st + per ? c.color : c.color + '44'}`, background: `${c.color}0d`, padding: '0 24px', display: 'flex', alignItems: 'center', overflow: 'hidden', whiteSpace: 'nowrap' }}>
              <Typed text={nd.note || nd.label} from={st} to={st + per - 0.2} lt={lt} size={30} color={brand.ink} />
            </div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 36, right: 36, bottom: 70, height: 104, borderRadius: 52, background: c.color, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 46, fontWeight: 800, transform: `scale(${1 - 0.06 * Math.sin(press * Math.PI)})` }}>{btn.label}</div>
      {sent > 0.02 && <div style={{ position: 'absolute', left: 50, right: 50, bottom: 210, borderRadius: 40, background: brand.ink, color: '#fff', padding: '22px 30px', display: 'flex', alignItems: 'center', gap: 20, opacity: Math.min(1, sent), transform: `translateY(${(1 - Math.min(1, sent)) * 60}px)` }}>
        <svg width={52} height={52} viewBox="0 0 24 24" fill="none" stroke="#6ee7a8" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round"><circle cx={12} cy={12} r={10} /><path d="M7.5 12.5 L10.5 15.5 L16.5 9" /></svg>
        <div style={{ fontSize: 38, fontWeight: 800 }}>Done</div>
      </div>}
      {lt > doneAt && lt < doneAt + 1.5 && <Cursor x={cx - 440 / 2 + 220 - 20} y={cy - 480 - 40} press={press} color={c.color} />}
    </Phone>
  );
};

const Notify: React.FC<P> = ({ c, lt, brand }) => (
  <Phone c={c} brand={brand} dark>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 96, textAlign: 'center', fontSize: 34, fontWeight: 700, color: '#ffffffb3' }}>{c.title}</div>
    {c.nodes.slice(0, 3).map((nd, j) => {
      const k = springIn(lt, 0.9 + j * 0.8, 12, 150);
      return (
        <div key={j} style={{ position: 'absolute', left: 28, right: 28, top: 150 + j * 205, borderRadius: 36, background: '#ffffffee', padding: '18px 22px', display: 'flex', gap: 20, alignItems: 'center', opacity: Math.min(1, k), transform: `translateY(${(1 - k) * -120}px) scale(${0.92 + 0.08 * Math.min(1, k)})`, boxShadow: '0 18px 40px #00000040' }}>
          <div style={{ width: 72, height: 72, borderRadius: 22, background: c.color, display: 'grid', placeItems: 'center', flex: 'none' }}><Icon name={nd.icon} size={44} color="#fff" /></div>
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}><div style={{ fontSize: 32, fontWeight: 800, color: '#10131c', lineHeight: 1.05 }}>{nd.label}</div><div style={{ fontSize: 24, color: '#6b7280' }}>now</div></div>
            {nd.note && <div style={{ fontSize: 26, color: '#374151', marginTop: 4, lineHeight: 1.12 }}>{nd.note}</div>}
          </div>
        </div>
      );
    })}
  </Phone>
);

export const Demo: React.FC<P> = (p) => (p.c.demo === 'search' ? <Search {...p} /> : p.c.demo === 'form' ? <Form {...p} /> : <Notify {...p} />);

/** Two columns side by side: how it is without, and how it is with. */
export const Versus: React.FC<P> = ({ c, lt, brand }) => {
  const v = c.versus;
  if (!v) return null;
  const col = (side: 'left' | 'right', x: number) => {
    const d = v[side], good = side === 'right';
    const head = springIn(lt, 0.4 + (good ? 0.3 : 0));
    const tone = good ? c.color : '#6b7280';
    return (
      <div key={side} style={{ position: 'absolute', left: x, top: 480, width: 415, height: 820, borderRadius: 50, background: good ? `${c.color}12` : `${brand.ink}0d`, border: `5px solid ${good ? c.color : brand.ink + '26'}`, opacity: Math.min(1, head), transform: `translateY(${(1 - Math.min(1, head)) * 40}px)`, overflow: 'hidden' }}>
        <div style={{ height: 120, background: tone, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 54, fontWeight: 800, letterSpacing: -1 }}>{d.title}</div>
        {d.items.map((it, j) => {
          const k = springIn(lt, 1.0 + j * 0.55 + (good ? 0.25 : 0));
          return (
            <div key={j} style={{ position: 'absolute', left: 28, right: 24, top: 160 + j * 215, display: 'flex', gap: 18, alignItems: 'flex-start', opacity: Math.min(1, k), transform: `translateX(${(1 - Math.min(1, k)) * (good ? 50 : -50)}px)` }}>
              <svg width={64} height={64} viewBox="0 0 24 24" fill="none" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" style={{ flex: 'none', marginTop: 4 }}>
                <circle cx={12} cy={12} r={11} fill={good ? c.color : '#d64545'} stroke="none" />
                <path d={good ? 'M7 12.5 L10.5 16 L17 8.5' : 'M8 8 L16 16 M16 8 L8 16'} stroke="#fff" />
              </svg>
              <div style={{ fontSize: 44, fontWeight: 700, color: brand.ink, lineHeight: 1.12, letterSpacing: -0.8 }}>{it}</div>
            </div>
          );
        })}
      </div>
    );
  };
  return (
    <>
      {col('left', 70)}{col('right', 515)}
      <div style={{ position: 'absolute', left: 500 - 52, top: 480 + 60, width: 104, height: 104, borderRadius: 52, background: brand.ink, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 40, fontWeight: 800, border: `8px solid ${card(brand)}`, zIndex: 5 }}>vs</div>
    </>
  );
};

/** An offer reveal: the usual price is struck through, then the offer price rolls up. Figures come from the brand's own text. */
export const Price: React.FC<P> = ({ c, lt, brand }) => {
  const p = c.price;
  if (!p) return null;
  const was = interpolate(lt, [0.8, 1.2], [0, 1], clamp);
  const strike = interpolate(lt, [1.5, 2.0], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const roll = interpolate(lt, [2.1, 3.2], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const tag = springIn(lt, 3.1);
  return (
    <>
      {p.was && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 520, textAlign: 'center', opacity: was * (1 - 0.35 * strike) }}>
          <div style={{ position: 'relative', display: 'inline-block', fontSize: 110, fontWeight: 700, color: `${brand.ink}99`, letterSpacing: -3 }}>
            {p.was}
            <div style={{ position: 'absolute', left: -14, top: '54%', height: 10, borderRadius: 5, background: '#d64545', width: `${strike * 112}%` }} />
          </div>
        </div>
      )}
      <div style={{ position: 'absolute', left: 90, right: 90, top: p.was ? 700 : 600, borderRadius: 64, background: c.color, padding: '54px 30px 46px', textAlign: 'center', boxShadow: `0 30px 80px ${c.color}55`, opacity: interpolate(lt, [1.9, 2.4], [0, 1], clamp), transform: `scale(${0.9 + 0.1 * Math.min(1, interpolate(lt, [1.9, 2.6], [0, 1], clamp))})` }}>
        <Roll text={p.now} k={roll} size={190} color="#fff" spacing={-6} />
        <div style={{ marginTop: 14, fontSize: 52, fontWeight: 700, color: '#ffffffe6', lineHeight: 1.1 }}>{p.label}</div>
      </div>
      {tag > 0.02 && <div style={{ position: 'absolute', right: 80, top: p.was ? 650 : 550, width: 150, height: 150, borderRadius: 75, background: brand.accent, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 40, fontWeight: 800, transform: `rotate(12deg) scale(${tag})`, boxShadow: `0 16px 40px ${brand.accent}66` }}>Offer</div>}
    </>
  );
};
