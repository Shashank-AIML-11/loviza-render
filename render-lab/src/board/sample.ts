import type { BoardProps } from "./types";

// Sample board reel (a dental clinic) in the shape the app sends. Times are example values on an even speaking pace.
const text = "Still chasing patients by hand? One system runs your clinic. The front desk answers every call and books the slot. Recalls remind patients when the checkup is due. No shows get a same hour follow up. Your reviews grow on every channel. Comment BOOK and we will show you.";
const words = text.split(" ").map((w, i) => ({ w, s: 0.3 + i * 0.36, e: 0.3 + i * 0.36 + 0.3 }));
// time of the first spoken word equal to `k` that comes after the word `after` (so repeated words resolve in order)
const at = (k: string, after = "") => {
  const from = after ? words.findIndex((x) => x.w.toLowerCase().replace(/[^a-z]/g, "") === after) : 0;
  const hit = words.slice(Math.max(0, from)).find((x) => x.w.toLowerCase().replace(/[^a-z]/g, "") === k);
  return Math.max(0, (hit?.s ?? 0) - 0.1);
};

export const boardSample: BoardProps = {
  width: 1080, height: 1920, fps: 30,
  durationSec: Math.ceil(words[words.length - 1]!.e + 1.2),
  brand: { primary: "#14213d", accent: "#f59e0b", onAccent: "#14213d", name: "Smile Care Dental", logoUrl: null },
  words,
  voices: [],
  captions: true,
  captionStyle: "kinetic",
  cards: [
    { kind: "title", at: 0, title: "One system runs your dental clinic", sub: "Smile Care Dental" },
    { kind: "checklist", at: at("front"), chapter: "Front desk", title: "Every call, handled", items: [{ text: "Answers every call", icon: "phone" }, { text: "Books the slot", icon: "calendar" }, { text: "Sends the confirmation", icon: "send" }], times: [at("answers"), at("books"), at("slot")] },
    { kind: "week", at: at("recalls"), chapter: "Recalls", title: "Checkups never missed", note: "Reminder when the checkup is due", days: ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"] },
    { kind: "flow", at: at("shows"), chapter: "No shows", title: "Gaps get filled", steps: [{ text: "Patient misses a slot", icon: "clock" }, { text: "Same hour follow up", icon: "message" }, { text: "Slot rebooked", icon: "calendar" }], times: [at("shows"), at("same"), at("follow")] },
    { kind: "channels", at: at("reviews"), chapter: "Reviews", title: "Growing on every channel", channels: ["google", "instagram", "facebook", "whatsapp"] },
    { kind: "cta", at: at("comment"), title: "Want this for your clinic?", keyword: "BOOK", sub: "We will show you what is possible." },
  ],
};
