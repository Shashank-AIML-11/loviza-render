import type { ReelProps } from "./overlay/types";

// A sample reel in the shape the app will send. Words and overlay times are example values.
const text = "Most creators post daily but never pick one niche. Pick one niche and your reach can grow fast. We grew a brand to 183 crore revenue. Save this reel.";
const words = text.split(" ").map((w, i) => ({ w, s: 0.3 + i * 0.34, e: 0.3 + i * 0.34 + 0.28 }));
const at = (word: string) => words.find((x) => x.w.toLowerCase().startsWith(word))?.s ?? 0;

export const sample: ReelProps = {
  width: 1080,
  height: 1920,
  fps: 30,
  durationSec: 11,
  background: { type: "color", color: "#e9edf2" },
  words,
  captions: true,
  captionStyle: "kinetic",
  brand: { primary: "#1e293b", accent: "#f97316", onAccent: "#ffffff", name: "Sample Brand" },
  overlays: [
    { type: "chip", at: at("creators"), zone: "upperLeft", text: "Creator", icon: "🎬" },
    { type: "kinetic", at: at("pick"), hold: 2.6, zone: "top", text: "One niche", emphasis: "niche" },
    { type: "chip", at: at("reach"), zone: "upperRight", text: "More reach" },
    { type: "stat", at: at("183"), hold: 2.4, zone: "lowerLeft", value: "₹183 Cr", label: "Revenue" },
    { type: "profile", at: at("brand"), zone: "lowerRight", name: "Sample Brand", handle: "@samplebrand", note: "5 lakh followers" },
    { type: "underline", at: at("save"), zone: "top", text: "Save this reel" },
  ],
};
