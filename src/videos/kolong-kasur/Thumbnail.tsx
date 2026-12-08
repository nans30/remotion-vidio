import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Characters3D } from "./Characters3D";
import { RoomProps3D } from "./RoomProps3D";

const ThumbCam: React.FC = () => {
  const { camera } = useThree();
  // Low eerie shot looking straight at the terrifying SCP head peeking out from under the dark bed!
  camera.position.set(1.62, 0.42, 0.92);
  camera.lookAt(0.65, 0.30, 0.06);
  camera.rotation.z += -0.04;
  return null;
};

export const KolongKasurThumbnail: React.FC = () => {
  const { width, height } = useVideoConfig();
  const sc = width / 1080;
  const thumbFrame = 1860; // t = 62s: SCP peeking right out from under the bed rim!

  return (
    <AbsoluteFill style={{ backgroundColor: "#04060b" }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        camera={{ fov: 46, near: 0.08, far: 25, position: [1.62, 0.42, 0.92] }}
      >
        <color attach="background" args={["#05070e"]} />
        <ThumbCam />
        <ambientLight intensity={0.34} color="#4e6791" />
        <pointLight position={[1.4, 0.65, 0.9]} color="#9ad8ff" intensity={4.8} distance={4.5} decay={1.6} />
        <pointLight position={[0.4, 0.45, 0.5]} color="#ff2438" intensity={2.6} distance={3.5} decay={1.7} />

        <RoomProps3D frame={thumbFrame} />
        <Characters3D frame={thumbFrame} />
      </ThreeCanvas>

      {/* Deep crimson-black horror vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 48%, rgba(150,10,20,0.06) 24%, rgba(2,4,8,0.62) 76%, rgba(1,2,4,0.96) 100%)",
        }}
      />

      {/* Top channel watermark */}
      <div
        style={{
          position: "absolute",
          top: Math.round(56 * sc),
          right: Math.round(52 * sc),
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
            boxShadow: `0 ${Math.round(10 * sc)}px ${Math.round(30 * sc)}px rgba(220,38,38,0.7)`,
            color: "#ffffff",
            fontSize: Math.round(38 * sc),
            fontWeight: 900,
            letterSpacing: "0.08em",
            fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
          }}
        >
          ATURAN JAM 03:00 PAGI
        </div>
      </div>

      {/* Bottom Viral Hook Title (identical winning layout to Gagang Pintu!) */}
      <div
        style={{
          position: "absolute",
          bottom: Math.round(170 * sc),
          left: Math.round(44 * sc),
          right: Math.round(44 * sc),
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
            fontSize: Math.round(80 * sc),
            fontWeight: 950,
            lineHeight: 1.04,
            fontFamily: "'Montserrat', 'Arial Black', system-ui, sans-serif",
            WebkitTextStroke: `${Math.round(4 * sc)}px #040508`,
            paintOrder: "stroke fill",
            textShadow: `0 ${Math.round(8 * sc)}px ${Math.round(24 * sc)}px rgba(0,0,0,0.98)`,
          }}
        >
          JANGAN CEK
        </div>
        <div
          style={{
            color: "#facc15",
            fontSize: Math.round(84 * sc),
            fontWeight: 950,
            lineHeight: 1.04,
            fontFamily: "'Montserrat', 'Arial Black', system-ui, sans-serif",
            WebkitTextStroke: `${Math.round(4 * sc)}px #040508`,
            paintOrder: "stroke fill",
            textShadow: `0 ${Math.round(8 * sc)}px ${Math.round(28 * sc)}px rgba(220,38,38,0.85)`,
          }}
        >
          KOLONG KASUR!
        </div>
      </div>
    </AbsoluteFill>
  );
};
