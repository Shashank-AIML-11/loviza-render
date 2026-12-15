import React from 'react';
import { Easing, interpolate } from 'remotion';
import { Icon, Mascot, ICON_SVG_SAFE } from './parts';
import { Roll, springIn, pop } from './motion';
import { Demo, Versus, Price } from './demo';
import type { CanvasChapter } from './types';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
type Brand = { ink: string; accent: string; card?: string; look?: import('./types').CanvasLook; dark?: boolean };
type P = { c: CanvasChapter; lt: number; brand: Brand };
const stepAt = (j: number) => 0.9 + j * 0.5;

/** Layout 1: a spine with one card per step (the first design). */
const Steps: React.FC<P> = ({ c, lt, brand }) => {
  const top = 600, step = 330, x = 110;
  const last = top + step * (c.nodes.length - 1);
  const grow = interpolate(lt, [0.9, 0.9 + c.nodes.length * 0.5], [0, 1], clamp);
  return (
    <>
      <svg width={1000} height={1440} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={x} y1={top - 70} x2={x} y2={last + 70} stroke={`${c.color}30`} strokeWidth={12} strokeLinecap="round" />
        <line x1={x} y1={top - 70} x2={x} y2={top - 70 + (last - top + 140) * grow} stroke={c.color} strokeWidth={12} strokeLinecap="round" />
      </svg>
      {c.nodes.map((nd, j) => {
        const st = stepAt(j);
        const s = interpolate(lt, [st, st + 0.5], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
        const hl = interpolate(lt, [st + 0.5, st + 0.8, st + 1.3, st + 1.6], [0, 1, 1, 0.35], clamp);
        const y = 600 + j * 330 - 125;
        return (
          <React.Fragment key={j}>
            <div style={{ position: 'absolute', left: 80, top: y + 95, width: 60, height: 60, borderRadius: 30, background: s > 0.4 ? c.color : (brand.card ?? '#fff'), border: `8px solid ${c.color}`, boxSizing: 'border-box', opacity: s }} />
            <div style={{ position: 'absolute', left: 200, top: y, width: 740, height: 250, borderRadius: 48, background: (brand.card ?? '#fff'), border: `5px solid ${hl > 0.6 ? c.color : c.color + '44'}`,
              boxShadow: `0 ${16 + 22 * hl}px ${40 + 40 * hl}px ${c.color}${hl > 0.6 ? '4d' : '1f'}`, transform: `translateX(${(1 - s) * 90}px) scale(${1 + 0.025 * hl})`, opacity: s, transformOrigin: '0 50%',
              display: 'flex', alignItems: 'center', gap: 36, padding: '0 40px' }}>
              <div style={{ width: 150, height: 150, borderRadius: 44, background: `${c.color}1c`, display: 'grid', placeItems: 'center', flex: 'none' }}><Icon name={nd.icon} size={100} color={c.color} /></div>
              <div>
                <div style={{ fontSize: 62, fontWeight: 800, color: brand.ink, letterSpacing: -1.5, lineHeight: 1.05 }}>{nd.label}</div>
                {nd.note && <div style={{ fontSize: 36, fontWeight: 500, color: `${brand.ink}b3`, marginTop: 12, lineHeight: 1.2 }}>{nd.note}</div>}
              </div>
            </div>
          </React.Fragment>
        );
      })}
      <svg width={1000} height={1440} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        {(() => {
          // the mascot waits on the step being spoken and hops down to the next one when it starts
          const ys = c.nodes.map((_, j) => top + j * step);
          let my = ys[0]!, hop = 0;
          for (let j = 1; j < ys.length; j++) {
            const k = interpolate(lt, [stepAt(j) - 0.1, stepAt(j) + 0.45], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
            if (k > 0) { my = ys[j - 1]! + (ys[j]! - ys[j - 1]!) * k; hop = Math.sin(k * Math.PI); }
          }
          return grow >= 1 || lt > stepAt(0) ? <Mascot x={x} y={my - hop * 40} color={brand.accent} squash={hop} /> : null;
        })()}
      </svg>
    </>
  );
};

/** Layout 2: a checklist; each box draws its tick as the step is spoken. */
const Checklist: React.FC<P> = ({ c, lt, brand }) => (
  <>
    {c.nodes.map((nd, j) => {
      const st = stepAt(j);
      const appear = interpolate(lt, [st, st + 0.4], [0, 1], clamp);
      const tick = interpolate(lt, [st + 0.35, st + 0.8], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
      const y = 520 + j * 300;
      return (
        <div key={j} style={{ position: 'absolute', left: 80, right: 80, top: y, height: 250, display: 'flex', alignItems: 'center', gap: 44, opacity: appear, transform: `translateY(${(1 - appear) * 40}px)`, borderBottom: `4px solid ${c.color}22` }}>
          <svg width={150} height={150} viewBox="0 0 150 150" style={{ flex: 'none' }}>
            <rect x={8} y={8} width={134} height={134} rx={38} fill={tick > 0.99 ? c.color : (brand.card ?? '#fff')} stroke={c.color} strokeWidth={10} />
            <path d="M42 78 L66 102 L110 52" fill="none" stroke="#fff" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - tick} opacity={tick > 0 ? 1 : 0} />
          </svg>
          <div>
            <div style={{ fontSize: 66, fontWeight: 800, color: brand.ink, letterSpacing: -1.5, lineHeight: 1.05 }}>{nd.label}</div>
            {nd.note && <div style={{ fontSize: 38, fontWeight: 500, color: `${brand.ink}b3`, marginTop: 12, lineHeight: 1.2 }}>{nd.note}</div>}
          </div>
        </div>
      );
    })}
  </>
);

/** Layout 3: a flow; round nodes joined by arrows with dots running along them, ending in a glowing arrival. */
const Flow: React.FC<P> = ({ c, lt, brand }) => {
  const x = 190, top = 600, step = 330;
  return (
    <>
      <svg width={1000} height={1440} style={{ position: 'absolute', left: 0, top: 0 }}>
        {c.nodes.slice(1).map((_, j) => {
          const y1 = top + j * step + 110, y2 = top + (j + 1) * step - 110;
          const on = interpolate(lt, [stepAt(j + 1) - 0.4, stepAt(j + 1)], [0, 1], clamp);
          const run = (lt * 0.9 + j * 0.3) % 1;
          return (
            <g key={j} opacity={on}>
              <line x1={x} y1={y1} x2={x} y2={y2 - 26} stroke={c.color} strokeWidth={10} strokeLinecap="round" strokeDasharray="2 22" />
              <path d={`M ${x - 26} ${y2 - 34} L ${x} ${y2 - 4} L ${x + 26} ${y2 - 34}`} fill="none" stroke={c.color} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
              <circle cx={x} cy={y1 + (y2 - y1) * run} r={13} fill={brand.accent} />
            </g>
          );
        })}
      </svg>
      {c.nodes.map((nd, j) => {
        const st = stepAt(j);
        const s = interpolate(lt, [st, st + 0.5], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
        const last = j === c.nodes.length - 1;
        const glow = last ? 0.5 + 0.5 * Math.sin(lt * 4) : 0;
        const y = top + j * step - 100;
        return (
          <React.Fragment key={j}>
            <div style={{ position: 'absolute', left: x - 100, top: y, width: 200, height: 200, borderRadius: 100, background: last ? c.color : (brand.card ?? '#fff'), border: `10px solid ${c.color}`, boxSizing: 'border-box', display: 'grid', placeItems: 'center', transform: `scale(${s})`,
              boxShadow: last ? `0 0 ${50 + 50 * glow}px ${c.color}${glow > 0.5 ? '99' : '66'}` : `0 20px 50px ${c.color}33` }}>
              <Icon name={nd.icon} size={104} color={last ? '#fff' : c.color} />
            </div>
            <div style={{ position: 'absolute', left: 340, top: y + 10, width: 600, opacity: s, transform: `translateX(${(1 - s) * 60}px)` }}>
              <div style={{ fontSize: 66, fontWeight: 800, color: brand.ink, letterSpacing: -1.5, lineHeight: 1.05 }}>{nd.label}</div>
              {nd.note && <div style={{ fontSize: 38, fontWeight: 500, color: `${brand.ink}b3`, marginTop: 12, lineHeight: 1.2 }}>{nd.note}</div>}
            </div>
          </React.Fragment>
        );
      })}
    </>
  );
};

/** Layout 4: a small app window; each row flips from Waiting to Done as it is spoken, and a progress bar fills with the rows done. */
const Dashboard: React.FC<P> = ({ c, lt, brand }) => {
  const n = c.nodes.length;
  const done = (j: number) => interpolate(lt, [stepAt(j) + 0.5, stepAt(j) + 0.8], [0, 1], clamp);
  const share = c.nodes.reduce((a, _, j) => a + done(j), 0) / n;
  const win = interpolate(lt, [0.3, 0.8], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ position: 'absolute', left: 70, top: 470, width: 860, height: 850, borderRadius: 56, background: (brand.card ?? '#fff'), border: `6px solid ${c.color}33`, boxShadow: `0 30px 90px ${c.color}33`, overflow: 'hidden', opacity: win, transform: `translateY(${(1 - win) * 50}px)` }}>
      <div style={{ height: 96, background: `${c.color}14`, display: 'flex', alignItems: 'center', padding: '0 40px', gap: 16 }}>
        {[0, 1, 2].map((k) => <div key={k} style={{ width: 26, height: 26, borderRadius: 13, background: `${c.color}${k === 0 ? 'ff' : '55'}` }} />)}
        <div style={{ marginLeft: 22, fontSize: 38, fontWeight: 700, color: `${brand.ink}b3` }}>{c.title}</div>
      </div>
      <div style={{ padding: '40px 44px' }}>
        {c.nodes.map((nd, j) => {
          const appear = interpolate(lt, [stepAt(j), stepAt(j) + 0.4], [0, 1], clamp);
          const d = done(j);
          return (
            <div key={j} style={{ display: 'flex', alignItems: 'center', gap: 30, height: 190, borderBottom: `4px solid ${brand.ink}0f`, opacity: appear }}>
              <div style={{ width: 120, height: 120, borderRadius: 36, background: `${c.color}1c`, display: 'grid', placeItems: 'center', flex: 'none' }}><Icon name={nd.icon} size={78} color={c.color} /></div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 54, fontWeight: 800, color: brand.ink, letterSpacing: -1.2, lineHeight: 1.05 }}>{nd.label}</div>
                {nd.note && <div style={{ fontSize: 32, fontWeight: 500, color: `${brand.ink}a6`, marginTop: 8, lineHeight: 1.2 }}>{nd.note}</div>}
              </div>
              <div style={{ flex: 'none', borderRadius: 40, padding: '14px 26px', fontSize: 32, fontWeight: 800, background: d > 0.5 ? c.color : `${brand.ink}12`, color: d > 0.5 ? '#fff' : `${brand.ink}99`, transform: `scale(${1 + 0.12 * Math.sin(d * Math.PI)})` }}>{d > 0.5 ? 'Done' : 'Waiting'}</div>
            </div>
          );
        })}
        <div style={{ marginTop: 44, height: 28, borderRadius: 14, background: `${c.color}22`, overflow: 'hidden' }}>
          <div style={{ width: `${share * 100}%`, height: '100%', background: c.color, borderRadius: 14 }} />
        </div>
      </div>
    </div>
  );
};

/** Layout 5: one big number from the brand's own facts counting up, then the steps as chips below it. */
const Stat: React.FC<P> = ({ c, lt, brand }) => {
  const m = /^(\D*)(\d[\d,.]*)(.*)$/.exec(c.stat?.value ?? '');
  const target = m ? parseFloat(m[2]!.replace(/,/g, '')) : NaN;
  const k = interpolate(lt, [0.5, 1.8], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const shown = Number.isFinite(target) ? (Number.isInteger(target) ? Math.round(target * k).toString() : (target * k).toFixed(1)) : (c.stat?.value ?? '');
  const ring = 2 * Math.PI * 150;
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 470, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ position: 'relative', width: 400, height: 400 }}>
          <svg width={400} height={400} viewBox="0 0 400 400" style={{ position: 'absolute' }}>
            <circle cx={200} cy={200} r={150} fill="none" stroke={`${c.color}22`} strokeWidth={26} />
            <circle cx={200} cy={200} r={150} fill="none" stroke={c.color} strokeWidth={26} strokeLinecap="round" strokeDasharray={`${ring * k} ${ring}`} transform="rotate(-90 200 200)" />
          </svg>
          <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}><Roll text={`${m?.[1] ?? ''}${m?.[2] ?? c.stat?.value ?? ''}`} k={k} size={m && m[2]!.length > 4 ? 100 : 150} color={brand.ink} /></div>
        </div>
        <div style={{ marginTop: 20, fontSize: 56, fontWeight: 700, color: brand.ink, textAlign: 'center', opacity: interpolate(lt, [1.2, 1.7], [0, 1], clamp) }}>{(m?.[3] ?? '').trim()} {c.stat?.label ?? ''}</div>
      </div>
      {c.nodes.map((nd, j) => {
        const s = interpolate(lt, [1.9 + j * 0.4, 2.3 + j * 0.4], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
        return (
          <div key={j} style={{ position: 'absolute', left: 90, right: 90, top: 1050 + j * 100, height: 84, borderRadius: 42, background: `${c.color}14`, display: 'flex', alignItems: 'center', gap: 24, padding: '0 28px', transform: `scale(${s})`, opacity: s }}>
            <Icon name={nd.icon} size={52} color={c.color} />
            <div style={{ fontSize: 42, fontWeight: 700, color: brand.ink }}>{nd.label}</div>
          </div>
        );
      })}
    </>
  );
};


/** Layout 6: horizontal bars that grow and count up. Every number comes from the brand's own facts (the planner checks). */
const Chart: React.FC<P> = ({ c, lt, brand }) => {
  const rows = c.chart ?? [];
  const max = Math.max(...rows.map((r) => r.value), 1);
  return (
    <>
      {rows.map((r, j) => {
        const st = stepAt(j);
        const appear = interpolate(lt, [st, st + 0.4], [0, 1], clamp);
        const grow = interpolate(lt, [st + 0.2, st + 1.3], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
        const shown = Number.isInteger(r.value) ? Math.round(r.value * grow).toString() : (r.value * grow).toFixed(1);
        const w = 820 * (r.value / max) * grow;
        const y = 520 + j * (rows.length > 3 ? 190 : 250);
        return (
          <div key={j} style={{ position: 'absolute', left: 90, right: 90, top: y, opacity: appear }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 14 }}>
              <div style={{ fontSize: 54, fontWeight: 800, color: brand.ink, letterSpacing: -1.2 }}>{r.label}</div>
              <Roll text={`${r.value}${r.unit ? ` ${r.unit}` : ''}`} k={grow} size={64} color={c.color} spacing={-1.5} />
            </div>
            <div style={{ height: 56, borderRadius: 28, background: `${c.color}1c` }}>
              <div style={{ width: Math.max(56, w), height: '100%', borderRadius: 28, background: j === 0 ? c.color : `${c.color}b3` }} />
            </div>
          </div>
        );
      })}
    </>
  );
};

/** Layout 7: a chat window. A message is typed, sent, and answered, like a real booking conversation. Even steps are the customer, odd steps the business. */
const Chat: React.FC<P> = ({ c, lt, brand }) => (
  <div style={{ position: 'absolute', left: 70, top: 470, width: 860, height: 850, borderRadius: 56, background: `${c.color}0d`, border: `6px solid ${c.color}33`, overflow: 'hidden' }}>
    <div style={{ height: 100, background: c.color, display: 'flex', alignItems: 'center', gap: 22, padding: '0 36px' }}>
      <div style={{ width: 60, height: 60, borderRadius: 30, background: '#fff', display: 'grid', placeItems: 'center' }}><Icon name={c.icon} size={38} color={c.color} /></div>
      <div style={{ fontSize: 42, fontWeight: 800, color: '#fff' }}>{c.title}</div>
    </div>
    {c.nodes.map((nd, j) => {
      const mine = j % 2 === 0;
      const st = stepAt(j);
      const typing = interpolate(lt, [st - 0.35, st - 0.3, st, st + 0.01], [0, 1, 1, 0], clamp);
      const k = interpolate(lt, [st, st + 0.35], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.5)) });
      const y = 150 + j * 210;
      const text = nd.note || nd.label;
      return (
        <React.Fragment key={j}>
          {typing > 0.5 && (
            <div style={{ position: 'absolute', top: y + 20, [mine ? 'right' : 'left']: 40, background: mine ? c.color : (brand.card ?? '#fff'), borderRadius: 40, padding: '22px 34px', display: 'flex', gap: 12 }}>
              {[0, 1, 2].map((d) => <div key={d} style={{ width: 16, height: 16, borderRadius: 8, background: mine ? '#ffffffcc' : `${brand.ink}66`, transform: `translateY(${Math.sin(lt * 14 + d) * 6}px)` }} />)}
            </div>
          )}
          <div style={{ position: 'absolute', top: y, [mine ? 'right' : 'left']: 40, maxWidth: 600, background: mine ? c.color : (brand.card ?? '#fff'), color: mine ? '#fff' : brand.ink, borderRadius: mine ? '44px 44px 10px 44px' : '44px 44px 44px 10px', padding: '26px 38px', fontSize: 44, fontWeight: 700, lineHeight: 1.18, boxShadow: `0 10px 30px ${brand.ink}14`,
            opacity: k, transform: `scale(${0.8 + 0.2 * k}) translateY(${(1 - k) * 30}px)`, transformOrigin: mine ? '100% 100%' : '0 100%' }}>
            {text}
            {mine && k > 0.9 && <span style={{ marginLeft: 14, fontSize: 34, opacity: 0.85 }}>✓✓</span>}
          </div>
        </React.Fragment>
      );
    })}
  </div>
);

/** Layout 8: isometric slabs. Each step is a slab that drops onto the stack, with its icon lying on the top face. */
const Iso: React.FC<P> = ({ c, lt, brand }) => {
  const shade = (hex: string, f: number) => {
    const n = parseInt(hex.replace('#', '').slice(0, 6), 16);
    const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * f))));
    return `rgb(${ch[0]},${ch[1]},${ch[2]})`;
  };
  return (
    <>
      {c.nodes.map((nd, j) => {
        const st = stepAt(j);
        const k = interpolate(lt, [st, st + 0.55], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.3)) });
        const y = 500 + j * 285;
        const bob = Math.sin(lt * 2 + j) * 4 * k;
        return (
          <React.Fragment key={j}>
            <svg width={360} height={250} viewBox="0 0 360 250" style={{ position: 'absolute', left: 60, top: y + (1 - k) * -220 + bob, opacity: Math.min(1, k * 2), overflow: 'visible' }}>
              <ellipse cx={180} cy={225} rx={150} ry={26} fill={`${c.color}22`} />
              <polygon points="20,100 180,190 180,232 20,142" fill={shade(c.color, 0.72)} />
              <polygon points="180,190 340,100 340,142 180,232" fill={shade(c.color, 0.86)} />
              <polygon points="180,10 340,100 180,190 20,100" fill={c.color} stroke="#ffffff55" strokeWidth={3} />
              <g transform="translate(180 100) scale(1 0.577) rotate(45)">
                <svg x={-60} y={-60} width={120} height={120} viewBox="0 0 256 256" fill="#ffffff" style={{ color: '#fff' }} dangerouslySetInnerHTML={{ __html: ICON_SVG_SAFE(nd.icon) }} />
              </g>
            </svg>
            <div style={{ position: 'absolute', left: 440, top: y + 40, width: 490, opacity: k, transform: `translateX(${(1 - k) * 50}px)` }}>
              <div style={{ fontSize: 60, fontWeight: 800, color: brand.ink, letterSpacing: -1.5, lineHeight: 1.05 }}>{nd.label}</div>
              {nd.note && <div style={{ fontSize: 36, fontWeight: 500, color: `${brand.ink}b3`, marginTop: 12, lineHeight: 1.2 }}>{nd.note}</div>}
            </div>
          </React.Fragment>
        );
      })}
    </>
  );
};

/** Layout 9: a zig-zag timeline. Cards alternate left and right of a centre line, each joined to it by a marker. */
const Timeline: React.FC<P> = ({ c, lt, brand }) => {
  const x = 500, top = 560, step = 290;
  const last = top + step * (c.nodes.length - 1);
  const grow = interpolate(lt, [0.8, 0.8 + c.nodes.length * 0.5], [0, 1], clamp);
  return (
    <>
      <svg width={1000} height={1440} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={x} y1={top - 60} x2={x} y2={last + 90} stroke={`${c.color}30`} strokeWidth={10} strokeLinecap="round" />
        <line x1={x} y1={top - 60} x2={x} y2={top - 60 + (last - top + 150) * grow} stroke={c.color} strokeWidth={10} strokeLinecap="round" />
      </svg>
      {c.nodes.map((nd, j) => {
        const st = stepAt(j);
        const k = interpolate(lt, [st, st + 0.5], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
        const left = j % 2 === 0;
        const y = top + j * step - 90;
        return (
          <React.Fragment key={j}>
            <div style={{ position: 'absolute', left: x - 34, top: y + 56, width: 68, height: 68, borderRadius: 34, background: c.color, border: `10px solid ${brand.dark ? '#0e1424' : '#fff'}`, boxShadow: `0 0 0 6px ${c.color}55`, transform: `scale(${k})` }} />
            <div style={{ position: 'absolute', top: y, [left ? 'left' : 'right']: 40, width: 410, minHeight: 200, borderRadius: 40, background: (brand.card ?? '#fff'), border: `5px solid ${c.color}55`, boxShadow: `0 16px 40px ${c.color}22`, padding: '24px 28px', opacity: k, transform: `translateX(${(left ? -1 : 1) * (1 - k) * 70}px)` }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <Icon name={nd.icon} size={54} color={c.color} />
                <div style={{ fontSize: 46, fontWeight: 800, color: brand.ink, letterSpacing: -1, lineHeight: 1.05 }}>{nd.label}</div>
              </div>
              {nd.note && <div style={{ fontSize: 34, fontWeight: 500, color: `${brand.ink}b3`, marginTop: 12, lineHeight: 1.2 }}>{nd.note}</div>}
            </div>
          </React.Fragment>
        );
      })}
    </>
  );
};

/** Layout 10: a menu. Each row is a name, a dotted leader and its detail (a price, a time, a size) from the brand's own text. */
const Menu: React.FC<P> = ({ c, lt, brand }) => (
  <div style={{ position: 'absolute', left: 70, top: 480, width: 860, borderRadius: 56, background: `${c.color}0d`, border: `5px solid ${c.color}33`, padding: '30px 44px' }}>
    {c.nodes.map((nd, j) => {
      const k = interpolate(lt, [stepAt(j), stepAt(j) + 0.45], [0, 1], clamp);
      return (
        <div key={j} style={{ display: 'flex', alignItems: 'center', gap: 22, height: 240, opacity: k, transform: `translateY(${(1 - k) * 30}px)`, borderBottom: j < c.nodes.length - 1 ? `4px solid ${c.color}22` : 'none' }}>
          <div style={{ width: 110, height: 110, borderRadius: 34, background: `${c.color}1c`, display: 'grid', placeItems: 'center', flex: 'none' }}><Icon name={nd.icon} size={72} color={c.color} /></div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
              <div style={{ fontSize: 54, fontWeight: 800, color: brand.ink, letterSpacing: -1.2, whiteSpace: 'nowrap' }}>{nd.label}</div>
              <div style={{ flex: 1, borderBottom: `6px dotted ${c.color}66`, transform: 'translateY(-10px)' }} />
            </div>
            {nd.note && <div style={{ fontSize: 36, fontWeight: 700, color: c.color, marginTop: 8, lineHeight: 1.15 }}>{nd.note}</div>}
          </div>
        </div>
      );
    })}
  </div>
);

/** Layout 11: a quote card. Only used when the words come from the brand's own text (the planner checks). */
const Quote: React.FC<P> = ({ c, lt, brand }) => {
  const q = c.quote;
  if (!q) return <Steps c={c} lt={lt} brand={brand} />;
  const words = q.text.split(/\s+/);
  const shown = Math.floor(interpolate(lt, [0.7, 0.7 + Math.min(2.6, words.length * 0.16)], [0, words.length], clamp));
  return (
    <div style={{ position: 'absolute', left: 80, right: 80, top: 560 }}>
      <div style={{ fontSize: 340, lineHeight: 0.6, fontWeight: 800, color: `${c.color}44`, height: 140 }}>“</div>
      <div style={{ fontSize: words.length > 18 ? 66 : 80, fontWeight: 800, color: brand.ink, letterSpacing: -1.5, lineHeight: 1.12 }}>
        {words.map((w, i) => <span key={i} style={{ opacity: i < shown ? 1 : 0.12 }}>{w} </span>)}
      </div>
      <div style={{ marginTop: 50, display: 'flex', alignItems: 'center', gap: 22, opacity: interpolate(lt, [2.4, 3], [0, 1], clamp) }}>
        <div style={{ width: 90, height: 8, borderRadius: 4, background: c.color }} />
        <div style={{ fontSize: 52, fontWeight: 700, color: c.color }}>{q.by}</div>
      </div>
    </div>
  );
};

/** Layout 12: a bento grid. One large tile for the most important point and two or three smaller ones. */
const Bento: React.FC<P> = ({ c, lt, brand }) => {
  const ns = c.nodes.slice(0, 4);
  const small = ns.slice(1);
  const th = small.length === 3 ? 262 : 400;
  const tiles = [
    { nd: ns[0]!, x: 70, y: 480, w: 520, h: small.length === 3 ? 842 : 820, big: true },
    ...small.map((nd, j) => ({ nd, x: 610, y: 480 + j * (th + 20), w: 320, h: th, big: false })),
  ];
  return (
    <>
      {tiles.map((tl, j) => {
        const k = Math.min(1, springIn(lt, stepAt(j) - 0.1)), kk = springIn(lt, stepAt(j) - 0.1);
        const big = tl.big;
        return (
          <div key={j} style={{ position: 'absolute', left: tl.x, top: tl.y, width: tl.w, height: tl.h, borderRadius: 52, overflow: 'hidden',
            background: big ? c.color : `${brand.card ?? '#fff'}`, border: big ? 'none' : `5px solid ${c.color}44`,
            boxShadow: `0 20px 50px ${c.color}${big ? '55' : '22'}`, opacity: k, transform: `scale(${0.8 + 0.2 * kk})`, padding: big ? '48px 44px' : '28px 28px' }}>
            {big && <div style={{ position: 'absolute', right: -70, bottom: -70, width: 340, height: 340, borderRadius: 340, background: '#ffffff1f' }} />}
            <div style={{ width: big ? 120 : 76, height: big ? 120 : 76, borderRadius: big ? 38 : 24, background: big ? '#ffffff26' : `${c.color}1c`, display: 'grid', placeItems: 'center' }}>
              <Icon name={tl.nd.icon} size={big ? 84 : 52} color={big ? '#fff' : c.color} />
            </div>
            <div style={{ marginTop: big ? 40 : 18, fontSize: big ? 76 : 40, fontWeight: 800, letterSpacing: -2, lineHeight: 1.02, color: big ? '#fff' : brand.ink }}>{tl.nd.label}</div>
            {tl.nd.note && <div style={{ marginTop: big ? 22 : 10, fontSize: big ? 44 : 28, fontWeight: 500, lineHeight: 1.18, color: big ? '#ffffffd9' : `${brand.ink}b3` }}>{tl.nd.note}</div>}
          </div>
        );
      })}
    </>
  );
};

/** Layout 13: an orbit. The room's icon sits in the middle, the steps circle it, and the one in focus is lit while the rest dim. */
const Orbit: React.FC<P> = ({ c, lt, brand }) => {
  const ns = c.nodes.slice(0, 5), n = ns.length;
  const cx = 500, cy = 790, rx = 330, ry = 250;
  const focus = Math.min(n - 1, Math.max(0, Math.floor((lt - 1.1) / 0.55)));
  const k0 = springIn(lt, 0.3);
  return (
    <>
      <svg width={1000} height={1440} style={{ position: 'absolute', left: 0, top: 0 }}>
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={`${c.color}33`} strokeWidth={5} strokeDasharray="4 18" strokeLinecap="round" />
      </svg>
      <div style={{ position: 'absolute', left: cx - 120, top: cy - 120, width: 240, height: 240, borderRadius: 120, background: c.color, display: 'grid', placeItems: 'center', transform: `scale(${k0})`, boxShadow: `0 0 0 ${18 + Math.sin(lt * 3) * 6}px ${c.color}22, 0 24px 60px ${c.color}55` }}>
        <Icon name={c.icon} size={130} color="#fff" />
      </div>
      {ns.map((nd, j) => {
        const a = lt * 0.55 + (j * 2 * Math.PI) / n - Math.PI / 2;
        const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
        const on = j === focus, appear = springIn(lt, 0.7 + j * 0.15);
        return (
          <div key={j} style={{ position: 'absolute', left: x - 70, top: y - 70, width: 140, height: 140, borderRadius: 70, background: on ? c.color : (brand.card ?? '#fff'), border: `7px solid ${c.color}`, boxSizing: 'border-box',
            display: 'grid', placeItems: 'center', opacity: (on ? 1 : 0.5) * Math.min(1, appear), transform: `scale(${appear * (on ? 1.22 : 0.92)})`, boxShadow: on ? `0 0 0 14px ${c.color}2a, 0 18px 40px ${c.color}66` : 'none' }}>
            <Icon name={nd.icon} size={70} color={on ? '#fff' : c.color} />
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 70, right: 70, top: 1100, height: 215, borderRadius: 52, background: `${c.color}14`, border: `4px solid ${c.color}33`, padding: '26px 40px' }}>
        <div style={{ fontSize: 64, fontWeight: 800, color: brand.ink, letterSpacing: -1.5 }}>{ns[focus]?.label}</div>
        {ns[focus]?.note && <div style={{ fontSize: 38, fontWeight: 500, color: `${brand.ink}b3`, marginTop: 8, lineHeight: 1.15 }}>{ns[focus]!.note}</div>}
      </div>
    </>
  );
};

/** Layout 14: a card stack. Cards land on a pile one by one, then the pile unstacks into a list. */
const Stack: React.FC<P> = ({ c, lt, brand }) => {
  const ns = c.nodes.slice(0, 4), n = ns.length;
  const h = n > 3 ? 190 : 230, gap = 22;
  const unstack = interpolate(lt, [0.9 + n * 0.5 + 0.3, 0.9 + n * 0.5 + 1.2], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const pileY = 760;
  return (
    <>
      {ns.map((nd, j) => {
        const land = springIn(lt, 0.9 + j * 0.5, 13, 120);
        const fromY = 1500;
        const listY = 520 + j * (h + gap);
        const stackY = pileY - j * 14;
        const y = (fromY + (stackY - fromY) * Math.min(1.1, land)) * (1 - unstack) + listY * unstack;
        const rot = ((j % 2 ? 1 : -1) * (4 + j * 1.5)) * (1 - unstack) * Math.min(1, land);
        return (
          <div key={j} style={{ position: 'absolute', left: 90, width: 820, height: h, top: y, borderRadius: 48, background: j === n - 1 && unstack < 1 ? c.color : (brand.card ?? '#fff'), border: `5px solid ${c.color}${j === n - 1 && unstack < 1 ? '' : '55'}`,
            boxShadow: `0 ${14 + j * 4}px ${34 + j * 6}px ${c.color}33`, transform: `rotate(${rot}deg)`, display: 'flex', alignItems: 'center', gap: 30, padding: '0 40px', zIndex: j }}>
            <div style={{ width: 110, height: 110, borderRadius: 34, background: `${c.color}1c`, display: 'grid', placeItems: 'center', flex: 'none' }}><Icon name={nd.icon} size={72} color={c.color} /></div>
            <div>
              <div style={{ fontSize: 56, fontWeight: 800, color: brand.ink, letterSpacing: -1.2, lineHeight: 1.05 }}>{nd.label}</div>
              {nd.note && <div style={{ fontSize: 34, fontWeight: 500, color: `${brand.ink}b3`, marginTop: 8, lineHeight: 1.15 }}>{nd.note}</div>}
            </div>
          </div>
        );
      })}
    </>
  );
};

/** Layout 15: a morph. One shape becomes the next step: the word turns into the object, and the shape itself changes form. */
const Morph: React.FC<P> = ({ c, lt, brand }) => {
  const ns = c.nodes.slice(0, 4), n = ns.length;
  const win = 0.75;
  const idx = Math.min(n - 1, Math.max(0, Math.floor((lt - 0.9) / win)));
  const u = Math.min(1, Math.max(0, (lt - 0.9 - idx * win) / win));       // 0 to 1 inside the current step
  const word = interpolate(u, [0, 0.45, 0.75], [1, 1, 0], clamp);          // the word is on screen first
  const obj = interpolate(u, [0.35, 0.8], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  const radius = [50, 22, 36, 12][idx % 4]!, rot = idx * 12 + u * 12;
  const size = 330 + Math.sin(u * Math.PI) * 30;
  const nd = ns[idx]!;
  return (
    <>
      <div style={{ position: 'absolute', left: 500 - size / 2, top: 800 - size / 2 - 60, width: size, height: size, borderRadius: `${radius}%`, background: c.color, transform: `rotate(${rot}deg)`,
        boxShadow: `0 30px 80px ${c.color}55`, display: 'grid', placeItems: 'center' }}>
        <div style={{ transform: `rotate(${-rot}deg) scale(${obj})`, opacity: obj }}><Icon name={nd.icon} size={190} color="#fff" /></div>
        <div style={{ position: 'absolute', transform: `rotate(${-rot}deg) scale(${0.5 + 0.5 * word})`, opacity: word, fontSize: 64, fontWeight: 800, color: '#fff', letterSpacing: -1.5, textAlign: 'center', padding: '0 30px', lineHeight: 1.05 }}>{nd.label}</div>
      </div>
      <div style={{ position: 'absolute', left: 90, right: 90, top: 1090, textAlign: 'center', fontSize: 46, fontWeight: 600, color: `${brand.ink}c0`, lineHeight: 1.2, opacity: interpolate(u, [0.5, 0.9], [0, 1], clamp) }}>{nd.note ?? ''}</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1260, display: 'flex', justifyContent: 'center', gap: 16 }}>
        {ns.map((_, j) => <div key={j} style={{ width: j === idx ? 64 : 22, height: 22, borderRadius: 11, background: j <= idx ? c.color : `${c.color}33` }} />)}
      </div>
    </>
  );
};

export const RoomBody: React.FC<P> = (p) => {
  switch (p.c.layout) {
    case 'checklist': return <Checklist {...p} />;
    case 'flow': return <Flow {...p} />;
    case 'dashboard': return <Dashboard {...p} />;
    case 'chat': return <Chat {...p} />;
    case 'iso': return <Iso {...p} />;
    case 'timeline': return <Timeline {...p} />;
    case 'menu': return <Menu {...p} />;
    case 'quote': return <Quote {...p} />;
    case 'bento': return <Bento {...p} />;
    case 'orbit': return <Orbit {...p} />;
    case 'stack': return <Stack {...p} />;
    case 'morph': return <Morph {...p} />;
    case 'demo': return <Demo {...p} />;
    case 'versus': return <Versus {...p} />;
    case 'price': return <Price {...p} />;
    case 'chart': return p.c.chart && p.c.chart.length >= 2 ? <Chart {...p} /> : <Steps {...p} />;
    case 'stat': return p.c.stat ? <Stat {...p} /> : <Steps {...p} />;
    default: return <Steps {...p} />;
  }
};

/** The whole room: plate, coloured title bar, headline and body. Used on the reel's map and as the poster. No counters. */
/** The headline. One phrase can be lit with a marker sweep and set heavier, so the eye lands on it. */
const Headline: React.FC<{ c: CanvasChapter; lt: number }> = ({ c, lt }) => {
  const e = (c.emphasis ?? '').trim();
  const at = e ? c.line.toLowerCase().indexOf(e.toLowerCase()) : -1;
  if (at < 0) return <>{c.line}</>;
  const sweep = interpolate(lt, [0.9, 1.5], [0, 100], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <>
      <span style={{ fontWeight: 650 }}>{c.line.slice(0, at)}</span>
      <span style={{ fontWeight: 900, backgroundImage: `linear-gradient(transparent 56%, ${c.color}4d 56%, ${c.color}4d 92%, transparent 92%)`, backgroundRepeat: 'no-repeat', backgroundSize: `${sweep}% 100%`, display: 'inline-block', transform: `scale(${1 + 0.05 * Math.sin(Math.min(1, sweep / 100) * Math.PI)})`, transformOrigin: 'left center' }}>{c.line.slice(at, at + e.length)}</span>
      <span style={{ fontWeight: 650 }}>{c.line.slice(at + e.length)}</span>
    </>
  );
};

export const RoomCard: React.FC<P> = ({ c, lt, brand }) => {
  const look = brand.look ?? 'clean', dark = !!brand.dark;
  const glass = look === 'glass', metal = look === 'metal', neon = look === 'neon' || (look === 'switch' && dark);
  const plate = glass ? '#ffffff52' : dark ? '#0e1424' : metal ? '#fffaf0' : '#ffffff';
  const border = glass ? '#ffffffb3' : metal ? '#c9a24a' : c.color;
  const shadow = neon
    ? `0 0 0 2px ${c.color}, 0 0 50px ${c.color}99, 0 0 140px ${c.color}55`
    : `0 40px 120px ${brand.ink}1f, 0 70px 140px ${c.color}26`;
  const titleBg = metal ? 'linear-gradient(180deg, #f8e9ae 0%, #d9ae45 46%, #b98a1c 54%, #f1d684 100%)' : glass ? `linear-gradient(120deg, ${c.color}e6, ${c.color}b3)` : c.color;
  const titleInk = metal ? '#3b2a05' : '#fff';
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 90, background: plate, boxShadow: shadow, border: `${glass ? 4 : 6}px solid ${border}`,
        ...(glass ? { backdropFilter: 'blur(30px) saturate(1.5)' } : {}) }} />
      <div style={{ position: 'absolute', inset: 6, borderRadius: 84, pointerEvents: 'none',
        background: dark ? 'linear-gradient(140deg, #ffffff14 0%, #ffffff00 40%)' : glass ? 'linear-gradient(140deg, #ffffff99 0%, #ffffff00 45%, #ffffff22 100%)' : 'linear-gradient(140deg, #ffffff 0%, #ffffff00 38%, #00000008 100%)' }} />
      {metal && <div style={{ position: 'absolute', left: 0, top: 0, right: 0, height: 150, borderRadius: '84px 84px 0 0', pointerEvents: 'none', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: 0, bottom: 0, width: 160, left: `${interpolate(lt, [0.2, 2.4], [-20, 120], clamp)}%`, background: 'linear-gradient(100deg, #ffffff00, #ffffffaa, #ffffff00)', zIndex: 2 }} />
      </div>}
      <div style={{ position: 'absolute', left: 0, top: 0, right: 0, height: 150, borderRadius: '84px 84px 0 0', background: titleBg, display: 'flex', alignItems: 'center', padding: '0 70px', gap: 30 }}>
        <div style={{ width: 90, height: 90, borderRadius: 28, background: '#fff', display: 'grid', placeItems: 'center' }}><Icon name={c.icon} size={60} color={metal ? '#b98a1c' : c.color} /></div>
        <div style={{ fontSize: 84, fontWeight: 800, color: titleInk, letterSpacing: -2 }}>{c.title}</div>
      </div>
      <div style={{ position: 'absolute', left: 90, right: 90, top: 215, fontSize: 78, fontWeight: 800, lineHeight: 1.04, color: brand.ink, letterSpacing: -2.5,
        clipPath: `inset(0 ${(1 - interpolate(lt, [0.1, 0.75], [0, 1], clamp)) * 100}% 0 0)`, transform: `translateY(${interpolate(lt, [0.1, 0.6], [24, 0], clamp)}px)` }}><Headline c={c} lt={lt} /></div>
      {c.source ? <div style={{ position: 'absolute', right: 60, top: 160, padding: '4px 22px', borderRadius: 999, fontSize: 27, fontWeight: 700, letterSpacing: 0.3, color: dark ? '#cbd5e1' : '#475569', background: dark ? '#ffffff1a' : '#0f172a0f', border: `2px solid ${dark ? '#ffffff33' : '#0f172a1f'}`, opacity: interpolate(lt, [0.5, 0.9], [0, 1], clamp) }}>{c.source}</div> : null}
      <RoomBody c={c} lt={lt} brand={brand} />
    </>
  );
};
