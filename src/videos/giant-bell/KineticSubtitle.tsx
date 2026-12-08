import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CUES, FPS } from "./story";

const COL = { white: "#ffffff", yellow: "#ffd60a", red: "#ff3b4a" };

export const KineticSubtitle: React.FC = () => {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();
  const sc = width / 1080;
  const t = frame / FPS;
  const active = CUES.find((c) => t >= c.start && t < c.end);

  // top title during the hook
  const showHook = t < 5.3;
  const hookA = interpolate(t, [4.6, 5.3], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // rewind label while the VO says "putar ulang"
  const showRewind = t >= 62.29 && t < 64.57;
  const blink = Math.floor(t * 4) % 2 === 0;

  // snappy CTA badge (66.5s -> end)
  const showCta = t >= 66.45;
  const ctaPop = interpolate(t - 66.45, [0, 0.16], [0.7, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // 10s countdown (39.1 -> 43.6)
  const showCount = t >= 39.1 && t < 43.62;
  const remain = Math.max(0, 10 - ((t - 39.1) / (43.62 - 39.1)) * 10);
  const cs = remain.toFixed(2).padStart(5, "0").replace(".", ":");

  const pop = active ? interpolate(t - active.start, [0, 0.1], [1.16, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  const font = "'Montserrat','Arial Black',system-ui,sans-serif";

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: 52 * sc, right: 46 * sc, color: "rgba(235,240,250,0.75)", fontSize: 27 * sc, fontWeight: 800, fontFamily: font, textShadow: `0 ${3 * sc}px ${10 * sc}px rgba(0,0,0,.95)` }}>
        @ronsquarter
      </div>

      {showHook && (
        <div style={{ position: "absolute", top: 150 * sc, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 * sc, opacity: hookA }}>
          <div style={{ padding: `${10 * sc}px ${30 * sc}px`, borderRadius: 10 * sc, background: "#d91f2e", color: "#fff", fontSize: 32 * sc, fontWeight: 900, letterSpacing: "0.1em", fontFamily: font, boxShadow: `0 ${6 * sc}px ${24 * sc}px rgba(217,31,46,.7)` }}>
            IN THIS TOWN...
          </div>
        </div>
      )}

      {showCount && (
        <div style={{ position: "absolute", top: 330 * sc, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <div style={{ padding: `${6 * sc}px ${28 * sc}px`, borderRadius: 14 * sc, background: "rgba(10,0,0,.75)", border: `${4 * sc}px solid #ff2638`, color: "#ff2638", fontSize: 92 * sc, fontWeight: 900, fontFamily: "'Courier New',monospace", letterSpacing: "0.06em", textShadow: `0 0 ${24 * sc}px rgba(255,38,56,.9)`, transform: `scale(${1 + (Math.floor(t * 8) % 2) * 0.03})` }}>
            00:{cs}
          </div>
        </div>
      )}

      {showRewind && (
        <div style={{ position: "absolute", top: 150 * sc, left: 48 * sc, color: "#fff", opacity: blink ? 1 : 0.35, fontFamily: "'Courier New',monospace", fontSize: 38 * sc, fontWeight: 900, textShadow: `0 0 ${12 * sc}px #ff2638` }}>
          ◀◀ PUTAR ULANG
        </div>
      )}

      {active && (
        <div style={{ position: "absolute", top: "68.5%", left: 40 * sc, right: 40 * sc, display: "flex", justifyContent: "center", transform: `scale(${pop})` }}>
          <div
            style={{
              textAlign: "center",
              fontFamily: font,
              fontSize: 86 * sc,
              fontWeight: 900,
              lineHeight: 1.1,
              letterSpacing: "0.01em",
              WebkitTextStroke: `${9 * sc}px #050507`,
              paintOrder: "stroke fill",
              textShadow: `0 ${8 * sc}px ${18 * sc}px rgba(0,0,0,.95)`,
            }}
          >
            {active.words.map((w, i) => (
              <span key={i} style={{ color: COL[w.color], marginRight: i < active.words.length - 1 ? 22 * sc : 0, textShadow: w.color === "red" ? `0 0 ${24 * sc}px rgba(255,40,60,.85), 0 ${8 * sc}px ${18 * sc}px rgba(0,0,0,.95)` : undefined }}>
                {w.text}
              </span>
            ))}
          </div>
        </div>
      )}

      {showCta && (
        <div style={{ position: "absolute", top: "58%", left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${ctaPop})` }}>
          <div style={{ padding: `${16 * sc}px ${42 * sc}px`, borderRadius: 999 * sc, background: "#dc2626", border: `${5 * sc}px solid #fff`, boxShadow: `0 ${10 * sc}px ${32 * sc}px rgba(220,38,38,.85)`, color: "#fff", fontSize: 44 * sc, fontWeight: 900, fontFamily: font, letterSpacing: "0.04em" }}>
            SUBSCRIBE @RONSQUARTER
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
