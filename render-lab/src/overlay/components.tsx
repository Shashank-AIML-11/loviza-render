import React from "react";
import { Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { Brand, Overlay } from "./types";

export const FONT = "'Inter','Noto Sans Devanagari','Segoe UI',Arial,sans-serif";
const shadow = "0 18px 50px rgba(15,23,42,.28)";

type Of<T extends Overlay["type"]> = Extract<Overlay, { type: T }>;

/** Big words that land one by one; the emphasised word takes the brand accent. */
export const Kinetic: React.FC<{ o: Of<"kinetic">; brand: Brand }> = ({ o, brand }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = Math.round(o.at * fps);
  const words = o.text.split(/\s+/).filter(Boolean);
  const emph = (o.emphasis ?? "").toLowerCase();
  return (
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 92, lineHeight: 1.04, color: "#0f172a", textAlign: "center", letterSpacing: -2, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 22px" }}>
      {words.map((w, i) => {
        const p = spring({ frame: frame - start - i * 4, fps, config: { damping: 12, stiffness: 190 } });
        const hot = emph && w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "") === emph.replace(/[^\p{L}\p{N}]/gu, "");
        return (
          <span key={i} style={{ display: "inline-block", transform: `translateY(${(1 - p) * 40}px) rotate(${(1 - p) * -3}deg)`, opacity: Math.min(1, p * 1.5), color: hot ? brand.accent : "#0f172a" }}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

/** A short label pill, like "Creator" or "One niche". */
export const Chip: React.FC<{ o: Of<"chip">; brand: Brand }> = ({ o, brand }) => (
  <div style={{ fontFamily: FONT, display: "flex", alignItems: "center", gap: 14, background: "#fff", color: "#0f172a", borderRadius: 999, padding: "20px 38px", fontWeight: 800, fontSize: 48, boxShadow: shadow, border: `4px solid ${brand.accent}` }}>
    {o.icon ? <span style={{ fontSize: 46 }}>{o.icon}</span> : <span style={{ width: 18, height: 18, borderRadius: 99, background: brand.accent }} />}
    {o.text}
  </div>
);

/** A number with a label, counted up to its value when it is a plain number. */
export const Stat: React.FC<{ o: Of<"stat">; brand: Brand }> = ({ o, brand }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = interpolate(frame - Math.round(o.at * fps), [0, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const m = o.value.match(/^([^\d]*)(\d[\d,]*)(.*)$/);
  const shown = m ? `${m[1]}${Math.round(Number(m[2]!.replace(/,/g, "")) * t).toLocaleString("en-IN")}${m[3]}` : o.value;
  return (
    <div style={{ fontFamily: FONT, background: brand.primary, color: brand.onAccent === "#ffffff" ? "#fff" : "#fff", borderRadius: 40, padding: "30px 44px", boxShadow: shadow, minWidth: 360 }}>
      <div style={{ fontSize: 104, fontWeight: 900, lineHeight: 1, letterSpacing: -3, color: "#fff" }}>{shown}</div>
      <div style={{ fontSize: 36, fontWeight: 700, marginTop: 10, color: "rgba(255,255,255,.85)" }}>{o.label}</div>
      <div style={{ height: 8, width: 120, borderRadius: 9, background: brand.accent, marginTop: 18 }} />
    </div>
  );
};

/** A real product/app screenshot inside a phone frame. */
export const Phone: React.FC<{ o: Of<"phone">; brand: Brand }> = ({ o, brand }) => (
  <div style={{ fontFamily: FONT, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
    <div style={{ width: 300, height: 540, borderRadius: 48, background: "#0f172a", padding: 12, boxShadow: shadow }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 38, overflow: "hidden", background: "#e2e8f0" }}>
        <Img src={o.imageUrl} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
    </div>
    {o.caption ? <div style={{ background: brand.accent, color: brand.onAccent, fontWeight: 800, fontSize: 32, padding: "10px 26px", borderRadius: 99 }}>{o.caption}</div> : null}
  </div>
);

/** A person or brand card: avatar, name, handle and a short note. */
export const Profile: React.FC<{ o: Of<"profile">; brand: Brand }> = ({ o, brand }) => (
  <div style={{ fontFamily: FONT, display: "flex", alignItems: "center", gap: 22, background: "#fff", borderRadius: 36, padding: "22px 34px 22px 22px", boxShadow: shadow, maxWidth: 720 }}>
    {o.imageUrl ? (
      <Img src={o.imageUrl} style={{ width: 112, height: 112, borderRadius: 99, objectFit: "cover", border: `5px solid ${brand.accent}` }} />
    ) : (
      <div style={{ width: 112, height: 112, borderRadius: 99, background: brand.accent, color: brand.onAccent, fontSize: 52, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center" }}>{o.name.slice(0, 1).toUpperCase()}</div>
    )}
    <div>
      <div style={{ fontSize: 44, fontWeight: 900, color: "#0f172a", lineHeight: 1.1 }}>{o.name}</div>
      {o.handle ? <div style={{ fontSize: 30, fontWeight: 600, color: "#64748b" }}>{o.handle}</div> : null}
      {o.note ? <div style={{ fontSize: 32, fontWeight: 800, color: brand.primary, marginTop: 6 }}>{o.note}</div> : null}
    </div>
  </div>
);

/** A phrase with a highlighter stroke drawn under it. */
export const Underline: React.FC<{ o: Of<"underline">; brand: Brand }> = ({ o, brand }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const draw = interpolate(frame - Math.round(o.at * fps) - 6, [0, 12], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ fontFamily: FONT, position: "relative", fontSize: 74, fontWeight: 900, color: "#0f172a", letterSpacing: -1.5, padding: "0 12px" }}>
      <div style={{ position: "absolute", left: 0, bottom: 4, height: 26, width: `${draw}%`, background: brand.accent, opacity: 0.55, borderRadius: 8 }} />
      <span style={{ position: "relative" }}>{o.text}</span>
    </div>
  );
};

export const renderOverlay = (o: Overlay, brand: Brand): React.ReactNode => {
  switch (o.type) {
    case "kinetic": return <Kinetic o={o} brand={brand} />;
    case "chip": return <Chip o={o} brand={brand} />;
    case "stat": return <Stat o={o} brand={brand} />;
    case "phone": return <Phone o={o} brand={brand} />;
    case "profile": return <Profile o={o} brand={brand} />;
    case "underline": return <Underline o={o} brand={brand} />;
  }
};
