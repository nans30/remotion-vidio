import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FPS, SUBTITLES } from "./story";

export const KineticSubtitle: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const t = frame / FPS;
  const sc = width / 1080;

  const active = SUBTITLES.find((c) => t >= c.start && t < c.end);
  if (!active) return null;

  const pop = spring({
    frame: Math.max(0, frame - Math.round(active.start * FPS)),
    fps,
    config: { damping: 15, stiffness: 280, mass: 0.55 },
  });

  // Clean lower-third placement so it NEVER blocks characters' faces or gestures!
  return (
    <div
      style={{
        position: "absolute",
        bottom: Math.round(180 * sc),
        left: Math.round(64 * sc),
        right: Math.round(64 * sc),
        transform: `scale(${0.92 + 0.08 * pop})`,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        gap: `${Math.round(11 * sc)}px`,
        pointerEvents: "none",
      }}
    >
      {active.words.map((w, idx) => (
        <span
          key={idx}
          style={{
            fontSize: Math.round((w.accent ? 54 : 48) * sc),
            fontWeight: 900,
            lineHeight: 1.12,
            color: w.accent ? "#FFC83D" : "#FFFFFF",
            fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
            WebkitTextStroke: `${Math.max(1.5, 3.5 * sc)}px #0b0c10`,
            paintOrder: "stroke fill",
            textShadow: `0 ${Math.round(4 * sc)}px ${Math.round(12 * sc)}px rgba(0,0,0,0.88)`,
          }}
        >
          {w.text}
        </span>
      ))}
    </div>
  );
};
