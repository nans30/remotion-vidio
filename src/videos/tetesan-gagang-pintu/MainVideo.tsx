import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Characters3D } from "./Character2D";
import { KineticSubtitle } from "./KineticSubtitle";
import { SceneProps3D } from "./SceneProps3D";
import { FPS, getHeroZ, sampleCamera, TOTAL_FRAMES } from "./story";

export interface TetesanGagangPintuProps {
  hasAudio?: boolean;
}

const CameraRig: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const t = frame / FPS;
  const c = sampleCamera(t);

  camera.position.set(c.pos[0], c.pos[1], c.pos[2]);
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = c.fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(c.look[0], c.look[1], c.look[2]);
  camera.rotation.z += c.roll;
  return null;
};

export const TetesanGagangPintuVideo: React.FC<TetesanGagangPintuProps> = ({ hasAudio = true }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = frame / FPS;
  const heroZ = getHeroZ(t);

  // Room bulb flicker (39.3 - 58.8s)
  const flickerActive = t >= 39.3 && t < 58.8;
  const bulbIntensity = flickerActive
    ? Math.sin(frame * 2.9) > 0.32
      ? 0.22
      : 1.75
    : t >= 58.8
    ? 0.35
    : 1.05;

  // High-contrast crimson tension wash during Zephlyn twist (58.75 - 65.8s)
  const redTension = t >= 58.75 && t <= 65.8 ? 0.17 : 0;

  const openBlack = interpolate(frame, [0, 12], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const endBlack = interpolate(frame, [TOTAL_FRAMES - 20, TOTAL_FRAMES - 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeAlpha = Math.max(openBlack, endBlack);

  return (
    <AbsoluteFill style={{ backgroundColor: "#04060b" }}>
      {hasAudio && (
        <Audio src={staticFile("audio/tetesan-gagang-pintu/tetesan-gagang-pintu-master.mp3")} volume={1.0} />
      )}

      <AbsoluteFill>
        <ThreeCanvas
          width={width}
          height={height}
          shadows="percentage"
          camera={{ fov: 40, near: 0.08, far: 30, position: [0.18, 1.18, -1.92] }}
        >
          <color attach="background" args={["#05070e"]} />
          <fog attach="fog" args={["#05070e", 3.5, 11.0]} />

          {/* Darker oppressive ambient for real horror contrast (no flat bright brown walls!) */}
          <ambientLight intensity={0.28} color="#3a4f78" />

          {/* Overhead flickering bedroom ceiling bulb (dimmer & moodier) */}
          <pointLight
            position={[0, 2.88, -0.8]}
            color="#ffcf96"
            intensity={bulbIntensity * 3.8}
            distance={8.5}
            decay={1.8}
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
          />

          {/* Dramatic cold flashlight pool aimed at door handle, tissue box & kusen smear */}
          <pointLight
            position={[0.35, 1.22, -2.05]}
            color="#d9ecff"
            intensity={3.6}
            distance={3.4}
            decay={1.8}
          />

          {/* Dedicated front key light on Hero's face & hair */}
          <pointLight
            position={[0.0, 1.58, heroZ - 0.88]}
            color="#ffd8b0"
            intensity={3.8}
            distance={3.8}
            decay={1.7}
          />

          {/* Cold blue hallway under-door spill light */}
          <pointLight position={[0.0, 0.14, -2.55]} color="#88ccff" intensity={2.4} distance={2.5} decay={1.8} />

          {/* Eerie pale rim + knife glint light illuminating scpHorror standing INSIDE the room behind Hero! */}
          {t >= 58.6 && t <= 66.2 && (
            <pointLight
              position={[-0.25, 1.55, 1.05]}
              color="#9ad8ff"
              intensity={5.6}
              distance={3.8}
              decay={1.7}
            />
          )}

          {/* Subtle red glow near 03:10 nightstand clock */}
          <pointLight position={[-1.35, 0.92, -1.65]} color="#ff3b4a" intensity={1.3} distance={2.2} decay={2.0} />

          <CameraRig frame={frame} />
          <SceneProps3D frame={frame} />
          <Characters3D frame={frame} />
        </ThreeCanvas>
      </AbsoluteFill>

      {/* Subtle crimson horror wash at twist */}
      {redTension > 0 && (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            backgroundColor: `rgba(120, 8, 16, ${redTension})`,
          }}
        />
      )}

      {/* Heavy dark atmospheric vignette */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 30%, rgba(3,5,10,0.58) 72%, rgba(1,2,5,0.96) 100%)",
        }}
      />

      <KineticSubtitle />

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
