// The data a presenter-scenes reel is given. A cut-out presenter talks while designed scenes change around them:
// a lead-in line, a bold headline, and animated cards that appear on the words that say them.

export interface SceneBrand {
  industry?: string;
  primary: string;
  accent: string;
  onAccent: string;
  name: string;
  logoUrl?: string | null;
  /** Small footer line, e.g. the brand's website. */
  site?: string | null;
  /** The brand's WhatsApp number, shown in the footer with the website. */
  whatsapp?: string | null;
}

/**
 * A full-width animated picture for the bright look. Each one shows what the voice is saying: logos arriving, accounts
 * being ticked, a post being written, a week filling up, a command typed, tools joined to a centre, a profile followed.
 * Brand names are keys of BRAND_LOGOS (brands.ts); anything unknown is drawn as a letter chip.
 */
export type Piece =
  | { kind: "logos"; brands: string[]; big?: string; caption?: string }
  | { kind: "accounts"; title?: string; items: Array<{ brand: string; name: string }> }
  | { kind: "compose"; title?: string; channels: string[]; text: string; button: string }
  | { kind: "schedule"; title?: string; days: string[]; posts: Array<{ day: number; row: number; brand: string }>; rows?: number }
  | { kind: "terminal"; title?: string; lines: string[] }
  | { kind: "flow"; center: string; centerBrand?: string; nodes: Array<{ label: string; brand?: string; icon?: string }> }
  | { kind: "profile"; name: string; handle: string; brand?: string; stats: Array<{ k: string; v: string }>; button: string; done?: string }
  | { kind: "clips"; source: string; clips: string[] }
  | { kind: "stat"; value: string; label: string; sub?: string }
  | { kind: "chat"; name: string; messages: Array<{ from: "them" | "me"; text: string }> }
  | { kind: "editorial"; headline: string; kicker?: string; motif: "spotlight" | "orbit" | "ribbon" | "layers"; mood?: "clinical" | "luxury" | "cinematic" | "warm" | "bold"; layout?: "left" | "center" | "right" };

export type SceneCard =
  | { kind: "rate"; label: string; value: string; unit?: string; delta?: string; tag?: string }
  | { kind: "invoice"; title: string; rows: Array<{ k: string; v: string }>; stamp?: string; total?: string; totalLabel?: string; imageUrl?: string; badge?: string }
  | { kind: "chat"; name: string; status?: string; messages: Array<{ from: "them" | "me"; text: string }>; foot?: string }
  | { kind: "panels"; panels: Array<{ title: string; lines: string[]; locked?: boolean }>; progressLabel: string; progress: number; total: number }
  | { kind: "select"; header: string; options: Array<{ label: string; note?: string }>; pick: number }
  | { kind: "scan"; header: string; rows: Array<{ text: string; flag?: string }> }
  | { kind: "tracker"; title: string; big: string; sub?: string; bars?: number[]; line?: string; tag?: string }
  | { kind: "files"; header?: string; names: string[] }
  | { kind: "fit"; title: string; score: string; verdict: string; items: string[] }
  | { kind: "pill"; text: string; tone?: "danger" | "accent" | "dark" }
  /** Countdown item: the item card plus a tracker row of all items (done ones ticked). */
  | { kind: "rank"; index: number; total: number; name: string; tag?: string; lines: string[]; names: string[] }
  /** Two stacked panels: the old way / myth above, the new way / fact below. */
  | { kind: "versus"; leftLabel: string; leftLines: string[]; rightLabel: string; rightLines: string[] }
  /** A stepper: earlier steps ticked, the active one lit, later ones dim. */
  | { kind: "steps"; steps: string[]; active: number }
  /** A ticked list: things included, requirements, tips. */
  | { kind: "checks"; title?: string; items: string[] };

/** Where a card sits on the 1080 wide frame. The presenter takes the other side. */
export type Slot = "left" | "right" | "center" | "top" | "mid" | "bottomLeft" | "bottomRight";

export interface Scene {
  /** Reel seconds this scene starts and ends. */
  at: number;
  end: number;
  /** paper = light grey, dark = the brand's deep colour. */
  bg: "paper" | "dark" | "bright";
  /** Small italic serif line above the headline. */
  lead?: string;
  /** The bold headline (2 to 5 words). */
  title: string;
  /** Bright look: the scene tells the nth step ("STEP 2" tag above the headline). */
  step?: number;
  /** A small italic line under the headline. */
  sub?: string;
  /** Where the presenter stands in this scene. */
  presenter: "left" | "center" | "right" | "hidden";
  /** Real footage or a product photo behind the scene (a dark scrim keeps the words readable). Needs bg: "dark". */
  footage?: { src: string; kind: "video" | "image"; move?: "push" | "pull" | "panLeft" | "panRight" | "tiltUp" | "tiltDown" | "drift" };
  /** A Phosphor icon name drawn as a badge above the headline (see icons.ts). */
  icon?: string;
  /** Bright look only: the full-width picture for this scene. */
  piece?: Piece;
  /** Bright look only: draw the piece inside a device (a phone or a browser window) so it reads as a real screen. */
  frame?: { device: "phone" | "browser"; url?: string };
  /** Bright look only: the second each item of the piece appears (the word that says it). Missing = spread evenly. */
  pieceAt?: number[];
  /** Cards, each with the second it appears (the spoken word) and where it sits. */
  cards: Array<{ card: SceneCard; slot: Slot; at?: number }>;
}

export type SceneReelProps = {
  width: number;
  height: number;
  fps: number;
  durationSec: number;
  brand: SceneBrand;
  scenes: Scene[];
  /**
   * The cut-out presenter. The app sends { url, key: "green" } (a green-screen clip); the render pipeline keys it into
   * { src, keyed: true } (a transparent webm) before the reel is drawn. Absent = a stand-in figure (demo only).
   */
  presenter?: { src: string; keyed: true } | { url: string; key: "green" } | null;
  /** Every spoken word with its start and end second; drawn as animated captions unless captions is false. */
  words?: Array<{ w: string; s: number; e: number }>;
  captions?: boolean;
  voiceSrc?: string | null;
  /** One voice file per scene (faceless reels), each starting at the given second. */
  voices?: Array<{ src: string; at: number }>;
  musicSrc?: string | null;
  /** The brand's signature clip: its own clips (6 s each) played back-to-back, looping, behind every scene. */
  signature?: Array<{ src: string; dur: number; rate?: number; trim?: number; zoom?: number }>;
  /** Robo (hero) pictures in different situations, shown as drifting cards on some plain scenes so reels differ. */
  heroPics?: string[];
  /** The brand's hero product with the background removed (transparent PNG); shown on every plain scene. */
  hero?: string | null;
  /** Shown as a tiny stamp so a render proves which build made it. */
  build?: string;
};
