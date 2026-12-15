export type CanvasNode = { label: string; icon: string; note?: string };
export type CanvasLayout = 'steps' | 'checklist' | 'flow' | 'dashboard' | 'stat' | 'chart' | 'chat' | 'iso' | 'timeline' | 'menu' | 'quote' | 'bento' | 'orbit' | 'stack' | 'morph' | 'demo' | 'versus' | 'price';
/** The overall visual treatment of a reel. */
export type CanvasLook = 'clean' | 'glass' | 'aurora' | 'neon' | 'switch' | 'metal' | 'mono';
export type CanvasChapter = {
  title: string; line: string; icon: string; color: string; nodes: CanvasNode[];
  /** How the room shows its steps. Absent means 'steps'. */
  layout?: CanvasLayout;
  /** Only for layout 'stat': a number taken from the brand's own facts, e.g. { value: '26 years', label: 'of orthodontics' }. */
  stat?: { value: string; label: string };
  /** Only for layout 'chart': 2 to 4 bars whose numbers all come from the brand's own facts. */
  chart?: Array<{ label: string; value: number; unit?: string }>;
  /** Only for layout 'quote': words that appear in the brand's own text, with who said them. */
  quote?: { text: string; by: string };
  /** Only for layout 'demo': which scripted screen to play. */
  /** One word or phrase of the headline to highlight. */
  emphasis?: string;
  /** Only for layout 'price': figures that come from the brand's own text. `was` is optional and larger than `now`. */
  price?: { was?: string; now: string; label: string };
  demo?: 'search' | 'form' | 'notify';
  /** Short source chip for a room that shows a figure, e.g. 'Source: Apple Dental'. Only the brand's own figures are shown, so the source is the brand. */
  source?: string;
  /** Only for layout 'versus': two columns, without and with. */
  versus?: { left: { title: string; items: string[] }; right: { title: string; items: string[] } };
};
export type CanvasTiming = { hook: number; chapters: Array<{ at: number; dur: number }>; outroAt: number; total: number };
export type CanvasSpec = {
  brand: { name: string; ink: string; paper: string; accent: string; logoUrl?: string | null;
    /** Set per room by the reel: surface colour of cards inside the room, and the look and darkness of the room. */
    card?: string; look?: CanvasLook; dark?: boolean };
  look?: CanvasLook;
  hook: string;
  /** A teaser for the next reel, shown at the end. */
  next?: string;
  chapters: CanvasChapter[];
  cta: string;
  fps: number;
  chapterSec: number;
  /** Narration-driven times (seconds). When absent every chapter gets chapterSec. */
  timing?: CanvasTiming;
  /** One voice file per segment: hook, each chapter, closing line. */
  voices?: Array<{ src: string; at: number }>;
  /** The spoken text of each segment, same order as voices; drives the captions. */
  says?: string[];
  /** Real word times for each segment of `says`: one start second per word, from the start of that voice clip. Null for a segment means spread evenly. */
  wordTimes?: Array<number[] | null>;
  /** Stored cinematic clips (AI footage the brand already owns): one behind the opening, one behind the ending. Rooms stay drawn in code. */
  heroClips?: Array<{ src: string; where: 'hook' | 'outro' }>;
  musicSrc?: string | null;
  /** Beat times of the music (seconds), found when the render starts. Camera arrivals land on the nearest beat. */
  beats?: number[];
};
