import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FPS, SUBTITLES } from "./story";

export const KineticSubtitle: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const t = frame / FPS;
  const sc = width / 1080;

  // Opening Hook Rule Badge (0.05 - 4.0s)
  const hookAlpha =
    t < 4.1
      ? interpolate(t, [0.05, 0.30, 3.45, 4.05], [0, 1, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  // Closing CTA Subscribe Badge synced to spoken "Jangan lupa subscribe ronsquarter!" (71.6 - 74.5s)
  const ctaPop =
    t >= 71.6
      ? spring({
          frame: Math.max(0, frame - Math.round(71.6 * FPS)),
          fps,
          config: { damping: 14, stiffness: 230, mass: 0.65 },
        })
      : 0;

  const active = SUBTITLES.find((c) => t >= c.start && t <= c.end);
  const pop = active
    ? spring({
        frame: Math.max(0, frame - Math.round(active.start * FPS)),
        fps,
        config: { damping: 16, stiffness: 240, mass: 0.65 },
      })
    : 0;

  const isZephlyn = active?.kind === "zephlyn";
  const isBunty = active?.kind === "bunty";
  const isRule = active?.kind === "rule";

  const color = isZephlyn ? "#ff4747" : isBunty ? "#93c5fd" : isRule ? "#fde047" : "#f8fafc";
  const glow = isZephlyn ? "rgba(255, 30, 30, 0.88)" : "rgba(0, 0, 0, 0.96)";

  return (
    <>
      {/* Subtle @ronsquarter channel tag at top-right */}
      <div
        style={{
          position: "absolute",
          top: Math.round(52 * sc),
          right: Math.round(48 * sc),
          color: "rgba(226, 232, 240, 0.6)",
          fontSize: Math.round(22 * sc),
          fontWeight: 700,
          letterSpacing: Math.round(1.2 * sc),
          fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
          textShadow: "0 2px 8px rgba(0,0,0,0.92)",
          pointerEvents: "none",
        }}
      >
        @ronsquarter
      </div>

      {/* Opening Hook Rule Badge (0 - 4.0s) */}
      {hookAlpha > 0.01 && (
        <div
          style={{
            position: "absolute",
            top: Math.round(165 * sc),
            left: Math.round(60 * sc),
            right: Math.round(60 * sc),
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            opacity: hookAlpha,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              padding: `${Math.round(8 * sc)}px ${Math.round(22 * sc)}px`,
              borderRadius: Math.round(8 * sc),
              backgroundColor: "rgba(220, 38, 38, 0.94)",
              color: "#ffffff",
              fontSize: Math.round(24 * sc),
              fontWeight: 900,
              letterSpacing: Math.round(3 * sc),
              fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
              marginBottom: Math.round(12 * sc),
            }}
          >
            ATURAN JAM 03:00 PAGI
          </div>
          <div
            style={{
              fontSize: Math.round(52 * sc),
              fontWeight: 900,
              color: "#ffffff",
              textAlign: "center",
              lineHeight: 1.08,
              fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
              WebkitTextStroke: `${Math.max(1.5, 2.5 * sc)}px #05070c`,
              paintOrder: "stroke fill",
              textShadow: `0 ${Math.round(6 * sc)}px ${Math.round(20 * sc)}px rgba(0,0,0,0.96)`,
            }}
          >
            JANGAN LAP GAGANG PINTU
          </div>
        </div>
      )}

      {/* Closing CTA Subscribe Badge (71.6 - 74.5s) in safe upper-center zone */}
      {ctaPop > 0.01 && (
        <div
          style={{
            position: "absolute",
            top: "22%",
            left: Math.round(72 * sc),
            right: Math.round(148 * sc),
            display: "flex",
            justifyContent: "center",
            transform: `scale(${0.86 + 0.14 * ctaPop})`,
            opacity: Math.min(1, ctaPop * 1.4),
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              padding: `${Math.round(14 * sc)}px ${Math.round(30 * sc)}px`,
              borderRadius: Math.round(999 * sc),
              backgroundColor: "rgba(220, 38, 38, 0.95)",
              border: `${Math.max(2, 3 * sc)}px solid rgba(255,255,255,0.92)`,
              boxShadow: `0 ${Math.round(8 * sc)}px ${Math.round(28 * sc)}px rgba(220, 38, 38, 0.58)`,
            }}
          >
            <span
              style={{
                color: "#ffffff",
                fontSize: Math.round(30 * sc),
                fontWeight: 900,
                letterSpacing: Math.round(1.5 * sc),
                fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
              }}
            >
              SUBSCRIBE @ronsquarter
            </span>
          </div>
        </div>
      )}

      {/* YouTube Shorts Safe-Zone Subtitle (68%–74% from top / y ~1363px on 1080x1920, right margin >=148px, max 2 lines!) */}
      {active && (
        <div
          style={{
            position: "absolute",
            top: "71%",
            left: Math.round(72 * sc),
            right: Math.round(148 * sc),
            display: "flex",
            justifyContent: "center",
            transform: `translateY(-50%) scale(${0.93 + 0.07 * pop})`,
            opacity: Math.min(1, pop * 1.4),
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              fontSize: Math.round((isZephlyn ? 46 : 42) * sc),
              fontWeight: 900,
              lineHeight: 1.18,
              textAlign: "center",
              whiteSpace: "pre-line",
              color,
              fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
              WebkitTextStroke: `${Math.max(1.4, 2.8 * sc)}px rgba(4, 6, 12, 0.98)`,
              paintOrder: "stroke fill",
              textShadow: `0 ${Math.round(4 * sc)}px ${Math.round(14 * sc)}px rgba(0, 0, 0, 0.98), 0 0 ${Math.round(18 * sc)}px ${glow}`,
            }}
          >
            {active.text}
          </div>
        </div>
      )}
    </>
  );
};
