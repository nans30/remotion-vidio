import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Characters3D } from "./Character2D";
import { KineticSubtitle } from "./KineticSubtitle";
import { SceneProps3D } from "./SceneProps3D";
import { clamp, FPS, getBoxZ, lerp, sampleCamera, TOTAL_FRAMES } from "./story";

export interface KotakP3KProps {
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

export const KotakP3KVideo: React.FC<KotakP3KProps> = ({ hasAudio = true }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = frame / FPS;

  const boxZ = getBoxZ(t);

  // Corridor neon flicker (40.0 - 67.5s)
  const flickerActive = t >= 40.0 && t < 67.5;
  const neonIntensity = flickerActive
    ? Math.sin(frame * 2.9) > 0.35
      ? 0.28
      : 1.85
    : t >= 67.5
    ? 0.35
    : 1.15;

  // Heartbeat pulse intensity synced to P3K box throb (radiates eerie crimson under-glow on floor!)
  const beatRate = t < 29.4 ? 0.74 : t < 56.2 ? lerp(0.95, 1.85, clamp((t - 29.4) / 16.8)) : 0;
  const beatPulse = beatRate > 0 ? Math.pow(Math.max(0, Math.sin(t * Math.PI * 2 * beatRate)), 6) : 0;

  // Crimson tension wash during Zephlyn twist (58.0 - 64.8s)
  const redTension = t >= 58.0 && t <= 64.8 ? 0.16 : 0;

  const openBlack = interpolate(frame, [0, 12], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const endBlack = interpolate(frame, [TOTAL_FRAMES - 24, TOTAL_FRAMES - 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeAlpha = Math.max(openBlack, endBlack);

  return (
    <AbsoluteFill style={{ backgroundColor: "#04060b" }}>
      {hasAudio && <Audio src={staticFile("audio/kotak-p3k/kotak-p3k-master.mp3")} volume={1.0} />}

      <AbsoluteFill>
        <ThreeCanvas
          width={width}
          height={height}
          shadows="percentage"
          camera={{ fov: 46, near: 0.08, far: 30, position: [0.52, 1.44, 0.05] }}
        >
          <color attach="background" args={["#090e1a"]} />
          <fog attach="fog" args={["#090e1a", 6.5, 18.0]} />

          {/* Cold kos corridor ambient so walls, doors & creepy wet tiles always read clearly */}
          <ambientLight intensity={0.95} color="#6d89bd" />

          {/* Overhead cold flickering corridor neon light (front corridor) */}
          <pointLight
            position={[0, 2.95, -1.8]}
            color="#a6dcff"
            intensity={neonIntensity * 14.5}
            distance={14.0}
            decay={1.45}
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
          />

          {/* Secondary eerie distant corridor light so deep corridor & floor shadow pop clearly! */}
          <pointLight
            position={[0, 2.85, -4.6]}
            color="#8bc4f2"
            intensity={neonIntensity * 13.5}
            distance={12.0}
            decay={1.45}
          />

          {/* Dedicated cold overhead pool over the creepy floor shadow zone (z = -3.15) */}
          <pointLight
            position={[0.05, 1.85, -3.1]}
            color="#9fd2ff"
            intensity={t >= 41.5 && t <= 47.0 ? 9.5 : 4.2}
            distance={6.0}
            decay={1.5}
          />

          {/* Warm-white flashlight pool illuminating the white P3K box & creepy floor */}
          <pointLight
            position={[0.15, 1.05, boxZ + 0.72]}
            color="#ffe8c2"
            intensity={4.6}
            distance={5.2}
            decay={1.65}
          />

          {/* Eerie pulsing crimson heartbeat light radiating from under/around the P3K box */}
          {beatPulse > 0.02 && (
            <pointLight
              position={[0.0, 0.26, boxZ + 0.18]}
              color="#ff1f2d"
              intensity={beatPulse * 4.2}
              distance={2.8}
              decay={1.8}
            />
          )}

          {/* Dedicated front key light on Hero's face & hair (so RobMotion expressions ALWAYS read crisp!) */}
          <pointLight
            position={[0.0, 1.66, -0.55]}
            color="#ffdcb8"
            intensity={4.6}
            distance={4.5}
            decay={1.6}
          />

          {/* Eerie pale + subtle sickly rim light illuminating the SCP entity face during twist (57.9s+) */}
          {t >= 57.9 && (
            <>
              <pointLight
                position={[0.0, 0.88, -0.10]}
                color="#b8e2ff"
                intensity={6.4}
                distance={3.6}
                decay={1.6}
              />
              <pointLight
                position={[0.0, 0.35, -0.58]}
                color="#c81e2c"
                intensity={2.6}
                distance={2.2}
                decay={1.8}
              />
            </>
          )}

          {/* Subtle red glow near the 01:30 wall clock */}
          <pointLight position={[-1.35, 2.05, -2.2]} color="#ff3b4a" intensity={1.4} distance={2.5} decay={2.0} />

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

      {/* Atmospheric vignette (keeps horror mood without crushing corridor to pure black) */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 42%, rgba(3,5,10,0.38) 78%, rgba(1,2,5,0.74) 100%)",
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
