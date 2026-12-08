import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { FPS, type SubColor, SUBTITLES } from "./story";

const COLOR_MAP: Record<SubColor, string> = {
  white: "#ffffff",
  yellow: "#facc15",
  red: "#ff2e3d",
};

export const KineticSubtitle: React.FC = () => {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();
  const sc = width / 1080;
  const t = frame / FPS;

  const active = SUBTITLES.find((c) => t >= c.start && t <= c.end);
  const pop = active
    ? interpolate(t - active.start, [0, 0.09], [0.92, 1.0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;

  // Top "ATURAN JAM 03:00 PAGI" hook title banner during opening 6.8 seconds (exact Gagang Pintu 8.2k formula!)
  const showHookHeader = t < 6.9;
  const headerAlpha = interpolate(t, [6.2, 6.9], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Crisp Subscribe CTA Badge right after rewatch question (73.7 - 77.3s)
  const showCtaBadge = t >= 73.7;
  const ctaPop = showCtaBadge
    ? interpolate(t - 73.7, [0, 0.14], [0.75, 1.0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 1;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Top-right channel watermark */}
      <div
        style={{
          position: "absolute",
          top: Math.round(52 * sc),
          right: Math.round(48 * sc),
          color: "rgba(226, 232, 240, 0.72)",
          fontSize: Math.round(26 * sc),
          fontWeight: 800,
          fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
          textShadow: `0 ${Math.round(3 * sc)}px ${Math.round(10 * sc)}px rgba(0,0,0,0.95)`,
        }}
      >
        @ronsquarter
      </div>

      {/* Opening Horror Rule Header (0 - 6.9s) */}
      {showHookHeader && (
        <div
          style={{
            position: "absolute",
            top: Math.round(135 * sc),
            left: Math.round(44 * sc),
            right: Math.round(44 * sc),
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: Math.round(14 * sc),
            opacity: headerAlpha,
          }}
        >
          <div
            style={{
              padding: `${Math.round(10 * sc)}px ${Math.round(28 * sc)}px`,
              borderRadius: Math.round(10 * sc),
              backgroundColor: "#dc2626",
              boxShadow: `0 ${Math.round(6 * sc)}px ${Math.round(22 * sc)}px rgba(220,38,38,0.65)`,
              color: "#ffffff",
              fontSize: Math.round(30 * sc),
              fontWeight: 900,
              letterSpacing: "0.08em",
              fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
            }}
          >
            ATURAN JAM 03:00 PAGI
          </div>
          <div
            style={{
              color: "#ffffff",
              fontSize: Math.round(52 * sc),
              fontWeight: 950,
              textAlign: "center",
              lineHeight: 1.08,
              fontFamily: "'Montserrat', 'Arial Black', system-ui, sans-serif",
              WebkitTextStroke: `${Math.round(3 * sc)}px #05070e`,
              paintOrder: "stroke fill",
              textShadow: `0 ${Math.round(6 * sc)}px ${Math.round(18 * sc)}px rgba(0,0,0,0.96)`,
            }}
          >
            JANGAN CEK KOLONG KASUR
          </div>
        </div>
      )}

      {/* Bold Snappy Subscribe CTA Pill (73.7 - 77.3s) */}
      {showCtaBadge && (
        <div
          style={{
            position: "absolute",
            top: "59%",
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            transform: `scale(${ctaPop})`,
          }}
        >
          <div
            style={{
              padding: `${Math.round(14 * sc)}px ${Math.round(36 * sc)}px`,
              borderRadius: Math.round(999 * sc),
              backgroundColor: "#dc2626",
              border: `${Math.round(4 * sc)}px solid #ffffff`,
              boxShadow: `0 ${Math.round(8 * sc)}px ${Math.round(28 * sc)}px rgba(220,38,38,0.85)`,
              color: "#ffffff",
              fontSize: Math.round(34 * sc),
              fontWeight: 900,
              fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
              letterSpacing: "0.05em",
            }}
          >
            SUBSCRIBE @RONSQUARTER
          </div>
        </div>
      )}

      {/* 2-Line Safe Zone Subtitle (top: 70%) matching Gagang Pintu's high-retention layout */}
      {active && (
        <div
          style={{
            position: "absolute",
            top: "70%",
            left: Math.round(56 * sc),
            right: Math.round(56 * sc),
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            transform: `scale(${pop})`,
          }}
        >
          <div
            style={{
              textAlign: "center",
              fontFamily: "'Montserrat', 'Arial Black', system-ui, sans-serif",
              fontSize: Math.round(48 * sc),
              fontWeight: 900,
              lineHeight: 1.22,
              color: COLOR_MAP[active.color],
              WebkitTextStroke: `${Math.round(3.2 * sc)}px #040508`,
              paintOrder: "stroke fill",
              textShadow:
                active.color === "red"
                  ? `0 0 ${Math.round(22 * sc)}px rgba(255,30,50,0.8), 0 ${Math.round(5 * sc)}px ${Math.round(14 * sc)}px rgba(0,0,0,0.98)`
                  : `0 ${Math.round(5 * sc)}px ${Math.round(14 * sc)}px rgba(0,0,0,0.98)`,
            }}
          >
            <div>{active.line1}</div>
            {active.line2 && <div>{active.line2}</div>}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
