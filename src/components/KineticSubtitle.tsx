import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SUBTITLES, SubtitleCue } from "../story";

function getCueStyle(cue: SubtitleCue): { color: string; glow: string } {
  switch (cue.kind) {
    case "baby":
      return { color: "#8dffb0", glow: "0 0 22px rgba(95, 255, 145, 0.7)" };
    case "ghost":
      return { color: "#ff6b6b", glow: "0 0 24px rgba(210, 25, 35, 0.75)" };
    case "laras":
      return { color: "#c9d8f5", glow: "0 4px 16px rgba(0, 0, 0, 0.9)" };
    case "arya":
      return { color: "#ffe9a8", glow: "0 4px 16px rgba(0, 0, 0, 0.9)" };
    default:
      return { color: "#ffffff", glow: "0 4px 18px rgba(0, 0, 0, 0.95)" };
  }
}

export const KineticSubtitle: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const activeCue = SUBTITLES.find((c) => frame >= c.startFrame && frame <= c.endFrame);
  if (!activeCue) return null;

  const localFrame = frame - activeCue.startFrame;
  const remaining = activeCue.endFrame - frame;

  const pop = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 180, mass: 0.7 }
  });

  const fadeOut = interpolate(remaining, [0, 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp"
  });

  const isEerie = activeCue.kind === "baby" || activeCue.kind === "ghost";
  const glitchX = isEerie && frame % 11 === 0 ? ((frame % 2 === 0 ? 1 : -1) * 6) : 0;
  const floatY = activeCue.floating ? Math.sin(localFrame * 0.14) * 10 - 240 : 0;

  const { color, glow } = getCueStyle(activeCue);

  return (
    <div
      style={{
        position: "absolute",
        left: 72,
        right: 72,
        bottom: 240,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        pointerEvents: "none",
        opacity: fadeOut,
        transform: `translate(${glitchX}px, ${floatY}px) scale(${0.86 + pop * 0.14})`
      }}
    >
      <div
        style={{
          textAlign: "center",
          fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
          fontWeight: 900,
          fontSize: isEerie ? 58 : 54,
          lineHeight: 1.24,
          color,
          WebkitTextStroke: "4px #1A1A1A",
          paintOrder: "stroke fill",
          textShadow: `${glow}, 0 6px 0 #1A1A1A`,
          letterSpacing: isEerie ? "1.2px" : "0.4px"
        }}
      >
        {activeCue.text}
      </div>
    </div>
  );
};
