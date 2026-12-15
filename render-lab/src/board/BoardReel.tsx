import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import type { BoardProps } from "./types";
import { CARD_H, CARD_W, CardBody, FONT } from "./cards";
import { KineticCaptions } from "../captions/Kinetic";


const GAP = 190;
const TOP0 = 420;
const FOCUS_Y = 850; // where the active card's centre sits on screen
const cardTop = (i: number) => TOP0 + i * (CARD_H + GAP);
const cardCenter = (i: number) => cardTop(i) + CARD_H / 2;
const ease = Easing.bezier(0.22, 0.9, 0.3, 1);

/** Words grouped into short lines (break at punctuation or after 4 words), each starting at its first word. */
function chunks(words: BoardProps["words"]) {
  const out: Array<{ from: number; to: number; s: number }> = [];
  let from = 0;
  words.forEach((w, i) => {
    const endsLine = /[.,!?;:।]$/.test(w.w) || i - from >= 3;
    if (endsLine || i === words.length - 1) {
      out.push({ from, to: i, s: words[from]!.s });
      from = i + 1;
    }
  });
  return out;
}

const Captions: React.FC<Pick<BoardProps, "words" | "brand">> = ({ words, brand }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const list = React.useMemo(() => chunks(words), [words]);
  let cur = -1;
  for (let i = 0; i < list.length; i += 1) if (t >= list[i]!.s) cur = i;
  if (cur < 0) return null;
  const ch = list[cur]!;
  let wi = ch.from;
  for (let i = ch.from; i <= ch.to; i += 1) if (t >= words[i]!.s) wi = i;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1560, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 78, lineHeight: 1.15, letterSpacing: 1, textTransform: "uppercase" }}>
      {words.slice(ch.from, ch.to + 1).map((w, k) => (
        <span key={k} style={{ color: ch.from + k === wi ? brand.accent : "#fff", WebkitTextStroke: "14px #0f172a", paintOrder: "stroke fill", marginRight: 16, display: "inline-block" }}>{w.w}</span>
      ))}
    </div>
  );
};

export const BoardReel: React.FC<BoardProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cards = p.cards;
  let active = 0;
  for (let i = 0; i < cards.length; i += 1) if (t >= cards[i]!.at) active = i;
  const a = cards[active]!;
  const next = cards[active + 1];
  const move = active === 0 ? 1 : ease(Math.min(1, Math.max(0, (t - a.at) / 0.8)));
  const camY = active === 0 ? cardCenter(0) : cardCenter(active - 1) + (cardCenter(active) - cardCenter(active - 1)) * move;
  const span = Math.max(1.5, (next?.at ?? p.durationSec) - a.at);
  const zoom = 1 + 0.045 * interpolate(t - a.at, [0, span], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const canvasH = cardTop(cards.length) + 600;

  return (
    <AbsoluteFill style={{ background: "#f4f6f9", overflow: "hidden", fontFamily: FONT }}>
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(#cfd8e3 3px, transparent 3.5px)", backgroundSize: "54px 54px", backgroundPosition: `0 ${-camY * 0.6}px`, opacity: 0.8 }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: p.width, height: canvasH, transform: `translateY(${FOCUS_Y - camY}px) scale(${zoom})`, transformOrigin: `${p.width / 2}px ${camY}px` }}>
        {cards.map((c, i) => {
          const isActive = i === active;
          const near = Math.abs(i - active) <= 1;
          if (!near) return null;
          const top = cardTop(i);
          const arrived = t >= c.at;
          const connectorP = i === 0 ? 0 : interpolate(t, [c.at - 0.5, c.at + 0.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <React.Fragment key={i}>
              {i > 0 ? (
                <div style={{ position: "absolute", left: p.width / 2 - 4, top: cardTop(i - 1) + CARD_H, width: 8, height: GAP, background: "#cbd5e1", borderRadius: 4 }}>
                  <div style={{ width: 8, height: `${connectorP * 100}%`, background: p.brand.accent, borderRadius: 4 }} />
                  <div style={{ position: "absolute", left: -10, top: `${connectorP * 100 - 4}%`, width: 28, height: 28, borderRadius: 14, background: p.brand.primary, border: "5px solid #fff", opacity: connectorP > 0 && connectorP < 1 ? 1 : 0 }} />
                </div>
              ) : null}
              {c.chapter ? (
                <div style={{ position: "absolute", left: (p.width - CARD_W) / 2 + 40, top: top - 38, background: p.brand.primary, color: "#fff", fontWeight: 800, fontSize: 30, letterSpacing: 1.5, padding: "16px 34px", borderRadius: 99, display: "flex", alignItems: "center", gap: 14, zIndex: 2, boxShadow: "0 10px 26px rgba(15,23,42,.25)" }}>
                  <span style={{ width: 16, height: 16, borderRadius: 8, background: p.brand.accent }} />
                  {String(i + 1).padStart(2, "0")} / {c.chapter.toUpperCase()}
                </div>
              ) : null}
              <div style={{ position: "absolute", left: (p.width - CARD_W) / 2, top, opacity: isActive || arrived ? 1 : 0.78 }}>
                <CardBody card={c} brand={p.brand} index={i} total={cards.length} />
              </div>
            </React.Fragment>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 560, background: "linear-gradient(rgba(244,246,249,0), #f4f6f9 42%)" }} />
      {p.captions !== false && p.words.length ? (p.captionStyle === "kinetic" ? <KineticCaptions words={p.words} accent={p.brand.accent} onAccent={p.brand.onAccent} y={1560} fontFamily={FONT} /> : <Captions words={p.words} brand={p.brand} />) : null}
      <div style={{ position: "absolute", left: 120, right: 120, bottom: 70, height: 14, borderRadius: 8, background: "#d5dce6" }}>
        <div style={{ width: `${Math.min(100, (t / p.durationSec) * 100)}%`, height: "100%", borderRadius: 8, background: p.brand.primary }} />
      </div>
      {p.voices.map((v, i) => (
        <Sequence key={i} from={Math.round(v.at * fps)}><Audio src={v.src} /></Sequence>
      ))}
      {p.musicSrc ? <Audio src={p.musicSrc} volume={0.13} loop /> : null}
    </AbsoluteFill>
  );
};
