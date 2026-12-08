import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Characters3D } from "./Characters3D";
import { KineticSubtitle } from "./KineticSubtitle";
import { RoomProps3D } from "./RoomProps3D";
import { FPS, sampleCamera, TOTAL_FRAMES } from "./story";

export interface KolongKasurProps {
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

export const KolongKasurVideo: React.FC<KolongKasurProps> = ({ hasAudio = true }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = frame / FPS;

  const openBlack = interpolate(frame, [0, 8], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const endBlack = interpolate(frame, [TOTAL_FRAMES - 18, TOTAL_FRAMES - 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeAlpha = Math.max(openBlack, endBlack);

  // High-contrast horror darkness drop + crimson pulse during jumpscare & twist (58.55 - 71.2s)!
  const inJumpscare = t >= 58.55 && t <= 71.2;
  const crimsonActive = (t >= 58.55 && t <= 65.0) || (t >= 68.1 && t <= 71.5);
  const flashBang =
    (t >= 58.55 && t <= 58.82) || (t >= 68.2 && t <= 68.45)
      ? Math.sin(((t % 0.3) / 0.3) * Math.PI) * 0.28
      : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#04060b" }}>
      {hasAudio && <Audio src={staticFile("audio/kolong-kasur/kolong-kasur-master.mp3")} volume={1.0} />}

      <AbsoluteFill>
        <ThreeCanvas
          width={width}
          height={height}
          shadows="percentage"
          camera={{ fov: 54, near: 0.08, far: 30, position: [2.55, 1.55, 2.75] }}
        >
          <color attach="background" args={[inJumpscare ? "#020306" : "#060810"]} />
          <fog attach="fog" args={[inJumpscare ? "#020306" : "#060810", 3.2, 11.5]} />

          {/* Dynamic horror lighting: readable shadows normally -> STARK DARK CONTRAST during jumpscare & twist! */}
          <ambientLight intensity={inJumpscare ? 0.22 : 0.54} color="#5e7ba8" />
          <directionalLight position={[-1.5, 2.8, -2.5]} intensity={inJumpscare ? 0.45 : 0.95} color="#9bc4f7" castShadow />
          <pointLight position={[2.2, 2.0, 2.2]} color="#a8ccf0" intensity={inJumpscare ? 1.1 : 3.4} distance={8.5} decay={1.5} />
          <pointLight position={[1.5, 0.42, 0.95]} color="#8bb8e8" intensity={inJumpscare ? 0.9 : 1.9} distance={4.5} decay={1.6} />

          <CameraRig frame={frame} />
          <RoomProps3D frame={frame} />
          <Characters3D frame={frame} />
        </ThreeCanvas>
      </AbsoluteFill>

      {crimsonActive && (
        <AbsoluteFill style={{ pointerEvents: "none", backgroundColor: "rgba(145, 8, 20, 0.22)" }} />
      )}
      {flashBang > 0.01 && (
        <AbsoluteFill style={{ pointerEvents: "none", backgroundColor: `rgba(210, 235, 255, ${flashBang})` }} />
      )}

      {/* Heavy horror bedroom vignette */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 34%, rgba(2,4,8,0.52) 76%, rgba(1,2,4,0.92) 100%)",
        }}
      />

      <KineticSubtitle />

      {fadeAlpha > 0.005 && (
        <AbsoluteFill style={{ backgroundColor: `rgba(0, 0, 0, ${fadeAlpha})`, pointerEvents: "none" }} />
      )}
    </AbsoluteFill>
  );
};
