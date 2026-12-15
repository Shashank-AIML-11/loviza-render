import React from "react";
import { LOOKS, rgba, vivid, type Look } from "./theme";
import { rand, useT } from "./motion";

/** Moving colour mesh, a slow grid, rising specks and a vignette. All cheap gradients, so it renders fast. */
export const Background: React.FC<{ look: Look; primary: string; accent: string; width: number; height: number }> = ({ look, primary, accent, width, height }) => {
  const t = useT();
  const def = LOOKS[look];
  if (look === "cream") {
    // The light brand look: a calm cream page with two soft colour washes, no specks or dark vignette.
    const drift = Math.sin(t * 0.3);
    return (
      <div style={{ position: "absolute", left: 0, top: 0, width, height, background: def.bg, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: width * 0.7 - 700, top: height * 0.18 - 700 + drift * 40, width: 1400, height: 1400, background: `radial-gradient(circle, ${rgba(def.third, 0.9)} 0%, ${rgba(def.third, 0)} 62%)` }} />
        <div style={{ position: "absolute", left: width * 0.1 - 600, top: height * 0.86 - 600 - drift * 40, width: 1200, height: 1200, background: `radial-gradient(circle, ${rgba(accent, 0.22)} 0%, ${rgba(accent, 0)} 62%)` }} />
      </div>
    );
  }
  const c1 = vivid(primary, 0.46, 0.55);
  const blobs = [
    { c: c1, x: 0.18 + 0.12 * Math.sin(t * 0.35), y: 0.2 + 0.08 * Math.cos(t * 0.3), r: 1100, o: 0.5 },
    { c: accent, x: 0.86 + 0.1 * Math.cos(t * 0.28), y: 0.52 + 0.1 * Math.sin(t * 0.33), r: 1000, o: 0.34 },
    { c: def.third, x: 0.3 + 0.16 * Math.sin(t * 0.22 + 2), y: 0.92 + 0.05 * Math.cos(t * 0.4), r: 1200, o: 0.4 },
  ];
  const specks = Array.from({ length: 34 }, (_, i) => {
    const size = 4 + rand(i + 5) * 9;
    const speed = 40 + rand(i + 9) * 90;
    const y = height + 60 - ((t * speed + rand(i + 21) * (height + 120)) % (height + 120));
    const x = rand(i + 3) * width + Math.sin(t * 0.8 + i) * 22;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.8 + rand(i) * 1.4) + i));
    return { x, y, size, tw, c: i % 3 === 0 ? accent : "#ffffff" };
  });
  // big soft glass orbs at different depths: far ones are blurred and slow, near ones sharper and faster (cheap parallax)
  const orbs = [
    { c: c1, r: 230, blur: 18, o: 0.9, x: width * 0.92 + Math.sin(t * 0.25) * 40, y: height * 0.3 + Math.cos(t * 0.2) * 70 },
    { c: accent, r: 150, blur: 4, o: 0.75, x: width * 0.08 + Math.cos(t * 0.4) * 60, y: height * 0.62 + Math.sin(t * 0.33) * 90 },
    { c: def.third, r: 320, blur: 30, o: 0.7, x: width * 0.2 + Math.sin(t * 0.15) * 50, y: height * 0.88 + Math.cos(t * 0.18) * 50 },
  ];
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width, height, background: def.bg, overflow: "hidden" }}>
      {blobs.map((b, i) => (
        <div key={i} style={{ position: "absolute", left: b.x * width - b.r / 2, top: b.y * height - b.r / 2, width: b.r, height: b.r, borderRadius: b.r, background: `radial-gradient(circle, ${rgba(b.c, b.o)} 0%, ${rgba(b.c, 0)} 66%)` }} />
      ))}
      <div style={{ position: "absolute", left: 0, top: -90, width, height: height + 180, backgroundImage: `linear-gradient(${def.grid} 2px, transparent 2px), linear-gradient(90deg, ${def.grid} 2px, transparent 2px)`, backgroundSize: "90px 90px", transform: `translateY(${(t * 18) % 90}px)`, WebkitMaskImage: "radial-gradient(ellipse at 50% 45%, #000 20%, transparent 78%)", maskImage: "radial-gradient(ellipse at 50% 45%, #000 20%, transparent 78%)" }} />
      {orbs.map((o, i) => (
        <div key={`o${i}`} style={{ position: "absolute", left: o.x - o.r, top: o.y - o.r, width: o.r * 2, height: o.r * 2, borderRadius: o.r * 2, background: `radial-gradient(circle at 32% 28%, ${rgba("#ffffff", 0.22)}, ${rgba(o.c, 0.18)} 45%, ${rgba(o.c, 0.04)} 75%)`, border: `2px solid ${rgba("#ffffff", 0.12)}`, filter: `blur(${o.blur}px)`, opacity: o.o }} />
      ))}
      {specks.map((s, i) => (
        <div key={i} style={{ position: "absolute", left: s.x, top: s.y, width: s.size, height: s.size, borderRadius: s.size, background: s.c, opacity: 0.45 * s.tw, boxShadow: `0 0 ${s.size * 3}px ${s.c}` }} />
      ))}
      <div style={{ position: "absolute", left: 0, top: 0, width, height, background: "radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 40%, rgba(0,0,0,.55) 100%)" }} />
    </div>
  );
};
