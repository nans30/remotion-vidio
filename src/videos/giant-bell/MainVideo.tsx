import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { KineticSubtitle } from "./KineticSubtitle";
import { FPS, phaseAt, quakeAt, sampleCamera, TOTAL_FRAMES } from "./story";
import { World } from "./World";

export interface GiantBellProps {
  hasAudio?: boolean;
}

const CameraRig: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const light = useRef<THREE.PointLight>(null);
  const t = frame / FPS;
  const c = sampleCamera(t);
  const phase = phaseAt(t);

  useLayoutEffect(() => {
    camera.position.set(c.pos[0], c.pos[1], c.pos[2]);
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = c.fov;
      camera.near = 0.06;
      camera.far = 700;
      camera.updateProjectionMatrix();
    }
    camera.lookAt(c.look[0], c.look[1], c.look[2]);
    camera.rotation.z += c.roll;
    if (light.current) light.current.position.set(c.pos[0] + 0.3, c.pos[1] + 0.5, c.pos[2] + 0.4);
  });
  const I = phase === "night" ? 1.7 : phase === "dawn" ? 1.1 : 0.15;
  return <pointLight ref={light} color={phase === "day" ? "#fff2dc" : "#a8c0ff"} intensity={I} distance={14} decay={1.4} />;
};

export const GiantBellVideo: React.FC<GiantBellProps> = ({ hasAudio = true }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = frame / FPS;

  const openBlack = interpolate(frame, [0, 4], [0.7, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const endBlack = interpolate(frame, [TOTAL_FRAMES - 10, TOTAL_FRAMES - 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fade = Math.max(openBlack, endBlack);

  const q = quakeAt(t);
  const flash = t >= 43.61 && t < 43.95 ? 1 - (t - 43.61) / 0.34 : 0;
  const danger = (t >= 0 && t < 5.3) || (t >= 29 && t < 51.9) || (t >= 57.6 && t < 62.3);
  const redPulse = t >= 29 && t < 51 ? q * 0.5 : 0;
  const day = phaseAt(t) === "day";
  const glitch = t >= 62.29 && t < 64.57;

  return (
    <AbsoluteFill style={{ backgroundColor: "#04060b" }}>
      {hasAudio && <Audio src={staticFile("audio/giant-bell/giant-bell-master.mp3")} volume={1} />}
      <AbsoluteFill style={glitch ? { transform: `translate(${Math.sin(t * 80) * 6}px, 0)`, filter: "saturate(1.4) contrast(1.15)" } : undefined}>
        <ThreeCanvas width={width} height={height} camera={{ fov: 52, near: 0.06, far: 700, position: [3, 3, 5] }}>
          <CameraRig frame={frame} />
          <World frame={frame} fps={FPS} />
        </ThreeCanvas>
      </AbsoluteFill>

      {glitch && (
        <AbsoluteFill style={{ background: `repeating-linear-gradient(0deg, rgba(0,0,0,0) 0px, rgba(0,0,0,0) 3px, rgba(0,0,0,.28) 4px)`, mixBlendMode: "multiply" }} />
      )}
      {redPulse > 0.02 && <AbsoluteFill style={{ backgroundColor: `rgba(150,10,20,${redPulse * 0.35})` }} />}
      {flash > 0.02 && <AbsoluteFill style={{ backgroundColor: `rgba(255,236,190,${flash * 0.85})` }} />}
      <AbsoluteFill
        style={{
          background: day
            ? "radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 48%, rgba(0,0,10,.38) 100%)"
            : `radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) ${danger ? 30 : 38}%, rgba(2,4,12,${danger ? 0.78 : 0.6}) 100%)`,
        }}
      />
      <KineticSubtitle />
      {fade > 0.005 && <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${fade})` }} />}
    </AbsoluteFill>
  );
};
