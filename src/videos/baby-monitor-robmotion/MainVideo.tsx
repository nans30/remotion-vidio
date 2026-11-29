import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Characters } from "./Character";
import { KineticSubtitle } from "./KineticSubtitle";
import { SceneProps3D } from "./SceneProps3D";
import { FPS, sampleShot, TOTAL_FRAMES } from "./story";

export interface BabyMonitorRobMotionProps {
  hasAudio?: boolean;
}

const CameraRig: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const t = frame / FPS;
  const s = sampleShot(t);

  camera.position.set(s.pos[0], s.pos[1], s.pos[2]);
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = s.fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(s.look[0], s.look[1], s.look[2]);
  camera.rotation.z += s.roll;
  return null;
};

export const BabyMonitorRobMotionVideo: React.FC<BabyMonitorRobMotionProps> = ({ hasAudio = true }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = frame / FPS;
  const shot = sampleShot(t);

  // Unstable horror flicker during monitor peaks, whisper twist, and doorway climax
  const flickerBeat =
    (t >= 41.0 && t <= 56.0) || (t >= 72.5 && t <= 86.0) || (t >= 92.0 && t <= 107.0);
  const monIntensity = flickerBeat ? (Math.sin(frame * 2.9) > 0.42 ? 14 : 44) : 34;
  const bedroomFlicker =
    (t >= 72.5 && t <= 86.0) || t >= 97.5 ? (Math.sin(frame * 3.3) > 0.58 ? 0.38 : 1.0) : 1.0;

  // Brief static glitch flash on monitor cuts & nightmare reveals
  const glitch =
    (t >= 25.05 && t <= 25.25) ||
    (t >= 40.45 && t <= 40.65) ||
    (t >= 62.05 && t <= 62.25) ||
    (t >= 81.2 && t <= 81.4) ||
    (t >= 91.95 && t <= 92.18);

  // Crimson horror dread wash during peak terror beats
  const redTension =
    (t >= 45.5 && t <= 55.5) || (t >= 80.5 && t <= 86.2) || t >= 98.5 ? 0.18 : 0;

  const openBlack = interpolate(frame, [0, 18], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const endBlack = interpolate(frame, [TOTAL_FRAMES - 42, TOTAL_FRAMES - 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeAlpha = Math.max(openBlack, endBlack);

  return (
    <AbsoluteFill style={{ backgroundColor: "#04060b" }}>
      {hasAudio && (
        <>
          <Audio src={staticFile("audio/baby-monitor-robmotion/vo-clean.mp3")} volume={1.0} />
          <Audio src={staticFile("bgm.mp3")} volume={0.62} />
        </>
      )}

      <AbsoluteFill>
        <ThreeCanvas
          width={width}
          height={height}
          shadows="percentage"
          camera={{ fov: 44, near: 0.1, far: 60, position: [-6.8, 3.6, 5.2] }}
        >
          <color attach="background" args={[shot.monitorMode ? "#050f0a" : "#050811"]} />
          <fog attach="fog" args={[shot.monitorMode ? "#050f0a" : "#050811", 7, 28]} />

          {/* Cold oppressive night ambient */}
          <ambientLight
            intensity={(shot.monitorMode ? 0.42 : 0.22) * bedroomFlicker}
            color={shot.monitorMode ? "#4aa872" : "#3a5280"}
          />

          {/* Bedroom moonlight coming from left window */}
          <directionalLight position={[-8, 9, 4]} intensity={0.72 * bedroomFlicker} color="#6d94d4" />

          {/* Green baby monitor glow on nightstand illuminating Arya's face */}
          <pointLight position={[-5.0, 3.4, 1.4]} color="#4ade80" intensity={24} distance={10} decay={1.8} />

          {/* Soft cold rim light on bed so Arya, Laras, & empty hollow dent read clearly */}
          <pointLight position={[-0.4, 6.2, 4.4]} color="#8ab2eb" intensity={28 * bedroomFlicker} distance={16} decay={1.7} />

          {/* Eerie pale rim light behind Arya's ear during the whisper twist (72.5 - 86s) */}
          {t >= 72.5 && t < 86.0 && (
            <pointLight position={[-1.2, 4.4, 0.8]} color="#b2d8ff" intensity={16} distance={7} decay={1.9} />
          )}

          {/* Cold doorway backlight / rim light for climax apparition (97.5 - 107s) */}
          {t >= 97.5 && (
            <>
              <pointLight position={[0.2, 4.6, 8.8]} color="#9bc4f2" intensity={24} distance={10} decay={1.8} />
              <pointLight position={[0.2, 5.2, 13.8]} color="#5278b8" intensity={18} distance={10} decay={1.8} />
            </>
          )}

          {/* Nursery night-vision overhead & front-fill lights (Set 2 at x = 40) */}
          <pointLight position={[40, 7.6, 2.2]} color="#7df5ad" intensity={monIntensity} distance={18} decay={1.6} />
          <pointLight position={[40, 4.4, 3.8]} color="#a7f3d0" intensity={20} distance={14} decay={1.7} />

          <CameraRig frame={frame} />
          <SceneProps3D frame={frame} />
          <Characters frame={frame} />
        </ThreeCanvas>
      </AbsoluteFill>

      {/* Green night-vision scanline overlay when viewing baby monitor feed */}
      {shot.monitorMode && (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            backgroundColor: "rgba(14, 52, 32, 0.24)",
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
            backgroundColor: shot.monitorMode ? "rgba(96, 235, 156, 0.22)" : "rgba(220, 30, 30, 0.2)",
          }}
        />
      )}

      {/* Crimson horror tension wash */}
      {redTension > 0 && (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            backgroundColor: `rgba(130, 8, 18, ${redTension})`,
          }}
        />
      )}

      {/* Heavy horror vignette */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 32%, rgba(3,6,12,0.56) 72%, rgba(1,3,6,0.95) 100%)",
        }}
      />

      <KineticSubtitle monitorMode={shot.monitorMode} />

      {fadeAlpha > 0.005 && (
        <AbsoluteFill
          style={{
            backgroundColor: `rgba(0, 0, 0, ${fadeAlpha})`,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};
