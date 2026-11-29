import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FPS, SUBTITLES, type SpeakerKind } from "./story.ts";

function speakerStyle(speaker: SpeakerKind): { color: string; badgeBg: string; glow: string } {
  switch (speaker) {
    case "bayu":
      return {
        color: "#ffd21f",
        badgeBg: "rgba(18, 26, 20, 0.92)",
        glow: "0 6px 0 #101010, 0 12px 24px rgba(0, 0, 0, 0.9)",
      };
    case "dimitri":
      return {
        color: "#d4eeff",
        badgeBg: "rgba(14, 24, 38, 0.92)",
        glow: "0 6px 0 #0b111c, 0 12px 24px rgba(0, 0, 0, 0.9)",
      };
    default:
      return {
        color: "#ff4f4f",
        badgeBg: "rgba(38, 6, 10, 0.94)",
        glow: "0 0 26px rgba(255, 35, 35, 0.78), 0 6px 0 #120204",
      };
  }
}

export const KineticSubtitle: React.FC<{ dashcamMode?: "rear" | "cabin" }> = ({ dashcamMode }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const t = frame / FPS;
  const sc = width / 1080;

  // Opening Thumbnail / Title Card right from frame 0! (0.0s - 2.6s)
  const showTitleCard = frame <= 78;
  const titlePop = spring({ frame, fps, config: { damping: 14, stiffness: 200 } });
  const titleFadeOut = interpolate(frame, [62, 78], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const cue = SUBTITLES.find((c) => frame >= c.startFrame && frame <= c.endFrame);
  const secStr = String(Math.floor(t) % 60).padStart(2, "0");

  return (
    <>
      {/* OPENING THUMBNAIL TITLE CARD */}
      {showTitleCard && (
        <div
          style={{
            position: "absolute",
            top: 110 * sc,
            left: 44 * sc,
            right: 44 * sc,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 12 * sc,
            pointerEvents: "none",
            opacity: titleFadeOut,
            transform: `scale(${0.88 + titlePop * 0.12})`,
          }}
        >
          <div
            style={{
              background: "rgba(10, 18, 30, 0.9)",
              border: `${Math.max(1, 2 * sc)}px solid #ffd21f`,
              borderRadius: 999,
              padding: `${6 * sc}px ${22 * sc}px`,
              color: "#ffd21f",
              fontFamily: "'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif",
              fontWeight: 800,
              fontSize: 22 * sc,
              letterSpacing: `${3 * sc}px`,
            }}
          >
            HOROR DASHCAM • ROBMOTION
          </div>
          <div
            style={{
              textAlign: "center",
              fontFamily: "'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif",
              fontWeight: 900,
              fontSize: 82 * sc,
              lineHeight: 0.98,
              color: "#ffffff",
              WebkitTextStroke: `${13 * sc}px #0b101a`,
              paintOrder: "stroke fill",
              textShadow: `0 ${9 * sc}px 0 #0b101a, 0 ${16 * sc}px ${32 * sc}px rgba(0,0,0,0.85)`,
            }}
          >
            REKAMAN DASHCAM
            <br />
            <span style={{ color: "#ffd21f" }}>PARKIRAN SEPI</span>
          </div>
          <div
            style={{
              background: "rgba(185, 22, 22, 0.92)",
              borderRadius: 10 * sc,
              padding: `${6 * sc}px ${20 * sc}px`,
              color: "#ffffff",
              fontFamily: "'Courier New', monospace",
              fontWeight: 800,
              fontSize: 24 * sc,
              letterSpacing: `${2 * sc}px`,
              boxShadow: "0 6px 20px rgba(0,0,0,0.65)",
            }}
          >
            ● REC • 23:04 • BASEMENT B2
          </div>
        </div>
      )}

      {/* AUTHENTIC DASHCAM REC HUD OVERLAY (Rear Cam & Backseat Cabin Cam POV!) */}
      {dashcamMode && (
        <div
          style={{
            position: "absolute",
            inset: 42 * sc,
            border: `${Math.max(1.5, 3 * sc)}px solid ${dashcamMode === "cabin" ? "rgba(255, 75, 75, 0.65)" : "rgba(120, 220, 170, 0.55)"}`,
            borderRadius: 18 * sc,
            pointerEvents: "none",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: 28 * sc,
            fontFamily: "'Courier New', monospace",
            color: dashcamMode === "cabin" ? "#ff9494" : "#8effb8",
            textShadow: "0 2px 10px rgba(0,0,0,0.9)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 28 * sc, fontWeight: 900 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 * sc }}>
              <div
                style={{
                  width: 18 * sc,
                  height: 18 * sc,
                  borderRadius: "50%",
                  backgroundColor: frame % 20 < 12 ? "#ff2a2a" : "transparent",
                  boxShadow: "0 0 12px #ff2a2a",
                }}
              />
              <span>REC</span>
            </div>
            <span>23:04:{secStr}</span>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24 * sc, fontWeight: 800, opacity: 0.9 }}>
            <span>{dashcamMode === "cabin" ? "CAM-02 • CABIN [BACKSEAT]" : "CAM-REAR • BAGASI"}</span>
            <span>{dashcamMode === "cabin" ? "SIGNAL: UNKNOWN" : "SENSOR: OBSTACLE"}</span>
          </div>
        </div>
      )}

      {/* KINETIC SUBTITLES */}
      {cue && (() => {
        const local = frame - cue.startFrame;
        const rem = cue.endFrame - frame;
        const pop = spring({
          frame: local,
          fps,
          config: { damping: 16, stiffness: 260, mass: 0.6 },
        });
        const fadeOut = interpolate(rem, [0, 5], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const st = speakerStyle(cue.speaker);
        const isGhost = cue.speaker === "ghost";
        const jx = isGhost ? Math.sin(frame * 3.9) * 4 * sc : 0;
        const jy = isGhost ? Math.cos(frame * 4.7) * 2.5 * sc : 0;

        return (
          <div
            style={{
              position: "absolute",
              left: 58 * sc,
              right: 58 * sc,
              bottom: 245 * sc,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 10 * sc,
              pointerEvents: "none",
              opacity: fadeOut,
              transform: `translate(${jx}px, ${jy}px) scale(${0.85 + pop * 0.15})`,
            }}
          >
            <div
              style={{
                backgroundColor: st.badgeBg,
                color: st.color,
                border: `${Math.max(1, 2 * sc)}px solid ${st.color}`,
                borderRadius: 10 * sc,
                padding: `${4 * sc}px ${16 * sc}px`,
                fontFamily: "'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif",
                fontWeight: 800,
                fontSize: 23 * sc,
                letterSpacing: `${2 * sc}px`,
                textTransform: "uppercase",
                boxShadow: "0 4px 12px rgba(0,0,0,0.65)",
              }}
            >
              {cue.speakerLabel}
            </div>
            <div
              style={{
                textAlign: "center",
                fontFamily: "'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif",
                fontWeight: 900,
                fontSize: (isGhost ? 54 : 48) * sc,
                lineHeight: 1.2,
                color: st.color,
                WebkitTextStroke: `${9 * sc}px #101010`,
                paintOrder: "stroke fill",
                textShadow: st.glow,
              }}
            >
              {cue.text}
            </div>
          </div>
        );
      })()}
    </>
  );
};
