import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Characters3D } from "./Characters3D";
import { KineticSubtitle } from "./KineticSubtitle";
import { FPS, getBiome, sampleCamera, TOTAL_FRAMES } from "./story";
import { TurtleWorld3D } from "./TurtleWorld3D";

export interface KuraKuraAwanProps {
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

export const KuraKuraAwanVideo: React.FC<KuraKuraAwanProps> = ({ hasAudio = true }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = frame / FPS;
  const biome = getBiome(t);

  const openBlack = interpolate(frame, [0, 8], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const endBlack = interpolate(frame, [TOTAL_FRAMES - 18, TOTAL_FRAMES - 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeAlpha = Math.max(openBlack, endBlack);

  return (
    <AbsoluteFill style={{ backgroundColor: biome.sky }}>
      {hasAudio && <Audio src={staticFile("audio/kura-kura-awan/kura-kura-awan-master.mp3")} volume={1.0} />}

      <AbsoluteFill>
        <ThreeCanvas
          width={width}
          height={height}
          shadows="percentage"
          camera={{ fov: 54, near: 0.2, far: 320, position: [22, 12.8, 37.5] }}
        >
          <color attach="background" args={[biome.sky]} />
          <fog attach="fog" args={[biome.fog, 42, 240]} />

          {/* Bright Lam Studio daytime lighting that shifts cleanly per biome */}
          <ambientLight intensity={biome.ambInt} color={biome.ambColor} />
          <directionalLight position={[35, 55, 28]} intensity={biome.sunInt} color={biome.sunColor} castShadow />
          <directionalLight position={[-25, 20, -25]} intensity={0.45} color="#bfdbfe" />

          {/* Warm local light inside Hero's open bedroom during 35-39s */}
          {t >= 35.0 && t <= 39.2 && (
            <pointLight position={[-4.8, 5.2, -14.8]} color="#fef08a" intensity={5.2} distance={8.0} decay={1.5} />
          )}

          {/* Bright highlight on giant anchor & snapping sparks (48 - 71s) */}
          {t >= 48.0 && t <= 71.0 && (
            <pointLight
              position={[8.5, 4.5, 16.5]}
              color={t >= 68.4 && t <= 69.8 ? "#fde047" : "#fff7ed"}
              intensity={t >= 68.4 && t <= 69.8 ? 14.0 : 4.5}
              distance={18}
              decay={1.4}
            />
          )}

          <CameraRig frame={frame} />
          <TurtleWorld3D frame={frame} />
          <Characters3D frame={frame} />
        </ThreeCanvas>
      </AbsoluteFill>

      {/* Subtle bright-world cinematic vignette (light so daytime stays vivid!) */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 52%, rgba(5,12,24,0.22) 85%, rgba(2,6,14,0.48) 100%)",
        }}
      />

      <KineticSubtitle />

      {fadeAlpha > 0.005 && (
        <AbsoluteFill style={{ backgroundColor: `rgba(0, 0, 0, ${fadeAlpha})`, pointerEvents: "none" }} />
      )}
    </AbsoluteFill>
  );
};
