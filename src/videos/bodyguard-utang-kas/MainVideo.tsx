import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Characters } from "./Character";
import { KineticSubtitle } from "./KineticSubtitle";
import { SceneProps3D } from "./SceneProps3D";
import { FPS, sampleShot, TOTAL_FRAMES } from "./story";

export interface BodyguardUtangKasProps {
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

export const BodyguardUtangKasVideo: React.FC<BodyguardUtangKasProps> = ({ hasAudio = true }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = frame / FPS;
  const inCanteen = t >= 20.45;

  const endFade = interpolate(frame, [TOTAL_FRAMES - 24, TOTAL_FRAMES - 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#e6d8be" }}>
      {hasAudio && (
        <Audio src={staticFile("audio/bodyguard-utang-kas/bodyguard-kas-master.mp3")} volume={1.0} />
      )}

      <AbsoluteFill>
        <ThreeCanvas
          width={width}
          height={height}
          shadows="percentage"
          camera={{ fov: 46, near: 0.1, far: 80, position: [0.3, 4.1, 7.6] }}
        >
          {/* Warm clean golden-hour interior background */}
          <color attach="background" args={[inCanteen ? "#ebe0cb" : "#e6d9c2"]} />

          {/* Warm cozy ambient + angled morning sunlight (classic Toxic Style contrast!) */}
          <ambientLight intensity={0.85} color="#fff4df" />
          <directionalLight
            position={inCanteen ? [32, 12, 8] : [-8, 11, 7]}
            intensity={1.55}
            color="#ffe0a8"
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
          />
          {/* Soft warm bounce light */}
          <directionalLight
            position={inCanteen ? [48, 6, 6] : [8, 5, 5]}
            intensity={0.45}
            color="#d8e6f5"
          />

          <CameraRig frame={frame} />
          <SceneProps3D />
          <Characters frame={frame} />
        </ThreeCanvas>
      </AbsoluteFill>

      <KineticSubtitle />

      {endFade > 0.005 && (
        <AbsoluteFill
          style={{
            backgroundColor: `rgba(0, 0, 0, ${endFade})`,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};
