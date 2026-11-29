import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Arya2D, DoorApparition2D, WhisperShadow2D } from "../components/Character2D";
import { SceneProps3D } from "../components/SceneProps3D";
import { KineticSubtitle } from "../components/KineticSubtitle";
import { getAryaExpression, sampleCamera, TOTAL_FRAMES } from "../story";

export interface MainVideoProps {
  hasVo?: boolean;
  hasBgm?: boolean;
}

const CameraRig: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const cam = sampleCamera(frame);

  // Sharp dread flip-shake during peak horror moments
  let shakeX = 0;
  let shakeY = 0;
  const tense =
    (frame >= 1090 && frame <= 1220) ||
    (frame >= 1370 && frame <= 1560) ||
    (frame >= 1840 && frame <= 1930) ||
    (frame >= 2400 && frame <= 2580) ||
    frame >= 2950;

  if (tense) {
    const flip = frame % 2 === 0 ? 1 : -1;
    const mag = frame >= 2400 ? 0.011 : 0.008;
    shakeX = flip * mag;
    shakeY = -flip * mag * 0.6;
  }

  camera.position.set(cam.pos[0] + shakeX, cam.pos[1] + shakeY, cam.pos[2]);
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = cam.fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(cam.lookAt[0], cam.lookAt[1], cam.lookAt[2]);
  camera.rotation.z += cam.roll;

  return null;
};

export const MainVideo: React.FC<MainVideoProps> = ({ hasVo = true, hasBgm = true }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const aryaExpression = getAryaExpression(frame);

  let aryaLook = -0.65;
  if (frame >= 360 && frame < 750) aryaLook = 0.78;
  else if (frame >= 1090 && frame < 1230) aryaLook = 0.85;
  else if (frame >= 1920 && frame < 2580) aryaLook = 0;
  else if (frame >= 2580 && frame < 2760) aryaLook = 0.88;

  // Unstable flickering green light from baby monitor during creepy peaks
  const isFlickerBeat =
    (frame >= 1230 && frame <= 1560) ||
    (frame >= 2380 && frame <= 2580) ||
    (frame >= 2760 && frame <= 2920);
  const monitorFlicker = isFlickerBeat
    ? Math.sin(frame * 2.7) > 0.45
      ? 0.35
      : 1.85
    : 1.45;

  // Subtle crimson tension tint & CRT glitch overlay at peak horror moments
  const redTension =
    (frame >= 1370 && frame <= 1560) ||
    (frame >= 2400 && frame <= 2580) ||
    frame >= 2950
      ? 0.22
      : 0;

  const openBlack = interpolate(frame, [0, 24], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp"
  });
  const endBlack = interpolate(frame, [TOTAL_FRAMES - 38, TOTAL_FRAMES - 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp"
  });
  const fadeAlpha = Math.max(openBlack, endBlack);

  return (
    <AbsoluteFill style={{ backgroundColor: "#04060b" }}>
      {hasVo && <Audio src={staticFile("vo.mp3")} volume={1.0} />}
      {hasBgm && <Audio src={staticFile("bgm.mp3")} volume={0.62} />}

      <ThreeCanvas
        width={width}
        height={height}
        camera={{ fov: 44, near: 0.1, far: 40, position: [-1.45, 1.05, 1.55] }}
      >
        <color attach="background" args={["#05070e"]} />
        <fog attach="fog" args={["#05070e", 1.8, 7.2]} />

        {/* Oppressive cold dark blue-gray ambient + dim moonlight */}
        <ambientLight intensity={0.2} color="#3b507a" />
        <directionalLight position={[2.2, 3.8, 2.0]} intensity={0.42} color="#5870a3" />

        {/* Eerie green night-vision light radiating from baby monitor */}
        <pointLight
          position={[-1.4, 0.92, 0.42]}
          color="#54ff92"
          intensity={monitorFlicker}
          distance={3.8}
          decay={2}
        />

        {/* Cold eerie moonlight spill over Laras / empty warm bed during dramatic reveals */}
        {((frame >= 1085 && frame <= 1235) || (frame >= 2575 && frame <= 2765)) && (
          <pointLight
            position={[0.55, 1.55, 0.45]}
            color="#8bb4ff"
            intensity={frame >= 2575 ? 1.25 : 0.95}
            distance={3.2}
            decay={2}
          />
        )}

        <CameraRig frame={frame} />
        <SceneProps3D frame={frame} />
        <Arya2D
          frame={frame}
          expression={aryaExpression}
          position={[-0.55, 1.05, -0.06]}
          lookDir={aryaLook}
          greenRim={0.95}
          shakingLaras={frame >= 1090 && frame <= 1225}
        />
        <WhisperShadow2D frame={frame} />
        <DoorApparition2D frame={frame} />
      </ThreeCanvas>

      {/* Subtle crimson horror wash at peak dread */}
      {redTension > 0 && (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            backgroundColor: `rgba(120, 6, 14, ${redTension})`
          }}
        />
      )}

      {/* Thick dark vignette + subtle scanline grain feel */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 32%, rgba(3,5,10,0.58) 72%, rgba(1,2,5,0.96) 100%)"
        }}
      />

      <KineticSubtitle />

      {fadeAlpha > 0.005 && (
        <AbsoluteFill
          style={{
            backgroundColor: `rgba(0, 0, 0, ${fadeAlpha})`,
            pointerEvents: "none"
          }}
        />
      )}
    </AbsoluteFill>
  );
};
