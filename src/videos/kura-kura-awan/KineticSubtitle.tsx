import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { FPS, type KeyColor, SUBTITLES } from "./story";

const COLOR_MAP: Record<KeyColor, string> = {
  white: "#ffffff",
  yellow: "#fde047",
  red: "#ff4252",
  cyan: "#38f5ff",
  orange: "#fb923c",
  green: "#4ade80",
};

export const KineticSubtitle: React.FC = () => {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();
  const sc = width / 1080;
  const t = frame / FPS;

  const active = SUBTITLES.find((c) => t >= c.start && t <= c.end);
  const pop = active
    ? interpolate(t - active.start, [0, 0.08], [0.84, 1.0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;

  const showCtaBadge = t >= 94.4;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Top-right subtle channel watermark */}
      <div
        style={{
          position: "absolute",
          top: Math.round(52 * sc),
          right: Math.round(48 * sc),
          color: "rgba(255, 255, 255, 0.85)",
          fontSize: Math.round(27 * sc),
          fontWeight: 900,
          letterSpacing: "0.02em",
          fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
          textShadow: `0 ${Math.round(3 * sc)}px ${Math.round(10 * sc)}px rgba(0,0,0,0.85)`,
        }}
      >
        @ronsquarter
      </div>

      {/* Lam Studio Style Bold 1-2 Word Rapid Caption in YouTube Shorts Safe Zone (top: 68%) */}
      {active && (
        <div
          style={{
            position: "absolute",
            top: "68%",
            left: Math.round(48 * sc),
            right: Math.round(48 * sc),
            display: "flex",
            justifyContent: "center",
            transform: `scale(${pop})`,
          }}
        >
          <div
            style={{
              textAlign: "center",
              fontFamily: "'Montserrat', 'Arial Black', system-ui, sans-serif",
              fontSize: Math.round((active.text.length > 14 ? 62 : 74) * sc),
              fontWeight: 950,
              lineHeight: 1.08,
              letterSpacing: "-0.01em",
              color: COLOR_MAP[active.color ?? "white"],
              textTransform: "uppercase",
              WebkitTextStroke: `${Math.round(4.5 * sc)}px #05070e`,
              paintOrder: "stroke fill",
              textShadow: `0 ${Math.round(8 * sc)}px ${Math.round(22 * sc)}px rgba(0,0,0,0.92)`,
            }}
          >
            {active.text}
          </div>
        </div>
      )}

      {/* Clean Subscribe CTA Pill during final 5 seconds */}
      {showCtaBadge && (
        <div
          style={{
            position: "absolute",
            top: "58%",
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              padding: `${Math.round(14 * sc)}px ${Math.round(34 * sc)}px`,
              borderRadius: Math.round(999 * sc),
              backgroundColor: "#ef4444",
              border: `${Math.round(4 * sc)}px solid #ffffff`,
              boxShadow: `0 ${Math.round(8 * sc)}px ${Math.round(28 * sc)}px rgba(239,68,68,0.75)`,
              color: "#ffffff",
              fontSize: Math.round(34 * sc),
              fontWeight: 900,
              fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
              letterSpacing: "0.04em",
            }}
          >
            SUBSCRIBE @RONSQUARTER
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
