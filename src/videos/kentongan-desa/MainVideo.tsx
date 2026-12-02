import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Characters3D } from "./Character2D";
import { KineticSubtitle } from "./KineticSubtitle";
import { SceneProps3D } from "./SceneProps3D";
import { FPS, getMonsterPos, sampleCamera, TOTAL_FRAMES } from "./story";

export interface KentonganDesaProps {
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

export const KentonganDesaVideo: React.FC<KentonganDesaProps> = ({ hasAudio = true }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = frame / FPS;

  const isMorning = (t >= 68.8 && t <= 79.3) || (t >= 142.6 && t <= 148.0);
  const skyColor = isMorning ? "#8fb8de" : "#0b1324";
  const fogColor = isMorning ? "#9ec0de" : "#0b1324";
  const monster = getMonsterPos(t);

  const openBlack = interpolate(frame, [0, 12], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const endBlack = interpolate(frame, [TOTAL_FRAMES - 24, TOTAL_FRAMES - 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeAlpha = Math.max(openBlack, endBlack);

  return (
    <AbsoluteFill style={{ backgroundColor: "#060a14" }}>
      {hasAudio && <Audio src={staticFile("audio/kentongan-desa/kentongan-desa-master.mp3")} volume={1.0} />}

      <AbsoluteFill>
        <ThreeCanvas
          width={width}
          height={height}
          shadows="percentage"
          camera={{ fov: 56, near: 0.1, far: 65, position: [2.2, 5.2, -5.8] }}
        >
          <color attach="background" args={[skyColor]} />
          <fog attach="fog" args={[fogColor, 10, 42]} />

          {/* Light = Act Structure (bright morning during Pak RT scenes, rich blue-night + warm practicals at night!) */}
          <ambientLight intensity={isMorning ? 0.95 : 0.45} color={isMorning ? "#fff2db" : "#5e7fb0"} />
          <directionalLight
            position={isMorning ? [12, 18, 10] : [-8, 16, -18]}
            intensity={isMorning ? 1.5 : 0.85}
            color={isMorning ? "#fff0d1" : "#9ec6ff"}
            castShadow
          />

          {/* Warm practical lantern light inside the bamboo gardu + soft front fill on Hero's face */}
          <pointLight position={[0, 4.4, 0]} color="#ffcf7d" intensity={6.5} distance={9.5} decay={1.6} />
          <pointLight position={[0.2, 4.15, -1.35]} color="#ffe6c2" intensity={3.8} distance={4.5} decay={1.7} />

          {/* Warm village street & Ibu porch light */}
          <pointLight position={[-2.6, 3.2, 8.5]} color="#ffd98a" intensity={t >= 85 && t <= 105 ? 1.2 : 5.2} distance={10} decay={1.6} />
          <pointLight position={[2.6, 3.6, 14.5]} color="#ffe2a3" intensity={4.8} distance={12} decay={1.6} />

          {/* Pale eerie rim light tracking the giant monster so its scpHorror face always reads sharply! */}
          {monster.visible && (
            <pointLight
              position={[monster.x + 1.2, 4.2, monster.z - 1.4]}
              color="#b4e1ff"
              intensity={6.8}
              distance={8.5}
              decay={1.6}
            />
          )}

          <CameraRig frame={frame} />
          <SceneProps3D frame={frame} />
          <Characters3D frame={frame} />
        </ThreeCanvas>
      </AbsoluteFill>

      {/* Subtle crimson horror wash when Sosok whispers at Ibu's window (100.3 - 104.5s) */}
      {t >= 100.3 && t <= 104.5 && (
        <AbsoluteFill style={{ pointerEvents: "none", backgroundColor: "rgba(120, 8, 16, 0.16)" }} />
      )}

      {/* Atmospheric vignette */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 38%, rgba(3,5,10,0.45) 78%, rgba(1,2,5,0.88) 100%)",
        }}
      />

      <KineticSubtitle />

      {fadeAlpha > 0.005 && (
        <AbsoluteFill style={{ backgroundColor: `rgba(0, 0, 0, ${fadeAlpha})`, pointerEvents: "none" }} />
      )}
    </AbsoluteFill>
  );
};
