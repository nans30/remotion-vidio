import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FPS, type KeyColor, SUBTITLES } from "./story";

const COLOR_MAP: Record<KeyColor, string> = {
  yellow: "#fde047",
  orange: "#fb923c",
  red: "#ff4747",
  cyan: "#38f5e8",
  purple: "#c084fc",
  green: "#4ade80",
};

export const KineticSubtitle: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const t = frame / FPS;
  const sc = width / 1080;

  const active = SUBTITLES.find((c) => t >= c.start && t <= c.end);
  const pop = active
    ? spring({
        frame: Math.max(0, frame - Math.round(active.start * FPS)),
        fps,
        config: { damping: 15, stiffness: 260, mass: 0.6 },
      })
    : 0;

  // Closing CTA Subscribe Badge synced to final lore CTA (162.2 - 168.0s)
  const ctaPop =
    t >= 162.2
      ? spring({
          frame: Math.max(0, frame - Math.round(162.2 * FPS)),
          fps,
          config: { damping: 14, stiffness: 230, mass: 0.65 },
        })
      : 0;

  // Cute 2D glowing graphic badge like KnowZone's lantern (shows when Ibu blinks 2x or TOA blasts!)
  const showLampIcon = (t >= 48.6 && t <= 54.6) || (t >= 148.0 && t <= 155.5);
  const lampOn = Math.sin(t * 4.2) > 0;

  return (
    <>
      {/* Subtle @ronsquarter channel tag at top-right */}
      <div
        style={{
          position: "absolute",
          top: Math.round(52 * sc),
          right: Math.round(48 * sc),
          color: "rgba(226, 232, 240, 0.65)",
          fontSize: Math.round(22 * sc),
          fontWeight: 800,
          letterSpacing: Math.round(1.2 * sc),
          fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
          textShadow: "0 2px 8px rgba(0,0,0,0.92)",
          pointerEvents: "none",
        }}
      >
        @ronsquarter
      </div>

      {/* Glowing 2D Porch-Lamp Signal Indicator (KnowZone graphic accent style!) */}
      {showLampIcon && (
        <div
          style={{
            position: "absolute",
            top: Math.round(155 * sc),
            right: Math.round(64 * sc),
            padding: `${Math.round(10 * sc)}px ${Math.round(20 * sc)}px`,
            borderRadius: Math.round(14 * sc),
            backgroundColor: lampOn ? "rgba(253, 224, 71, 0.92)" : "rgba(15, 23, 42, 0.85)",
            border: `${Math.max(2, 3 * sc)}px solid #fde047`,
            color: lampOn ? "#0f172a" : "#fde047",
            fontSize: Math.round(26 * sc),
            fontWeight: 900,
            fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
            boxShadow: lampOn ? "0 0 24px rgba(253,224,71,0.85)" : "none",
            pointerEvents: "none",
          }}
        >
          KEDIP 2×
        </div>
      )}

      {/* Closing CTA Subscribe Pill (162.2 - 168.0s) in upper-center safe zone */}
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

      {/* KnowZone Viral 2-Line Dynamic Colored-Keyword Subtitle in YouTube Shorts Safe Zone (top: 71%, right >= 148px!) */}
      {active && (
        <div
          style={{
            position: "absolute",
            top: "71%",
            left: Math.round(72 * sc),
            right: Math.round(148 * sc),
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            transform: `translateY(-50%) scale(${0.92 + 0.08 * pop})`,
            opacity: Math.min(1, pop * 1.5),
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              fontSize: Math.round(40 * sc),
              fontWeight: 800,
              lineHeight: 1.15,
              textAlign: "center",
              color: "#ffffff",
              fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
              WebkitTextStroke: `${Math.max(1.4, 2.8 * sc)}px rgba(4, 6, 12, 0.98)`,
              paintOrder: "stroke fill",
              textShadow: `0 ${Math.round(4 * sc)}px ${Math.round(12 * sc)}px rgba(0, 0, 0, 0.98)`,
            }}
          >
            {active.top}
          </div>
          <div
            style={{
              fontSize: Math.round(48 * sc),
              fontWeight: 950,
              lineHeight: 1.12,
              textAlign: "center",
              color: COLOR_MAP[active.color],
              fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
              WebkitTextStroke: `${Math.max(1.6, 3.2 * sc)}px rgba(4, 6, 12, 0.98)`,
              paintOrder: "stroke fill",
              textShadow: `0 ${Math.round(5 * sc)}px ${Math.round(16 * sc)}px rgba(0, 0, 0, 0.98)`,
            }}
          >
            {active.keyWord}
          </div>
        </div>
      )}
    </>
  );
};
