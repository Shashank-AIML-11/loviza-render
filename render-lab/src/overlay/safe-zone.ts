import type { Zone } from "./types";

// 1080x1920 portrait. A presenter sits in the middle: head and shoulders roughly y 420..1180, the full width.
// Graphics live above and below that band, or in the side margins next to the shoulders, never over the face.
export const SAFE: Record<Zone, { x: number; y: number; w: number; align: "left" | "right" | "center" }> = {
  top: { x: 90, y: 150, w: 900, align: "center" },
  upperLeft: { x: 60, y: 300, w: 380, align: "left" },
  upperRight: { x: 640, y: 300, w: 380, align: "right" },
  lowerLeft: { x: 60, y: 1230, w: 480, align: "left" },
  lowerRight: { x: 540, y: 1230, w: 480, align: "right" },
  lower: { x: 90, y: 1260, w: 900, align: "center" },
  // "center" is only for scenes with no presenter (a real photo or product clip behind)
  center: { x: 90, y: 700, w: 900, align: "center" },
};

export const CAPTION_Y = 1560;
