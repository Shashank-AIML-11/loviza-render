import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, useCurrentFrame, useVideoConfig } from "remotion";
import type { ReelProps } from "./overlay/types";
import { renderOverlay, FONT } from "./overlay/components";
import { Timed } from "./overlay/Timed";
import { CAPTION_Y } from "./overlay/safe-zone";
import { KineticCaptions } from "./captions/Kinetic";


/** The current word and a few around it, with the spoken one highlighted (timed by the real word starts). */
const Captions: React.FC<Pick<ReelProps, "words" | "brand">> = ({ words, brand }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  let wi = -1;
  for (let i = 0; i < words.length; i += 1) if (t >= words[i]!.s) wi = i;
  if (wi < 0) return null;
  const from = Math.max(0, wi - 3);
  const slice = words.slice(from, wi + 4);
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: CAPTION_Y, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 64, lineHeight: 1.25, textShadow: "0 4px 18px rgba(0,0,0,.55)" }}>
      {slice.map((w, k) => {
        const i = from + k;
        return <span key={i} style={{ color: i === wi ? brand.accent : i < wi ? "#fff" : "rgba(255,255,255,.55)" }}>{w.w} </span>;
      })}
    </div>
  );
};

export const Reel: React.FC<ReelProps> = (p) => {
  const bg = p.background;
  return (
    <AbsoluteFill style={{ background: bg.type === "color" ? bg.color ?? "#f1f5f9" : "#e8ecf1" }}>
      {bg.type === "video" && bg.src ? <OffthreadVideo src={bg.src} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : null}
      {bg.type === "image" && bg.src ? <Img src={bg.src} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : null}
      {p.overlays.map((o, i) => (
        <Timed key={i} o={o}>{renderOverlay(o, p.brand)}</Timed>
      ))}
      {p.captions !== false && p.words.length ? (p.captionStyle === "kinetic" ? <KineticCaptions words={p.words} accent={p.brand.accent} onAccent={p.brand.onAccent} y={CAPTION_Y} fontFamily={FONT} /> : <Captions words={p.words} brand={p.brand} />) : null}
      {p.brand.logoUrl ? <Img src={p.brand.logoUrl} style={{ position: "absolute", top: 60, right: 60, height: 90, maxWidth: 260, objectFit: "contain" }} /> : null}
      {p.voiceSrc ? <Audio src={p.voiceSrc} /> : null}
      {p.musicSrc ? <Audio src={p.musicSrc} volume={0.12} loop /> : null}
    </AbsoluteFill>
  );
};
