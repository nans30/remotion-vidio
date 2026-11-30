import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Characters2D } from "./Character2D";
import { KineticSubtitle } from "./KineticSubtitle";
import { SceneProps3D } from "./SceneProps3D";
import { FPS, sampleCamera, TOTAL_FRAMES } from "./story";

export interface LampuKamarMandiProps {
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

export const LampuKamarMandiVideo: React.FC<LampuKamarMandiProps> = ({ hasAudio = true }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = frame / FPS;

  // Hallway neon flicker starting at 25.0s (cold blue-white unstable light!)
  const flickerActive = t >= 25.0 && t < 56.2;
  const neonIntensity = flickerActive
    ? Math.sin(frame * 2.8) > 0.35
      ? 0.25
      : 1.9
    : t >= 56.2
    ? 0.1
    : 1.1;

  // Subtle crimson tension wash during climax twist (46.45 - 52.7s)
  const redTension = t >= 46.45 && t <= 52.7 ? 0.17 : 0;

  const openBlack = interpolate(frame, [0, 12], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const endBlack = interpolate(frame, [TOTAL_FRAMES - 38, TOTAL_FRAMES - 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeAlpha = Math.max(openBlack, endBlack);

  return (
    <AbsoluteFill style={{ backgroundColor: "#04060b" }}>
      {hasAudio && (
        <Audio src={staticFile("audio/lampu-kamar-mandi/lampu-kamar-mandi-master.mp3")} volume={1.0} />
      )}

      <AbsoluteFill>
        <ThreeCanvas
          width={width}
          height={height}
          shadows="percentage"
          camera={{ fov: 44, near: 0.1, far: 30, position: [-0.2, 1.55, 2.8] }}
        >
          <color attach="background" args={["#060a14"]} />
          <fog attach="fog" args={["#060a14", 4.5, 15.0]} />

          {/* Dark oppressive ambient (high enough so 3D room & door always read clearly on mobile!) */}
          <ambientLight intensity={0.42} color="#476291" />

          {/* WARM AMBER STUDY LAMP (left side — sharp warm contrast!) */}
          <pointLight
            position={[-2.1, 1.55, -0.05]}
            color="#ffae52"
            intensity={5.8}
            distance={6.5}
            decay={1.8}
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
          />

          {/* FRONT KEY LIGHT ON HERO'S FACE (laptop glow + warm desk bounce so expressions & hair are 100% clear!) */}
          <pointLight
            position={[-0.85, 1.62, 1.15]}
            color="#ffdcb8"
            intensity={4.2}
            distance={4.2}
            decay={1.7}
          />

          {/* COLD BLUE FLICKERING HALLWAY NEON (right side — illuminates bathroom door & switch!) */}
          <pointLight
            position={[1.55, 2.85, -2.75]}
            color="#88ccff"
            intensity={neonIntensity * 5.8}
            distance={8.5}
            decay={1.7}
            castShadow
          />

          {/* Cold moonlight spill over sleeping friend in corner bed */}
          <pointLight
            position={[-1.9, 2.35, -2.9]}
            color="#8ab4f8"
            intensity={5.8}
            distance={5.8}
            decay={1.7}
          />

          {/* Subtle dedicated fill light on the forbidden wall light switch & doorway edge so it NEVER goes pitch black */}
          <pointLight
            position={[0.98, 1.52, -3.25]}
            color="#9bc4f0"
            intensity={2.6}
            distance={3.6}
            decay={1.8}
          />

          {/* Brief eerie pale glimpse on the gauntHorror face at 6.1-7.6s (sekilas aja for rewatch!) */}
          {t >= 6.1 && t <= 7.6 && (
            <pointLight
              position={[2.05, 1.62, -3.65]}
              color="#9fd4ff"
              intensity={2.6 * Math.sin(((t - 6.1) / 1.5) * Math.PI)}
              distance={2.6}
              decay={1.8}
            />
          )}

          {/* Eerie pale rim light illuminating the gauntHorror face in the dark bathroom crack during twist! */}
          {t >= 45.6 && (
            <pointLight
              position={[2.05, 1.65, -3.65]}
              color="#a6dcff"
              intensity={5.0}
              distance={2.9}
              decay={1.8}
            />
          )}

          <CameraRig frame={frame} />
          <SceneProps3D frame={frame} />
          <Characters2D frame={frame} />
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
