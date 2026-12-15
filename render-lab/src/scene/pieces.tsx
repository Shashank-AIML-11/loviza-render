import { ICON_SVG } from "./icons";
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { Piece, Scene, SceneBrand } from "./types";
import { MONO, SANS, rgba } from "./theme";
import { BRAND_LOGOS } from "./brands";
import { springAt } from "../studio/motion";

// The bright look: white paper, a dotted grid, one clean font, dark ink. Each Piece is one picture for one spoken idea.
export const INK = "#0f172a";
export const SOFT = "#64748b";
export const LINE = "rgba(15,23,42,.09)";
const GREEN = "#16a34a";
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

const card = (extra: React.CSSProperties = {}): React.CSSProperties => ({
  background: "#fff", border: `2px solid ${LINE}`, borderRadius: 40, boxShadow: "0 28px 70px rgba(15,23,42,.10)", fontFamily: SANS, color: INK, ...extra,
});

/** Spring for one item of a piece, at an absolute reel second. */
function useAt(sec: number, soft = false): number {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return springAt(frame, fps, sec, soft ? { damping: 20, stiffness: 120, mass: 0.9 } : { damping: 13, stiffness: 190, mass: 0.7 });
}
const useSec = (): number => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};

/** When item i appears: the word that says it, else spread across the scene. */
export const itemTimes = (scene: Scene, n: number): number[] => {
  const given = scene.pieceAt ?? [];
  const span = Math.max(1, scene.end - scene.at - 1.3);
  const step = n > 1 ? Math.min(0.7, span / (n - 1)) : 0;
  return Array.from({ length: n }, (_, i) => (Number.isFinite(given[i]) ? (given[i] as number) : scene.at + 0.55 + i * step));
};

/** A brand's app-icon: a rounded square in its colour with the white logo. Unknown names become a letter chip. */
export const BrandChip: React.FC<{ brand: string; size: number; radius?: number }> = ({ brand, size, radius }) => {
  const b = BRAND_LOGOS[brand.toLowerCase()];
  const r = radius ?? size * 0.26;
  if (!b) {
    return <div style={{ width: size, height: size, borderRadius: r, background: INK, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: size * 0.5, flexShrink: 0 }}>{brand.slice(0, 1).toUpperCase()}</div>;
  }
  const isInsta = brand.toLowerCase() === "instagram";
  const yellow = /^#fff/i.test(b.c);
  const n = parseInt(b.c.slice(1), 16);
  const lum = 0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255);
  const bg = isInsta ? "linear-gradient(45deg,#feda75 0%,#fa7e1e 25%,#d62976 50%,#962fbf 75%,#4f5bd5 100%)" : lum < 40 ? "#111827" : b.c;
  return (
    <div style={{ width: size, height: size, borderRadius: r, background: bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: "0 8px 22px rgba(15,23,42,.14)" }}>
      <svg viewBox="0 0 24 24" width={size * 0.58} height={size * 0.58} fill={yellow ? "#111" : "#fff"}><path d={b.p} /></svg>
    </div>
  );
};
export const brandName = (k: string): string => BRAND_LOGOS[k.toLowerCase()]?.n ?? k;

const Tick: React.FC<{ p: number; size?: number }> = ({ p, size = 56 }) => (
  <div style={{ width: size, height: size, borderRadius: size, background: GREEN, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${clamp01(p) * (0.7 + 0.3 * clamp01(p))})`, opacity: clamp01(p * 2), flexShrink: 0 }}>
    <svg width={size * 0.58} height={size * 0.58} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
  </div>
);

const pop = (p: number, rise = 40): React.CSSProperties => ({ opacity: clamp01(p * 1.5), transform: `translateY(${(1 - p) * rise}px) scale(${0.86 + 0.14 * p})` });

// ---------------------------------------------------------------------------------------------------------------------

const Logos: React.FC<{ piece: Extract<Piece, { kind: "logos" }>; times: number[]; brand: SceneBrand }> = ({ piece, times, brand }) => {
  const cols = piece.brands.length <= 4 ? 2 : 3;
  const size = cols === 2 ? 250 : 220;
  const bigP = useAt(times[piece.brands.length] ?? times[times.length - 1] ?? 0, true);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 46 }}>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, ${size}px)`, gap: 34, justifyContent: "center" }}>
        {piece.brands.map((b, i) => <LogoCell key={i} brand={b} size={size} at={times[i] ?? 0} index={i} />)}
      </div>
      {piece.big ? <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 150, letterSpacing: -5, color: INK, lineHeight: 1, ...pop(bigP, 30) }}>{piece.big}</div> : null}
      {piece.caption ? <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 50, color: SOFT, marginTop: -20, ...pop(bigP, 20) }}>{piece.caption}</div> : null}
      <div style={{ display: "none" }}>{brand.name}</div>
    </div>
  );
};
const LogoCell: React.FC<{ brand: string; size: number; at: number; index: number }> = ({ brand, size, at, index }) => {
  const p = useAt(at);
  const t = useSec();
  return (
    <div style={{ ...card({ width: size, height: size, borderRadius: 52, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 14 }), ...pop(p, 50), transform: `translateY(${(1 - p) * 50 + Math.sin(t * 1.4 + index) * 4}px) scale(${0.8 + 0.2 * p}) rotate(${(1 - p) * (index % 2 ? 8 : -8)}deg)` }}>
      <BrandChip brand={brand} size={size * 0.52} />
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 34, color: INK }}>{brandName(brand)}</div>
    </div>
  );
};

const Accounts: React.FC<{ piece: Extract<Piece, { kind: "accounts" }>; times: number[] }> = ({ piece, times }) => (
  <div style={card({ width: 900, padding: "34px 40px", display: "flex", flexDirection: "column", gap: 6 })}>
    {piece.title ? <div style={{ fontWeight: 800, fontSize: 44, padding: "4px 0 18px", borderBottom: `2px solid ${LINE}`, marginBottom: 8 }}>{piece.title}</div> : null}
    {piece.items.map((it, i) => <AccountRow key={i} item={it} at={times[i] ?? 0} />)}
  </div>
);
const AccountRow: React.FC<{ item: { brand: string; name: string }; at: number }> = ({ item, at }) => {
  const p = useAt(at);
  const tick = useAt(at + 0.35);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 28, padding: "20px 0", ...pop(p, 30) }}>
      <BrandChip brand={item.brand} size={96} />
      <div style={{ flex: 1, fontWeight: 700, fontSize: 52, letterSpacing: -1 }}>{item.name}</div>
      <Tick p={tick} size={64} />
    </div>
  );
};

const Compose: React.FC<{ piece: Extract<Piece, { kind: "compose" }>; times: number[]; brand: SceneBrand }> = ({ piece, times, brand }) => {
  const t = useSec();
  const start = times[0] ?? 0;
  const typed = Math.floor(clamp01((t - start - 0.2) / Math.max(0.8, Math.min(2.4, piece.text.length * 0.045))) * piece.text.length);
  const base = useAt(start, true);
  const btnAt = times[piece.channels.length + 1] ?? start + 2.6;
  const btn = useAt(btnAt);
  const pulse = t > btnAt ? 1 + Math.sin((t - btnAt) * 6) * 0.025 : 1;
  return (
    <div style={{ ...card({ width: 920, padding: 44, display: "flex", flexDirection: "column", gap: 30 }), ...pop(base, 40) }}>
      <div style={{ fontWeight: 800, fontSize: 48 }}>{piece.title ?? "Create post"}</div>
      <div style={{ border: `2px solid ${LINE}`, borderRadius: 26, padding: "26px 30px", minHeight: 210, fontSize: 46, fontWeight: 500, lineHeight: 1.3, color: INK, background: "#f8fafc" }}>
        {piece.text.slice(0, typed)}
        <span style={{ opacity: Math.floor(t * 2.2) % 2 ? 0 : 1, color: brand.accent }}>|</span>
      </div>
      <div style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
        {piece.channels.map((c, i) => <ChannelPill key={i} brand={c} at={times[i + 1] ?? start + 1 + i * 0.4} />)}
      </div>
      <div style={{ alignSelf: "stretch", textAlign: "center", padding: "26px 0", borderRadius: 24, background: brand.primary, color: "#fff", fontWeight: 800, fontSize: 48, ...pop(btn, 20), transform: `scale(${(0.9 + 0.1 * btn) * pulse})` }}>{piece.button}</div>
    </div>
  );
};
const ChannelPill: React.FC<{ brand: string; at: number }> = ({ brand, at }) => {
  const p = useAt(at);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "10px 24px 10px 12px", borderRadius: 60, border: `2px solid ${LINE}`, background: "#fff", fontWeight: 700, fontSize: 36, ...pop(p, 20) }}>
      <BrandChip brand={brand} size={52} radius={16} />{brandName(brand)}
    </div>
  );
};

const Schedule: React.FC<{ piece: Extract<Piece, { kind: "schedule" }>; times: number[] }> = ({ piece, times }) => {
  const rows = piece.rows ?? Math.max(3, ...piece.posts.map((p) => p.row + 1));
  const base = useAt(times[0] ?? 0, true);
  const cw = (920 - 80) / piece.days.length;
  return (
    <div style={{ ...card({ width: 920, padding: "36px 40px" }), ...pop(base, 40) }}>
      <div style={{ fontWeight: 800, fontSize: 46, marginBottom: 22 }}>{piece.title ?? "This week"}</div>
      <div style={{ display: "flex" }}>
        {piece.days.map((d, i) => <div key={i} style={{ width: cw, textAlign: "center", fontWeight: 700, fontSize: 30, color: SOFT, paddingBottom: 14 }}>{d}</div>)}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${piece.days.length}, ${cw}px)`, gridTemplateRows: `repeat(${rows}, ${cw * 1.15}px)` }}>
        {Array.from({ length: rows * piece.days.length }, (_, k) => {
          const row = Math.floor(k / piece.days.length);
          const day = k % piece.days.length;
          const pi = piece.posts.findIndex((p) => p.day === day && p.row === row);
          return <div key={k} style={{ border: `1.5px solid ${LINE}`, display: "flex", alignItems: "center", justifyContent: "center", background: (row + day) % 2 ? "#f8fafc" : "#fff" }}>{pi >= 0 ? <SchedChip brand={piece.posts[pi]!.brand} at={times[pi + 1] ?? (times[0] ?? 0) + 0.6 + pi * 0.25} size={cw * 0.62} /> : null}</div>;
        })}
      </div>
    </div>
  );
};
const SchedChip: React.FC<{ brand: string; at: number; size: number }> = ({ brand, at, size }) => {
  const p = useAt(at);
  return <div style={{ ...pop(p, 14), transform: `scale(${p})` }}><BrandChip brand={brand} size={size} radius={size * 0.28} /></div>;
};

const Terminal: React.FC<{ piece: Extract<Piece, { kind: "terminal" }>; times: number[] }> = ({ piece, times }) => {
  const t = useSec();
  const base = useAt(Math.max(0, (times[0] ?? 0) - 0.45), true); // the window opens just before the first command, never sits empty
  const started = t >= (times[0] ?? 0);
  return (
    <div style={{ ...card({ width: 940, background: "#0b1220", border: "2px solid #1e293b", padding: 0, overflow: "hidden" }), ...pop(base, 40) }}>
      <div style={{ display: "flex", gap: 12, padding: "24px 30px", background: "#111a2e" }}>
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 24, height: 24, borderRadius: 24, background: c }} />)}
        <div style={{ marginLeft: 16, fontFamily: MONO, fontWeight: 600, fontSize: 28, color: "#64748b" }}>{piece.title ?? "terminal"}</div>
      </div>
      <div style={{ padding: "34px 38px", minHeight: 300, fontFamily: MONO, fontWeight: 600, fontSize: 40, lineHeight: 1.55, color: "#e2e8f0" }}>
        {!started ? <div style={{ color: "#f8fafc" }}><span style={{ color: "#4ade80" }}>$ </span><span style={{ opacity: Math.floor(t * 2.2) % 2 ? 0 : 1 }}>▌</span></div> : null}
        {piece.lines.map((ln, i) => {
          const at = times[i] ?? (times[0] ?? 0) + i * 0.9;
          const cmd = ln.startsWith("$");
          const n = cmd ? Math.floor(clamp01((t - at) / 0.9) * ln.length) : t >= at ? ln.length : 0;
          if (t < at) return null;
          const last = i === piece.lines.length - 1;
          return (
            <div key={i} style={{ color: cmd ? "#f8fafc" : ln.startsWith("✔") || /done|started|running|ready/i.test(ln) ? "#4ade80" : "#94a3b8", whiteSpace: "pre-wrap" }}>
              {cmd ? <span style={{ color: "#4ade80" }}>$ </span> : null}
              {(cmd ? ln.slice(1).trimStart() : ln).slice(0, cmd ? Math.max(0, n - 2) : n)}
              {last && cmd ? <span style={{ opacity: Math.floor(t * 2.2) % 2 ? 0 : 1 }}>▌</span> : null}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Flow: React.FC<{ piece: Extract<Piece, { kind: "flow" }>; times: number[]; brand: SceneBrand }> = ({ piece, times, brand }) => {
  const W = 960, H = 900, cx = W / 2, cy = H / 2, R = 340;
  const n = piece.nodes.length;
  const base = useAt(times[0] ?? 0, true);
  const pts = piece.nodes.map((_, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return { x: cx + Math.cos(a) * R * 1.0, y: cy + Math.sin(a) * R * 0.92 };
  });
  return (
    <div style={{ position: "relative", width: W, height: H, ...pop(base, 30) }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {pts.map((p, i) => <FlowLine key={i} x1={cx} y1={cy} x2={p.x} y2={p.y} at={times[i + 1] ?? 0} color={brand.primary} />)}
      </svg>
      <div style={{ position: "absolute", left: cx - 140, top: cy - 140, width: 280, height: 280, borderRadius: 70, background: "#fff", border: `3px solid ${rgba(brand.primary, 0.5)}`, boxShadow: `0 30px 80px ${rgba(brand.primary, 0.25)}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, fontFamily: SANS, fontWeight: 800, fontSize: 42, textAlign: "center", color: INK }}>
        {piece.centerBrand ? <BrandChip brand={piece.centerBrand} size={110} /> : null}
        {piece.center}
      </div>
      {piece.nodes.map((nd, i) => <FlowNode key={i} node={nd} x={pts[i]!.x} y={pts[i]!.y} at={times[i + 1] ?? 0} color={brand.primary} />)}
    </div>
  );
};
const FlowLine: React.FC<{ x1: number; y1: number; x2: number; y2: number; at: number; color: string }> = ({ x1, y1, x2, y2, at, color }) => {
  const p = clamp01(useAt(at, true));
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={5} strokeLinecap="round" strokeDasharray="2 14" />;
};
const FlowNode: React.FC<{ node: { label: string; brand?: string; icon?: string }; x: number; y: number; at: number; color: string }> = ({ node, x, y, at, color }) => {
  const p = useAt(at + 0.15);
  const svg = node.icon ? ICON_SVG[node.icon] : undefined;
  return (
    <div style={{ position: "absolute", left: x - 130, top: y - 90, width: 260, display: "flex", flexDirection: "column", alignItems: "center", gap: 12, ...pop(p, 20), transform: `scale(${p})` }}>
      {node.brand || !svg ? <BrandChip brand={node.brand ?? node.label} size={130} /> : (
        <div style={{ width: 130, height: 130, borderRadius: 34, background: rgba(color, 0.14), border: `3px solid ${rgba(color, 0.35)}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 22px rgba(15,23,42,.12)" }}>
          <svg viewBox="0 0 256 256" width={82} height={82} fill="currentColor" style={{ color }} dangerouslySetInnerHTML={{ __html: svg }} />
        </div>
      )}
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, lineHeight: 1.1, textAlign: "center", color: INK, background: "rgba(255,255,255,.92)", padding: "4px 14px", borderRadius: 14 }}>{node.label}</div>
    </div>
  );
};

const Profile: React.FC<{ piece: Extract<Piece, { kind: "profile" }>; times: number[]; brand: SceneBrand }> = ({ piece, times, brand }) => {
  const base = useAt(times[0] ?? 0, true);
  const clickAt = times[1] ?? (times[0] ?? 0) + 1.4;
  const done = useAt(clickAt);
  const flipped = useSec() >= clickAt;
  return (
    <div style={{ ...card({ width: 900, padding: "50px 46px", display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }), ...pop(base, 40) }}>
      <div style={{ position: "relative" }}>
        <div style={{ width: 210, height: 210, borderRadius: 210, background: `linear-gradient(135deg, ${brand.accent}, ${brand.primary})`, display: "flex", alignItems: "center", justifyContent: "center", color: brand.onAccent, fontWeight: 900, fontSize: 96 }}>{piece.name.slice(0, 1).toUpperCase()}</div>
        {piece.brand ? <div style={{ position: "absolute", right: -8, bottom: -8 }}><BrandChip brand={piece.brand} size={78} radius={24} /></div> : null}
      </div>
      <div style={{ fontWeight: 800, fontSize: 58, letterSpacing: -1 }}>{piece.name}</div>
      <div style={{ fontWeight: 600, fontSize: 38, color: SOFT, marginTop: -14 }}>{piece.handle}</div>
      <div style={{ display: "flex", gap: 64, margin: "10px 0" }}>
        {piece.stats.map((s, i) => <div key={i} style={{ textAlign: "center" }}><div style={{ fontWeight: 900, fontSize: 56 }}>{s.v}</div><div style={{ fontWeight: 600, fontSize: 32, color: SOFT }}>{s.k}</div></div>)}
      </div>
      <div style={{ alignSelf: "stretch", textAlign: "center", padding: "26px 0", borderRadius: 24, background: flipped ? "#eef2f7" : brand.primary, color: flipped ? INK : "#fff", fontWeight: 800, fontSize: 46, transform: `scale(${flipped ? 0.97 + 0.03 * done : 1})` }}>{flipped ? piece.done ?? "Following ✓" : piece.button}</div>
    </div>
  );
};

const Clips: React.FC<{ piece: Extract<Piece, { kind: "clips" }>; times: number[]; brand: SceneBrand }> = ({ piece, times, brand }) => {
  const base = useAt(times[0] ?? 0, true);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
      <div style={{ ...card({ width: 880, height: 330, position: "relative", overflow: "hidden", background: "#0f172a", border: "none" }), ...pop(base, 40) }}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 130, height: 130, borderRadius: 130, background: "rgba(255,255,255,.16)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="60" height="60" viewBox="0 0 24 24" fill="#fff"><path d="M8 5v14l11-7z" /></svg>
          </div>
        </div>
        <div style={{ position: "absolute", left: 30, bottom: 24, fontFamily: SANS, fontWeight: 700, fontSize: 38, color: "#fff" }}>{piece.source}</div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 10, background: "rgba(255,255,255,.2)" }}><div style={{ width: "62%", height: "100%", background: brand.accent }} /></div>
      </div>
      <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke={SOFT} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 4v15M6 13l6 6 6-6" /></svg>
      <div style={{ display: "flex", gap: 26 }}>
        {piece.clips.map((c, i) => <ClipCard key={i} title={c} at={times[i + 1] ?? 0} index={i} brand={brand} />)}
      </div>
    </div>
  );
};
const ClipCard: React.FC<{ title: string; at: number; index: number; brand: SceneBrand }> = ({ title, at, index, brand }) => {
  const p = useAt(at);
  return (
    <div style={{ ...card({ width: 270, height: 440, borderRadius: 34, padding: 22, display: "flex", flexDirection: "column", justifyContent: "flex-end", background: `linear-gradient(160deg, ${rgba(brand.accent, 0.45)}, ${rgba(brand.primary, 0.9)})`, border: "none" }), ...pop(p, 50), transform: `translateY(${(1 - p) * 50}px) scale(${0.8 + 0.2 * p}) rotate(${(index - 1) * 2 * p}deg)` }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 36, color: "#fff", lineHeight: 1.15 }}>{title}</div>
    </div>
  );
};

const Stat: React.FC<{ piece: Extract<Piece, { kind: "stat" }>; times: number[]; brand: SceneBrand }> = ({ piece, times, brand }) => {
  const p = useAt(times[0] ?? 0);
  const q = useAt((times[0] ?? 0) + 0.5, true);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20, textAlign: "center" }}>
      <div style={{ fontWeight: 900, fontSize: 250, letterSpacing: -10, lineHeight: 1, color: brand.primary, ...pop(p, 40) }}>{piece.value}</div>
      <div style={{ fontWeight: 800, fontSize: 64, color: INK, ...pop(q, 20) }}>{piece.label}</div>
      {piece.sub ? <div style={{ fontWeight: 600, fontSize: 46, color: SOFT, ...pop(q, 20) }}>{piece.sub}</div> : null}
    </div>
  );
};

/** A phone chat: a customer asks, the brand answers. The bubbles arrive one by one on the spoken words. */
const ChatThread: React.FC<{ piece: Extract<Piece, { kind: "chat" }>; times: number[]; brand: SceneBrand }> = ({ piece, times, brand }) => {
  const t = useSec();
  return (
    <div style={{ width: 600, borderRadius: 78, padding: 14, background: "linear-gradient(160deg,#3b3f48,#14161a)", boxShadow: "0 40px 90px rgba(15,23,42,.35)" }}>
      <div style={{ position: "relative", borderRadius: 66, background: "#f4f6f8", overflow: "hidden", height: 860, fontFamily: SANS, display: "flex", flexDirection: "column" }}>
        <div style={{ position: "absolute", top: 14, left: "50%", marginLeft: -60, width: 120, height: 30, borderRadius: 20, background: "#0b0c0f", zIndex: 2 }} />
        <div style={{ padding: "64px 30px 20px", background: "#fff", borderBottom: `2px solid ${LINE}`, display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 62, height: 62, borderRadius: 62, background: brand.primary, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30, fontWeight: 800 }}>{piece.name.slice(0, 1).toUpperCase()}</div>
          <div style={{ fontSize: 32, fontWeight: 800, color: INK }}>{piece.name}</div>
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 20, padding: "34px 26px", justifyContent: "flex-start" }}>
          {piece.messages.map((m, i) => {
            const q = clamp01((t - (times[i] ?? i * 1.2)) / 0.3);
            const me = m.from === "me";
            return (
              <div key={i} style={{ alignSelf: me ? "flex-end" : "flex-start", maxWidth: "82%", background: me ? brand.accent : "#fff", color: me ? brand.onAccent : INK, border: me ? "none" : `2px solid ${LINE}`, borderRadius: me ? "34px 34px 8px 34px" : "34px 34px 34px 8px", padding: "20px 28px", fontSize: 34, fontWeight: 600, lineHeight: 1.25, opacity: q, transform: `translateY(${(1 - q) * 26}px)` }}>{m.text}</div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/** A device around a picture: a phone (dark bezel, notch) or a browser window (three dots, address bar). */
const DeviceFrame: React.FC<{ device: "phone" | "browser"; url?: string; children: React.ReactNode }> = ({ device, url, children }) => {
  if (device === "phone") {
    return (
      <div style={{ width: 600, borderRadius: 78, padding: 14, background: "linear-gradient(160deg,#3b3f48,#14161a)", boxShadow: "0 40px 90px rgba(15,23,42,.35)" }}>
        <div style={{ position: "relative", borderRadius: 66, background: "#fff", overflow: "hidden", height: 860, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ position: "absolute", top: 14, left: "50%", marginLeft: -60, width: 120, height: 30, borderRadius: 20, background: "#0b0c0f", zIndex: 2 }} />
          <div style={{ transform: "scale(0.6)", display: "flex", flexShrink: 0 }}>{children}</div>
        </div>
      </div>
    );
  }
  return (
    <div style={{ width: 960, borderRadius: 30, background: "#fff", border: `2px solid ${LINE}`, boxShadow: "0 36px 90px rgba(15,23,42,.18)", overflow: "hidden", fontFamily: SANS }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 22px", background: "#eef1f5", borderBottom: `2px solid ${LINE}` }}>
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => <span key={c} style={{ width: 16, height: 16, borderRadius: 16, background: c }} />)}
        <div style={{ flex: 1, marginLeft: 14, background: "#fff", borderRadius: 14, padding: "8px 18px", fontSize: 22, fontWeight: 600, color: SOFT, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{url ?? ""}</div>
      </div>
      <div style={{ height: 760, display: "flex", alignItems: "center", justifyContent: "center", background: "#fafbfc" }}>
        <div style={{ transform: "scale(0.82)", display: "flex", flexShrink: 0 }}>{children}</div>
      </div>
    </div>
  );
};

/** Premium editorial composition for service-led brands: oversized type, layered light and restrained motion. */
const Editorial: React.FC<{ piece: Extract<Piece, { kind: "editorial" }>; brand: SceneBrand; at: number }> = ({ piece, brand, at }) => {
  const t = useSec();
  const p = useAt(at, true);
  const accent = brand.accent || "#16a6a0";
  const enter = clamp01(p);
  const motif = piece.motif;
  const mood = piece.mood ?? "clinical";
  const layout = piece.layout ?? "left";
  const dark = mood === "luxury" || mood === "cinematic" || mood === "bold";
  const background = mood === "luxury" ? "linear-gradient(135deg,#10131b,#25212a 54%,#171923)" : mood === "cinematic" ? "linear-gradient(135deg,#071827,#12334a 52%,#101a2b)" : mood === "bold" ? "linear-gradient(135deg,#111827,#252b38)" : mood === "warm" ? "linear-gradient(135deg,#fff8ed,#f8e8d7 55%,#fffaf4)" : "linear-gradient(135deg,#fff,#edf5f5 56%,#f8fbff)";
  const ink = dark ? "#f8fafc" : INK;
  const align = layout === "center" ? "center" : layout === "right" ? "flex-end" : "flex-start";
  const textAlign = layout === "center" ? "center" as const : layout === "right" ? "right" as const : "left" as const;
  return (
    <div style={{ width: 850, height: 610, position: "relative", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", borderRadius: 42, background, boxShadow: "0 38px 100px rgba(15,23,42,.15)", border: "1px solid rgba(255,255,255,.9)", transform: `translateY(${(1-enter)*36}px) scale(${0.94+enter*.06})`, opacity: enter }}>
      <div style={{ position: "absolute", width: 560, height: 560, borderRadius: "50%", right: -160, top: -190, background: `radial-gradient(circle, ${rgba(accent,.28)} 0%, ${rgba(accent,.10)} 42%, transparent 72%)`, filter: "blur(3px)" }} />
      <div style={{ position: "absolute", width: 420, height: 420, borderRadius: "50%", left: -180, bottom: -230, border: `2px solid ${rgba(accent,.28)}`, boxShadow: `0 0 0 34px ${rgba(accent,.05)}, 0 0 0 70px ${rgba(accent,.035)}`, transform: `rotate(${t*5}deg)` }} />
      {motif === "orbit" ? <div style={{ position: "absolute", right: 95, top: 90, width: 210, height: 210, border: `2px solid ${rgba(accent,.35)}`, borderRadius: "50%", transform: `rotate(${t*18}deg)` }}><div style={{ position: "absolute", width: 24, height: 24, borderRadius: "50%", background: accent, top: 18, left: 28, boxShadow: `0 0 34px ${rgba(accent,.65)}` }} /></div> : null}
      {motif === "ribbon" ? <div style={{ position: "absolute", right: 0, top: 80, width: 300, height: 120, borderTop: `12px solid ${rgba(accent,.25)}`, borderRadius: "50%", transform: `rotate(-24deg) translateX(${Math.sin(t*1.5)*10}px)` }} /> : null}
      {motif === "layers" ? <div style={{ position: "absolute", right: 92, bottom: 92, width: 190, height: 190, borderRadius: 36, border: `2px solid ${rgba(accent,.28)}`, boxShadow: `18px -18px 0 -2px rgba(255,255,255,.7), 18px -18px 0 0 ${rgba(accent,.22)}, 36px -36px 0 -2px rgba(255,255,255,.7), 36px -36px 0 0 ${rgba(accent,.14)}`, transform: `rotate(-8deg) translateY(${Math.sin(t*1.2)*5}px)` }} /> : null}
      {motif === "spotlight" ? <div style={{ position: "absolute", right: 70, top: 65, width: 250, height: 250, borderRadius: "50%", background: `radial-gradient(circle, ${rgba(accent,.18)}, transparent 70%)` }} /> : null}
      <div style={{ position: "relative", zIndex: 2, width: "78%", margin: layout === "center" ? "0 auto" : layout === "right" ? "0 0 0 auto" : "0 auto 0 0", paddingLeft: layout === "left" ? 76 : 0, paddingRight: layout === "right" ? 76 : 0, display: "flex", flexDirection: "column", alignItems: align, gap: 22 }}>
        {piece.kicker ? <div style={{ fontFamily: MONO, fontSize: 19, fontWeight: 800, letterSpacing: 3, color: accent, opacity: clamp01((t-at-.12)*3), textAlign }}>{piece.kicker.toUpperCase()}</div> : null}
        <div style={{ fontFamily: SANS, fontSize: 76, lineHeight: .98, letterSpacing: -3.5, fontWeight: 900, color: ink, maxWidth: 650, wordBreak: "normal", textAlign }}>{piece.headline}</div>
        <div style={{ width: 110, height: 8, borderRadius: 8, background: accent, transform: `scaleX(${clamp01((t-at-.25)*2)})`, transformOrigin: layout === "right" ? "right" : layout === "center" ? "center" : "left" }} />
      </div>
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: dark ? "linear-gradient(110deg, transparent 30%, rgba(255,255,255,.16) 48%, transparent 62%)" : "linear-gradient(110deg, transparent 30%, rgba(255,255,255,.62) 48%, transparent 62%)", transform: `translateX(${((t-at)%3.8)/3.8*120-120}%)`, mixBlendMode: "screen" }} />
    </div>
  );
};

/** The picture of one bright scene. */
export const PieceView: React.FC<{ scene: Scene; brand: SceneBrand }> = ({ scene, brand }) => {
  const t = useSec();
  const pc = scene.piece;
  if (!pc) return null;
  const count = (() => {
    switch (pc.kind) {
      case "logos": return pc.brands.length + 1;
      case "accounts": return pc.items.length;
      case "compose": return pc.channels.length + 2;
      case "schedule": return pc.posts.length + 1;
      case "terminal": return pc.lines.length;
      case "flow": return pc.nodes.length + 1;
      case "profile": return 2;
      case "clips": return pc.clips.length + 1;
      case "stat": return 1;
      case "chat": return pc.messages.length;
      case "editorial": return 2;
    }
  })();
  const times = itemTimes(scene, count);
  const out = clamp01((t - (scene.end - 0.35)) / 0.3);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 430, height: 760, display: "flex", alignItems: "center", justifyContent: "center", opacity: 1 - out, filter: `blur(${out * 10}px)`, transform: `scale(${1 - out * 0.04})` }}>
      <div style={{ transform: `scale(${pc.kind === "logos" || pc.kind === "accounts" || pc.kind === "profile" ? 0.92 : pc.kind === "flow" ? 0.8 : 0.84})`, display: "flex" }}>
      {(() => {
        const body = (
          <>
      {pc.kind === "logos" ? <Logos piece={pc} times={times} brand={brand} /> : null}
      {pc.kind === "accounts" ? <Accounts piece={pc} times={times} /> : null}
      {pc.kind === "compose" ? <Compose piece={pc} times={times} brand={brand} /> : null}
      {pc.kind === "schedule" ? <Schedule piece={pc} times={times} /> : null}
      {pc.kind === "terminal" ? <Terminal piece={pc} times={times} /> : null}
      {pc.kind === "flow" ? <Flow piece={pc} times={times} brand={brand} /> : null}
      {pc.kind === "profile" ? <Profile piece={pc} times={times} brand={brand} /> : null}
      {pc.kind === "clips" ? <Clips piece={pc} times={times} brand={brand} /> : null}
      {pc.kind === "chat" ? <ChatThread piece={pc} times={times} brand={brand} /> : null}
      {pc.kind === "stat" ? <Stat piece={pc} times={times} brand={brand} /> : null}
      {pc.kind === "editorial" ? <Editorial piece={pc} brand={brand} at={times[0] ?? scene.at + 0.5} /> : null}
          </>
        );
        return scene.frame ? <DeviceFrame device={scene.frame.device} url={scene.frame.url}>{body}</DeviceFrame> : body;
      })()}
      </div>
    </div>
  );
};
