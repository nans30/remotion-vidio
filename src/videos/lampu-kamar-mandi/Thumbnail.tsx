import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Characters2D } from "./Character2D";
import { SceneProps3D } from "./SceneProps3D";

const ThumbCamera: React.FC = () => {
  const { camera } = useThree();
  // Dramatic close-up straight into the dark cracked bathroom door with gauntHorror staring right at the viewer!
  camera.position.set(1.98, 1.56, -2.15);
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = 38;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(2.12, 1.56, -4.34);
  camera.rotation.z = -0.04;
  return null;
};

export const LampuKamarMandiThumbnail: React.FC = () => {
  const { width, height } = useVideoConfig();
  const sc = width / 1080;
  const thumbFrame = 1520; // Peak reveal frame (door cracked open, gauntHorror peering straight out!)

  return (
    <AbsoluteFill style={{ backgroundColor: "#04060c" }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        camera={{ fov: 38, near: 0.1, far: 30, position: [1.98, 1.56, -2.15] }}
      >
        <color attach="background" args={["#050810"]} />
        <fog attach="fog" args={["#050810", 3.5, 12.0]} />
        <ambientLight intensity={0.35} color="#3a527a" />
        <pointLight position={[1.55, 2.85, -2.75]} color="#88ccff" intensity={6.5} distance={8} decay={1.7} />
        <pointLight position={[2.05, 1.65, -3.55]} color="#c4e6ff" intensity={6.8} distance={3.2} decay={1.7} />
        <pointLight position={[1.2, 1.3, -3.4]} color="#ff3b3b" intensity={2.2} distance={3.5} decay={2} />
        <ThumbCamera />
        <SceneProps3D frame={thumbFrame} />
        <Characters2D frame={thumbFrame} />
      </ThreeCanvas>

      {/* Dramatic horror red-black vignette */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 24%, rgba(18,2,6,0.52) 68%, rgba(2,3,6,0.96) 100%)",
        }}
      />

      {/* Channel watermark */}
      <div
        style={{
          position: "absolute",
          top: Math.round(56 * sc),
          right: Math.round(54 * sc),
          color: "rgba(241, 245, 249, 0.8)",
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
          top: Math.round(150 * sc),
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
          ATURAN JAM 02:00 MALAM
        </div>
      </div>

      {/* BOTTOM BOLD CLICKABLE THUMBNAIL TITLE */}
      <div
        style={{
          position: "absolute",
          bottom: Math.round(145 * sc),
          left: Math.round(54 * sc),
          right: Math.round(54 * sc),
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
          JANGAN NYALAKAN
        </div>
        <div
          style={{
            fontSize: Math.round(108 * sc),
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
          LAMPUNYA!
        </div>
        <div
          style={{
            marginTop: Math.round(8 * sc),
            padding: `${Math.round(8 * sc)}px ${Math.round(24 * sc)}px`,
            borderRadius: Math.round(8 * sc),
            backgroundColor: "rgba(0,0,0,0.78)",
            border: `${Math.round(2 * sc)}px solid rgba(253,224,71,0.75)`,
            color: "#fde047",
            fontSize: Math.round(30 * sc),
            fontWeight: 800,
            fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
          }}
        >
          KALAU PINTU KAMAR MANDI KEBUKA SENDIRI
        </div>
      </div>
    </AbsoluteFill>
  );
};
