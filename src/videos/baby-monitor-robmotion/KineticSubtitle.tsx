import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FPS, SUBTITLES } from "./story";

export const KineticSubtitle: React.FC<{ monitorMode: boolean }> = ({ monitorMode }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const sc = width / 1080;

  // Opening title thumbnail card (0 - 2.4s)
  const titleOpacity =
    frame < 78
      ? interpolate(frame, [0, 12, 56, 76], [0, 1, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  const active = SUBTITLES.find((c) => frame >= c.startFrame && frame <= c.endFrame);
  const pop = active
    ? spring({ frame: frame - active.startFrame, fps, config: { damping: 14, stiffness: 240, mass: 0.65 } })
    : 0;

  const isGhost = active?.kind === "ghost" || active?.kind === "baby";
  const isArya = active?.kind === "arya";
  const isLaras = active?.kind === "laras";

  const textColor = isGhost ? "#ff4242" : isArya ? "#ffe047" : isLaras ? "#e2e8f0" : "#f8fafc";
  const glowColor = isGhost ? "rgba(255, 25, 25, 0.85)" : "rgba(0, 0, 0, 0.96)";

  // Night-vision REC blink
  const recBlink = Math.floor(frame / 15) % 2 === 0;
  const elapsedSec = Math.floor(frame / FPS);
  const mm = String(12 + Math.floor(elapsedSec / 60)).padStart(2, "0");
  const ss = String(elapsedSec % 60).padStart(2, "0");

  return (
    <>
      {/* OPENING TITLE THUMBNAIL CARD */}
      {titleOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            top: Math.round(240 * sc),
            left: Math.round(60 * sc),
            right: Math.round(60 * sc),
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            opacity: titleOpacity,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              padding: `${Math.round(8 * sc)}px ${Math.round(22 * sc)}px`,
              borderRadius: Math.round(8 * sc),
              backgroundColor: "rgba(220, 38, 38, 0.9)",
              color: "#ffffff",
              fontSize: Math.round(24 * sc),
              fontWeight: 900,
              letterSpacing: Math.round(4 * sc),
              fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
              marginBottom: Math.round(14 * sc),
            }}
          >
            03:12 WIB • HOROR PENDEK
          </div>
          <div
            style={{
              fontSize: Math.round(86 * sc),
              fontWeight: 900,
              color: "#ffffff",
              textAlign: "center",
              lineHeight: 1.02,
              fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
              textShadow: `0 ${Math.round(8 * sc)}px ${Math.round(26 * sc)}px rgba(0,0,0,0.95)`,
              WebkitTextStroke: `${Math.max(1.5, 3 * sc)}px #05070c`,
            }}
          >
            BABY MONITOR
          </div>
        </div>
      )}

      {/* BABY MONITOR NIGHT-VISION HUD */}
      {monitorMode && (
        <div
          style={{
            position: "absolute",
            inset: Math.round(42 * sc),
            border: `${Math.max(1.5, 2.5 * sc)}px solid rgba(74, 222, 128, 0.45)`,
            borderRadius: Math.round(16 * sc),
            pointerEvents: "none",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: Math.round(26 * sc),
            fontFamily: "Consolas, monospace",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: Math.round(12 * sc) }}>
              <div
                style={{
                  width: Math.round(18 * sc),
                  height: Math.round(18 * sc),
                  borderRadius: "50%",
                  backgroundColor: recBlink ? "#ef4444" : "rgba(239,68,68,0.22)",
                  boxShadow: recBlink ? `0 0 ${Math.round(12 * sc)}px #ef4444` : "none",
                }}
              />
              <span style={{ color: "#86efac", fontSize: Math.round(26 * sc), fontWeight: 700 }}>
                REC • NIGHT VISION
              </span>
            </div>
            <span style={{ color: "#86efac", fontSize: Math.round(26 * sc), fontWeight: 700 }}>
              03:{mm}:{ss}
            </span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: "#86efac", fontSize: Math.round(22 * sc), fontWeight: 700 }}>
              CAM-01 • KAMAR BIMA
            </span>
            <span style={{ color: "#86efac", fontSize: Math.round(22 * sc), fontWeight: 700 }}>
              AUDIO: ON
            </span>
          </div>
        </div>
      )}

      {/* KINETIC SUBTITLE */}
      {active && (
        <div
          style={{
            position: "absolute",
            bottom: Math.round(210 * sc),
            left: Math.round(64 * sc),
            right: Math.round(64 * sc),
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            pointerEvents: "none",
            transform: `scale(${0.92 + 0.08 * pop})`,
            opacity: Math.min(1, pop * 1.4),
          }}
        >
          {active.speaker && (
            <div
              style={{
                marginBottom: Math.round(10 * sc),
                padding: `${Math.round(5 * sc)}px ${Math.round(18 * sc)}px`,
                borderRadius: Math.round(10 * sc),
                backgroundColor: "rgba(5, 8, 15, 0.85)",
                border: `${Math.max(1.5, 2 * sc)}px solid ${textColor}`,
                color: textColor,
                fontSize: Math.round(24 * sc),
                fontWeight: 900,
                letterSpacing: Math.round(2.5 * sc),
                fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
              }}
            >
              {active.speaker}
            </div>
          )}
          <div
            style={{
              fontSize: Math.round((isGhost ? 52 : 48) * sc),
              fontWeight: 900,
              lineHeight: 1.2,
              textAlign: "center",
              color: textColor,
              fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
              textShadow: `0 ${Math.round(5 * sc)}px ${Math.round(18 * sc)}px ${glowColor}, 0 0 ${Math.round(8 * sc)}px rgba(0,0,0,0.95)`,
              WebkitTextStroke: `${Math.max(1, 2.2 * sc)}px rgba(4, 6, 12, 0.95)`,
              paintOrder: "stroke fill",
            }}
          >
            {active.text}
          </div>
        </div>
      )}
    </>
  );
};
