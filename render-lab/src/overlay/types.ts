// The data a reel render is given. The app builds this JSON (voice word times, designed overlays, real brand assets).

/** Where on the 1080x1920 frame a graphic may sit. The middle band is the presenter's, so graphics never use it. */
export type Zone = "top" | "upperLeft" | "upperRight" | "lowerLeft" | "lowerRight" | "lower" | "center";

export interface Brand {
  primary: string;
  accent: string;
  onAccent: string; // readable text colour on top of accent
  name: string;
  logoUrl?: string | null;
}

interface Base {
  /** Second the graphic appears (the start of the word that triggers it). */
  at: number;
  /** How long it stays, in seconds (default 1.8). */
  hold?: number;
  zone?: Zone;
}

export type Overlay =
  | (Base & { type: "kinetic"; text: string; emphasis?: string })
  | (Base & { type: "chip"; text: string; icon?: string })
  | (Base & { type: "stat"; value: string; label: string })
  | (Base & { type: "phone"; imageUrl: string; caption?: string })
  | (Base & { type: "profile"; name: string; handle?: string; imageUrl?: string; note?: string })
  | (Base & { type: "underline"; text: string });

export type ReelProps = {
  width: number;
  height: number;
  fps: number;
  durationSec: number;
  /** What sits behind the graphics: the presenter clip, a real photo/clip, or a plain colour. */
  background: { type: "video" | "image" | "color"; src?: string; color?: string };
  /** Voice track (one mp3 for the whole reel). Left out when the presenter clip already carries the voice. */
  voiceSrc?: string | null;
  musicSrc?: string | null;
  /** Spoken words with start seconds, heard from the real voice (Whisper). Drives the captions. */
  words: Array<{ w: string; s: number; e: number }>;
  overlays: Overlay[];
  brand: Brand;
  /** Show word-by-word captions in the lower band. */
  captions?: boolean;
  /** "classic" keeps the plain highlighted words; "kinetic" pops each word on a brand-coloured pill. */
  captionStyle?: "classic" | "kinetic";
};
