import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Characters3D } from "./Character2D";
import { SceneProps3D } from "./SceneProps3D";

const ThumbCam: React.FC = () => {
  const { camera } = useThree();
  // Dramatic low-angle medium shot facing the towering 3D SCP Anomaly in front of Ibu's house
  camera.position.set(1.65, 3.95, 5.15);
  camera.lookAt(-1.85, 4.15, 8.2);
  camera.rotation.z += -0.035;
  return null;
};

export const KentonganDesaThumbnail: React.FC = () => {
  const { width, height } = useVideoConfig();
  const sc = width / 1080;
  const thumbFrame = 3060; // t = 102s: SCP Anomaly towering right outside Ibu's house, facing camera

  return (
    <AbsoluteFill style={{ backgroundColor: "#05070e" }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        camera={{ fov: 48, near: 0.1, far: 60, position: [1.65, 3.95, 5.15] }}
      >
        <color attach="background" args={["#070c18"]} />
        <fog attach="fog" args={["#070c18", 8, 32]} />
        <ThumbCam />

        <ambientLight intensity={0.42} color="#5879ab" />
        <directionalLight position={[-8, 16, -14]} intensity={0.85} color="#9ec6ff" castShadow />

        {/* Dramatic cyan + crimson rim lighting on the 3D SCP Anomaly */}
        <pointLight position={[-0.4, 4.8, 6.6]} color="#9be7ff" intensity={9.5} distance={9.5} decay={1.5} />
        <pointLight position={[-2.9, 3.8, 7.2]} color="#ff2e44" intensity={6.5} distance={7.5} decay={1.6} />

        {/* Warm porch glow from Ibu's house */}
        <pointLight position={[-2.8, 3.0, 8.5]} color="#ffcf7d" intensity={4.2} distance={8.5} decay={1.6} />

        <SceneProps3D frame={thumbFrame} />
        <Characters3D frame={thumbFrame} />
      </ThreeCanvas>

      {/* Moody horror vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 42%, rgba(160,12,24,0.06) 24%, rgba(3,5,10,0.58) 74%, rgba(1,2,5,0.95) 100%)",
        }}
      />

      {/* Top channel watermark */}
      <div
        style={{
          position: "absolute",
          top: Math.round(56 * sc),
          right: Math.round(54 * sc),
          color: "rgba(226, 232, 240, 0.82)",
          fontSize: Math.round(28 * sc),
          fontWeight: 800,
          fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
          textShadow: "0 3px 10px rgba(0,0,0,0.95)",
        }}
      >
        @ronsquarter
      </div>

      {/* Top Red Horror Rule Pill */}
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
            padding: `${Math.round(14 * sc)}px ${Math.round(36 * sc)}px`,
            borderRadius: Math.round(14 * sc),
            backgroundColor: "#dc2626",
            border: `${Math.round(4 * sc)}px solid rgba(255,255,255,0.22)`,
            boxShadow: `0 ${Math.round(10 * sc)}px ${Math.round(32 * sc)}px rgba(220,38,38,0.65)`,
            color: "#ffffff",
            fontSize: Math.round(38 * sc),
            fontWeight: 900,
            letterSpacing: "0.08em",
            fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
            textTransform: "uppercase",
          }}
        >
          ATURAN JAM 12 MALAM
        </div>
      </div>

      {/* Bottom Viral Hook Title */}
      <div
        style={{
          position: "absolute",
          bottom: Math.round(175 * sc),
          left: Math.round(48 * sc),
          right: Math.round(48 * sc),
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: Math.round(12 * sc),
        }}
      >
        <div
          style={{
            color: "#ffffff",
            fontSize: Math.round(82 * sc),
            fontWeight: 950,
            lineHeight: 1.04,
            letterSpacing: "-0.02em",
            fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
            textShadow: `0 ${Math.round(6 * sc)}px ${Math.round(24 * sc)}px rgba(0,0,0,0.98), 0 0 ${Math.round(10 * sc)}px rgba(0,0,0,0.95)`,
            WebkitTextStroke: `${Math.round(3 * sc)}px #05070e`,
          }}
        >
          KENTONGAN DESA
        </div>
        <div
          style={{
            color: "#facc15",
            fontSize: Math.round(78 * sc),
            fontWeight: 950,
            lineHeight: 1.04,
            letterSpacing: "-0.015em",
            fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
            textShadow: `0 ${Math.round(6 * sc)}px ${Math.round(28 * sc)}px rgba(220,38,38,0.85), 0 ${Math.round(4 * sc)}px ${Math.round(12 * sc)}px rgba(0,0,0,0.98)`,
            WebkitTextStroke: `${Math.round(3 * sc)}px #05070e`,
          }}
        >
          JANGAN BERHENTI!
        </div>
      </div>
    </AbsoluteFill>
  );
};
