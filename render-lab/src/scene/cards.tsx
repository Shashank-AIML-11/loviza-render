import React from "react";
import { Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { SceneBrand, SceneCard } from "./types";
import { MONO, SANS, rgba, type Pal } from "./theme";
import { springAt } from "../studio/motion";

export interface CP {
  card: SceneCard;
  /** Second this card appears. */
  at: number;
  brand: SceneBrand;
  pal: Pal;
  dark: boolean;
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const RED = "#ff4d4d";

/** Spring for the i-th inner item of a card (items follow the card in, one after another). */
function useItem(at: number, i: number, step = 0.42): number {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return springAt(frame, fps, at + 0.45 + i * step, { damping: 15, stiffness: 170, mass: 0.7 });
}
const useSec = (): number => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};

const Check: React.FC<{ c: string; s?: number }> = ({ c, s = 26 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
);
const Lock: React.FC<{ c: string; s?: number }> = ({ c, s = 18 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 018 0v3" /></svg>
);
const Avatar: React.FC<{ size: number; seed: string; ring?: string }> = ({ size, seed, ring }) => {
  const hue = [...seed].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
  return (
    <div style={{ width: size, height: size, borderRadius: size, flexShrink: 0, background: `linear-gradient(135deg, hsl(${hue},62%,62%), hsl(${(hue + 40) % 360},58%,38%))`, border: ring ? `3px solid ${ring}` : "none", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: size * 0.42 }}>
      {seed.slice(0, 1).toUpperCase()}
    </div>
  );
};

const shell = (pal: Pal, dark: boolean, extra: React.CSSProperties = {}): React.CSSProperties => ({
  background: pal.card,
  border: `2px solid ${pal.edge}`,
  borderRadius: 36,
  boxShadow: dark ? "0 24px 60px rgba(0,0,0,.35)" : "0 24px 60px rgba(15,23,42,.14)",
  fontFamily: SANS,
  color: pal.cardText,
  ...extra,
});

/** Lime rate card with a rising line. */
const Rate: React.FC<CP & { card: Extract<SceneCard, { kind: "rate" }> }> = ({ card, at, brand }) => {
  const p = useItem(at, 0, 0);
  const line = useItem(at, 1, 0.3);
  const pts = [[0, 62], [26, 56], [52, 48], [80, 50], [110, 34], [140, 26], [176, 8]];
  const path = pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ");
  return (
    <div style={{ width: 470, borderRadius: 44, padding: "30px 34px 30px", background: brand.accent, color: brand.onAccent, fontFamily: SANS, boxShadow: "0 26px 60px rgba(0,0,0,.28), inset 0 2px 0 rgba(255,255,255,.35)" }}>
      <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: 2, opacity: 0.8 }}>{card.label.toUpperCase()}</div>
      <div style={{ display: "flex", alignItems: "baseline", marginTop: 4 }}>
        <span style={{ fontSize: 120, fontWeight: 900, letterSpacing: -5, lineHeight: 1 }}>{card.value}</span>
        {card.unit ? <span style={{ fontSize: 36, fontWeight: 700, marginLeft: 8, opacity: 0.8 }}>{card.unit}</span> : null}
      </div>
      <svg width="100%" viewBox="0 0 180 70" style={{ marginTop: 8, overflow: "visible" }}>
        <path d={path} fill="none" stroke={brand.onAccent} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - clamp01(line)} />
        <path d={`${path} L176 70 L0 70 Z`} fill={rgba(brand.onAccent, 0.12)} opacity={clamp01(line)} />
      </svg>
      {card.delta ? (
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, marginTop: 10, background: brand.onAccent, color: brand.accent, borderRadius: 14, padding: "6px 16px", fontSize: 24, fontWeight: 800, opacity: clamp01(p), transform: `scale(${0.8 + 0.2 * p})` }}>
          <span style={{ fontSize: 18 }}>▲</span>{card.delta}
        </div>
      ) : null}
    </div>
  );
};

/** Dark invoice card with an image, rows and a rubber stamp. */
const Invoice: React.FC<CP & { card: Extract<SceneCard, { kind: "invoice" }> }> = ({ card, at, brand }) => {
  const stamp = useItem(at, card.rows.length + 1, 0.4);
  const total = useItem(at, card.rows.length, 0.4);
  return (
    <div style={{ width: 520, borderRadius: 40, background: "linear-gradient(160deg,#20232a,#101216)", border: "2px solid rgba(255,255,255,.14)", padding: 24, fontFamily: SANS, color: "#f3f4f6", boxShadow: "0 30px 70px rgba(0,0,0,.45)", position: "relative" }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 19, fontWeight: 800, letterSpacing: 2, opacity: 0.7, marginBottom: 14 }}><span>{card.title.toUpperCase()}</span><span>{card.badge ?? ""}</span></div>
      <div style={{ height: 250, borderRadius: 24, overflow: "hidden", background: `linear-gradient(135deg, ${rgba(brand.accent, 0.55)}, ${rgba(brand.primary, 0.9)})`, position: "relative" }}>
        {card.imageUrl ? <Img src={card.imageUrl} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : null}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0) 50%, rgba(0,0,0,.5))" }} />
      </div>
      <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 8 }}>
        {card.rows.map((r, i) => {
          const q = useItem(at, i, 0.4);
          return (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: 24, fontWeight: 600, opacity: clamp01(q), transform: `translateX(${(1 - q) * -30}px)`, borderBottom: "1px solid rgba(255,255,255,.12)", paddingBottom: 8 }}>
              <span style={{ opacity: 0.72 }}>{r.k}</span><span style={{ fontWeight: 800 }}>{r.v}</span>
            </div>
          );
        })}
      </div>
      {card.total ? (
        <div style={{ marginTop: 14, display: "flex", justifyContent: "space-between", alignItems: "baseline", opacity: clamp01(total) }}>
          <span style={{ fontSize: 20, fontWeight: 800, letterSpacing: 2, opacity: 0.7 }}>{(card.totalLabel ?? "TOTAL").toUpperCase()}</span>
          <span style={{ fontSize: 46, fontWeight: 900, color: RED, letterSpacing: -1 }}>{card.total}</span>
        </div>
      ) : null}
      {card.stamp ? (
        <div style={{ position: "absolute", right: -18, top: 214, transform: `rotate(-14deg) scale(${1.6 - 0.6 * stamp})`, opacity: clamp01(stamp), border: `4px solid ${RED}`, color: RED, background: "rgba(16,18,22,.92)", borderRadius: 12, padding: "6px 18px", fontSize: 32, fontWeight: 900, letterSpacing: 2 }}>{card.stamp.toUpperCase()}</div>
      ) : null}
    </div>
  );
};

/** A phone with a chat that types itself. */
const Chat: React.FC<CP & { card: Extract<SceneCard, { kind: "chat" }> }> = ({ card, at, brand }) => {
  const t = useSec();
  const last = at + 0.5 + (card.messages.length - 1) * 0.9;
  const typing = t > last + 0.6 && Math.floor(t * 3) % 3 !== 3;
  return (
    <div style={{ width: 470, borderRadius: 62, padding: 12, background: "linear-gradient(160deg,#4b4f58,#1a1c21)", boxShadow: "0 36px 80px rgba(0,0,0,.5)" }}>
      <div style={{ borderRadius: 52, background: "#0c0d10", padding: "26px 22px 26px", minHeight: 560, fontFamily: SANS, color: "#f3f4f6", display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, paddingBottom: 16, borderBottom: "1px solid rgba(255,255,255,.1)" }}>
          <Avatar size={56} seed={card.name} />
          <div><div style={{ fontSize: 24, fontWeight: 800 }}>{card.name}</div><div style={{ fontSize: 18, color: brand.accent, fontWeight: 600 }}>● {card.status ?? "Active now"}</div></div>
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 14, paddingTop: 20 }}>
          {card.messages.map((m, i) => {
            const q = springAt(Math.round(t * 30), 30, at + 0.5 + i * 0.9, { damping: 14, stiffness: 200, mass: 0.6 });
            const me = m.from === "me";
            return (
              <div key={i} style={{ alignSelf: me ? "flex-end" : "flex-start", maxWidth: "84%", background: me ? brand.accent : "#23262d", color: me ? brand.onAccent : "#f3f4f6", borderRadius: me ? "26px 26px 6px 26px" : "26px 26px 26px 6px", padding: "14px 20px", fontSize: 24, fontWeight: 600, lineHeight: 1.25, opacity: clamp01(q), transform: `translateY(${(1 - q) * 24}px) scale(${0.92 + 0.08 * q})` }}>{m.text}</div>
            );
          })}
          {typing ? <div style={{ alignSelf: "flex-start", background: "#23262d", borderRadius: 24, padding: "14px 20px", display: "flex", gap: 7 }}>{[0, 1, 2].map((d) => <span key={d} style={{ width: 11, height: 11, borderRadius: 11, background: "#9ca3af", opacity: 0.4 + 0.6 * Math.abs(Math.sin(t * 6 + d)) }} />)}</div> : null}
        </div>
        {card.foot ? <div style={{ marginTop: 14, fontSize: 18, fontWeight: 800, letterSpacing: 1.5, color: RED, textAlign: "center" }}>{card.foot.toUpperCase()}</div> : null}
      </div>
    </div>
  );
};

/** A grid of locked panels and a progress bar that fills. */
const Panels: React.FC<CP & { card: Extract<SceneCard, { kind: "panels" }> }> = ({ card, at, brand, pal, dark }) => {
  const fill = useItem(at, card.panels.length, 0.35);
  return (
    <div style={{ width: 620, fontFamily: SANS }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 20 }}>
        {card.panels.map((pn, i) => {
          const q = useItem(at, i, 0.3);
          return (
            <div key={i} style={{ ...shell(pal, dark, { width: 300, minHeight: 190, borderRadius: 30, padding: 20 }), opacity: clamp01(q), transform: `translateY(${(1 - q) * 28}px) scale(${0.94 + 0.06 * q})` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 21, fontWeight: 800 }}>
                <span>{pn.title}</span>
                {pn.locked !== false ? <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 13, fontWeight: 800, letterSpacing: 1, color: RED, background: "rgba(255,77,77,.14)", borderRadius: 8, padding: "3px 8px" }}><Lock c={RED} s={13} /> LOCKED</span> : null}
              </div>
              <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 8 }}>
                {pn.lines.map((l, k) => <div key={k} style={{ fontSize: 19, fontWeight: 600, color: pal.cardMuted, background: dark ? "rgba(255,255,255,.06)" : "rgba(15,23,42,.05)", borderRadius: 10, padding: "6px 12px", fontFamily: k === 0 ? MONO : SANS }}>{l}</div>)}
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ ...shell(pal, dark, { marginTop: 22, borderRadius: 24, padding: "16px 22px" }) }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 16, fontWeight: 800, letterSpacing: 1.8, color: pal.cardMuted }}><span>{card.progressLabel.toUpperCase()}</span><span style={{ color: RED }}>{Math.round(card.progress * clamp01(fill))} / {card.total}</span></div>
        <div style={{ marginTop: 10, height: 10, borderRadius: 10, background: dark ? "rgba(255,255,255,.1)" : "rgba(15,23,42,.1)", overflow: "hidden" }}><div style={{ width: `${Math.max(3, (card.progress / card.total) * 100 * clamp01(fill))}%`, height: "100%", background: card.progress / card.total > 0.5 ? brand.accent : RED, borderRadius: 10 }} /></div>
      </div>
    </div>
  );
};

/** An option picker whose highlight settles on the chosen row. */
const Select: React.FC<CP & { card: Extract<SceneCard, { kind: "select" }> }> = ({ card, at }) => {
  const t = useSec();
  const settle = clamp01((t - (at + 0.5)) / 1.2);
  const pos = interpolate(settle, [0, 1], [0, card.pick], { extrapolateRight: "clamp" });
  return (
    <div style={{ width: 520, borderRadius: 34, background: "linear-gradient(160deg,#25282e,#15171b)", border: "2px solid rgba(255,255,255,.12)", padding: "22px 24px 26px", fontFamily: SANS, color: "#f3f4f6", boxShadow: "0 30px 70px rgba(0,0,0,.42)" }}>
      <div style={{ fontSize: 17, fontWeight: 800, letterSpacing: 2, opacity: 0.65, marginBottom: 14 }}>{card.header.toUpperCase()}</div>
      <div style={{ position: "relative" }}>
        <div style={{ position: "absolute", left: -6, right: -6, top: pos * 86 - 4, height: 78, borderRadius: 18, border: `3px solid ${settle > 0.9 ? RED : "rgba(255,255,255,.4)"}`, background: settle > 0.9 ? "rgba(255,77,77,.14)" : "rgba(255,255,255,.06)" }} />
        {card.options.map((o, i) => (
          <div key={i} style={{ height: 86, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 18px", fontSize: 30, fontWeight: 900, letterSpacing: 0.5, position: "relative" }}>
            <span>{o.label.toUpperCase()}</span><span style={{ fontSize: 17, fontWeight: 600, opacity: 0.5 }}>{o.note}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

/** An inbox list scanned by a moving line; flagged rows turn red. */
const Scan: React.FC<CP & { card: Extract<SceneCard, { kind: "scan" }> }> = ({ card, at, brand, pal, dark }) => {
  const t = useSec();
  const rowH = 118;
  const sweep = clamp01((t - (at + 0.4)) / (0.7 * card.rows.length));
  const y = sweep * rowH * card.rows.length;
  return (
    <div style={{ ...shell(pal, dark, { width: 640, padding: "22px 22px 26px", position: "relative", overflow: "hidden" }) }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 16, fontWeight: 800, letterSpacing: 2, color: pal.cardMuted, marginBottom: 14 }}><span>{card.header.toUpperCase()}</span><span style={{ color: RED }}>⚑ {card.rows.filter((r) => r.flag).length} found</span></div>
      <div style={{ position: "relative" }}>
        {card.rows.map((r, i) => {
          const hit = y > (i + 0.5) * rowH;
          return (
            <div key={i} style={{ height: rowH - 14, marginBottom: 14, borderRadius: 22, background: hit && r.flag ? "rgba(255,77,77,.12)" : dark ? "rgba(255,255,255,.06)" : "rgba(15,23,42,.05)", border: `2px solid ${hit && r.flag ? "rgba(255,77,77,.5)" : "transparent"}`, display: "flex", alignItems: "center", gap: 16, padding: "0 20px", position: "relative" }}>
              <Avatar size={52} seed={r.text} />
              <div style={{ fontSize: 26, fontWeight: 600, flex: 1, lineHeight: 1.2, textDecoration: hit && r.flag ? "line-through" : "none", textDecorationColor: RED, textDecorationThickness: 4 }}>{r.text}</div>
              {r.flag ? <div style={{ fontSize: 15, fontWeight: 900, letterSpacing: 1, color: "#fff", background: RED, borderRadius: 9, padding: "5px 10px", opacity: hit ? 1 : 0, transform: `scale(${hit ? 1 : 0.6})` }}>⚑ {r.flag.toUpperCase()}</div> : null}
            </div>
          );
        })}
        <div style={{ position: "absolute", left: -10, right: -10, top: y - 4, height: 5, background: brand.accent, boxShadow: `0 0 24px 6px ${rgba(brand.accent, 0.55)}`, opacity: sweep > 0 && sweep < 1 ? 1 : 0 }} />
      </div>
    </div>
  );
};

/** A tracker: big time number and little bars. */
const Tracker: React.FC<CP & { card: Extract<SceneCard, { kind: "tracker" }> }> = ({ card, at, brand }) => {
  const q = useItem(at, 0, 0);
  const bars = card.bars ?? [0.4, 0.55, 0.9, 0.5, 0.7];
  return (
    <div style={{ width: 500, borderRadius: 38, background: "linear-gradient(160deg,#26292f,#121418)", border: "2px solid rgba(255,255,255,.12)", padding: 24, fontFamily: SANS, color: "#f3f4f6", boxShadow: "0 30px 70px rgba(0,0,0,.45)" }}>
      <div style={{ fontSize: 17, fontWeight: 800, letterSpacing: 2, opacity: 0.65 }}>{card.title.toUpperCase()}</div>
      <div style={{ marginTop: 14, height: 200, borderRadius: 22, background: `linear-gradient(135deg, ${rgba(brand.primary, 0.95)}, ${rgba(brand.accent, 0.5)})`, display: "flex", alignItems: "flex-end", padding: 16 }}>
        {card.line ? <div style={{ fontSize: 26, fontWeight: 800 }}>{card.line}</div> : null}
      </div>
      <div style={{ marginTop: 16, fontSize: 17, fontWeight: 800, letterSpacing: 1.6, opacity: 0.6 }}>{(card.sub ?? "ACTUAL").toUpperCase()}</div>
      <div style={{ fontSize: 86, fontWeight: 900, letterSpacing: -3, lineHeight: 1.05, color: card.tag ? RED : "#f3f4f6", opacity: clamp01(q) }}>{card.big}</div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 70, marginTop: 8 }}>
        {bars.map((b, i) => {
          const p = useItem(at, i, 0.15);
          return <div key={i} style={{ flex: 1, height: 70 * b * clamp01(p), borderRadius: 7, background: i === bars.indexOf(Math.max(...bars)) ? RED : "rgba(255,255,255,.22)" }} />;
        })}
      </div>
      {card.tag ? <div style={{ marginTop: 12, display: "inline-block", fontSize: 18, fontWeight: 900, color: RED, background: "rgba(255,77,77,.14)", borderRadius: 10, padding: "4px 12px" }}>{card.tag}</div> : null}
    </div>
  );
};

/** Stacked file names that cascade in; the last one is the "final" in red. */
const Files: React.FC<CP & { card: Extract<SceneCard, { kind: "files" }> }> = ({ card, at }) => {
  return (
    <div style={{ width: 560, fontFamily: SANS, position: "relative", height: card.names.length * 74 + 30 }}>
      {card.names.map((n, i) => {
        const q = useItem(at, i, 0.25);
        const last = i === card.names.length - 1;
        return (
          <div key={i} style={{ position: "absolute", left: i * 14, top: i * 66, right: (card.names.length - 1 - i) * 14, height: 64, borderRadius: 18, background: last ? RED : "#f3f4f6", color: last ? "#fff" : "#111", display: "flex", alignItems: "center", gap: 12, padding: "0 20px", fontSize: 24, fontWeight: 800, boxShadow: "0 12px 30px rgba(0,0,0,.28)", opacity: clamp01(q), transform: `translateY(${(1 - q) * -40}px)`, fontFamily: MONO }}>
            <span style={{ width: 26, height: 30, borderRadius: 6, background: last ? "#fff" : "#9ca3af", display: "inline-block" }} />{n}
          </div>
        );
      })}
    </div>
  );
};

/** "Ideal client" card with a score ring and ticks. */
const Fit: React.FC<CP & { card: Extract<SceneCard, { kind: "fit" }> }> = ({ card, at, brand }) => {
  const ring = useItem(at, 0, 0);
  const R = 34;
  return (
    <div style={{ width: 460, borderRadius: 36, background: "linear-gradient(160deg,#2a2d33,#14161a)", border: "2px solid rgba(255,255,255,.14)", padding: 24, fontFamily: SANS, color: "#f3f4f6", boxShadow: "0 30px 70px rgba(0,0,0,.45)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <Avatar size={72} seed={card.title} />
        <div style={{ flex: 1 }}><div style={{ fontSize: 15, fontWeight: 800, letterSpacing: 2, opacity: 0.6 }}>{card.title.toUpperCase()}</div><div style={{ fontSize: 32, fontWeight: 900 }}>{card.verdict}</div></div>
        <svg width="84" height="84" viewBox="0 0 84 84"><circle cx="42" cy="42" r={R} fill="none" stroke="rgba(255,255,255,.14)" strokeWidth="7" /><circle cx="42" cy="42" r={R} fill="none" stroke={brand.accent} strokeWidth="7" strokeLinecap="round" strokeDasharray={2 * Math.PI * R} strokeDashoffset={2 * Math.PI * R * (1 - 0.96 * clamp01(ring))} transform="rotate(-90 42 42)" /><text x="42" y="50" textAnchor="middle" fill="#f3f4f6" fontSize="22" fontWeight="800" fontFamily="Inter, sans-serif">{card.score}</text></svg>
      </div>
      <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 12 }}>
        {card.items.map((it, i) => {
          const q = useItem(at, i + 1, 0.4);
          return <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 25, fontWeight: 600, opacity: clamp01(q), transform: `translateX(${(1 - q) * 20}px)` }}><Check c={brand.accent} />{it}</div>;
        })}
      </div>
    </div>
  );
};

const Pill: React.FC<CP & { card: Extract<SceneCard, { kind: "pill" }> }> = ({ card, brand }) => {
  const tone = card.tone ?? "danger";
  const bg = tone === "danger" ? "rgba(255,77,77,.16)" : tone === "accent" ? brand.accent : "#111318";
  const fg = tone === "danger" ? RED : tone === "accent" ? brand.onAccent : "#f3f4f6";
  return <div style={{ border: `3px solid ${tone === "danger" ? RED : "transparent"}`, background: bg, color: fg, borderRadius: 999, padding: "10px 28px", fontFamily: SANS, fontWeight: 800, fontSize: 30, boxShadow: "0 12px 30px rgba(0,0,0,.25)" }}>{card.text}</div>;
};

/** Countdown item: a card for the current item, and a row of boxes for all items (done ones ticked). */
const Rank: React.FC<CP & { card: Extract<SceneCard, { kind: "rank" }> }> = ({ card, at, brand, pal, dark }) => {
  const head = useItem(at, 0, 0);
  const n = card.total;
  const gap = 10;
  const box = (640 - gap * (n - 1)) / n;
  return (
    <div style={{ width: 640, fontFamily: SANS }}>
      <div style={{ ...shell(pal, dark, { padding: "26px 28px 24px" }), opacity: clamp01(head), transform: `translateY(${(1 - head) * 24}px)` }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
          <div style={{ fontSize: card.name.length > 16 ? 46 : 58, fontWeight: 900, letterSpacing: -1.5, lineHeight: 1.05 }}>{card.name}</div>
          {card.tag ? <div style={{ flexShrink: 0, fontSize: 18, fontWeight: 900, letterSpacing: 1, color: brand.onAccent, background: brand.accent, borderRadius: 999, padding: "6px 14px" }}>{card.tag.toUpperCase()}</div> : null}
        </div>
        <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 12 }}>
          {card.lines.map((l, i) => {
            const q = useItem(at, i + 1, 0.55);
            return <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 28, fontWeight: 600, opacity: clamp01(q), transform: `translateX(${(1 - q) * 22}px)` }}><Check c={brand.accent === "#ffffff" ? pal.cardText : dark ? brand.accent : "#16a34a"} />{l}</div>;
          })}
        </div>
      </div>
      <div style={{ marginTop: 22, display: "flex", gap }}>
        {Array.from({ length: n }).map((_, i) => {
          const done = i < card.index - 1;
          const cur = i === card.index - 1;
          const full = card.names[i] ?? "";
          const first = full.split(" ")[0] ?? "";
          const nm = full.length <= 9 ? full : first.length >= 3 && first.length <= 9 ? first : full.slice(0, 9);
          return (
            <div key={i} style={{ width: box, height: 118, borderRadius: 18, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4, background: done ? brand.accent : dark ? "rgba(255,255,255,.07)" : "#ffffff", border: `3px solid ${cur ? pal.cardText : done ? brand.accent : pal.edge}`, color: done ? brand.onAccent : pal.cardText, opacity: done || cur ? 1 : 0.45 }}>
              {done ? <Check c={brand.onAccent} s={34} /> : <div style={{ fontSize: 40, fontWeight: 900 }}>{i + 1}</div>}
              <div style={{ fontSize: 14, fontWeight: 700, opacity: 0.8 }}>{nm}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** Old way / myth above, new way / fact below. */
const Versus: React.FC<CP & { card: Extract<SceneCard, { kind: "versus" }> }> = ({ card, at, brand, pal, dark }) => {
  const a = useItem(at, 0, 0);
  const b = useItem(at, 3, 0.5);
  const Panel: React.FC<{ label: string; lines: string[]; bad: boolean; p: number; base: number }> = ({ label, lines, bad, p, base }) => (
    <div style={{ ...shell(pal, dark, { padding: "22px 26px 24px", border: `3px solid ${bad ? "rgba(255,77,77,.55)" : brand.accent}` }), opacity: clamp01(p), transform: `translateY(${(1 - p) * 30}px)` }}>
      <div style={{ display: "inline-block", fontSize: 18, fontWeight: 900, letterSpacing: 2, color: bad ? "#fff" : brand.onAccent, background: bad ? RED : brand.accent, borderRadius: 999, padding: "5px 14px" }}>{label.toUpperCase()}</div>
      <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 10 }}>
        {lines.map((l, i) => {
          const q = useItem(at, base + i, 0.4);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 30, fontWeight: 650, lineHeight: 1.2, opacity: clamp01(q) * (bad ? 0.8 : 1), textDecoration: bad ? "line-through" : "none", textDecorationColor: RED, textDecorationThickness: 4, transform: `translateX(${(1 - q) * 20}px)` }}>
              {bad ? <span style={{ color: RED, fontWeight: 900 }}>✕</span> : <Check c={dark ? brand.accent : "#16a34a"} />}{l}
            </div>
          );
        })}
      </div>
    </div>
  );
  return (
    <div style={{ width: 680, fontFamily: SANS, display: "flex", flexDirection: "column", gap: 22 }}>
      <Panel label={card.leftLabel} lines={card.leftLines} bad p={a} base={1} />
      <Panel label={card.rightLabel} lines={card.rightLines} bad={false} p={b} base={4} />
    </div>
  );
};

/** A stepper: earlier steps ticked, the active one lit, later ones dim. */
const Steps: React.FC<CP & { card: Extract<SceneCard, { kind: "steps" }> }> = ({ card, at, brand, pal, dark }) => (
  <div style={{ width: 640, fontFamily: SANS, display: "flex", flexDirection: "column", gap: 14 }}>
    {card.steps.map((s, i) => {
      const q = useItem(at, i, 0.28);
      const done = i < card.active;
      const cur = i === card.active;
      return (
        <div key={i} style={{ ...shell(pal, dark, { padding: "16px 20px", display: "flex", alignItems: "center", gap: 18, border: `3px solid ${cur ? brand.accent : pal.edge}`, background: cur ? rgba(brand.accent, dark ? 0.16 : 0.22) : pal.card }), opacity: clamp01(q) * (done || cur ? 1 : 0.5), transform: `translateX(${(1 - q) * 26}px)` }}>
          <div style={{ width: 56, height: 56, borderRadius: 56, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: done || cur ? brand.accent : "transparent", border: `3px solid ${done || cur ? brand.accent : pal.edge}`, color: brand.onAccent, fontSize: 26, fontWeight: 900 }}>
            {done ? <Check c={brand.onAccent} s={30} /> : <span style={{ color: cur ? brand.onAccent : pal.cardText }}>{i + 1}</span>}
          </div>
          <div style={{ fontSize: 31, fontWeight: 700, lineHeight: 1.15 }}>{s}</div>
        </div>
      );
    })}
  </div>
);

/** A ticked list. */
const Checks: React.FC<CP & { card: Extract<SceneCard, { kind: "checks" }> }> = ({ card, at, brand, pal, dark }) => {
  const head = useItem(at, 0, 0);
  return (
    <div style={{ ...shell(pal, dark, { width: 660, padding: "26px 30px 28px" }), opacity: clamp01(head), transform: `translateY(${(1 - head) * 24}px)` }}>
      {card.title ? <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: 2, color: pal.cardMuted, marginBottom: 14 }}>{card.title.toUpperCase()}</div> : null}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {card.items.map((it, i) => {
          const q = useItem(at, i + 1, 0.5);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 32, fontWeight: 650, lineHeight: 1.15, opacity: clamp01(q), transform: `translateX(${(1 - q) * 22}px)` }}>
              <div style={{ width: 46, height: 46, borderRadius: 46, flexShrink: 0, background: brand.accent, display: "flex", alignItems: "center", justifyContent: "center" }}><Check c={brand.onAccent} s={28} /></div>{it}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const CardBody: React.FC<CP> = (p) => {
  const c = p.card;
  switch (c.kind) {
    case "rate": return <Rate {...p} card={c} />;
    case "invoice": return <Invoice {...p} card={c} />;
    case "chat": return <Chat {...p} card={c} />;
    case "panels": return <Panels {...p} card={c} />;
    case "select": return <Select {...p} card={c} />;
    case "scan": return <Scan {...p} card={c} />;
    case "tracker": return <Tracker {...p} card={c} />;
    case "files": return <Files {...p} card={c} />;
    case "fit": return <Fit {...p} card={c} />;
    case "pill": return <Pill {...p} card={c} />;
    case "rank": return <Rank {...p} card={c} />;
    case "versus": return <Versus {...p} card={c} />;
    case "steps": return <Steps {...p} card={c} />;
    case "checks": return <Checks {...p} card={c} />;
  }
};
