// The data a board reel render is given. One continuous canvas of cards; the camera moves to the card being spoken about.

export interface BoardBrand {
  primary: string; // pills, headers
  accent: string; // ticks, bars, highlights
  onAccent: string;
  name: string;
  logoUrl?: string | null;
}

/** What the director picked to show for a scene (the items it uses are the card's own). */
export type SceneSpec =
  | { type: "terminal" | "browser" | "chat" | "search" | "versus" | "statement"; lines?: string[] }
  | { type: "price"; from: string; to: string }
  | { type: "count"; value: string };

interface Common {
  /** Director's pick for the studio look; absent = the default object for the card kind. */
  scene?: SceneSpec;
  /** Second each line of the picture appears (the word that says it). */
  times?: number[];
  /** Second the camera arrives at this card (the start of the word that introduces it). */
  at: number;
  /** Small chapter label shown in the pill above the card, e.g. "DISCOVERY". The number is added automatically. */
  chapter?: string;
  title: string;
}
type Timed = { times?: number[] }; // second each inner item appears (the word that names it)

export type Card =
  | (Common & { kind: "title"; sub?: string; imageUrl?: string })
  | (Common & Timed & { kind: "checklist"; items: Array<{ text: string; icon?: string }> })
  | (Common & Timed & { kind: "bars"; bars: Array<{ label: string; value: number; display?: string }> })
  | (Common & Timed & { kind: "week"; days?: string[]; note?: string })
  | (Common & Timed & { kind: "channels"; channels: string[] })
  | (Common & Timed & { kind: "stats"; stats: Array<{ value: string; label: string }> })
  | (Common & Timed & { kind: "flow"; steps: Array<{ text: string; icon?: string }> })
  | (Common & { kind: "keypoint"; text: string; icon?: string; imageUrl?: string })
  | (Common & { kind: "photo"; imageUrl: string; caption?: string })
  | (Common & { kind: "cta"; sub?: string; keyword?: string; imageUrl?: string });

export type BoardProps = {
  width: number;
  height: number;
  fps: number;
  durationSec: number;
  brand: BoardBrand;
  cards: Card[];
  /** Spoken words with start seconds (heard from the real voice). Drives the captions. */
  words: Array<{ w: string; s: number; e: number }>;
  /** Voice files with the second each starts (one per scene). */
  voices: Array<{ src: string; at: number }>;
  musicSrc?: string | null;
  captions?: boolean;
  captionStyle?: "classic" | "kinetic";
  /** Studio look (dark, animated). Chosen by the app per reel. */
  look?: "midnight" | "ink" | "aurora" | "cream";
  /** Shown as a tiny stamp so a render proves which build made it. */
  build?: string;
};
