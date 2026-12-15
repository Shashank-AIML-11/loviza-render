import React from "react";
import { Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { BoardBrand, Card } from "./types";
import { ChannelTile, Icon, channelLabel } from "./icons";

export const FONT = "'Inter','Noto Sans Devanagari','Segoe UI',Arial,sans-serif";
export const CARD_W = 940;
export const CARD_H = 980;

const INK = "#0f172a";
const MUTED = "#64748b";

/** 0 -> 1 spring that starts at second `at`. */
function useReveal(at: number, config = { damping: 14, stiffness: 170, mass: 0.7 }): number {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!Number.isFinite(at)) return 0;
  return spring({ frame: frame - Math.round(at * fps), fps, config });
}
/** Second an inner item appears: its own time, else spread after the card arrives. */
const itemAt = (card: { at: number; times?: number[] }, i: number) => card.times?.[i] ?? card.at + 0.5 + i * 0.55;

const Header: React.FC<{ title: string; index: number; total: number }> = ({ title, index, total }) => (
  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 34 }}>
    <div style={{ fontSize: 54, fontWeight: 900, color: INK, letterSpacing: -1.2, lineHeight: 1.05 }}>{title}</div>
    <div style={{ fontSize: 26, fontWeight: 700, color: "#94a3b8" }}>{String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}</div>
  </div>
);

const Tick: React.FC<{ at: number; brand: BoardBrand; size?: number }> = ({ at, brand, size = 62 }) => {
  const p = useReveal(at, { damping: 11, stiffness: 220, mass: 0.6 });
  return (
    <div style={{ width: size, height: size, borderRadius: size * 0.3, background: p > 0.05 ? brand.accent : "#e2e8f0", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${0.8 + 0.2 * Math.min(1, p)})` }}>
      <div style={{ opacity: Math.min(1, p * 1.4), transform: `scale(${Math.min(1, p)})` }}><Icon name="check" size={size * 0.62} color={brand.onAccent} stroke={3.4} /></div>
    </div>
  );
};

const Checklist: React.FC<{ c: Extract<Card, { kind: "checklist" }>; brand: BoardBrand }> = ({ c, brand }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
    {c.items.slice(0, 6).map((it, i) => {
      const at = itemAt(c, i);
      const p = useReveal(at);
      return (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 22, padding: "20px 26px", borderRadius: 24, background: p > 0.05 ? "#fff" : "#f1f5f9", border: `3px solid ${p > 0.05 ? brand.accent : "#e2e8f0"}`, boxShadow: p > 0.05 ? "0 10px 26px rgba(15,23,42,.10)" : "none", transform: `scale(${1 + 0.02 * Math.min(1, p)})` }}>
          <div style={{ width: 58, height: 58, borderRadius: 18, background: brand.primary, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
            {it.icon ? <Icon name={it.icon} size={34} color="#fff" /> : <span style={{ fontSize: 30, fontWeight: 900 }}>{i + 1}</span>}
          </div>
          <div style={{ flex: 1, fontSize: 40, fontWeight: 800, color: p > 0.05 ? INK : MUTED, lineHeight: 1.12 }}>{it.text}</div>
          <Tick at={at} brand={brand} />
        </div>
      );
    })}
  </div>
);

const Bars: React.FC<{ c: Extract<Card, { kind: "bars" }>; brand: BoardBrand }> = ({ c, brand }) => {
  const bars = c.bars.slice(0, 7);
  const max = Math.max(...bars.map((b) => b.value), 1);
  const H = 520;
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 22, height: H + 120, paddingTop: 60 }}>
      {bars.map((b, i) => {
        const p = useReveal(itemAt(c, i), { damping: 16, stiffness: 120, mass: 0.9 });
        const h = Math.max(24, (b.value / max) * H) * Math.min(1, p);
        const last = i === bars.length - 1;
        return (
          <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", height: "100%" }}>
            <div style={{ fontSize: 34, fontWeight: 900, color: INK, marginBottom: 10, opacity: Math.min(1, p * 1.5) }}>{b.display ?? b.value}</div>
            <div style={{ width: "100%", height: h, borderRadius: 16, background: last ? brand.accent : brand.primary, opacity: last ? 1 : 0.85 }} />
            <div style={{ fontSize: 26, fontWeight: 700, color: MUTED, marginTop: 14, textAlign: "center" }}>{b.label}</div>
          </div>
        );
      })}
    </div>
  );
};

const Week: React.FC<{ c: Extract<Card, { kind: "week" }>; brand: BoardBrand }> = ({ c, brand }) => {
  const days = c.days ?? ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
  return (
    <div>
      <div style={{ display: "flex", gap: 14, marginTop: 20 }}>
        {days.slice(0, 7).map((d, i) => (
          <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, padding: "26px 0", borderRadius: 24, background: "#f8fafc", border: "3px solid #e2e8f0" }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: MUTED, letterSpacing: 1 }}>{d}</div>
            <Tick at={itemAt(c, i)} brand={brand} size={70} />
          </div>
        ))}
      </div>
      {c.note ? <div style={{ marginTop: 56, textAlign: "center", fontSize: 44, fontWeight: 800, color: INK }}>{c.note}</div> : null}
    </div>
  );
};

const Channels: React.FC<{ c: Extract<Card, { kind: "channels" }> }> = ({ c }) => {
  const list = c.channels.slice(0, 6);
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "56px 60px", marginTop: 0 }}>
      {list.map((n, i) => {
        const p = useReveal(itemAt(c, i), { damping: 11, stiffness: 190, mass: 0.7 });
        return (
          <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - Math.min(1, p)) * 40}px) scale(${0.7 + 0.3 * Math.min(1.05, p)})` }}>
            <ChannelTile name={n} size={230} />
            <div style={{ fontSize: 30, fontWeight: 800, color: INK }}>{channelLabel(n)}</div>
          </div>
        );
      })}
    </div>
  );
};

const Stats: React.FC<{ c: Extract<Card, { kind: "stats" }>; brand: BoardBrand }> = ({ c, brand }) => {
  const list = c.stats.slice(0, 3);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22, marginTop: 10 }}>
      {list.map((s, i) => {
        const p = useReveal(itemAt(c, i));
        const m = s.value.match(/^([^\d]*)(\d[\d,]*)(.*)$/);
        const shown = m ? `${m[1]}${Math.round(Number(m[2]!.replace(/,/g, "")) * Math.min(1, p)).toLocaleString("en-IN")}${m[3]}` : s.value;
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 30, padding: "26px 36px", borderRadius: 30, background: i % 2 ? "#fff" : brand.primary, border: `3px solid ${i % 2 ? brand.primary : brand.primary}`, opacity: Math.min(1, p * 1.5), transform: `translateX(${(1 - Math.min(1, p)) * -60}px)` }}>
            <div style={{ fontSize: 110, fontWeight: 900, letterSpacing: -3, color: i % 2 ? brand.primary : "#fff", lineHeight: 1, minWidth: 380 }}>{shown}</div>
            <div style={{ fontSize: 38, fontWeight: 800, color: i % 2 ? INK : "rgba(255,255,255,.9)", lineHeight: 1.15 }}>{s.label}</div>
          </div>
        );
      })}
    </div>
  );
};

const Flow: React.FC<{ c: Extract<Card, { kind: "flow" }>; brand: BoardBrand }> = ({ c, brand }) => {
  const steps = c.steps.slice(0, 5);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "stretch", gap: 0, marginTop: 4 }}>
      {steps.map((s, i) => {
        const p = useReveal(itemAt(c, i));
        const last = i === steps.length - 1;
        return (
          <div key={i} style={{ display: "flex", gap: 28, alignItems: "stretch", opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - Math.min(1, p)) * 30}px)` }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div style={{ width: 96, height: 96, borderRadius: 48, background: i === steps.length - 1 ? brand.accent : brand.primary, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
                <Icon name={s.icon ?? "check"} size={46} color={i === steps.length - 1 ? brand.onAccent : "#fff"} />
              </div>
              {!last ? <div style={{ width: 6, flex: 1, minHeight: 36, background: `linear-gradient(${brand.primary},${brand.accent})`, borderRadius: 4 }} /> : null}
            </div>
            <div style={{ fontSize: 44, fontWeight: 800, color: INK, lineHeight: 1.12, alignSelf: "center", paddingBottom: last ? 0 : 30 }}>{s.text}</div>
          </div>
        );
      })}
    </div>
  );
};

const Keypoint: React.FC<{ c: Extract<Card, { kind: "keypoint" }>; brand: BoardBrand }> = ({ c, brand }) => {
  const p = useReveal(c.at + 0.2);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 44, height: 700, textAlign: "center" }}>
      {c.imageUrl ? (
        <Img src={c.imageUrl} style={{ width: 460, height: 360, objectFit: "contain", transform: `scale(${0.8 + 0.2 * Math.min(1.05, p)})` }} />
      ) : (
      <div style={{ width: 240, height: 240, borderRadius: 70, background: brand.primary, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${0.7 + 0.3 * Math.min(1.05, p)}) rotate(${(1 - Math.min(1, p)) * -8}deg)`, boxShadow: `18px 18px 0 ${brand.accent}` }}>
        <Icon name={c.icon ?? "sparkles"} size={130} color="#fff" stroke={2} />
      </div>
      )}
      <div style={{ fontSize: 70, fontWeight: 900, color: INK, lineHeight: 1.08, letterSpacing: -1.5, maxWidth: 800, opacity: Math.min(1, p * 1.6) }}>{c.text}</div>
    </div>
  );
};

const PhotoCard: React.FC<{ c: Extract<Card, { kind: "photo" }>; brand: BoardBrand }> = ({ c, brand }) => {
  const p = useReveal(c.at + 0.1, { damping: 18, stiffness: 100, mass: 1 });
  return (
    <div style={{ position: "relative", height: 760, borderRadius: 30, overflow: "hidden", background: "#e2e8f0" }}>
      <Img src={c.imageUrl} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.12 - 0.12 * Math.min(1, p)})` }} />
      {c.caption ? <div style={{ position: "absolute", left: 28, bottom: 28, background: brand.accent, color: brand.onAccent, fontSize: 40, fontWeight: 900, padding: "14px 30px", borderRadius: 99 }}>{c.caption}</div> : null}
    </div>
  );
};

const TitleCard: React.FC<{ c: Extract<Card, { kind: "title" }>; brand: BoardBrand }> = ({ c, brand }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: 760, gap: 36, textAlign: "center" }}>
    {c.imageUrl ? <Img src={c.imageUrl} style={{ width: 520, height: 400, objectFit: "contain" }} /> : null}
    {brand.logoUrl ? <Img src={brand.logoUrl} style={{ maxHeight: c.imageUrl ? 90 : 150, maxWidth: 520, objectFit: "contain" }} /> : null}
    <div style={{ fontSize: c.imageUrl ? 72 : 84, fontWeight: 900, color: INK, lineHeight: 1.05, letterSpacing: -2.2 }}>{c.title}</div>
    {c.sub ? <div style={{ fontSize: 40, fontWeight: 700, color: MUTED, lineHeight: 1.2 }}>{c.sub}</div> : null}
  </div>
);

const CtaCard: React.FC<{ c: Extract<Card, { kind: "cta" }>; brand: BoardBrand }> = ({ c, brand }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps - c.at;
  const kw = c.keyword ?? "";
  const typed = kw.slice(0, Math.max(0, Math.floor((t - 0.5) * 9)));
  const sent = t > 0.5 + kw.length / 9 + 0.4;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: 760, gap: 34, textAlign: "center" }}>
      {c.imageUrl ? <Img src={c.imageUrl} style={{ width: 440, height: 300, objectFit: "contain" }} /> : brand.logoUrl ? <Img src={brand.logoUrl} style={{ maxHeight: 120, maxWidth: 440, objectFit: "contain" }} /> : null}
      <div style={{ fontSize: 66, fontWeight: 900, color: INK, lineHeight: 1.06, letterSpacing: -1.6 }}>{c.title}</div>
      {kw ? (
        <div style={{ width: 780, background: "#fff", border: "3px solid #e2e8f0", borderRadius: 30, padding: "24px 28px", boxShadow: "0 14px 34px rgba(15,23,42,.10)" }}>
          <div style={{ textAlign: "left", fontSize: 30, fontWeight: 800, color: INK, marginBottom: 14 }}>Comments</div>
          <div style={{ display: "flex", alignItems: "center", gap: 18, background: "#f1f5f9", borderRadius: 22, padding: "16px 22px" }}>
            <div style={{ flex: 1, textAlign: "left", fontSize: 44, fontWeight: 800, color: typed ? INK : "#94a3b8", letterSpacing: 1 }}>{typed || "Add a comment"}{!sent && Math.floor(t * 2) % 2 === 0 ? "|" : ""}</div>
            <div style={{ background: sent ? "#16a34a" : brand.accent, color: sent ? "#fff" : brand.onAccent, fontWeight: 900, fontSize: 32, padding: "14px 34px", borderRadius: 16 }}>{sent ? "Sent" : "Post"}</div>
          </div>
        </div>
      ) : null}
      {c.sub ? <div style={{ fontSize: 38, fontWeight: 700, color: MUTED }}>{c.sub}</div> : null}
    </div>
  );
};

export const CardBody: React.FC<{ card: Card; brand: BoardBrand; index: number; total: number }> = ({ card, brand, index, total }) => {
  const bare = card.kind === "title" || card.kind === "cta" || card.kind === "keypoint" || card.kind === "photo";
  return (
    <div style={{ width: CARD_W, height: CARD_H, boxSizing: "border-box", padding: 52, borderRadius: 54, background: "#ffffff", border: "4px solid #dbe2ea", boxShadow: "0 30px 80px rgba(15,23,42,.14)", fontFamily: FONT, overflow: "hidden", display: "flex", flexDirection: "column" }}>
      {!bare || card.kind === "keypoint" || card.kind === "photo" ? <Header title={card.title} index={index} total={total} /> : null}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
      {card.kind === "title" ? <TitleCard c={card} brand={brand} /> : null}
      {card.kind === "checklist" ? <Checklist c={card} brand={brand} /> : null}
      {card.kind === "bars" ? <Bars c={card} brand={brand} /> : null}
      {card.kind === "week" ? <Week c={card} brand={brand} /> : null}
      {card.kind === "channels" ? <Channels c={card} /> : null}
      {card.kind === "stats" ? <Stats c={card} brand={brand} /> : null}
      {card.kind === "flow" ? <Flow c={card} brand={brand} /> : null}
      {card.kind === "keypoint" ? <Keypoint c={card} brand={brand} /> : null}
      {card.kind === "photo" ? <PhotoCard c={card} brand={brand} /> : null}
      {card.kind === "cta" ? <CtaCard c={card} brand={brand} /> : null}
      </div>
    </div>
  );
};

export { interpolate };
