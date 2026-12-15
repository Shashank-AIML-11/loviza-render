import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { BoardProps, Card } from "../board/types";
import { kineticLines } from "../captions/Kinetic";
import { Background } from "./Background";
import { FONT, LIGHT, SAFE, LOOKS, deep, lum, pickLook, rgba, vivid } from "./theme";
import { itemAt, span01, springAt, useSpring, useT } from "./motion";
import { BigCount, BigList, Browser, ChannelGrid, Chat, CtaVisual, KeyVisual, PRICE_NEW, PRICE_STRIKE, Price, Search, StatStack, Statement, Terminal, Timeline, Versus, rowsOf, type OP } from "./objects";


const MIN_ROWS: Record<string, number> = { terminal: 2, browser: 2, chat: 2, search: 2, versus: 2, statement: 0 };

/** The picture for a scene: the director's pick if the card can carry it, else the default for the card kind. */
export function sceneObject(card: Card, op: OP): React.ReactNode {
  const s = card.scene;
  const rows = rowsOf(card).length;
  if (s && s.type === "price") return <Price {...op} from={s.from} to={s.to} />;
  if (s && s.type === "count") return <BigCount {...op} value={s.value} />;
  if (s && s.type === "statement") return <Statement {...op} />;
  if (s && rows >= (MIN_ROWS[s.type] ?? 99)) {
    if (s.type === "terminal") return <Terminal {...op} />;
    if (s.type === "browser") return <Browser {...op} />;
    if (s.type === "chat") return <Chat {...op} />;
    if (s.type === "search") return <Search {...op} />;
    if (s.type === "versus") return <Versus {...op} />;
  }
  switch (card.kind) {
    case "checklist": return <BigList {...op} />;
    case "flow": return <Timeline {...op} />;
    case "stats": return <StatStack {...op} />;
    case "channels": return <ChannelGrid {...op} />;
    case "cta": return <CtaVisual {...op} />;
    default: return <KeyVisual {...op} />;
  }
}

/** Seconds and names of the sound effects for a card (the same moments the pictures move). */
export function sfxFor(card: Card, first: boolean): Array<{ at: number; name: "whoosh" | "pop" | "slam" | "ding" }> {
  const out: Array<{ at: number; name: "whoosh" | "pop" | "slam" | "ding" }> = [];
  if (!first) out.push({ at: card.at - 0.05, name: "whoosh" });
  const s = card.scene;
  if (s?.type === "price") {
    out.push({ at: card.at + PRICE_STRIKE, name: "slam" }, { at: card.at + PRICE_NEW, name: "ding" });
  } else if (s?.type === "count") {
    out.push({ at: card.at + 1.5, name: "ding" });
  } else if (card.kind === "cta") {
    out.push({ at: card.at + 0.9, name: "ding" });
  } else if (s?.type === "statement") {
    out.push({ at: card.at + 0.5, name: "pop" });
  } else {
    const n = rowsOf(card).length;
    for (let k = 0; k < Math.min(n, 5); k += 1) out.push({ at: itemAt(card, k), name: "pop" });
  }
  return out;
}

const Headline: React.FC<{ text: string; at: number; accent: string; big?: boolean; ink?: string; variant?: number }> = ({ text, at, accent, big, ink = "#fff", variant = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.split(/\s+/).filter(Boolean);
  const n = text.length;
  const size = big ? (n > 40 ? 96 : n > 24 ? 108 : 132) : n > 44 ? 84 : n > 30 ? 98 : n > 18 ? 112 : 128;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: big ? "center" : "flex-start", gap: `0 ${size * 0.26}px`, fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1.04, letterSpacing: -size * 0.03, color: ink, textAlign: big ? "center" : "left", textShadow: ink === "#fff" ? "0 6px 40px rgba(0,0,0,.55)" : "none" }}>
      {words.map((w, i) => {
        const p = springAt(frame, fps, at + 0.04 + i * 0.07, { damping: 13, stiffness: 210, mass: 0.6 });
        const hot = words.length >= 3 && i === words.length - 1;
        const k = 1 - Math.min(1, p);
        // Four entrance styles, picked per scene so consecutive headlines never move the same way.
        const v = variant % 4;
        const tx = v === 2 ? -90 * k * (i % 2 === 0 ? 1 : -1) : 0;
        const ty = v === 0 ? 50 * k : v === 1 ? -70 * k : 0;
        const sc = v === 3 ? 0.55 + 0.45 * Math.min(1.04, p) : 0.9 + 0.1 * Math.min(1.05, p);
        const blur = v === 3 ? 10 * k : 0;
        const swipe = hot ? springAt(frame, fps, at + 0.04 + i * 0.07 + 0.22, { damping: 20, stiffness: 120, mass: 0.8 }) : 0;
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              color: hot ? accent : ink,
              opacity: Math.min(1, p * 1.8),
              transform: `translate(${tx}px, ${ty}px) scale(${sc})`,
              filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
              // highlighter-marker swipe behind the key word
              backgroundImage: hot ? `linear-gradient(${rgba(accent, ink === "#fff" ? 0.28 : 0.2)}, ${rgba(accent, ink === "#fff" ? 0.28 : 0.2)})` : undefined,
              backgroundRepeat: "no-repeat",
              backgroundSize: hot ? `${Math.min(1, swipe) * 100}% 34%` : undefined,
              backgroundPosition: "0 88%",
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

export const Captions: React.FC<{ words: BoardProps["words"]; accent: string; onAccent: string; y: number; ink?: string }> = ({ words, accent, onAccent, y, ink }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const lines = React.useMemo(() => kineticLines(words, 4), [words]);
  let cur = -1;
  for (let i = 0; i < lines.length; i += 1) if (t >= lines[i]!.s) cur = i;
  if (cur < 0) return null;
  const line = lines[cur]!;
  const lastEnd = words[words.length - 1]!.e;
  const out = cur === lines.length - 1 ? interpolate(t, [lastEnd + 0.5, lastEnd + 0.9], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  if (out <= 0) return null;
  let active = line.from;
  for (let i = line.from; i <= line.to; i += 1) if (t >= words[i]!.s) active = i;
  const enter = springAt(frame, fps, line.s, { damping: 16, stiffness: 240, mass: 0.6 });
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: y, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "6px 26px", fontFamily: FONT, fontWeight: 900, fontSize: 70, lineHeight: 1.12, letterSpacing: -1, textTransform: "uppercase", opacity: Math.min(1, enter * 1.6) * out, transform: `translateY(${(1 - Math.min(1, enter)) * 24}px)`, textShadow: "0 4px 26px rgba(0,0,0,.75), 0 0 3px rgba(0,0,0,.6)" }}>
      {words.slice(line.from, line.to + 1).map((w, k) => {
        const i = line.from + k;
        const on = i === active;
        const pop = springAt(frame, fps, w.s, { damping: 9, stiffness: 260, mass: 0.5 });
        return <span key={k} style={{ display: "inline-block", margin: "0 6px", padding: "0 16px", borderRadius: 16, color: on ? onAccent : (ink ?? "#fff"), background: on ? accent : "transparent", textShadow: on || ink ? "none" : undefined, boxShadow: on ? `0 8px 30px ${rgba(accent, 0.45)}` : "none", opacity: i <= active ? 1 : 0.42, transform: on ? `scale(${0.92 + 0.16 * Math.min(1.2, pop)}) rotate(${on ? -1.5 : 0}deg)` : "none" }}>{w.w}</span>;
      })}
    </div>
  );
};

/** One scene: headline on top, the director's picture in the middle. Enters with a rise, leaves with a quick fade. */
const Scene: React.FC<{ card: Card; nextAt: number; op: OP; first: boolean; last: boolean; light?: boolean; index?: number }> = ({ card, nextAt, op, first, last, light, index = 0 }) => {
  const t = useT();
  const enter = useSpring(card.at, { damping: 15, stiffness: 150, mass: 0.8 });
  if (t < card.at - 0.02 || t > nextAt + 0.2) return null;
  const exit = last ? 1 : 1 - span01(t, nextAt - 0.05, nextAt + 0.12);
  // Camera: each scene gets its own slow move (push in, pull out, drift left, drift right), plus a short
  // punch-in kick on the cut so every scene change lands with weight instead of just appearing.
  const run = span01(t, card.at, nextAt);
  const cam = index % 4;
  const kick = 0.03 * Math.exp(-(Math.max(0, t - card.at)) * 9) * (first ? 0 : 1);
  const push = (cam === 0 ? 1 + 0.035 * run : cam === 1 ? 1.04 - 0.035 * run : 1.02) + kick;
  const camX = cam === 2 ? -34 * run + 17 : cam === 3 ? 34 * run - 17 : 0;
  const camRot = cam === 2 ? -0.5 * run : cam === 3 ? 0.5 * run : 0;
  const isTitle = card.kind === "title";
  return (
    <AbsoluteFill style={{ transformOrigin: "50% 30%", opacity: Math.min(1, enter * 1.6) * exit, transform: `translate(${camX}px, ${(1 - Math.min(1, enter)) * 70 - (1 - exit) * 40}px) rotate(${camRot}deg) scale(${(0.95 + 0.05 * Math.min(1, enter)) * push})` }}>
      <div style={{ position: "absolute", left: 60, right: 60, top: isTitle ? 190 : 160 }}>
        <Headline text={card.title} at={card.at} accent={op.accent} big={isTitle} ink={light || op.look.bg === LOOKS.cream.bg ? (light ? "#0f172a" : op.look.text) : "#fff"} variant={index} />
        {isTitle && card.kind === "title" && card.sub ? (
          <div style={{ marginTop: 44, display: "flex", justifyContent: "center", opacity: span01(t, card.at + 0.6, card.at + 0.9) }}>
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 44, color: op.onAccent, background: op.accent, padding: "14px 40px", borderRadius: 99, boxShadow: `0 0 60px ${rgba(op.accent, 0.5)}` }}>{card.sub}</div>
          </div>
        ) : null}
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, top: isTitle ? 1000 : SAFE.pictureTop, height: isTitle ? 560 : SAFE.pictureH, display: "flex", alignItems: "center", justifyContent: "center", transform: `translateY(${Math.sin(t * 1.6 + card.at) * 7}px) scale(${isTitle ? 1 : 1.07})` }}>
        {sceneObject(card, op)}
      </div>
    </AbsoluteFill>
  );
};

/** Paper-white backdrop for light scenes; fades to dark at the bottom so the captions stay readable. */
const PaperLayer: React.FC<{ at: number; until: number; accent: string }> = ({ at, until, accent }) => {
  const t = useT();
  const o = Math.min(span01(t, at - 0.05, at + 0.25), 1 - span01(t, until - 0.05, until + 0.2));
  if (o <= 0) return null;
  return (
    <AbsoluteFill style={{ opacity: o, background: `radial-gradient(900px 700px at 85% 22%, ${rgba(accent, 0.16)}, transparent 70%), linear-gradient(180deg, #f4f2ee 0%, #f4f2ee 66%, #0b1020 90%)` }} />
  );
};

/** A ring that opens from the middle of the frame as the next scene arrives (a zoom-through cut instead of a sweep). */
const Iris: React.FC<{ at: number; accent: string; width: number; height: number }> = ({ at, accent, width, height }) => {
  const t = useT();
  const k = span01(t, at - 0.08, at + 0.5);
  if (k <= 0 || k >= 1) return null;
  const e = Easing.out(Easing.cubic)(k);
  const d = e * Math.hypot(width, height) * 1.25;
  return <div style={{ position: "absolute", left: width / 2 - d / 2, top: height * 0.46 - d / 2, width: d, height: d, borderRadius: d, border: `${Math.max(2, 26 * (1 - k))}px solid ${rgba(accent, 0.9)}`, boxShadow: `0 0 90px ${rgba(accent, 0.55)}, inset 0 0 90px ${rgba(accent, 0.35)}`, opacity: 1 - k * 0.85 }} />;
};

/** Film grain: a tiny noise tile that jumps every frame, so flat colour reads as crafted instead of sterile. */
const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{ backgroundImage: `url(${staticFile("grain.png")})`, backgroundSize: "256px 256px", backgroundPosition: `${(frame * 97) % 256}px ${(frame * 59) % 256}px`, opacity: 0.075, mixBlendMode: "overlay", pointerEvents: "none" }} />;
};

/** A bright diagonal sweep that crosses the frame as each new scene arrives. */
const Sweep: React.FC<{ at: number; accent: string; width: number; height: number }> = ({ at, accent, width, height }) => {
  const t = useT();
  const k = span01(t, at - 0.05, at + 0.4);
  if (k <= 0 || k >= 1) return null;
  const e = Easing.out(Easing.cubic)(k);
  return <div style={{ position: "absolute", left: -width * 0.6 + e * width * 2.2, top: -200, width: width * 0.5, height: height + 400, background: `linear-gradient(90deg, ${rgba(accent, 0)}, ${rgba(accent, 0.55)}, ${rgba("#ffffff", 0.35)}, ${rgba(accent, 0)})`, transform: "skewX(-14deg)", opacity: 1 - k * 0.7 }} />;
};

export const StudioReel: React.FC<BoardProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const look = p.look ?? pickLook(p.brand.name);
  const def = LOOKS[look];
  const cream = look === "cream";
  const accent = cream ? p.brand.accent : vivid(p.brand.accent, 0.52, 0.55);
  const onAccent = lum(accent) > 150 ? "#0b1020" : "#ffffff";
  const isLight = (i: number) => !cream && i >= 1 && i % 3 === 2 && i < p.cards.length - 1 && p.cards[i]!.kind !== "cta" && p.cards[i]!.kind !== "title";
  const lightAccent = deep(p.brand.accent);
  const op = (card: Card, i: number): OP => (isLight(i) ? { card, brand: p.brand, look: LIGHT, accent: lightAccent, onAccent: "#ffffff" } : { card, brand: p.brand, look: def, accent, onAccent });
  const cards = p.cards;
  const sfx = React.useMemo(() => cards.flatMap((c, i) => sfxFor(c, i === 0)), [cards]);
  return (
    <AbsoluteFill style={{ background: def.bg, overflow: "hidden", fontFamily: FONT }}>
      <Background look={look} primary={p.brand.primary} accent={accent} width={p.width} height={p.height} />
      {cards.map((c, i) => (isLight(i) ? <PaperLayer key={`pl${i}`} at={c.at} until={cards[i + 1]?.at ?? p.durationSec + 1} accent={lightAccent} /> : null))}
      {cards.map((c, i) => (
        <Scene key={i} card={c} nextAt={cards[i + 1]?.at ?? p.durationSec + 1} op={op(c, i)} first={i === 0} last={i === cards.length - 1} light={isLight(i)} index={i} />
      ))}
      <div style={{ position: "absolute", left: 60, top: 64, display: "flex", alignItems: "center", gap: 14, fontFamily: FONT, fontWeight: 800, fontSize: 28, color: cream ? def.text : "rgba(255,255,255,.92)", letterSpacing: 0.5, padding: "12px 28px 12px 22px", borderRadius: 99, background: cream ? "rgba(255,255,255,.9)" : "rgba(8,12,28,.72)", border: `2px solid ${rgba(accent, 0.55)}` }}>
        <span style={{ width: 18, height: 18, borderRadius: 18, background: accent, boxShadow: `0 0 20px ${accent}` }} />
        {p.brand.name}
      </div>
      {cards.slice(1).map((c, i) => (i % 2 === 1 ? <Iris key={i} at={c.at} accent={accent} width={p.width} height={p.height} /> : <Sweep key={i} at={c.at} accent={accent} width={p.width} height={p.height} />))}
      <Grain />
      {cream ? null : <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 560, background: "linear-gradient(rgba(0,0,0,0), rgba(0,0,0,.62))" }} />}
      {p.captions !== false && p.words.length ? <Captions words={p.words} accent={accent} onAccent={onAccent} y={SAFE.captionsY} ink={cream ? def.text : undefined} /> : null}
      {p.voices.map((v, i) => <Sequence key={`v${i}`} from={Math.round(v.at * fps)}><Audio src={v.src} /></Sequence>)}
      {sfx.map((s, i) => <Sequence key={`s${i}`} from={Math.max(0, Math.round(s.at * fps))} durationInFrames={Math.round(0.7 * fps)}><Audio src={staticFile(`sfx/${s.name}.wav`)} volume={s.name === "pop" ? 0.32 : s.name === "whoosh" ? 0.34 : 0.4} /></Sequence>)}
      {p.musicSrc ? <Audio src={p.musicSrc} volume={0.12} loop /> : null}
    </AbsoluteFill>
  );
};
