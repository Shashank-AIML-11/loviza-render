import type { SceneReelProps } from "./types";

// The reference reel rebuilt from its beats in the bright look (stage-4 fixture; also a render check: `remotion still ... --props`).
export const sampleBright: SceneReelProps = {
  width: 1080, height: 1920, fps: 30, durationSec: 40,
  brand: { primary: "#2f6b1f", accent: "#c6f432", onAccent: "#10200a", name: "LOVIZA", logoUrl: null, site: "app.loviza.click" },
  presenter: null,
  scenes: [
    { at: 0, end: 5, bg: "bright", title: "Agencies charge ₹15,000", presenter: "hidden", cards: [], piece: { kind: "logos", brands: ["instagram", "youtube", "linkedin", "x", "facebook", "threads"], big: "₹15,000", caption: "for 10–15 accounts" } },
    { at: 5, end: 10, bg: "bright", title: "Write once, post everywhere", presenter: "hidden", cards: [], piece: { kind: "compose", channels: ["instagram", "linkedin", "x"], text: "Our new batch starts Monday. Seats are limited!", button: "Scheduling…" } },
    { at: 10, end: 15, bg: "bright", title: "Connect all your accounts", presenter: "hidden", cards: [], piece: { kind: "accounts", title: "Connected accounts", items: [{ brand: "instagram", name: "Instagram" }, { brand: "youtube", name: "YouTube" }, { brand: "linkedin", name: "LinkedIn" }, { brand: "whatsapp", name: "WhatsApp" }] } },
    { at: 15, end: 20, bg: "bright", title: "Your whole week, planned", presenter: "hidden", cards: [], piece: { kind: "schedule", days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], posts: [{ day: 0, row: 0, brand: "instagram" }, { day: 1, row: 1, brand: "linkedin" }, { day: 2, row: 0, brand: "youtube" }, { day: 3, row: 2, brand: "x" }, { day: 4, row: 1, brand: "instagram" }, { day: 5, row: 0, brand: "facebook" }, { day: 6, row: 2, brand: "linkedin" }] } },
    { at: 20, end: 25, bg: "bright", title: "Run it on your own server", presenter: "hidden", cards: [], piece: { kind: "terminal", title: "bash", lines: ["$ git clone loviza", "$ docker compose up -d", "Container loviza started", "✔ Ready on port 3000"] } },
    { at: 25, end: 30, bg: "bright", title: "Connects to your tools", presenter: "hidden", cards: [], piece: { kind: "flow", center: "LOVIZA", nodes: [{ label: "n8n", brand: "n8n" }, { label: "Drive", brand: "googledrive" }, { label: "Sheets", brand: "googlesheets" }, { label: "WhatsApp", brand: "whatsapp" }, { label: "Stripe", brand: "stripe" }] } },
    { at: 30, end: 35, bg: "bright", title: "Follow for more", presenter: "hidden", cards: [], piece: { kind: "profile", name: "Sahyro Tech", handle: "@sahyro.tech", brand: "instagram", stats: [{ k: "Posts", v: "128" }, { k: "Followers", v: "12.4K" }], button: "Follow" } },
    { at: 35, end: 40, bg: "bright", title: "Share with a friend", presenter: "hidden", cards: [], piece: { kind: "clips", source: "Full video", clips: ["Hook", "Tip one", "Tip two"] } },
  ],
};
