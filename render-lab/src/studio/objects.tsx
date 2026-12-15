import React from "react";
import { Img } from "remotion";
import type { BoardBrand, Card } from "../board/types";
import { ChannelTile, Icon, channelLabel } from "../board/icons";
import { FONT, MONO, rgba, type LookDef } from "./theme";
import { countText, itemAt, rand, span01, splitNumber, typed, useSpring, useT } from "./motion";

export type OP = { card: Card; brand: BoardBrand; look: LookDef; accent: string; onAccent: string };

/** When the price scene strikes the old figure and shows the new one (seconds after the scene starts). */
export const PRICE_STRIKE = 0.9;
export const PRICE_NEW = 1.55;

/** The card's own rows of text (items, steps, labels), in order. */
export function rowsOf(card: Card): Array<{ text: string; icon?: string }> {
  const sc = card.scene;
  if (sc && "lines" in sc && sc.lines?.length) return (sc.type === "search" ? sc.lines.slice(1) : sc.lines).map((text) => ({ text }));
  if (card.kind === "checklist") return card.items.map((x) => ({ text: x.text, icon: x.icon }));
  if (card.kind === "flow") return card.steps.map((x) => ({ text: x.text, icon: x.icon }));
  if (card.kind === "stats") return card.stats.map((x) => ({ text: `${x.value} ${x.label}` }));
  if (card.kind === "channels") return card.channels.map((x) => ({ text: channelLabel(x) }));
  return [];
}

const panel = (L: LookDef): React.CSSProperties => {
  const paper = L.text.startsWith("#0");
  // frosted glass on the dark looks: blurred backdrop, a lit top edge and a faint diagonal sheen
  return paper
    ? { background: L.panel, border: `2px solid ${L.edge}`, borderRadius: 40, boxShadow: "0 24px 60px rgba(15,23,42,.16)" }
    : { background: `linear-gradient(145deg, rgba(255,255,255,.10), rgba(255,255,255,.02) 55%), ${L.panel}`, backdropFilter: "blur(26px) saturate(140%)", WebkitBackdropFilter: "blur(26px) saturate(140%)", border: `2px solid ${L.edge}`, borderRadius: 40, boxShadow: "0 30px 80px rgba(0,0,0,.45), inset 0 2px 0 rgba(255,255,255,.20)" };
};
const W = 960;

const Tick: React.FC<{ at: number; color: string; onColor: string; size?: number }> = ({ at, color, onColor, size = 64 }) => {
  const p = useSpring(at, { damping: 10, stiffness: 240, mass: 0.6 });
  return (
    <div style={{ width: size, height: size, borderRadius: size, background: p > 0.04 ? color : "rgba(255,255,255,.10)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${0.75 + 0.25 * Math.min(1.1, p)})`, boxShadow: p > 0.04 ? `0 0 ${24 * Math.min(1, p)}px ${rgba(color, 0.7)}` : "none" }}>
      <div style={{ opacity: Math.min(1, p * 1.5), transform: `scale(${Math.min(1, p)})` }}><Icon name="check" size={size * 0.6} color={onColor} stroke={3.6} /></div>
    </div>
  );
};

const Window: React.FC<React.PropsWithChildren<{ look: LookDef; title?: React.ReactNode; mono?: boolean; height?: number }>> = ({ look, title, children, height }) => (
  <div style={{ ...panel(look), width: W, height, overflow: "hidden" }}>
    <div style={{ height: 74, display: "flex", alignItems: "center", gap: 14, padding: "0 30px", borderBottom: `2px solid ${look.edge}`, background: "rgba(255,255,255,.04)" }}>
      {["#ff5f57", "#febc2e", "#28c840"].map((c) => <span key={c} style={{ width: 20, height: 20, borderRadius: 20, background: c }} />)}
      <div style={{ flex: 1, textAlign: "center", marginRight: 94, fontSize: 28, fontWeight: 700, color: look.muted, fontFamily: FONT, overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }}>{title}</div>
    </div>
    {children}
  </div>
);

/** A command window: each item is typed after a prompt, then confirmed with a tick. */
export const Terminal: React.FC<OP> = ({ card, brand, look, accent }) => {
  const t = useT();
  const rows = rowsOf(card).slice(0, 5);
  const CPS = 30;
  const starts: number[] = [];
  rows.forEach((r, k) => {
    const prevEnd = k ? starts[k - 1]! + rows[k - 1]!.text.length / CPS + 0.25 : 0;
    starts.push(Math.max(itemAt(card, k), prevEnd));
  });
  const activeRow = rows.reduce((a, _, k) => (t >= starts[k]! ? k : a), -1);
  const blink = Math.floor(t * 2.6) % 2 === 0;
  return (
    <Window look={look} title={`${brand.name}  ·  terminal`}>
      <div style={{ padding: "40px 40px 44px", fontFamily: MONO, display: "flex", flexDirection: "column", gap: 40, minHeight: 740 }}>
        {rows.map((r, k) => {
          if (t < starts[k]! - 0.05) return null;
          const txt = typed(r.text, t, starts[k]!, CPS);
          const done = txt.length >= r.text.length;
          return (
            <div key={k} style={{ display: "flex", alignItems: "flex-start", gap: 22, fontSize: 46, lineHeight: 1.25, color: look.text, fontWeight: 600 }}>
              <span style={{ color: accent, fontWeight: 800 }}>›</span>
              <span style={{ flex: 1 }}>
                {txt}
                {k === activeRow && !done && blink ? <span style={{ display: "inline-block", width: 20, height: 40, background: accent, marginLeft: 4, verticalAlign: "-6px" }} /> : null}
              </span>
              {done ? <span style={{ color: look.good, fontWeight: 800 }}>✓</span> : null}
            </div>
          );
        })}
        {rows.length && t >= starts[rows.length - 1]! + rows[rows.length - 1]!.text.length / CPS + 0.2 ? (
          <div style={{ fontSize: 34, color: look.good, fontWeight: 700 }}>all done<span style={{ opacity: blink ? 1 : 0 }}> ▍</span></div>
        ) : null}
      </div>
    </Window>
  );
};

/** A browser window: the card's title sits in the address bar, each item appears as a result row with a tick. */
export const Browser: React.FC<OP> = ({ card, brand, look, accent, onAccent }) => {
  const t = useT();
  const rows = rowsOf(card).slice(0, 5);
  const scan = span01(t, card.at + 0.2, itemAt(card, Math.max(0, rows.length - 1)) + 0.4);
  return (
    <Window look={look} title={<span>🔒  {brand.name.toLowerCase().replace(/[^a-z0-9]+/g, "")}.com</span>}>
      <div style={{ padding: "30px 36px 44px", minHeight: 740 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "18px 26px", borderRadius: 24, background: "rgba(255,255,255,.07)", border: `2px solid ${look.edge}`, marginBottom: 14 }}>
          <Icon name="search" size={36} color={look.muted} />
          <div style={{ fontSize: 34, fontWeight: 700, color: look.text, fontFamily: FONT }}>{card.title}</div>
        </div>
        <div style={{ height: 8, borderRadius: 8, background: "rgba(255,255,255,.08)", marginBottom: 28, overflow: "hidden" }}>
          <div style={{ width: `${scan * 100}%`, height: "100%", background: `linear-gradient(90deg, ${accent}, #fff)`, borderRadius: 8 }} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {rows.map((r, k) => {
            const p = useSpring(itemAt(card, k));
            return (
              <div key={k} style={{ display: "flex", alignItems: "center", gap: 22, padding: "22px 26px", borderRadius: 26, background: "rgba(255,255,255,.06)", borderLeft: `10px solid ${accent}`, opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - Math.min(1, p)) * 36}px)` }}>
                <div style={{ flex: 1, fontSize: 40, fontWeight: 800, color: look.text, lineHeight: 1.15, fontFamily: FONT }}>{r.text}</div>
                <Tick at={itemAt(card, k) + 0.12} color={look.good} onColor="#052e1c" size={58} />
              </div>
            );
          })}
        </div>
      </div>
    </Window>
  );
};

/** A search bar that types the card's title, with the items arriving as results. */
export const Search: React.FC<OP> = ({ card, look, accent, onAccent }) => {
  const t = useT();
  const rows = rowsOf(card).slice(0, 4);
  const query = card.scene && "lines" in card.scene && card.scene.type === "search" && card.scene.lines?.[0] ? card.scene.lines[0] : card.title;
  const q = typed(query, t, card.at + 0.35, 24);
  const blink = Math.floor(t * 2.6) % 2 === 0;
  return (
    <div style={{ width: W }}>
      <div style={{ ...panel(look), borderRadius: 99, display: "flex", alignItems: "center", gap: 26, padding: "30px 40px", marginBottom: 38 }}>
        <Icon name="search" size={52} color={accent} />
        <div style={{ flex: 1, fontSize: 44, fontWeight: 700, color: look.text, fontFamily: FONT, whiteSpace: "nowrap", overflow: "hidden" }}>
          {q}
          {q.length < query.length ? <span style={{ opacity: blink ? 1 : 0, color: accent }}>|</span> : null}
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        {rows.map((r, k) => {
          const p = useSpring(itemAt(card, k) + 0.1);
          return (
            <div key={k} style={{ ...panel(look), borderRadius: 32, padding: "28px 34px", display: "flex", alignItems: "center", gap: 26, opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - Math.min(1, p)) * 50}px) scale(${0.96 + 0.04 * Math.min(1, p)})` }}>
              <div style={{ width: 74, height: 74, borderRadius: 22, background: accent, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon name={r.icon ?? "check"} size={42} color={onAccent} />
              </div>
              <div style={{ flex: 1, fontSize: 42, fontWeight: 800, color: look.text, lineHeight: 1.15, fontFamily: FONT }}>{r.text}</div>
              <span style={{ fontSize: 32, color: look.good, fontWeight: 800 }}>★ {k === 0 ? "Top" : ""}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** Chat bubbles: the first row comes from the other side, the rest are answers, each after a typing indicator. */
export const Chat: React.FC<OP> = ({ card, brand, look, accent, onAccent }) => {
  const t = useT();
  const rows = rowsOf(card).slice(0, 4);
  return (
    <div style={{ ...panel(look), width: W, overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "26px 34px", borderBottom: `2px solid ${look.edge}`, background: "rgba(255,255,255,.04)" }}>
        <div style={{ width: 76, height: 76, borderRadius: 76, background: accent, color: onAccent, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 38, fontWeight: 900 }}>{brand.name.slice(0, 1).toUpperCase()}</div>
        <div>
          <div style={{ fontSize: 36, fontWeight: 800, color: look.text, fontFamily: FONT }}>{brand.name}</div>
          <div style={{ fontSize: 26, color: look.good, fontWeight: 700, fontFamily: FONT }}>● online</div>
        </div>
      </div>
      <div style={{ padding: "34px 34px 44px", display: "flex", flexDirection: "column", gap: 34, minHeight: 740 }}>
        {rows.map((r, k) => {
          const at = itemAt(card, k);
          const p = useSpring(at, { damping: 12, stiffness: 210, mass: 0.6 });
          const typing = t >= at - 0.7 && t < at && k > 0;
          const mine = k % 2 === 1;
          return (
            <React.Fragment key={k}>
              {typing ? (
                <div style={{ alignSelf: mine ? "flex-end" : "flex-start", display: "flex", gap: 10, padding: "22px 30px", borderRadius: 36, background: "rgba(255,255,255,.10)" }}>
                  {[0, 1, 2].map((d) => <span key={d} style={{ width: 16, height: 16, borderRadius: 16, background: look.muted, opacity: 0.4 + 0.6 * Math.abs(Math.sin(t * 7 + d * 0.9)) }} />)}
                </div>
              ) : null}
              {t >= at ? (
                <div style={{ alignSelf: mine ? "flex-end" : "flex-start", maxWidth: 760, padding: "26px 34px", borderRadius: 40, borderBottomRightRadius: mine ? 10 : 40, borderBottomLeftRadius: mine ? 40 : 10, background: mine ? accent : "rgba(255,255,255,.12)", color: mine ? onAccent : look.text, fontSize: 40, fontWeight: 700, lineHeight: 1.2, fontFamily: FONT, opacity: Math.min(1, p * 1.7), transform: `translateY(${(1 - Math.min(1, p)) * 40}px) scale(${0.88 + 0.12 * Math.min(1, p)})`, transformOrigin: mine ? "right bottom" : "left bottom" }}>{r.text}</div>
              ) : null}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

/** Old figure struck through, new figure counting up beside it. */
export const Price: React.FC<OP & { from: string; to: string }> = ({ card, look, accent, onAccent, from, to }) => {
  const t = useT();
  const strike = span01(t, card.at + PRICE_STRIKE, card.at + PRICE_STRIKE + 0.35);
  const inP = useSpring(card.at + 0.25);
  const newP = useSpring(card.at + PRICE_NEW, { damping: 9, stiffness: 190, mass: 0.7 });
  const count = span01(t, card.at + PRICE_NEW, card.at + PRICE_NEW + 0.9);
  const shake = t > card.at + PRICE_STRIKE && t < card.at + PRICE_STRIKE + 0.3 ? Math.sin(t * 90) * 8 : 0;
  return (
    <div style={{ width: W, display: "flex", flexDirection: "column", alignItems: "center", gap: 56 }}>
      <div style={{ position: "relative", opacity: Math.min(1, inP * 1.5), transform: `translateX(${shake}px) scale(${0.85 + 0.15 * Math.min(1, inP)})` }}>
        <div style={{ fontSize: from.length > 6 ? 168 : from.length > 4 ? 210 : 250, fontWeight: 900, letterSpacing: -5, color: strike > 0.5 ? look.muted : look.text, fontFamily: FONT, lineHeight: 1 }}>{from}</div>
        <div style={{ position: "absolute", left: -20, top: "50%", height: 22, width: `${strike * 108}%`, background: look.bad, borderRadius: 12, transform: "rotate(-6deg)", boxShadow: `0 0 40px ${rgba(look.bad, 0.8)}` }} />
        <div style={{ position: "absolute", left: -34, top: -52, padding: "8px 28px", borderRadius: 16, background: look.bad, color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 46, transform: `rotate(-9deg) scale(${strike})`, opacity: strike }}>WAS</div>
      </div>
      <div style={{ opacity: Math.min(1, span01(t, card.at + PRICE_NEW - 0.2, card.at + PRICE_NEW + 0.1)), transform: `translateY(${(1 - Math.min(1, newP)) * 90}px) scale(${0.7 + 0.3 * Math.min(1.08, newP)})` }}>
        <div style={{ position: "relative" }}>
          <div style={{ fontSize: to.length > 7 ? 190 : to.length > 5 ? 250 : 310, fontWeight: 900, letterSpacing: -7, color: accent, fontFamily: FONT, lineHeight: 1, textShadow: `0 0 90px ${rgba(accent, 0.65)}` }}>{countText(to, count)}</div>
          <div style={{ position: "absolute", right: -40, top: -64, padding: "10px 34px", borderRadius: 18, background: accent, color: onAccent, fontFamily: FONT, fontWeight: 900, fontSize: 56, transform: `rotate(${-10 + (1 - Math.min(1, newP)) * 30}deg) scale(${Math.min(1.1, newP)})`, boxShadow: `0 14px 40px ${rgba(accent, 0.5)}` }}>NOW</div>
        </div>
      </div>
    </div>
  );
};

/** One big figure counting up with a ring and a small burst when it lands. */
export const BigCount: React.FC<OP & { value: string }> = ({ card, look, accent, value }) => {
  const t = useT();
  const k = span01(t, card.at + 0.3, card.at + 1.5);
  const p = useSpring(card.at + 0.2);
  const land = card.at + 1.5;
  const burst = span01(t, land, land + 0.9);
  const hasNum = !!splitNumber(value);
  return (
    <div style={{ width: W, height: 760, position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <svg width={640} height={640} viewBox="0 0 640 640" style={{ position: "absolute", transform: `scale(${0.8 + 0.2 * Math.min(1, p)}) rotate(-90deg)`, opacity: Math.min(1, p) }}>
        <circle cx={320} cy={320} r={290} fill="none" stroke="rgba(255,255,255,.10)" strokeWidth={26} />
        <circle cx={320} cy={320} r={290} fill="none" stroke={accent} strokeWidth={26} strokeLinecap="round" strokeDasharray={`${1822 * k} 1822`} style={{ filter: `drop-shadow(0 0 22px ${rgba(accent, 0.8)})` }} />
      </svg>
      <div style={{ fontSize: value.length > 7 ? 150 : 210, fontWeight: 900, letterSpacing: -5, color: look.text, fontFamily: FONT, transform: `scale(${0.9 + 0.1 * Math.min(1, p)})`, textShadow: `0 0 70px ${rgba(accent, 0.5)}` }}>{hasNum ? countText(value, k) : value}</div>
      {burst > 0 && burst < 1 ? Array.from({ length: 18 }, (_, i) => {
        const a = (i / 18) * Math.PI * 2 + rand(i) * 0.4, d = 280 + burst * (210 + rand(i + 4) * 140);
        return <span key={i} style={{ position: "absolute", left: W / 2 + Math.cos(a) * d - 8, top: 380 + Math.sin(a) * d - 8, width: 16, height: 16, borderRadius: i % 2 ? 16 : 4, background: i % 3 ? accent : "#fff", opacity: 1 - burst, transform: `rotate(${burst * 300}deg)` }} />;
      }) : null}
    </div>
  );
};

/** Before / after: two stacked panels, the old way crossed out, the new way lit. */
export const Versus: React.FC<OP> = ({ card, look, accent, onAccent }) => {
  const rows = rowsOf(card);
  const a = rows[0]?.text ?? "", b = rows[1]?.text ?? "";
  const p1 = useSpring(itemAt(card, 0)), p2 = useSpring(itemAt(card, 1), { damping: 11, stiffness: 200, mass: 0.7 });
  return (
    <div style={{ width: W, display: "flex", flexDirection: "column", gap: 34 }}>
      <div style={{ ...panel(look), padding: "40px 44px", opacity: Math.min(1, p1 * 1.6), transform: `translateX(${(1 - Math.min(1, p1)) * -120}px)`, borderColor: rgba(look.bad, 0.5) }}>
        <div style={{ fontSize: 30, fontWeight: 800, color: look.bad, fontFamily: FONT, marginBottom: 14 }}>✕  OLD WAY</div>
        <div style={{ fontSize: 52, fontWeight: 800, color: look.muted, lineHeight: 1.15, fontFamily: FONT, textDecoration: "line-through", textDecorationColor: look.bad, textDecorationThickness: 6 }}>{a}</div>
      </div>
      <div style={{ ...panel(look), padding: "40px 44px", opacity: Math.min(1, p2 * 1.6), transform: `translateX(${(1 - Math.min(1, p2)) * 120}px) scale(${0.96 + 0.04 * Math.min(1, p2)})`, borderColor: accent, boxShadow: `0 0 70px ${rgba(accent, 0.35)}, 0 30px 80px rgba(0,0,0,.45)` }}>
        <div style={{ fontSize: 30, fontWeight: 800, color: look.good, fontFamily: FONT, marginBottom: 14 }}>✓  NEW WAY</div>
        <div style={{ fontSize: 58, fontWeight: 900, color: look.text, lineHeight: 1.12, fontFamily: FONT }}>{b}</div>
      </div>
    </div>
  );
};

/** Default for a checklist: big rows, each lighting up with a tick on its word. */
export const BigList: React.FC<OP> = ({ card, look, accent, onAccent }) => {
  const rows = rowsOf(card).slice(0, 5);
  return (
    <div style={{ width: W, display: "flex", flexDirection: "column", gap: 24 }}>
      {rows.map((r, k) => {
        const p = useSpring(itemAt(card, k));
        const lit = p > 0.05;
        return (
          <div key={k} style={{ ...panel(look), borderRadius: 36, padding: "30px 34px", display: "flex", alignItems: "center", gap: 28, borderColor: lit ? accent : look.edge, opacity: lit ? Math.min(1, 0.4 + p) : 0.38, transform: `translateX(${(1 - Math.min(1, p)) * 70}px) scale(${0.97 + 0.03 * Math.min(1, p)})`, boxShadow: lit ? `0 0 56px ${rgba(accent, 0.28)}, 0 24px 60px rgba(0,0,0,.4)` : "none" }}>
            <div style={{ width: 92, height: 92, borderRadius: 28, background: accent, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon name={r.icon ?? "check"} size={52} color={onAccent} />
            </div>
            <div style={{ flex: 1, fontSize: 52, fontWeight: 900, color: look.text, lineHeight: 1.1, fontFamily: FONT, letterSpacing: -0.5 }}>{r.text}</div>
            <Tick at={itemAt(card, k) + 0.1} color={look.good} onColor="#052e1c" size={68} />
          </div>
        );
      })}
    </div>
  );
};

/** Default for a flow: a line that draws down through numbered nodes. */
export const Timeline: React.FC<OP> = ({ card, look, accent, onAccent }) => {
  const t = useT();
  const rows = rowsOf(card).slice(0, 5);
  const STEP = 168;
  const drawn = rows.length > 1 ? span01(t, itemAt(card, 0), itemAt(card, rows.length - 1)) : 0;
  return (
    <div style={{ width: W, position: "relative", paddingLeft: 40, height: STEP * rows.length }}>
      <div style={{ position: "absolute", left: 40 + 45, top: 50, width: 10, height: STEP * (rows.length - 1), background: "rgba(255,255,255,.10)", borderRadius: 8 }}>
        <div style={{ width: 10, height: `${drawn * 100}%`, background: `linear-gradient(${accent}, #fff)`, borderRadius: 8, boxShadow: `0 0 24px ${accent}` }} />
      </div>
      {rows.map((r, k) => {
        const p = useSpring(itemAt(card, k));
        return (
          <div key={k} style={{ position: "absolute", left: 40, top: k * STEP, display: "flex", alignItems: "center", gap: 36, opacity: Math.min(1, 0.25 + p), transform: `translateX(${(1 - Math.min(1, p)) * 60}px)` }}>
            <div style={{ width: 100, height: 100, borderRadius: 100, background: p > 0.05 ? accent : "rgba(255,255,255,.12)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${0.8 + 0.2 * Math.min(1.1, p)})`, boxShadow: p > 0.05 ? `0 0 44px ${rgba(accent, 0.6)}` : "none" }}>
              <Icon name={r.icon ?? "check"} size={52} color={onAccent} />
            </div>
            <div style={{ fontSize: 50, fontWeight: 900, color: look.text, lineHeight: 1.1, fontFamily: FONT, width: 740 }}>{r.text}</div>
          </div>
        );
      })}
    </div>
  );
};

/** Default for stats: stacked figures that count up. */
export const StatStack: React.FC<OP> = ({ card, look, accent }) => {
  const t = useT();
  const stats = card.kind === "stats" ? card.stats.slice(0, 3) : [];
  return (
    <div style={{ width: W, display: "flex", flexDirection: "column", gap: 30 }}>
      {stats.map((s, k) => {
        const at = itemAt(card, k, 0.8);
        const p = useSpring(at);
        const c = span01(t, at, at + 1.1);
        return (
          <div key={k} style={{ ...panel(look), padding: "34px 44px", display: "flex", alignItems: "baseline", gap: 34, opacity: Math.min(1, p * 1.5), transform: `translateX(${(1 - Math.min(1, p)) * -90}px)`, borderColor: k === 0 ? accent : look.edge }}>
            <div style={{ fontSize: 134, fontWeight: 900, letterSpacing: -4, color: accent, fontFamily: FONT, lineHeight: 1, minWidth: 360, textShadow: `0 0 50px ${rgba(accent, 0.45)}` }}>{countText(s.value, c)}</div>
            <div style={{ fontSize: 46, fontWeight: 800, color: look.text, fontFamily: FONT, lineHeight: 1.12, flex: 1 }}>{s.label}</div>
          </div>
        );
      })}
    </div>
  );
};

/** Default for channels: platform tiles popping into a grid. */
export const ChannelGrid: React.FC<OP> = ({ card, look }) => {
  const list = card.kind === "channels" ? card.channels.slice(0, 6) : [];
  return (
    <div style={{ width: W, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "64px 70px" }}>
      {list.map((n, i) => {
        const p = useSpring(itemAt(card, i, 0.35), { damping: 10, stiffness: 200, mass: 0.7 });
        return (
          <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, opacity: Math.min(1, p * 1.7), transform: `translateY(${(1 - Math.min(1, p)) * 70}px) scale(${0.6 + 0.4 * Math.min(1.08, p)})` }}>
            <ChannelTile name={n} size={270} />
            <div style={{ fontSize: 34, fontWeight: 800, color: look.text, fontFamily: FONT }}>{channelLabel(n)}</div>
          </div>
        );
      })}
    </div>
  );
};

/** Default for a key point: a glowing icon (or the supplied picture) with rings. */
export const KeyVisual: React.FC<OP> = ({ card, look, accent, onAccent }) => {
  const t = useT();
  const p = useSpring(card.at + 0.2, { damping: 11, stiffness: 160, mass: 0.8 });
  const icon = card.kind === "keypoint" ? card.icon : undefined;
  const img = card.kind === "keypoint" || card.kind === "title" || card.kind === "cta" ? card.imageUrl : undefined;
  const sub = card.kind === "keypoint" && card.text !== card.title ? card.text : "";
  return (
    <div style={{ width: W, height: 780, position: "relative", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 50 }}>
      {[0, 1, 2].map((i) => {
        const ph = ((t * 0.5 + i / 3) % 1);
        return <div key={i} style={{ position: "absolute", left: W / 2 - 200 - ph * 260, top: 290 - ph * 260, width: 400 + ph * 520, height: 400 + ph * 520, borderRadius: 999, border: `4px solid ${rgba(accent, 0.5 * (1 - ph))}` }} />;
      })}
      {img ? (
        <Img src={img} style={{ width: 560, height: 560, objectFit: "cover", borderRadius: 64, border: `4px solid ${rgba(accent, 0.8)}`, transform: `scale(${0.8 + 0.2 * Math.min(1, p)}) rotate(${(1 - Math.min(1, p)) * -6}deg)`, boxShadow: `0 0 90px ${rgba(accent, 0.4)}` }} />
      ) : (
        <div style={{ width: 400, height: 400, borderRadius: 120, background: accent, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${0.7 + 0.3 * Math.min(1.1, p)}) rotate(${(1 - Math.min(1, p)) * -14}deg)`, boxShadow: `0 0 120px ${rgba(accent, 0.6)}` }}>
          <Icon name={icon ?? "sparkles"} size={220} color={onAccent} stroke={2.2} />
        </div>
      )}
      {sub ? <div style={{ fontSize: 58, fontWeight: 800, color: look.text, textAlign: "center", fontFamily: FONT, lineHeight: 1.15, width: 900, opacity: Math.min(1, span01(t, card.at + 0.7, card.at + 1.1)) }}>{sub}</div> : null}
    </div>
  );
};

/** Closing call to action: a pulsing "comment KEYWORD" pill. */
export const CtaVisual: React.FC<OP> = ({ card, look, accent, onAccent }) => {
  const t = useT();
  const p = useSpring(card.at + 0.9, { damping: 9, stiffness: 170, mass: 0.8 });
  const kw = card.kind === "cta" ? card.keyword : undefined;
  const sub = card.kind === "cta" ? card.sub : undefined;
  const pulse = 1 + 0.035 * Math.sin(t * 5);
  return (
    <div style={{ width: W, display: "flex", flexDirection: "column", alignItems: "center", gap: 46 }}>
      {sub ? <div style={{ fontSize: kw ? 50 : 72, fontWeight: kw ? 700 : 900, color: kw ? look.muted : look.text, textAlign: "center", fontFamily: FONT, lineHeight: 1.15, width: 880 }}>{sub}</div> : null}
      {kw ? (
        <div style={{ position: "relative", transform: `scale(${(0.6 + 0.4 * Math.min(1.1, p)) * pulse})`, opacity: Math.min(1, p * 1.6) }}>
          {[0, 1].map((i) => { const ph = (t * 0.7 + i * 0.5) % 1; return <div key={i} style={{ position: "absolute", left: -ph * 70, top: -ph * 70, right: -ph * 70, bottom: -ph * 70, borderRadius: 120, border: `5px solid ${rgba(accent, 0.55 * (1 - ph))}` }} />; })}
          <div style={{ background: accent, color: onAccent, borderRadius: 120, padding: "40px 90px", fontFamily: FONT, textAlign: "center", boxShadow: `0 0 120px ${rgba(accent, 0.55)}` }}>
            <div style={{ fontSize: 40, fontWeight: 800, letterSpacing: 4, opacity: 0.85 }}>COMMENT</div>
            <div style={{ fontSize: 150, fontWeight: 900, letterSpacing: 2, lineHeight: 1 }}>{kw}</div>
          </div>
        </div>
      ) : (
        <Chevrons accent={accent} />
      )}
    </div>
  );
};

/** One big sentence that builds word by word inside a glowing panel. For lines that have no picture of their own. */
export const Statement: React.FC<OP> = ({ card, look, accent }) => {
  const t = useT();
  const text = (card.scene && "lines" in card.scene ? card.scene.lines?.[0] : undefined) ?? card.title;
  const words = text.split(/\s+/).filter(Boolean);
  const p = useSpring(card.at + 0.2);
  const bar = span01(t, card.at + 0.3, card.at + 1.1);
  return (
    <div style={{ ...panel(look), width: W, padding: "70px 64px", position: "relative", opacity: Math.min(1, p * 1.5), transform: `scale(${0.94 + 0.06 * Math.min(1, p)})`, boxShadow: `0 0 90px ${rgba(accent, 0.25)}, 0 30px 80px rgba(0,0,0,.45)` }}>
      <div style={{ position: "absolute", left: 0, top: 50, width: 14, height: `calc(${bar * 100}% - 100px)`, background: accent, borderRadius: 8, boxShadow: `0 0 30px ${accent}` }} />
      <div style={{ fontSize: 40, fontWeight: 900, color: accent, fontFamily: FONT, marginBottom: 18, lineHeight: 1 }}>“</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0 22px", fontSize: words.length > 12 ? 68 : 82, fontWeight: 900, lineHeight: 1.12, color: look.text, fontFamily: FONT, letterSpacing: -1.5 }}>
        {words.map((w, i) => {
          const k = span01(t, card.at + 0.5 + i * 0.13, card.at + 0.75 + i * 0.13);
          return <span key={i} style={{ opacity: k, transform: `translateY(${(1 - k) * 28}px)`, color: i === words.length - 1 ? accent : look.text }}>{w}</span>;
        })}
      </div>
    </div>
  );
};

/** Animated chevrons pointing down, for a closing line that has no keyword. */
export const Chevrons: React.FC<{ accent: string }> = ({ accent }) => {
  const t = useT();
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0 }}>
      {[0, 1, 2].map((i) => {
        const k = (Math.sin(t * 5 - i * 0.9) + 1) / 2;
        return <svg key={i} width={150} height={80} viewBox="0 0 150 80" style={{ opacity: 0.25 + 0.75 * k, marginTop: -26 }}><path d="M20 20 L75 62 L130 20" fill="none" stroke={accent} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" /></svg>;
      })}
    </div>
  );
};
