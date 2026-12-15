import {DentalEditorial} from "./DentalEditorial";
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, Loop, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { Scene, SceneReelProps, Slot } from "./types";
import { CardBody } from "./cards";
import { DARK, PAPER, SANS, SERIF, darkOf, lighten, rgba, type Pal } from "./theme";
import { ICON_SVG } from "./icons";
import { springAt } from "../studio/motion";
import { PieceView, INK, SOFT } from "./pieces";
import { kineticLines } from "../captions/Kinetic";
import { Captions } from "../studio/StudioReel";


const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** Music bed with voice-aware ducking and gentle reel-edge fades. */
export function musicGainAt(frame: number, fps: number, durationSec: number, words: NonNullable<SceneReelProps["words"]> = []): number {
  const seconds = frame / Math.max(1, fps);
  // Attack before the first syllable and release smoothly across short pauses.
  const duck = words.reduce((gain, word) => Math.max(gain, Math.min(
    clamp01((seconds - word.s + 0.18) / 0.12),
    clamp01((word.e + 0.42 - seconds) / 0.32),
  )), 0);
  const bed = 0.14 - 0.085 * duck;
  const fadeIn = clamp01(seconds / 0.75);
  const fadeOut = clamp01((durationSec - seconds) / 1.1);
  return Math.max(0, Math.min(0.16, bed * Math.min(fadeIn, fadeOut)));
}

const ease = Easing.bezier(0.45, 0, 0.2, 1);
const BRIGHT: Pal = { bg: "#f7f9fc", text: INK, muted: SOFT, card: "#ffffff", cardText: INK, cardMuted: SOFT, edge: "rgba(15,23,42,.09)", line: "rgba(15,23,42,.09)" };
const palOf = (s: Scene, primary: string): Pal => (s.bg === "dark" ? DARK(primary) : s.bg === "bright" ? BRIGHT : PAPER);

/** Presenter x offset from centre for each stand. */
const STAND: Record<Scene["presenter"], number> = { left: -250, center: 0, right: 250, hidden: 0 };

const Backdrop: React.FC<{ scene: Scene; primary: string; accent: string; w: number; h: number }> = ({ scene, primary, accent, w, h }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (scene.bg === "bright") {
    return (
      <AbsoluteFill style={{ background: "#f7f9fc" }}>
        <div style={{ position: "absolute", left: -w * 0.25, top: -h * 0.05, width: w * 0.9, height: w * 0.9, borderRadius: w, background: `radial-gradient(circle, ${rgba(primary, 0.13)}, rgba(255,255,255,0) 68%)` }} />
        <div style={{ position: "absolute", right: -w * 0.3, top: h * 0.5, width: w * 1.0, height: w * 1.0, borderRadius: w, background: `radial-gradient(circle, ${rgba(accent, 0.2)}, rgba(255,255,255,0) 66%)` }} />
        <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(15,23,42,.14) 2.2px, transparent 2.8px)", backgroundSize: "46px 46px", backgroundPosition: `0px ${(t * 6) % 46}px` }} />
      </AbsoluteFill>
    );
  }
  if (scene.bg === "paper") {
    return (
      <AbsoluteFill style={{ background: "linear-gradient(180deg,#efeff1 0%,#e3e4e7 55%,#d6d8dc 100%)" }}>
        <div style={{ position: "absolute", left: w * 0.1, top: h * 0.45, width: w * 0.8, height: w * 0.8, borderRadius: w, background: "radial-gradient(circle, rgba(255,255,255,.9), rgba(255,255,255,0) 68%)" }} />
      </AbsoluteFill>
    );
  }
  const base = darkOf(primary, 0.1);
  const glow = darkOf(primary, 0.3);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 60% at ${50 + 8 * Math.sin(t * 0.3)}% 38%, ${glow} 0%, ${darkOf(primary, 0.17)} 45%, ${base} 100%)` }}>
      <div style={{ position: "absolute", left: -w * 0.2, top: h * 0.62, width: w * 0.9, height: w * 0.9, borderRadius: w, background: `radial-gradient(circle, ${rgba(accent, 0.1)}, rgba(0,0,0,0) 65%)` }} />
    </AbsoluteFill>
  );
};

/** Words of the headline: each blurs in one after another, and blurs out as the scene ends. */
const Headline: React.FC<{ scene: Scene; pal: Pal; accent: string; w: number; align: "left" | "center" }> = ({ scene, pal, accent, w, align }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const out = clamp01((t - (scene.end - 0.4)) / 0.35);
  const words = scene.title.split(/\s+/).filter(Boolean);
  const long = scene.title.length > 22;
  const longest = Math.max(1, ...words.map(w => Array.from(w).length));
  const size = Math.min(long ? 104 : 128, Math.floor(1160 / longest));
  const leadP = springAt(frame, fps, scene.at + 0.05, { damping: 16, stiffness: 140, mass: 0.8 });
  const subP = springAt(frame, fps, scene.at + 0.5 + words.length * 0.1, { damping: 16, stiffness: 140, mass: 0.8 });
  return (
    <div style={{ position: "absolute", left: 64, right: 64, top: 190, textAlign: align, display: "flex", flexDirection: "column", alignItems: align === "center" ? "center" : "flex-start" }}>
      {scene.lead ? (
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 46, color: pal.muted, opacity: clamp01(leadP) * (1 - out), transform: `translateY(${(1 - leadP) * 18}px)`, filter: `blur(${(1 - clamp01(leadP)) * 8 + out * 10}px)`, marginBottom: 6 }}>{scene.lead}</div>
      ) : null}
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: align === "center" ? "center" : "flex-start", columnGap: size * 0.22, rowGap: 0, maxWidth: w - 128 }}>
        {words.map((word, i) => {
          const p = springAt(frame, fps, scene.at + 0.12 + i * 0.1, { damping: 18, stiffness: 150, mass: 0.8 });
          return (
            <span key={i} style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, lineHeight: 1.0, letterSpacing: -size * 0.04, color: pal.text, opacity: clamp01(p) * (1 - out), transform: `translateY(${(1 - p) * 34}px)`, filter: `blur(${(1 - clamp01(p)) * 14 + out * 12}px)` }}>{word}</span>
          );
        })}
      </div>
      {scene.sub ? (
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 46, color: pal.muted, opacity: clamp01(subP) * (1 - out), transform: `translateY(${(1 - subP) * 18}px)`, filter: `blur(${(1 - clamp01(subP)) * 8 + out * 10}px)`, marginTop: 10 }}>{scene.sub}</div>
      ) : null}
    </div>
  );
};

/** Compact headline for bright scenes: sits under the logo, never taller than two lines. */
const BrightTitle: React.FC<{ scene: Scene; accent: string; onAccent: string }> = ({ scene, accent, onAccent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (!scene.title) return null;
  const p = springAt(frame, fps, scene.at + 0.1, { damping: 16, stiffness: 150, mass: 0.8 });
  const out = clamp01((t - (scene.end - 0.4)) / 0.3);
  const longest = Math.max(1, ...scene.title.split(/\s+/).map(w => Array.from(w).length));
  const size = Math.min(scene.title.length > 26 ? 78 : 96, Math.floor(1160 / longest));
  const top = 190;
  return (
    <>
      <div style={{ position: "absolute", left: 64, right: 64, top, fontFamily: SANS, fontWeight: 900, fontSize: size, lineHeight: 1.04, letterSpacing: -size * 0.035, color: INK, opacity: clamp01(p) * (1 - out), transform: `translateY(${(1 - p) * 30}px)`, maxHeight: size * 2.2, overflow: "hidden" }}>{scene.title}</div>
    </>
  );
};

/** Dark-ink captions for the bright look: the spoken line in small type, the current word highlighted. */
const BrightCaptions: React.FC<{ words: NonNullable<SceneReelProps["words"]>; accent: string; onAccent: string }> = ({ words, accent, onAccent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const lines = React.useMemo(() => kineticLines(words, 5), [words]);
  let cur = -1;
  for (let i = 0; i < lines.length; i += 1) if (t >= lines[i]!.s) cur = i;
  if (cur < 0) return null;
  const line = lines[cur]!;
  if (cur === lines.length - 1 && t > words[words.length - 1]!.e + 0.6) return null;
  let active = line.from;
  for (let i = line.from; i <= line.to; i += 1) if (t >= words[i]!.s) active = i;
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 1580, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "4px 14px", fontFamily: SANS, fontWeight: 800, fontSize: 62, lineHeight: 1.18, letterSpacing: -1, color: INK }}>
      {words.slice(line.from, line.to + 1).map((w, k) => {
        const on = line.from + k === active;
        return <span key={k} style={{ padding: "0 14px", borderRadius: 14, background: on ? accent : "transparent", color: on ? onAccent : INK, opacity: line.from + k <= active ? 1 : 0.35 }}>{w.w}</span>;
      })}
    </div>
  );
};

/** A library icon in a soft circle above the headline: pops in with the scene, floats a little, leaves with it. */
const IconBadge: React.FC<{ scene: Scene; pal: Pal; accent: string }> = ({ scene, pal, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const inner = scene.icon ? ICON_SVG[scene.icon] : undefined;
  if (!inner) return null;
  const p = springAt(frame, fps, scene.at + 0.05, { damping: 12, stiffness: 150, mass: 0.8 });
  const out = clamp01((t - (scene.end - 0.4)) / 0.3);
  const dark = scene.bg === "dark";
  return (
    <div style={{ position: "absolute", left: 64, top: 70, width: 104, height: 104, borderRadius: 104, background: dark ? rgba(accent, 0.18) : "rgba(15,23,42,0.08)", display: "flex", alignItems: "center", justifyContent: "center", opacity: clamp01(p) * (1 - out), transform: `translateY(${Math.sin(t * 1.6) * 4}px) scale(${0.5 + 0.5 * p - out * 0.1}) rotate(${(1 - p) * -12}deg)` }}>
      <svg viewBox="0 0 256 256" width={62} height={62} fill="currentColor" style={{ color: dark ? "#ffffff" : pal.text }} dangerouslySetInnerHTML={{ __html: inner }} />
    </div>
  );
};

/** Real footage or a photo behind a scene: fades in and out with the scene, drifts slowly, and sits under a scrim so text stays readable. */
const Footage: React.FC<{ scene: Scene; primary: string }> = ({ scene, primary }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const f = scene.footage;
  if (!f || t < scene.at - 0.3 || t > scene.end + 0.3) return null;
  const a = clamp01((t - (scene.at - 0.15)) / 0.45) * (1 - clamp01((t - (scene.end - 0.1)) / 0.35));
  const p = ease(clamp01((t - scene.at) / Math.max(1, scene.end - scene.at)));
  const lerp = (a2: number, b2: number) => a2 + (b2 - a2) * p;
  // One camera move per scene. Pans and tilts start zoomed in so the frame edge never shows.
  const cam = (() => {
    switch (f.move) {
      case "push": return { s: lerp(1.05, 1.22), x: 0, y: 0 };
      case "pull": return { s: lerp(1.22, 1.05), x: 0, y: 0 };
      case "panLeft": return { s: 1.16, x: lerp(4, -4), y: 0 };
      case "panRight": return { s: 1.16, x: lerp(-4, 4), y: 0 };
      case "tiltUp": return { s: 1.16, x: 0, y: lerp(4, -4) };
      case "tiltDown": return { s: 1.16, x: 0, y: lerp(-4, 4) };
      case "drift": return { s: lerp(1.1, 1.2), x: lerp(-2, 2), y: lerp(1.5, -1.5) };
      default: return { s: lerp(1.06, 1.12), x: 0, y: 0 };
    }
  })();
  const media: React.CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transform: `translate(${cam.x}%, ${cam.y}%) scale(${cam.s})` };
  const url = /^https?:/.test(f.src) ? f.src : staticFile(f.src);
  return (
    <AbsoluteFill style={{ opacity: a }}>
      {f.kind === "video" ? <OffthreadVideo src={url} muted style={media} /> : <Img src={url} style={media} />}
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${rgba(darkOf(primary, 0.08), 0.62)} 0%, ${rgba(darkOf(primary, 0.08), 0.14)} 30%, ${rgba(darkOf(primary, 0.08), 0)} 42%, ${rgba(darkOf(primary, 0.08), 0)} 62%, ${rgba(darkOf(primary, 0.08), 0.6)} 100%)` }} />
    </AbsoluteFill>
  );
};

/** The brand's signature clip: its own clips back-to-back (looping) behind everything, so every reel carries the brand's character. */
const Signature: React.FC<{ clips: Array<{ src: string; dur: number; rate?: number; trim?: number; zoom?: number }>; total: number }> = ({ clips, total }) => {
  const { fps } = useVideoConfig();
  const eff = (c: { dur: number; rate?: number; trim?: number }) => Math.max(1, (c.dur - (c.trim ?? 0)) / (c.rate ?? 1));
  const cycle = clips.reduce((a2, c) => a2 + eff(c), 0);
  if (!clips.length || cycle <= 0) return null;
  const parts: Array<{ k: number; from: number; c: (typeof clips)[number] }> = [];
  let at = 0;
  for (let k = 0; at < total + 0.5 && k < 40; k += 1) {
    const c = clips[k % clips.length]!;
    parts.push({ k, from: at, c });
    at += eff(c);
  }
  return (
    <AbsoluteFill>
      {parts.map((x) => (
        <Sequence key={x.k} from={Math.round(x.from * fps)} durationInFrames={Math.max(1, Math.round(eff(x.c) * fps))}>
          <SignatureClip c={x.c} len={eff(x.c)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

const SignatureClip: React.FC<{ c: { src: string; dur: number; rate?: number; trim?: number; zoom?: number }; len: number }> = ({ c, len }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = clamp01(frame / fps / Math.max(0.1, len));
  const z = Math.min(1.1, (c.zoom ?? 1) + 0.03 * p); // each clip is cropped in a little differently and keeps a slow push
  return (
    <OffthreadVideo src={/^https?:/.test(c.src) ? c.src : staticFile(c.src)} muted playbackRate={c.rate ?? 1} startFrom={Math.round((c.trim ?? 0) * fps)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z})` }} />
  );
};

/**
 * The stage for the brand's own clip. On a plain beat (no card, no footage, no piece) the clip sits in a window in the middle of the
 * picture, so it can never sit under the headline (top) or the captions (bottom); on beats where cards or footage fill the picture it
 * opens up to full-bleed. One clip, it just changes shape.
 */
const STAGE = { top: 660, topBright: 490, bottom: 1920 - 1520, side: 80, radius: 56 };
const isPlain = (s: Scene) => !s.piece && !s.footage && !s.cards.length;

type Clip = { src: string; dur: number; rate?: number; trim?: number; zoom?: number };

/**
 * What one plain beat shows inside the stage. The brand's own material is mixed beat by beat, so no two beats look alike:
 * a Robo clip (a different one each beat), a Robo picture moving (slow push and drift), or the hero cut-out on the brand colours
 * (a different angle, size and entrance each time). No halo or circle behind the hero. Everything here is already in the library.
 */
const StageContent: React.FC<{ scene: Scene; n: number; clips: Clip[]; pics: string[]; hero: string | null; primary: string; accent: string }> = ({ scene, n, clips, pics, hero, primary, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < scene.at - 0.3 || t > scene.end + 0.3) return null;
  const modes: Array<"clip" | "pic" | "cut"> = [];
  if (clips.length) modes.push("clip");
  if (pics.length) modes.push("pic");
  if (hero) modes.push("cut");
  if (!modes.length) return null;
  const mode = modes[n % modes.length]!;
  const round = Math.floor(n / modes.length);
  const dur = Math.max(1, scene.end - scene.at);
  const p = clamp01((t - scene.at) / dur);
  const a = clamp01((t - (scene.at - 0.1)) / 0.35) * (1 - clamp01((t - (scene.end - 0.1)) / 0.3));
  const url = (u: string) => (/^https?:/.test(u) ? u : staticFile(u));
  let body: React.ReactNode = null;
  if (mode === "clip") {
    const c = clips[round % clips.length]!;
    const len = Math.max(1, Math.round((c.dur - (c.trim ?? 0)) / (c.rate ?? 1) * fps));
    body = (
      <Sequence from={Math.round(scene.at * fps)} durationInFrames={Math.round((dur + 0.4) * fps)}>
        <Loop durationInFrames={len}>
          <OffthreadVideo src={url(c.src)} muted playbackRate={c.rate ?? 1} startFrom={Math.round((c.trim ?? 0) * fps)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transform: `scale(${Math.min(1.1, (c.zoom ?? 1) + 0.04 * p)})` }} />
        </Loop>
      </Sequence>
    );
  } else if (mode === "pic") {
    const src = pics[round % pics.length]!;
    const dir = n % 4;
    const sc = dir % 2 === 0 ? 1.05 + 0.08 * ease(p) : 1.13 - 0.08 * ease(p); // push in, or pull out
    const dx = (dir < 2 ? -1 : 1) * (2 - 4 * p);
    const dy = (dir === 1 || dir === 2 ? -1 : 1) * (1.5 - 3 * p);
    body = <Img src={url(src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 22%", transform: `translate(${dx}%, ${dy}%) scale(${sc})` }} />;
  } else {
    const looks = [
      { w: 1.0, tilt: 0, enter: "pop" as const, side: 0 },
      { w: 0.92, tilt: -5, enter: "slide" as const, side: -1 },
      { w: 1.05, tilt: 4, enter: "rise" as const, side: 1 },
      { w: 0.96, tilt: -2, enter: "pop" as const, side: 0 },
    ];
    const look = looks[(round + n) % looks.length]!;
    const inP = ease(clamp01((t - scene.at) / 0.6));
    const bob = Math.sin(t * 2.4 + n) * 14;
    const dx = look.enter === "slide" ? (1 - inP) * 340 * (look.side || 1) : look.side * 30;
    const dy = look.enter === "rise" ? (1 - inP) * 360 : 0;
    const pop = look.enter === "pop" ? 0.88 + 0.12 * inP : 1;
    body = (
      <AbsoluteFill style={{ background: `linear-gradient(${160 + n * 25}deg, ${lighten(primary, 0.82)} 0%, ${lighten(accent, 0.7)} 100%)` }}>
        <Img src={url(hero!)} style={{ position: "absolute", left: "50%", bottom: 10, height: "98%", maxWidth: "100%", objectFit: "contain", transform: `translateX(-50%) translate(${dx}px, ${dy + bob}px) rotate(${look.tilt + Math.sin(t * 1.3 + n) * 1.5}deg) scale(${look.w * pop * (1 + 0.04 * p)})`, transformOrigin: "50% 100%", filter: "drop-shadow(0 26px 30px rgba(15,23,42,.25))" }} />
      </AbsoluteFill>
    );
  }
  return <AbsoluteFill style={{ opacity: a }}>{body}</AbsoluteFill>;
};

const SignatureStage: React.FC<{ scenes: Scene[]; clips: Clip[]; pics: string[]; hero: string | null; primary: string; accent: string; total: number }> = ({ scenes, clips, pics, hero, primary, accent, total }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  let w = 0;
  let topNow = STAGE.top;
  for (const s of scenes) {
    if (!isPlain(s)) continue;
    const a = ease(clamp01((t - (s.at - 0.1)) / 0.4)) * (1 - ease(clamp01((t - (s.end - 0.3)) / 0.35)));
    if (a >= w) { w = a; topNow = s.bg === "bright" ? STAGE.topBright : STAGE.top; } // bright headlines are two lines at most, so the window can start higher
  }
  const lerp = (a: number, b: number) => a + (b - a) * w;
  const plainIdx = scenes.map((s, k) => (isPlain(s) ? scenes.slice(0, k).filter(isPlain).length : -1));
  return (
    <div style={{ position: "absolute", left: lerp(0, STAGE.side), right: lerp(0, STAGE.side), top: lerp(0, topNow), bottom: lerp(0, STAGE.bottom), borderRadius: lerp(0, STAGE.radius), overflow: "hidden", boxShadow: w > 0.05 ? `0 30px 70px rgba(15,23,42,${0.3 * w})` : "none", border: w > 0.05 ? `${Math.round(6 * w)}px solid rgba(255,255,255,${0.9 * w})` : "none" }}>
      {clips.length ? <div style={{ position: "absolute", inset: 0, opacity: 1 - w }}><Signature clips={clips} total={total} /></div> : null}
      {scenes.map((s, k) => (plainIdx[k]! >= 0 ? <StageContent key={k} scene={s} n={plainIdx[k]!} clips={clips} pics={pics} hero={hero} primary={primary} accent={accent} /> : null))}
    </div>
  );
};

/** A wash over the signature clip so words stay readable: light for bright and paper scenes, deep for dark ones. */
const SignatureWash: React.FC<{ scene: Scene; primary: string }> = ({ scene, primary }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (scene.footage || isPlain(scene) || t < scene.at - 0.3 || t > scene.end + 0.3) return null;
  const a = clamp01((t - (scene.at - 0.15)) / 0.45) * (1 - clamp01((t - (scene.end - 0.1)) / 0.35));
  // The wash only sits where words go (the top and the bottom); the middle stays clear so the hero is sharp and full colour.
  const c = scene.bg === "dark" ? darkOf(primary, 0.08) : scene.bg === "paper" ? "#eceded" : "#f7f9fc";
  const top = scene.bg === "dark" ? 0.62 : 0.8;
  const bottom = scene.bg === "dark" ? 0.6 : 0.78;
  return <AbsoluteFill style={{ opacity: a, background: `linear-gradient(180deg, ${rgba(c, top)} 0%, ${rgba(c, top * 0.5)} 24%, ${rgba(c, 0)} 40%, ${rgba(c, 0)} 60%, ${rgba(c, bottom * 0.6)} 78%, ${rgba(c, bottom)} 100%)` }} />;
};

/** Looks for the hero on plain scenes: side, size, entrance and tilt change from scene to scene so reels do not repeat. */
const HERO_LOOKS: Array<{ side: "right" | "left"; w: number; enter: "pop" | "slide" | "rise"; tilt: number; bottom: number }> = [
  { side: "right", w: 400, enter: "pop", tilt: 0, bottom: 470 },
  { side: "left", w: 380, enter: "slide", tilt: -4, bottom: 500 },
  { side: "right", w: 440, enter: "rise", tilt: 3, bottom: 450 },
  { side: "left", w: 420, enter: "pop", tilt: 2, bottom: 480 },
];

/** The hero product (background removed) on a plain scene: it is always on screen when nothing else fills the picture. */
const HeroCut: React.FC<{ scene: Scene; src: string; n: number }> = ({ scene, src, n }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < scene.at - 0.2 || t > scene.end + 0.2) return null;
  const look = HERO_LOOKS[n % HERO_LOOKS.length]!;
  const inP = ease(clamp01((t - scene.at) / 0.55));
  const a = clamp01((t - scene.at) / 0.4) * (1 - clamp01((t - (scene.end - 0.25)) / 0.25));
  const bob = Math.sin(t * 2.2 + n) * 10;
  const dx = look.enter === "slide" ? (1 - inP) * (look.side === "right" ? 260 : -260) : 0;
  const dy = look.enter === "rise" ? (1 - inP) * 220 : 0;
  const pop = look.enter === "pop" ? 0.9 + 0.1 * inP : 1;
  return (
    <Img src={/^https?:/.test(src) ? src : staticFile(src)} style={{ position: "absolute", [look.side]: 30, bottom: look.bottom + bob - dy, width: look.w, opacity: a, transform: `translateX(${dx}px) rotate(${look.tilt}deg) scale(${pop})`, transformOrigin: "50% 100%", filter: "drop-shadow(0 22px 28px rgba(15,23,42,.22))" }} />
  );
};

/** A Robo picture (one of the brand's own situations) as a framed card that drifts slowly: a different scene for a plain beat. */
const RoboCard: React.FC<{ scene: Scene; src: string; n: number }> = ({ scene, src, n }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < scene.at - 0.2 || t > scene.end + 0.2) return null;
  const p = clamp01((t - scene.at) / Math.max(1, scene.end - scene.at));
  const a = clamp01((t - scene.at) / 0.45) * (1 - clamp01((t - (scene.end - 0.25)) / 0.25));
  const side = n % 2 === 0 ? { right: 40 } : { left: 40 };
  return (
    <div style={{ position: "absolute", ...side, bottom: 440, width: 470, height: 590, borderRadius: 44, overflow: "hidden", opacity: a, boxShadow: "0 30px 60px rgba(15,23,42,.28)", border: "6px solid #ffffff", transform: `rotate(${n % 2 === 0 ? 2.5 : -2.5}deg)` }}>
      <Img src={/^https?:/.test(src) ? src : staticFile(src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.08 + 0.1 * p}) translate(${(n % 2 === 0 ? -1 : 1) * 2 * p}%, ${-2 * p}%)` }} />
    </div>
  );
};

const slotStyle = (slot: Slot): React.CSSProperties => {
  switch (slot) {
    case "left": return { left: 40, top: 520 };
    case "right": return { right: 40, top: 520 };
    case "center": return { left: 0, right: 0, top: 520, display: "flex", justifyContent: "center" };
    case "top": return { left: 0, right: 0, top: 520, display: "flex", justifyContent: "center" };
    case "mid": return { left: 0, right: 0, top: 690, display: "flex", justifyContent: "center" };
    case "bottomLeft": return { left: 40, top: 520 };
    case "bottomRight": return { right: 40, top: 520 };
  }
};

const Floating: React.FC<{ scene: Scene; slot: Slot; at: number; index: number; children: React.ReactNode }> = ({ scene, slot, at, index, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const p = springAt(frame, fps, at, { damping: 14, stiffness: 150, mass: 0.85 });
  const out = clamp01((t - (scene.end - 0.35)) / 0.3);
  const tilt = (index % 2 === 0 ? -1 : 1) * 2.2;
  const dx = slot === "left" || slot === "bottomLeft" ? -90 : slot === "right" || slot === "bottomRight" ? 90 : 0;
  return (
    <div style={{ position: "absolute", ...slotStyle(slot), transform: `scale(${slot === "mid" ? 1.28 : scene.cards.length === 1 ? 1.15 : 1})`, transformOrigin: slot === "left" || slot === "bottomLeft" ? "0 0" : slot === "right" || slot === "bottomRight" ? "100% 0" : "50% 0" }}>
      <div style={{ opacity: clamp01(p) * (1 - out), transform: `translate(${(1 - p) * dx}px, ${(1 - p) * 60 + Math.sin(t * 1.3 + index) * 6}px) scale(${0.84 + 0.16 * p - out * 0.04}) rotate(${tilt * (1 - 0.6 * p)}deg)`, filter: `blur(${(1 - clamp01(p)) * 12 + out * 8}px)`, transformOrigin: "50% 60%" }}>{children}</div>
    </div>
  );
};

/** The person: a transparent clip when given, else a stand-in figure so a demo still shows the layout. */
const Presenter: React.FC<{ src: string | null; scenes: Scene[]; w: number; h: number }> = ({ src, scenes, w, h }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  let cur = scenes.findIndex((s) => t >= s.at && t < s.end);
  if (cur < 0) cur = Math.max(0, scenes.length - 1);
  const s = scenes[cur]!;
  const prev = scenes[Math.max(0, cur - 1)]!;
  const k = ease(clamp01((t - s.at) / 0.6));
  const x = interpolate(k, [0, 1], [STAND[prev.presenter], STAND[s.presenter]]);
  const hidden = interpolate(k, [0, 1], [prev.presenter === "hidden" ? 1 : 0, s.presenter === "hidden" ? 1 : 0]);
  const ph = h * 0.8 * 0.66;
  const pw = ph * (9 / 16);
  const frameStyle: React.CSSProperties = { position: "absolute", left: (w - pw) / 2 + x, bottom: -h * 0.02 + hidden * 60, width: pw, height: ph, opacity: 1 - hidden, filter: "drop-shadow(0 28px 36px rgba(0,0,0,.28))" };
  if (src) {
    const url = /^https?:/.test(src) ? src : staticFile(src);
    return <div style={frameStyle}><OffthreadVideo src={url} transparent style={{ width: "100%", height: "100%", objectFit: "contain" }} /></div>;
  }
  return (
    <div style={frameStyle}>
      <svg viewBox="0 0 360 640" width="100%" height="100%">
        <ellipse cx="180" cy="600" rx="120" ry="14" fill="rgba(0,0,0,.18)" />
        <rect x="104" y="318" width="152" height="170" rx="40" fill="#1c1f26" />
        <rect x="118" y="470" width="50" height="124" rx="18" fill="#2c3038" />
        <rect x="192" y="470" width="50" height="124" rx="18" fill="#2c3038" />
        <rect x="112" y="588" width="62" height="20" rx="10" fill="#f1f1f1" />
        <rect x="186" y="588" width="62" height="20" rx="10" fill="#f1f1f1" />
        <circle cx="180" cy="214" r="62" fill="#d9a784" />
        <path d="M118 206c4-52 40-70 76-62 36 8 52 36 48 66-14-26-34-38-62-38-26 0-48 12-62 34z" fill="#2a2018" />
      </svg>
    </div>
  );
};


/** Real coloured social logos, website and WhatsApp number: on every reel, under the captions. */
const SOCIALS = [
  '<defs><linearGradient id="ig" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#feda75"/><stop offset=".3" stop-color="#fa7e1e"/><stop offset=".55" stop-color="#d62976"/><stop offset=".8" stop-color="#962fbf"/><stop offset="1" stop-color="#4f5bd5"/></linearGradient></defs><rect width="48" height="48" rx="13" fill="url(#ig)"/><rect x="12" y="12" width="24" height="24" rx="7" fill="none" stroke="#fff" stroke-width="3"/><circle cx="24" cy="24" r="5.5" fill="none" stroke="#fff" stroke-width="3"/><circle cx="31.5" cy="16.5" r="1.8" fill="#fff"/>',
  '<circle cx="24" cy="24" r="24" fill="#1877f2"/><path d="M26 38V26h4l.7-4.6H26v-2.9c0-1.3.6-2.5 2.6-2.5h2.2V12c-.4-.1-1.8-.2-3.3-.2-3.4 0-5.5 2-5.5 5.7v3.7H18V26h4.1v12z" fill="#fff"/>',
  '<rect width="48" height="48" rx="10" fill="#0a66c2"/><path d="M12 19h5v17h-5zM14.5 11.5a2.9 2.9 0 110 5.8 2.9 2.9 0 010-5.8zM21 19h4.8v2.3c.7-1.3 2.4-2.7 5-2.7 5.1 0 6.2 3.3 6.2 7.7V36h-5v-8.5c0-2-.1-4.5-2.8-4.5s-3.2 2.1-3.2 4.4V36h-5z" fill="#fff"/>',
  '<rect y="9" width="48" height="30" rx="9" fill="#ff0000"/><path d="M20 17v14l12-7z" fill="#fff"/>',
];
const Footer: React.FC<{ site?: string | null; whatsapp?: string | null; dark: boolean }> = ({ site, whatsapp, dark }) => {
  if (!site && !whatsapp) return null;
  const ink = dark ? "#ffffff" : INK;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 44, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
      <div style={{ display: "flex", gap: 18 }}>
        {SOCIALS.map((svg, i) => <svg key={i} viewBox="0 0 48 48" width={46} height={46} dangerouslySetInnerHTML={{ __html: svg }} />)}
      </div>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 38, color: ink, letterSpacing: -0.5, textShadow: dark ? "0 2px 12px rgba(0,0,0,.45)" : "none" }}>
        {[site, whatsapp ? `WhatsApp ${whatsapp}` : ""].filter(Boolean).join("   |   ")}
      </div>
    </div>
  );
};

/** On a screen beat the brand's hero stands in the free band under the picture (alternating sides, bobbing), so Robo is in every beat and never under text. */
const Companion: React.FC<{ scene: Scene; n: number; hero: string | null; pic: string | null }> = ({ scene, n, hero, pic }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const src = hero ?? pic;
  if (!src || t < scene.at - 0.1 || t > scene.end + 0.1) return null;
  const right = n % 2 === 0;
  const inP = ease(clamp01((t - (scene.at + 0.5)) / 0.6));
  const a = clamp01((t - (scene.at + 0.4)) / 0.4) * (1 - clamp01((t - (scene.end - 0.3)) / 0.3));
  const bob = Math.sin(t * 2.3 + n) * 9;
  const url = /^https?:/.test(src) ? src : staticFile(src);
  const side = { [right ? "right" : "left"]: 36 } as React.CSSProperties;
  const slide = (1 - inP) * (right ? 260 : -260);
  if (hero) return <Img src={url} style={{ position: "absolute", ...side, top: 1170, height: 390, opacity: a, transform: `translate(${slide}px, ${bob}px) rotate(${right ? -3 : 3}deg)`, transformOrigin: "50% 100%", filter: "drop-shadow(0 20px 24px rgba(15,23,42,.25))" }} />;
  return <div style={{ position: "absolute", ...side, top: 1170, width: 310, height: 390, borderRadius: 36, overflow: "hidden", opacity: a, border: "5px solid #fff", boxShadow: "0 24px 50px rgba(15,23,42,.25)", transform: `translate(${slide}px, ${bob}px) rotate(${right ? 2 : -2}deg)` }}><Img src={url} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 22%" }} /></div>;
};

export const SceneReel: React.FC<SceneReelProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const scenes = p.scenes;
  const bgIndex = (() => {
    let i = 0;
    scenes.forEach((s, k) => { if (t >= s.at - 0.15) i = k; });
    return i;
  })();
  const hasStage = Boolean((p.signature && p.signature.length) || (p.heroPics && p.heroPics.length) || p.hero);
  const grain = (() => { try { return staticFile("grain.png"); } catch { return null; } })();
  return (
    <AbsoluteFill style={{ background: "#e9e9eb", fontFamily: SANS, overflow: "hidden" }}>
      {scenes.map((s, k) => {
        if (k > bgIndex || k < bgIndex - 1) return null;
        const progress = k === 0 ? 1 : clamp01((t - (s.at - 0.15)) / 0.45);
        const a = ease(progress);
        const direction = k % 2 === 0 ? 1 : -1;
        // Alternating, restrained push transitions give each cut a sense of camera movement without distracting from the message.
        const scale = 1 + (s.footage ? 0.018 : 0.045) * (1 - a);
        const drift = s.footage || k === scenes.length - 1 ? 0 : (1 - a) * direction * 22;
        return <div key={k} style={{ position: "absolute", inset: 0, opacity: a, transform: `translateX(${drift}px) scale(${scale})`, filter: `blur(${(1 - progress) * 4}px)`, willChange: "transform, opacity, filter" }}><Backdrop scene={s} primary={p.brand.primary} accent={p.brand.accent} w={width} h={height} /></div>;
      })}
      {hasStage ? <SignatureStage scenes={scenes} clips={p.signature ?? []} pics={p.heroPics ?? []} hero={p.hero ?? null} primary={p.brand.primary} accent={p.brand.accent} total={p.durationSec} /> : null}
      {p.signature && p.signature.length ? scenes.map((s, k) => <SignatureWash key={`w${k}`} scene={s} primary={p.brand.primary} />) : null}
      {scenes.map((s, k) => (s.footage ? <Footage key={`f${k}`} scene={s} primary={p.brand.primary} /> : null))}
      {p.presenter || scenes.some((s) => s.presenter !== "hidden") ? <Presenter src={p.presenter && "src" in p.presenter ? p.presenter.src : null} scenes={scenes} w={width} h={height} /> : null}
      {scenes.map((s, k) => {
        if (t < s.at - 0.2 || t > s.end + 0.1) return null;
        const pal = palOf(s, p.brand.primary);
        if (!hasStage && s.bg === "bright" && s.piece?.kind === "editorial" && !s.cards.length && !s.footage && s.presenter==="hidden" && /dental|dentist|orthodont/i.test(p.brand.industry || p.brand.name)) return <DentalEditorial key={k} index={k} scene={s} brand={p.brand}/>;
        return (
          <React.Fragment key={k}>
            {s.bg === "bright" ? <BrightTitle scene={s} accent={p.brand.accent} onAccent={p.brand.onAccent} /> : null}
            {s.bg === "bright" && s.piece ? <PieceView scene={s} brand={p.brand} /> : null}
            {s.bg === "bright" && s.piece && !s.frame ? <Companion scene={s} n={k} hero={p.hero ?? null} pic={p.heroPics && p.heroPics.length ? p.heroPics[k % p.heroPics.length]! : null} /> : null}
            {isPlain(s) && !hasStage ? (() => {
              const plain = scenes.slice(0, k).filter((x) => !x.piece && !x.footage && !x.cards.length).length;
              if (p.heroPics && p.heroPics.length && (plain % 2 === 1 || !p.hero)) return <RoboCard scene={s} src={p.heroPics[Math.floor(plain / 2) % p.heroPics.length]!} n={plain} />;
              return p.hero ? <HeroCut scene={s} src={p.hero} n={plain} /> : null;
            })() : null}
            {s.bg !== "bright" && !hasStage ? <IconBadge scene={s} pal={pal} accent={p.brand.accent} /> : null}
            {s.bg === "bright" ? null : <Headline scene={s} pal={pal} accent={p.brand.accent} w={width} align={s.presenter === "center" || s.presenter === "hidden" ? "center" : "left"} />}
            {s.cards.map((c, i) => {
              const at = c.at ?? s.at + 0.7 + i * 0.9;
              return (
                <Floating key={i} scene={s} slot={c.slot} at={at} index={i + k}>
                  <CardBody card={c.card} at={at} brand={p.brand} pal={pal} dark={s.bg === "dark"} />
                </Floating>
              );
            })}
          </React.Fragment>
        );
      })}
      {p.captions !== false && p.words && p.words.length && scenes.every((x) => x.bg === "bright") ? (
        <BrightCaptions words={p.words} accent={p.brand.accent} onAccent={p.brand.onAccent} />
      ) : null}
      <Footer site={p.brand.site} whatsapp={p.brand.whatsapp} dark={!scenes.every((x) => x.bg === "bright")} />
      {p.captions !== false && p.words && p.words.length && !scenes.every((x) => x.bg === "bright") ? (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 520, background: "linear-gradient(180deg, rgba(8,12,24,0), rgba(8,12,24,.62))" }} />
          <Captions words={p.words} accent={p.brand.accent} onAccent={p.brand.onAccent} y={1560} />
        </>
      ) : null}
      {grain ? <Img src={grain} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.05, mixBlendMode: "multiply" }} /> : null}
      {p.brand.logoUrl ? <Img src={p.brand.logoUrl} style={{ position: "absolute", top: 64, left: scenes.every((x) => x.bg === "bright") ? 64 : undefined, right: scenes.every((x) => x.bg === "bright") ? undefined : 56, height: 108, maxWidth: 420, objectFit: "contain", opacity: 1 }} /> : null}
      {p.voiceSrc ? <Audio src={p.voiceSrc} /> : null}
      {(p.voices ?? []).map((v, i) => <Sequence key={`v${i}`} from={Math.round(v.at * fps)}><Audio src={v.src} /></Sequence>)}
      {scenes.slice(1).map((s, i) => (
        <Sequence key={`transition-sfx-${i}`} from={Math.max(0, Math.round((s.at - 0.12) * fps))}>
          <Audio src={staticFile("sfx/whoosh.wav")} volume={0.14} />
        </Sequence>
      ))}
      {scenes.map((s, i) => {
        const firstCard = s.cards[0];
        if (!firstCard) return null;
        const at = firstCard.at ?? s.at + 0.7;
        return (
          <Sequence key={`card-sfx-${i}`} from={Math.max(0, Math.round(at * fps))}>
            <Audio src={staticFile("sfx/pop.wav")} volume={0.1} />
          </Sequence>
        );
      })}
      {scenes.length ? (
        <Sequence from={Math.max(0, Math.round((scenes[scenes.length - 1]!.at + 0.65) * fps))}>
          <Audio src={staticFile("sfx/ding.wav")} volume={0.13} />
        </Sequence>
      ) : null}
      {p.musicSrc ? <Audio src={p.musicSrc} volume={(f) => musicGainAt(f, fps, p.durationSec, p.words ?? [])} loop /> : null}
    </AbsoluteFill>
  );
};
