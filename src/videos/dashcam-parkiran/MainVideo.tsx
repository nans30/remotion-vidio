import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Characters } from "./Character.tsx";
import { SceneProps3D } from "./SceneProps3D.tsx";
import { KineticSubtitle } from "./KineticSubtitle.tsx";
import { FPS, isCabinLightOn, isGlitchBeat, sampleShot, TOTAL_FRAMES } from "./story.ts";

export interface DashcamVideoProps {
  hasAudio?: boolean;
}

const CameraRig: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const shot = sampleShot(frame / FPS);
  camera.position.set(shot.pos[0], shot.pos[1], shot.pos[2]);
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = shot.fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(shot.look[0], shot.look[1], shot.look[2]);
  camera.rotation.z += shot.roll;
  return null;
};

export const DashcamMainVideo: React.FC<DashcamVideoProps> = ({ hasAudio = true }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = frame / FPS;

  const shot = sampleShot(t);
  const cabinOn = isCabinLightOn(frame);
  const glitch = isGlitchBeat(t);
  const isDashcam = Boolean(shot.dashcamMode);

  const endBlack = interpolate(frame, [TOTAL_FRAMES - 24, TOTAL_FRAMES - 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#060a12" }}>
      {hasAudio && <Audio src={staticFile("audio/dashcam-parkiran/dashcam-master.mp3")} volume={1.0} />}

      <AbsoluteFill
        style={{
          transform: glitch ? `translateX(${frame % 2 === 0 ? 12 : -12}px) scale(1.03)` : undefined,
          filter: glitch
            ? "contrast(1.4) saturate(0.4)"
            : isDashcam
            ? "contrast(1.18) saturate(0.72)"
            : undefined,
        }}
      >
        <ThreeCanvas
          width={width}
          height={height}
          shadows="percentage"
          camera={{ fov: 44, near: 0.1, far: 65, position: [-3.3, 4.05, -4.6] }}
        >
          <color attach="background" args={["#070c14"]} />
          <fog attach="fog" args={["#070c14", 9, 34]} />

          {/* Cold dark basement ambient */}
          <ambientLight
            intensity={cabinOn ? 0.34 : 0.12}
            color={shot.dashcamMode === "rear" ? "#5d9978" : "#4b6991"}
          />

          {/* Pale cabin dome light (flickers & dies at 57.6s!) */}
          <pointLight
            position={[0, 5.4, 0.2]}
            color="#b8d4f2"
            intensity={cabinOn ? 24 : 0}
            distance={12}
            decay={1.8}
          />

          {/* Dashboard pale blue glow illuminating Bayu & Dimitri's faces from front */}
          <pointLight
            position={[0, 2.8, -2.1]}
            color="#5aa8ff"
            intensity={t >= 4.7 ? (cabinOn ? 14 : 6.5) : 4}
            distance={8.5}
            decay={1.8}
          />

          {/* Distant basement neon light illuminating rear trunk & concrete floor */}
          <pointLight
            position={[0, 8.2, 15.0]}
            color="#b8d8f8"
            intensity={55}
            distance={28}
            decay={1.5}
          />

          {/* Soft red tail-light glow near bumper + eerie cold front/back rim light on figure at z=15.0 */}
          <pointLight
            position={[0, 2.0, 8.0]}
            color="#ff3b3b"
            intensity={t >= 4.7 ? 12 : 2}
            distance={10}
            decay={1.8}
          />
          <pointLight
            position={[0, 4.8, 12.4]}
            color="#9ec8ff"
            intensity={t >= 20.4 && t < 32.5 ? 24 : 6}
            distance={14}
            decay={1.7}
          />
          <pointLight
            position={[0, 4.2, 19.2]}
            color="#8bb8e8"
            intensity={t >= 20.4 && t < 32.5 ? 32 : 8}
            distance={16}
            decay={1.6}
          />

          {/* Eerie pale cold rim light illuminating ONLY the backseat apparition's hollow eyes & grin in the blackout! */}
          {t >= 57.4 && (
            <pointLight
              position={[0, 3.6, -0.4]}
              color="#9ad4ff"
              intensity={14}
              distance={6.5}
              decay={1.9}
            />
          )}

          <CameraRig frame={frame} />
          <SceneProps3D frame={frame} />
          <Characters frame={frame} />
        </ThreeCanvas>
      </AbsoluteFill>

      {/* Dashcam night-vision tint & scanlines when viewing dashcam feed */}
      {isDashcam && (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            backgroundColor:
              shot.dashcamMode === "cabin"
                ? "rgba(18, 30, 52, 0.22)"
                : "rgba(16, 48, 34, 0.24)",
            backgroundImage:
              "repeating-linear-gradient(0deg, rgba(0,0,0,0.28) 0px, rgba(0,0,0,0.28) 1px, transparent 1px, transparent 4px)",
          }}
        />
      )}

      {/* Brief glitch flash */}
      {glitch && (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            backgroundColor: t >= 48.0 ? "rgba(220, 30, 30, 0.22)" : "rgba(100, 220, 175, 0.18)",
          }}
        />
      )}

      {/* Heavy cold dark vignette */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 32%, rgba(3,7,14,0.58) 72%, rgba(1,3,8,0.95) 100%)",
        }}
      />

      <KineticSubtitle dashcamMode={shot.dashcamMode} />

      {endBlack > 0.005 && (
        <AbsoluteFill
          style={{
            backgroundColor: `rgba(0, 0, 0, ${endBlack})`,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};
