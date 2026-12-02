import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Avatar, type Outfit, type Pose } from "../../robmotion-engine/Avatar";
import { idle } from "../../robmotion-engine/poses";

const ThumbCam: React.FC = () => {
  const { camera } = useThree();
  camera.position.set(0.32, 1.38, -0.05);
  camera.lookAt(0.06, 1.28, 1.85);
  return null;
};

const SCP_OUTFIT: Outfit = {
  skin: "#aeb4ba",
  hair: "#8f969d",
  shirt: "#23262c",
  sleeve: "#1b1e23",
  pants: "#15171c",
  shoes: "#0e1014",
  hat: "none",
};

export const TetesanGagangPintuThumbnail: React.FC = () => {
  const { width, height } = useVideoConfig();
  const sc = width / 1080;

  const scpPose: Pose = {
    ...idle(0),
    la: [-0.2, 0.1],
    ra: [-1.08, -0.18],
    hy: 0.05,
    hp: 0.02,
    lean: 0.08,
    bob: 0,
  };

  return (
    <AbsoluteFill style={{ backgroundColor: "#04060b" }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ fov: 46, near: 0.1, far: 30, position: [0.35, 1.35, 0.05] }}
      >
        <color attach="background" args={["#05070e"]} />
        <ThumbCam />
        <ambientLight intensity={0.32} color="#3a4f78" />
        <pointLight position={[-0.35, 1.65, 1.0]} color="#9ad8ff" intensity={6.4} distance={5.0} decay={1.6} />
        <pointLight position={[0.75, 1.2, 1.1]} color="#ff3344" intensity={4.0} distance={4.5} decay={1.7} />

        {/* Dark bedroom backdrop wall */}
        <mesh position={[0, 1.5, 2.8]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[6, 5]} />
          <meshStandardMaterial color="#0b0e16" roughness={0.95} />
        </mesh>

        {/* Terrifying SCP entity + blocky toy knife */}
        <group position={[0.1, 0, 1.85]} rotation={[0, Math.PI, 0]}>
          <Avatar o={SCP_OUTFIT} pose={scpPose} expr="scpHorror" pos={[0, 0, 0]} yaw={0} scale={0.38} />
          <group position={[-0.44, 1.22, 0.54]} rotation={[0.12, 0.1, 0.08]} scale={1.18}>
            <mesh position={[0, -0.02, 0]}>
              <boxGeometry args={[0.048, 0.14, 0.048]} />
              <meshStandardMaterial color="#141820" roughness={0.65} />
            </mesh>
            <mesh position={[0, 0.055, 0]}>
              <boxGeometry args={[0.074, 0.028, 0.094]} />
              <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.55} />
            </mesh>
            <mesh position={[0, 0.21, 0.01]}>
              <boxGeometry args={[0.022, 0.30, 0.078]} />
              <meshStandardMaterial color="#e2eaf4" roughness={0.16} metalness={0.85} />
            </mesh>
            <mesh position={[0, 0.33, 0.012]}>
              <boxGeometry args={[0.024, 0.07, 0.066]} />
              <meshStandardMaterial color="#590810" roughness={0.14} transparent opacity={0.92} />
            </mesh>
          </group>
        </group>
      </ThreeCanvas>

      {/* Moody crimson + dark vignette overlay */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 45%, rgba(160,10,20,0.08) 25%, rgba(3,5,10,0.68) 76%, rgba(1,2,5,0.96) 100%)",
        }}
      />

      {/* Top channel tag */}
      <div
        style={{
          position: "absolute",
          top: Math.round(58 * sc),
          right: Math.round(56 * sc),
          color: "rgba(226, 232, 240, 0.78)",
          fontSize: Math.round(28 * sc),
          fontWeight: 800,
          fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
          textShadow: "0 3px 10px rgba(0,0,0,0.95)",
        }}
      >
        @ronsquarter
      </div>

      {/* Top Horror Rule Pill */}
      <div
        style={{
          position: "absolute",
          top: Math.round(145 * sc),
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            padding: `${Math.round(12 * sc)}px ${Math.round(32 * sc)}px`,
            borderRadius: Math.round(12 * sc),
            backgroundColor: "rgba(220, 38, 38, 0.95)",
            color: "#ffffff",
            fontSize: Math.round(34 * sc),
            fontWeight: 900,
            letterSpacing: Math.round(3 * sc),
            fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
            boxShadow: "0 8px 28px rgba(220,38,38,0.55)",
          }}
        >
          ATURAN JAM 03:00 PAGI
        </div>
      </div>

      {/* Bottom Giant Bold Shorts Thumbnail Title */}
      <div
        style={{
          position: "absolute",
          bottom: Math.round(240 * sc),
          left: Math.round(56 * sc),
          right: Math.round(56 * sc),
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: Math.round(10 * sc),
        }}
      >
        <div
          style={{
            fontSize: Math.round(92 * sc),
            fontWeight: 950,
            color: "#fde047",
            textAlign: "center",
            lineHeight: 1.02,
            fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
            WebkitTextStroke: `${Math.round(4 * sc)}px #05070c`,
            paintOrder: "stroke fill",
            textShadow: `0 ${Math.round(10 * sc)}px ${Math.round(28 * sc)}px rgba(0,0,0,0.98)`,
          }}
        >
          JANGAN LAP
        </div>
        <div
          style={{
            fontSize: Math.round(86 * sc),
            fontWeight: 950,
            color: "#ffffff",
            textAlign: "center",
            lineHeight: 1.02,
            fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
            WebkitTextStroke: `${Math.round(4 * sc)}px #05070c`,
            paintOrder: "stroke fill",
            textShadow: `0 ${Math.round(10 * sc)}px ${Math.round(28 * sc)}px rgba(0,0,0,0.98)`,
          }}
        >
          GAGANG PINTU!
        </div>
      </div>
    </AbsoluteFill>
  );
};
