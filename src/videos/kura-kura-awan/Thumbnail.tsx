import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Characters3D } from "./Characters3D";
import { TurtleWorld3D } from "./TurtleWorld3D";

const ThumbCam: React.FC = () => {
  const { camera } = useThree();
  // Iconic Lam Studio wide establishing angle showing FULL Giant Sky Turtle smiling head + colorful houses!
  camera.position.set(24.5, 12.5, 42.5);
  camera.lookAt(0.0, 2.8, 17.5);
  camera.rotation.z += -0.02;
  return null;
};

export const KuraKuraAwanThumbnail: React.FC = () => {
  const { width, height } = useVideoConfig();
  const sc = width / 1080;

  return (
    <AbsoluteFill style={{ backgroundColor: "#73bdf2" }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        camera={{ fov: 54, near: 0.2, far: 300, position: [20.5, 11.8, 35.5] }}
      >
        <color attach="background" args={["#6ebaf2"]} />
        <fog attach="fog" args={["#a8d8fa", 45, 220]} />
        <ThumbCam />

        <ambientLight intensity={0.95} color="#e0f2fe" />
        <directionalLight position={[32, 52, 28]} intensity={1.75} color="#fffbeb" castShadow />
        <directionalLight position={[-25, 20, -25]} intensity={0.45} color="#bfdbfe" />

        <TurtleWorld3D frame={30} />
        <Characters3D frame={30} />
      </ThreeCanvas>

      {/* Light edge contrast vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(4,12,24,0.38) 84%, rgba(2,6,14,0.72) 100%)",
        }}
      />

      {/* Top channel tag */}
      <div
        style={{
          position: "absolute",
          top: Math.round(52 * sc),
          right: Math.round(48 * sc),
          color: "rgba(255, 255, 255, 0.92)",
          fontSize: Math.round(30 * sc),
          fontWeight: 900,
          fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
          textShadow: "0 3px 12px rgba(0,0,0,0.9)",
        }}
      >
        @ronsquarter
      </div>

      {/* Top Viral World Badge */}
      <div
        style={{
          position: "absolute",
          top: Math.round(140 * sc),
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
            backgroundColor: "#ef4444",
            border: `${Math.round(4 * sc)}px solid #ffffff`,
            boxShadow: `0 ${Math.round(10 * sc)}px ${Math.round(28 * sc)}px rgba(0,0,0,0.45)`,
            color: "#ffffff",
            fontSize: Math.round(38 * sc),
            fontWeight: 900,
            letterSpacing: "0.06em",
            fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
            textTransform: "uppercase",
          }}
        >
          DI DUNIA INI...
        </div>
      </div>

      {/* Bottom Bold Viral Hook Title */}
      <div
        style={{
          position: "absolute",
          bottom: Math.round(170 * sc),
          left: Math.round(42 * sc),
          right: Math.round(42 * sc),
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: Math.round(10 * sc),
        }}
      >
        <div
          style={{
            color: "#ffffff",
            fontSize: Math.round(76 * sc),
            fontWeight: 950,
            lineHeight: 1.05,
            fontFamily: "'Montserrat', 'Arial Black', system-ui, sans-serif",
            WebkitTextStroke: `${Math.round(4 * sc)}px #05070e`,
            paintOrder: "stroke fill",
            textShadow: `0 ${Math.round(8 * sc)}px ${Math.round(24 * sc)}px rgba(0,0,0,0.92)`,
          }}
        >
          TINGGAL DI ATAS
        </div>
        <div
          style={{
            color: "#fde047",
            fontSize: Math.round(84 * sc),
            fontWeight: 950,
            lineHeight: 1.05,
            fontFamily: "'Montserrat', 'Arial Black', system-ui, sans-serif",
            WebkitTextStroke: `${Math.round(4 * sc)}px #05070e`,
            paintOrder: "stroke fill",
            textShadow: `0 ${Math.round(8 * sc)}px ${Math.round(28 * sc)}px rgba(0,0,0,0.95)`,
          }}
        >
          KURA-KURA RAKSASA!
        </div>
      </div>
    </AbsoluteFill>
  );
};
