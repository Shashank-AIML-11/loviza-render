import type { SceneReelProps } from "./types";

// Review demo: the shape of the best reference reel, written for LOVIZA. Stand-in presenter unless a keyed clip is given.
export const sceneDemo: SceneReelProps = {
  width: 1080, height: 1920, fps: 30, durationSec: 30,
  brand: { primary: "#2f6b1f", accent: "#c6f432", onAccent: "#10200a", name: "LOVIZA", logoUrl: null },
  presenter: null,
  scenes: [
    { at: 0, end: 4.6, bg: "paper", lead: "Your first month of posting", title: "Costs You Hours", icon: "clock", presenter: "center", cards: [
      { slot: "left", at: 1.2, card: { kind: "rate", label: "Agency fee", value: "₹30,000", unit: "/mo", delta: "vs ₹1,499" } },
    ] },
    { at: 4.6, end: 9.6, bg: "dark", lead: "You don't know how to", title: "Plan A Week", icon: "calendar", presenter: "right", cards: [
      { slot: "left", at: 5.6, card: { kind: "panels", panels: [
        { title: "Ideas", lines: ["what to post?", "???"] }, { title: "Design", lines: ["canva_final_v7.png"] },
        { title: "Captions", lines: ["hmm...", "no time"] }, { title: "Timing", lines: ["when is best?"] },
      ], progressLabel: "Posts ready this week", progress: 0, total: 7 } },
    ] },
    { at: 9.6, end: 14.4, bg: "paper", lead: "Customers message at night", title: "Reply Fast", icon: "chat-circle", presenter: "left", cards: [
      { slot: "right", at: 10.4, card: { kind: "chat", name: "New customer", status: "Active now", messages: [
        { from: "them", text: "Do you have a slot today?" }, { from: "them", text: "Price for a haircut?" }, { from: "me", text: "Yes, 5 pm works. ₹499" } ], foot: "Replied in 20 seconds" } },
    ] },
    { at: 14.4, end: 19.2, bg: "dark", lead: "Eventually you notice", title: "Posts That Work", icon: "chart-bar", presenter: "right", cards: [
      { slot: "left", at: 15.3, card: { kind: "scan", header: "Weekly report · top posts", rows: [
        { text: "Reel: Bridal makeover" , flag: "best" }, { text: "Offer: 20% off facials" }, { text: "Tip: Hair care at home", flag: "saved" } ] } },
    ] },
    { at: 19.2, end: 24.2, bg: "paper", lead: "Every post, on time", title: "Daily, On Autopilot", presenter: "center", cards: [
      { slot: "bottomLeft", at: 20, card: { kind: "tracker", title: "Time spent on posting", big: "0h 12m", sub: "This week", bars: [0.2, 0.15, 0.1, 0.12, 0.08], tag: "-91%" } },
      { slot: "bottomRight", at: 21, card: { kind: "fit", title: "Your brand", score: "98", verdict: "Good fit", items: ["Posts daily", "Matches your tone", "Never misses a day"] } },
    ] },
    { at: 24.2, end: 30, bg: "dark", lead: "Start today", title: "LOVIZA", sub: "AI social media for ₹1,499 a month", presenter: "center", cards: [
      { slot: "top", at: 25.5, card: { kind: "pill", text: "Sign up at app.loviza.click", tone: "accent" } },
    ] },
  ],
};
