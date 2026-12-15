import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { Scene, SceneBrand } from "./types";
import { lum, rgba, SANS } from "./theme";

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const ease = (n: number) => 1 - Math.pow(1 - clamp(n), 3);
const tooth =
  "M0 -128 C-84 -166 -159 -130 -151 -37 C-145 19 -122 28 -117 88 C-111 169 -65 205 -44 143 C-27 93 -28 49 0 49 C28 49 27 93 44 143 C65 205 111 169 117 88 C122 28 145 19 151 -37 C159 -130 84 -166 0 -128Z";

/** Illustrations are symbolic. Never simulate a patient's results. */
export function DentalEditorial({
  scene,
  brand,
  index,
}: {
  scene: Scene;
  brand: SceneBrand;
  index: number;
}) {
  const { fps } = useVideoConfig();
  const t = useCurrentFrame() / fps - scene.at;
  const duration = scene.end - scene.at;
  const p = clamp(t / duration);
  const enter = ease(t / 0.48);
  const exit = clamp((t - duration + 0.28) / 0.28);
  const ink = lum(brand.primary) < 145 ? brand.primary : "#132b3a";
  const accent = lum(brand.accent) < 178 ? brand.accent : ink;
  const piece = scene.piece;
  if (piece?.kind !== "editorial") return null;
  const message = piece.headline;
  const words = scene.title + " " + message;
  const art = /cost|price|estimate|fee|payment/i.test(words)
    ? "estimate"
    : /bite|meet|jaw/i.test(words)
      ? "bite"
      : /option|choice|which|compare/i.test(words)
        ? "choice"
        : /brace|align/i.test(words)
          ? "braces"
          : "tooth";
  const dark = art === "bite" || art === "choice";
  const stroke = dark ? "white" : ink;
  const detail = dark ? "#bfefef" : accent;
  const appear = (delay: number) => ease((t - delay) / 0.55);
  const draw = (delay: number) => ({
    pathLength: 1,
    strokeDasharray: 1,
    strokeDashoffset: 1 - appear(delay),
  });
  const showMessage = message.trim().toLowerCase() !== scene.title.trim().toLowerCase();
  const size = (text: string, max: number) =>
    Math.min(
      max,
      Math.floor(1150 / Math.max(1, ...text.split(/\s+/).map((w) => w.length))),
      Math.floor(2450 / text.length),
    );
  return (
    <div
      style={{
        position: "absolute",
        left: 62,
        right: 74,
        top: 205,
        height: 1260,
        fontFamily: SANS,
        color: ink,
        opacity: enter * (1 - exit),
        transform: `translateY(${(1 - enter) * 42 - exit * 30}px)`,
      }}
    >
      <div
        style={{
          display: "flex",
          gap: 20,
          alignItems: "center",
          fontSize: 32,
          fontWeight: 750,
          color: accent,
          letterSpacing: 2,
        }}
      >
        <span>{String(index + 1).padStart(2, "0")}</span>
        <div style={{ flex: 1, height: 4, background: rgba(accent, 0.18) }}>
          <div style={{ width: p * 100 + "%", height: "100%", background: accent }} />
        </div>
        <span style={{ maxWidth: 650, fontSize: size(brand.name, 32) }}>{brand.name}</span>
      </div>
      <div
        style={{
          marginTop: 38,
          fontSize: size(scene.title, 106),
          fontWeight: 850,
          letterSpacing: "-.045em",
          lineHeight: 1.04,
          textWrap: "balance",
        }}
      >
        {scene.title}
      </div>
      <div
        style={{
          position: "absolute",
          top: 338,
          left: 0,
          width: "100%",
          height: 610,
          borderRadius: art === "choice" ? 310 : 54,
          overflow: "hidden",
          background: dark ? ink : rgba(accent, 0.095),
          transform: `scale(${0.95 + 0.05 * appear(0.06)})`,
        }}
      >
        <svg
          viewBox="0 0 944 610"
          width="100%"
          height="100%"
          fill="none"
          stroke={stroke}
          strokeWidth="8"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          <g transform={`translate(472 305) scale(${0.94 + 0.08 * p})`}>
            {art === "estimate" ? (
              <>
                <g transform={`translate(0 ${240 * (1 - appear(0.1))}) rotate(-5)`}>
                  <path
                    fill="white"
                    d="M-188 -231H188V230L140 200 94 230 47 200 0 230 -47 200 -94 230 -140 200 -188 230Z"
                  />
                  {[0, 1, 2].map((i) => (
                    <g key={i} transform={`translate(-128 ${i * 84 - 130})`}>
                      <path d="M0 0H135" {...draw(0.42 + i * 0.18)} />
                      <path stroke={accent} d="M192 0l19 19 42-49" {...draw(0.62 + i * 0.18)} />
                    </g>
                  ))}
                  <path d="M-130 133H130" strokeDasharray="10 22" />
                </g>
              </>
            ) : art === "choice" ? (
              <>
                <path
                  stroke={detail}
                  d="M-340 0H-245 C-110 0 -150 -128 0 -128H126M-245 0C-110 0 -150 128 0 128H126"
                  {...draw(0.16)}
                />
                {[-1, 1].map((sign, i) => (
                  <g
                    key={sign}
                    transform={`translate(207 ${sign * 128}) scale(${appear(0.55 + i * 0.25)})`}
                  >
                    <circle r={90 + 5 * Math.sin(t * 3 + i)} fill={i ? "white" : ink} />
                    <path stroke={i ? ink : "white"} d={i ? "M-36 0H36M0 -36V36" : "M-40 0H40"} />
                  </g>
                ))}
              </>
            ) : art === "bite" ? (
              <>
                {[-1, 1].map((side) => (
                  <g
                    key={side}
                    transform={`translate(${side * 28} ${side * (108 + 88 * (1 - appear(0.32)))}) scale(1 ${side})`}
                  >
                    {[-2, -1, 0, 1, 2].map((i) => (
                      <rect
                        key={i}
                        x={i * 139 - 61}
                        y="-88"
                        width="122"
                        height="172"
                        rx="44"
                        fill={i === 0 ? detail : "#fff"}
                        stroke={ink}
                      />
                    ))}
                  </g>
                ))}
                <path
                  d="M-385 0H385"
                  stroke={detail}
                  strokeDasharray="13 22"
                  strokeDashoffset={-45 * t}
                />
              </>
            ) : (
              <>
                {[-1, 1].map((i) => (
                  <circle
                    key={i}
                    r={235 + 24 * Math.sin(t * 1.4 + i)}
                    stroke={accent}
                    opacity=".22"
                    strokeWidth="3"
                    strokeDasharray="7 15"
                    strokeDashoffset={i * t * 35}
                  />
                ))}
                {(art === "braces" ? [-1, 0, 1] : [0]).map((i, j) => (
                  <g
                    key={i}
                    transform={`translate(${i * 254} ${i * i * 24}) rotate(${i * 10 + 3 * Math.sin(t * 1.4)}) scale(${(art === "braces" ? 0.78 : 1.19) * appear(0.1 + j * 0.12)})`}
                  >
                    <path d={tooth} fill="white" />
                    <path
                      d="M-99 -39Q-103 -102 -42 -90"
                      stroke={accent}
                      strokeWidth="12"
                      {...draw(0.72)}
                    />
                    {art === "braces" ? (
                      <rect x="-36" y="-51" width="72" height="60" rx="12" fill={accent} />
                    ) : null}
                  </g>
                ))}
                {art === "braces" ? (
                  <path
                    d="M-370 22 Q0 -52 370 22"
                    stroke={accent}
                    strokeWidth="12"
                    {...draw(0.85)}
                  />
                ) : null}
              </>
            )}
          </g>
        </svg>
      </div>
      {showMessage ? (
        <div
          style={{
            position: "absolute",
            top: 1002,
            left: 0,
            right: 0,
            fontSize: size(message, 78),
            fontWeight: 680,
            lineHeight: 1.12,
            textWrap: "balance",
            opacity: appear(0.56),
            transform: `translateY(${(1 - appear(0.56)) * 35}px)`,
          }}
        >
          {message}
        </div>
      ) : null}
    </div>
  );
}
