import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { Overlay } from "./types";
import { SAFE } from "./safe-zone";

/** Places a graphic in its zone, pops it in on its word (spring) and fades it out after `hold` seconds. */
export const Timed: React.FC<{ o: Overlay; children: React.ReactNode }> = ({ o, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = Math.round(o.at * fps);
  const hold = Math.round((o.hold ?? 1.8) * fps);
  const local = frame - start;
  if (local < 0 || local > hold + 8) return null;
  const pop = spring({ frame: local, fps, config: { damping: 13, stiffness: 170, mass: 0.7 } });
  const out = interpolate(local, [hold, hold + 8], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const z = SAFE[o.zone ?? "top"];
  const slide = (1 - pop) * 36;
  return (
    <div
      style={{
        position: "absolute",
        left: z.x,
        top: z.y,
        width: z.w,
        display: "flex",
        justifyContent: z.align === "left" ? "flex-start" : z.align === "right" ? "flex-end" : "center",
        opacity: Math.min(1, pop * 1.4) * out,
        transform: `translateY(${slide}px) scale(${0.86 + 0.14 * pop})`,
      }}
    >
      {children}
    </div>
  );
};
