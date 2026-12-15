import type { BoardProps } from "../board/types";

// Demo reel that exercises every director picture (price, terminal, browser, chat, search, versus, count). Used for review stills only.
const text = "Agencies charge thirty thousand. We charge only five hundred. Tell the AI about your brand. It builds your plan. Show up on Google with your own website. Reply to every WhatsApp message fast. Save forty percent when you pay yearly. Old posting by hand instead of one system. Comment BOOK to start.";
const words = text.split(" ").map((w, i) => ({ w, s: 0.3 + i * 0.34, e: 0.3 + i * 0.34 + 0.28 }));
const row = (t: string, icon: string) => ({ text: t, icon });
export const studioDemo: BoardProps = {
  width: 1080, height: 1920, fps: 30, durationSec: 35,
  brand: { primary: "#1d4ed8", accent: "#22c55e", onAccent: "#052e1c", name: "Loviza", logoUrl: null },
  words, voices: [], captions: true, captionStyle: "kinetic", look: "aurora",
  cards: [
    { kind: "keypoint", at: 0, title: "Agency cost vs Loviza", text: "Agency cost vs Loviza", icon: "money", scene: { type: "price", from: "\u20b930,000", to: "\u20b9500" } },
    { kind: "checklist", at: 4.5, title: "Tell the AI, get a plan", items: [row("Describe your brand", "pen"), row("AI builds the week", "sparkles"), row("Posts go out on time", "send")], times: [5.4, 6.6, 7.8], scene: { type: "terminal", lines: ["describe my brand in two lines", "build my week of posts", "schedule every post for 9 am"] } },
    { kind: "checklist", at: 9.5, title: "Show up on Google", items: [row("Own website", "globe"), row("Local search", "map"), row("Reviews", "star")], times: [10.4, 11.4, 12.4], scene: { type: "browser" } },
    { kind: "checklist", at: 14, title: "Reply fast on WhatsApp", items: [row("Do you have a slot today?", "message"), row("Yes, 5 pm works", "check"), row("Booked, see you", "calendar")], times: [14.8, 16, 17.2], scene: { type: "chat", lines: ["Do you have a slot today?", "Yes, 5 pm works. Shall I book it?", "Please do"] } },
    { kind: "keypoint", at: 18.8, title: "Pay yearly, save", text: "Pay yearly, save", icon: "tag", scene: { type: "count", value: "40%" } },
    { kind: "checklist", at: 22.5, title: "One system, not ten tools", items: [row("Posting by hand", "pen"), row("One system", "zap")], times: [23.4, 25], scene: { type: "versus" } },
    { kind: "checklist", at: 26.5, title: "Find what works", items: [row("Best posting time", "clock"), row("Top hooks", "trophy"), row("Reels that win", "video")], times: [27.4, 28.4, 29.4], scene: { type: "search", lines: ["best time to post for my brand", "Best posting time", "Top hooks", "Reels that win"] } },
    { kind: "keypoint", at: 29.6, title: "No marketer needed", text: "No marketer needed", icon: "bulb", times: [30], scene: { type: "statement", lines: ["Your brand posts every day without you lifting a finger"] } },
    { kind: "cta", at: 31.8, title: "Want this for your brand?", keyword: "BOOK", sub: "We will show you." },
  ],
};
