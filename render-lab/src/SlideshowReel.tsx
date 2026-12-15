import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

/** A post's pictures as a short vertical video with a background music track: a blurred copy fills the frame, the picture sits on top with a slow push, soft cross-fades between pictures. */
export type SlideshowProps = {
  width: number;
  height: number;
  fps: number;
  durationSec: number;
  images: string[];
  /** Seconds each picture stays on screen (a single picture stays longer). */
  secondsPerSlide: number;
  musicSrc?: string | null;
  /** Music volume 0..1 (the track is the only sound). */
  volume?: number;
};

const FADE = 0.4;

const Slide: React.FC<{ src: string; index: number; frames: number; fps: number }> = ({ src, index, frames, fps }) => {
  const f = useCurrentFrame();
  const fade = Math.round(FADE * fps);
  const opacity = interpolate(f, [0, fade, frames - fade, frames], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const scale = index % 2 === 0 ? interpolate(f, [0, frames], [1, 1.07]) : interpolate(f, [0, frames], [1.07, 1]);
  return (
    <AbsoluteFill style={{ opacity }}>
      <Img src={src} style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", objectFit: "cover", filter: "blur(38px) brightness(0.8)", transform: "scale(1.25)" }} />
      <Img src={src} style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", objectFit: "contain", transform: `scale(${scale})` }} />
    </AbsoluteFill>
  );
};

export const SlideshowReel: React.FC<SlideshowProps> = ({ images, secondsPerSlide, musicSrc, volume = 0.85, fps, durationSec }) => {
  const { fps: cfgFps } = useVideoConfig();
  const rate = fps || cfgFps;
  const each = Math.round(secondsPerSlide * rate);
  const total = Math.round(durationSec * rate);
  return (
    <AbsoluteFill style={{ background: "#0b0b0f" }}>
      {images.map((src, i) => (
        <Sequence key={i} from={i * each} durationInFrames={each + Math.round(FADE * rate)}>
          <Slide src={src} index={i} frames={each + Math.round(FADE * rate)} fps={rate} />
        </Sequence>
      ))}
      {musicSrc ? (
        <Audio src={musicSrc} loop volume={(frame) => volume * interpolate(frame, [total - Math.round(1.5 * rate), total], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      ) : null}
    </AbsoluteFill>
  );
};

/** Built-in sample (smoke test only): two public pictures and a public track. The app always sends its own props. */
export const slideshowDemo: SlideshowProps = {
  width: 1080,
  height: 1920,
  fps: 30,
  durationSec: 6,
  images: ["https://picsum.photos/id/1011/1080/1350", "https://picsum.photos/id/1025/1080/1080"],
  secondsPerSlide: 3,
  musicSrc: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
};
