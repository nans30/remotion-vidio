import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Avatar, type Outfit, type Pose } from "../../robmotion-engine/Avatar";
import { SceneProps3D } from "./SceneProps3D";

const THUMB_ENTITY_OUTFIT: Outfit = {
  skin: "#c4cacf",
  shirt: "#1c1e24",
  sleeve: "#16181d",
  pants: "#121418",
  shoes: "#0d0f12",
  hat: "none",
};

const THUMB_ENTITY_POSE: Pose = {
  la: [-1.15, 0.34],
  ra: [-1.15, -0.34],
  ll: 0,
  rl: 0,
  hy: 0.04,
  hp: -0.04,
  lean: 0.16,
  bob: 0,
};

const ThumbCamera: React.FC = () => {
  const { camera } = useThree();
  // Clean horror poster framing: white cracked P3K box (+) in foreground + pale SCP horror entity rising behind it!
  camera.position.set(0.32, 0.88, 0.62);
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = 52;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(0.0, 0.48, -0.82);
  camera.rotation.z = -0.025;
  return null;
};

export const KotakP3KThumbnail: React.FC = () => {
  const { width, height } = useVideoConfig();
  const sc = width / 1080;
  const thumbFrame = 1820; // Peak twist reveal frame (P3K lid cracked open!)

  return (
    <AbsoluteFill style={{ backgroundColor: "#04060c" }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        camera={{ fov: 52, near: 0.08, far: 30, position: [0.32, 0.88, 0.62] }}
      >
        <color attach="background" args={["#070b14"]} />
        <fog attach="fog" args={["#070b14", 5.5, 16.0]} />
        <ambientLight intensity={0.78} color="#5e7ab0" />
        {/* Cold corridor overhead neon */}
        <pointLight position={[0, 2.95, -1.8]} color="#9bd4ff" intensity={12.0} distance={12} decay={1.5} />
        {/* Crisp pale rim light on the SCP horror face */}
        <pointLight position={[0.0, 1.05, -0.15]} color="#d0ecff" intensity={8.2} distance={4.2} decay={1.55} />
        {/* Dramatic crimson under-glow from inside the cracked P3K box */}
        <pointLight position={[0.0, 0.34, -0.58]} color="#ff1e2d" intensity={5.6} distance={3.0} decay={1.65} />
        {/* Clean warm-white key light on the front white P3K box & red cross */}
        <pointLight position={[0.35, 0.78, 0.35]} color="#fff0d4" intensity={4.8} distance={4.0} decay={1.6} />

        <ThumbCamera />
        <SceneProps3D frame={thumbFrame} />
        {/* SCP Horror Entity rising right behind the cracked P3K box (no Hero blocking camera!) */}
        <group position={[0, -0.84, -1.08]} rotation={[0, 0, -0.04]} scale={[0.92, 1.12, 0.92]}>
          <Avatar o={THUMB_ENTITY_OUTFIT} pose={THUMB_ENTITY_POSE} expr="scpHorror" pos={[0, 0, 0]} yaw={0} scale={0.34} />
        </group>
      </ThreeCanvas>

      {/* Dramatic horror red-black vignette */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 26%, rgba(18,2,6,0.48) 70%, rgba(2,3,6,0.92) 100%)",
        }}
      />

      {/* Channel watermark */}
      <div
        style={{
          position: "absolute",
          top: Math.round(56 * sc),
          right: Math.round(54 * sc),
          color: "rgba(241, 245, 249, 0.85)",
          fontSize: Math.round(28 * sc),
          fontWeight: 800,
          letterSpacing: Math.round(1.5 * sc),
          fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
          textShadow: "0 3px 12px rgba(0,0,0,0.95)",
        }}
      >
        @ronsquarter
      </div>

      {/* TOP HOOK BADGE */}
      <div
        style={{
          position: "absolute",
          top: Math.round(145 * sc),
          left: Math.round(60 * sc),
          right: Math.round(60 * sc),
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <div
          style={{
            padding: `${Math.round(12 * sc)}px ${Math.round(30 * sc)}px`,
            borderRadius: Math.round(10 * sc),
            backgroundColor: "#dc2626",
            color: "#ffffff",
            fontSize: Math.round(32 * sc),
            fontWeight: 900,
            letterSpacing: Math.round(4 * sc),
            fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
            boxShadow: `0 ${Math.round(8 * sc)}px ${Math.round(28 * sc)}px rgba(220,38,38,0.65)`,
          }}
        >
          ATURAN JAM 01:30 MALAM
        </div>
      </div>

      {/* BOTTOM BOLD CLICKABLE THUMBNAIL TITLE */}
      <div
        style={{
          position: "absolute",
          bottom: Math.round(140 * sc),
          left: Math.round(50 * sc),
          right: Math.round(50 * sc),
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: Math.round(14 * sc),
        }}
      >
        <div
          style={{
            fontSize: Math.round(92 * sc),
            fontWeight: 900,
            color: "#ffffff",
            textAlign: "center",
            lineHeight: 0.98,
            fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
            WebkitTextStroke: `${Math.round(4 * sc)}px #040508`,
            paintOrder: "stroke fill",
            textShadow: `0 ${Math.round(10 * sc)}px ${Math.round(32 * sc)}px rgba(0,0,0,0.98)`,
          }}
        >
          JANGAN BUKA
        </div>
        <div
          style={{
            fontSize: Math.round(104 * sc),
            fontWeight: 900,
            color: "#ff3b3b",
            textAlign: "center",
            lineHeight: 0.95,
            fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
            WebkitTextStroke: `${Math.round(4.5 * sc)}px #040508`,
            paintOrder: "stroke fill",
            textShadow: `0 0 ${Math.round(34 * sc)}px rgba(255,40,40,0.85), 0 ${Math.round(10 * sc)}px ${Math.round(28 * sc)}px rgba(0,0,0,0.98)`,
          }}
        >
          KOTAK P3K INI!
        </div>
        <div
          style={{
            marginTop: Math.round(8 * sc),
            padding: `${Math.round(8 * sc)}px ${Math.round(24 * sc)}px`,
            borderRadius: Math.round(8 * sc),
            backgroundColor: "rgba(0,0,0,0.80)",
            border: `${Math.round(2 * sc)}px solid rgba(253,224,71,0.78)`,
            color: "#fde047",
            fontSize: Math.round(29 * sc),
            fontWeight: 800,
            textAlign: "center",
            fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
          }}
        >
          KALAU BUNYINYA KAYAK DETAK JANTUNG
        </div>
      </div>
    </AbsoluteFill>
  );
};
