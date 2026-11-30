import React from "react";
import { Avatar, type Outfit, type Pose } from "../../robmotion-engine/Avatar";
import type { Expr } from "../../robmotion-engine/face";
import { box, cyl, sphere } from "../../robmotion-engine/geo";
import { plastic } from "../../robmotion-engine/mats";
import { idle, sitPose } from "../../robmotion-engine/poses";
import { clamp, easeIO, FPS, lerp } from "./story";

const UTAMA_OUTFIT: Outfit = {
  skin: "#f2c6a0",
  hair: "#2a1d15",
  shirt: "#d95338",
  sleeve: "#c4452b",
  trim: "#f8fafc",
  pants: "#233044",
  shoes: "#f2f4f7",
  hat: "none",
};

const BODYGUARD_OUTFIT: Outfit = {
  skin: "#c9926b",
  hair: "#15161b",
  shirt: "#1f8a80",
  sleeve: "#19756c",
  trim: "#f8fafc",
  pants: "#1d2738",
  shoes: "#f2f4f7",
  hat: "none",
};

const IBU_KANTIN_OUTFIT: Outfit = {
  skin: "#e8ba92",
  hair: "#261d19",
  shirt: "#8c5a8a",
  sleeve: "#7a4d78",
  trim: "#f3e9d2",
  pants: "#3a3542",
  shoes: "#2a2528",
  hat: "none",
};

const BodyguardHeadGear: React.FC<{
  headY: number;
  hy: number;
  hp: number;
  sunglasses: number;
}> = ({ headY, hy, hp, sunglasses }) => (
  <group position={[0, headY, 0]} rotation={[hp, hy, 0]}>
    {/* Spiky blocky hair accents */}
    <mesh geometry={box(0.28, 0.34, 0.28, 0.05)} material={plastic("#15161b", 0.72)} position={[-0.32, 0.62, 0.16]} rotation={[0.25, 0, 0.25]} />
    <mesh geometry={box(0.32, 0.42, 0.32, 0.05)} material={plastic("#15161b", 0.72)} position={[0.04, 0.68, 0.22]} rotation={[0.3, 0, -0.08]} />
    <mesh geometry={box(0.28, 0.34, 0.28, 0.05)} material={plastic("#15161b", 0.72)} position={[0.36, 0.6, 0.14]} rotation={[0.2, 0, -0.28]} />

    {/* Blue pen tucked behind RIGHT ear like an earpiece */}
    <group position={[0.64, 0.06, 0.05]} rotation={[0.55, 0.08, -0.14]}>
      <mesh geometry={cyl(0.038, 0.038, 0.68, 10)} material={plastic("#2563eb", 0.35)} />
      <mesh geometry={cyl(0.01, 0.038, 0.14, 10)} material={plastic("#e2e8f0", 0.25)} position={[0, 0.4, 0]} />
      <mesh geometry={cyl(0.046, 0.046, 0.1, 10)} material={plastic("#0f172a", 0.35)} position={[0, -0.32, 0]} />
    </group>

    {/* Tactical Black Sunglasses */}
    {sunglasses > 0.02 && (
      <group
        position={[0, 0.14 - (1 - sunglasses) * 0.42, 0.68 + (1 - sunglasses) * 0.14]}
        rotation={[(1 - sunglasses) * 0.48, 0, 0]}
      >
        <mesh geometry={box(0.46, 0.24, 0.08, 0.02)} material={plastic("#080a0f", 0.18)} position={[-0.25, 0, 0]} />
        <mesh geometry={box(0.46, 0.24, 0.08, 0.02)} material={plastic("#080a0f", 0.18)} position={[0.25, 0, 0]} />
        <mesh geometry={box(0.22, 0.07, 0.08, 0.01)} material={plastic("#161820", 0.25)} position={[0, 0.04, 0]} />
        <mesh geometry={box(0.05, 0.16, 0.02)} material={plastic("#b8d0e8", 0.1)} position={[-0.33, 0.03, 0.044]} rotation={[0, 0, -0.45]} />
        <mesh geometry={box(0.05, 0.16, 0.02)} material={plastic("#b8d0e8", 0.1)} position={[0.17, 0.03, 0.044]} rotation={[0, 0, -0.45]} />
        <mesh geometry={box(0.05, 0.06, 0.72)} material={plastic("#111318", 0.3)} position={[-0.56, 0.02, -0.36]} />
        <mesh geometry={box(0.05, 0.06, 0.72)} material={plastic("#111318", 0.3)} position={[0.56, 0.02, -0.36]} />
      </group>
    )}
  </group>
);

export const Characters: React.FC<{ frame: number }> = ({ frame }) => {
  const t = frame / FPS;
  const inCanteen = t >= 20.45;

  const utamaTalking =
    (t >= 0.15 && t <= 17.3) ||
    (t >= 20.55 && t <= 31.4) ||
    (t >= 33.35 && t <= 37.9) ||
    (t >= 42.9 && t <= 52.4);

  const bgTalking =
    (t >= 17.5 && t <= 20.25) ||
    (t >= 31.6 && t <= 33.02) ||
    (t >= 38.2 && t <= 42.62);

  // --- TOKOH UTAMA EXPRESSIONS ---
  let utamaExpr: Expr = "bored";
  if (t >= 2.2 && t < 11.4) utamaExpr = "squint";
  else if (t >= 11.4 && t < 20.45) utamaExpr = "angry";
  else if (t >= 20.45 && t < 27.35) utamaExpr = "uneasy";
  else if (t >= 27.35 && t < 38.05) utamaExpr = "angry";
  else if (t >= 38.05 && t < 42.75) utamaExpr = "squint";
  else if (t >= 42.75) utamaExpr = "terrified";

  // Classroom Utama pose — arms kept cleanly forward over desk (ZERO sideways clipping!)
  const utamaYellClass = t >= 11.4 && t < 17.45;
  const utamaClassPose: Pose = {
    ...sitPose(t),
    hy: utamaYellClass ? 0.42 : t >= 4.7 ? 0.2 : 0.3,
    hp: utamaYellClass ? 0.06 : 0,
    la: utamaYellClass
      ? [-1.1 + Math.sin(t * 10) * 0.22, -0.05]
      : [-0.88 + (utamaTalking ? Math.sin(t * 7) * 0.08 : 0), -0.04],
    ra: utamaYellClass
      ? [-1.15 + Math.cos(t * 10) * 0.22, 0.05]
      : [-0.88 + (utamaTalking ? Math.cos(t * 7) * 0.08 : 0), 0.04],
    lean: utamaYellClass ? 0.14 : 0.04,
  };

  // Canteen Utama pose (standing at x = 38.2, z = 0.8)
  const utamaExplode = t >= 33.25 && t < 38.05;
  const utamaShocked = t >= 42.75 && t < 47.45;
  const utamaCanteenPose: Pose = {
    ...idle(t * 1.25),
    hy: t >= 27.35 && t < 47.45 ? 0.38 : 0.16,
    hp: utamaShocked ? 0.08 : 0,
    la: utamaExplode
      ? [-1.35 + Math.sin(t * 12) * 0.3, -0.18]
      : utamaShocked
      ? [-1.65, -0.15]
      : utamaTalking
      ? [-0.55 + Math.sin(t * 7) * 0.16, -0.08]
      : [0.1, 0.06],
    ra: utamaExplode
      ? [-1.35 + Math.cos(t * 12) * 0.3, 0.18]
      : utamaShocked
      ? [-1.65, 0.15]
      : utamaTalking
      ? [-0.62 + Math.cos(t * 7) * 0.16, 0.08]
      : [0.1, 0.06],
    lean: utamaExplode ? 0.16 : utamaShocked ? -0.1 : 0.03,
    bob: utamaExplode ? Math.abs(Math.sin(t * 9)) * 0.07 : Math.sin(t * 2.5) * 0.02,
  };

  // --- TEMAN BODYGUARD SUNGLASSES, EXPRESSION & POSE ---
  let sunglasses = 1;
  if (t >= 37.95 && t < 49.4) {
    sunglasses = 1 - easeIO(clamp((t - 37.95) / 0.42));
  } else if (t >= 49.4) {
    sunglasses = easeIO(clamp((t - 49.4) / 0.38));
  }
  const bgExpr: Expr = t >= 38.05 && t < 42.75 ? "coldSmile" : "bored";

  // Classroom Bodyguard (standing cleanly separated at x = +2.6, z = 0.3)
  const bgEarpieceClass = t >= 17.2 && t < 20.45;
  const bgClassPose: Pose = {
    ...idle(t * 0.8),
    hy: t >= 17.45 ? 0.04 : -0.38,
    hp: 0.02,
    la: [0.08, 0.06],
    ra: bgEarpieceClass ? [-2.25, 0.25] : [0.08, 0.06],
    lean: 0.02,
  };

  // Canteen Bodyguard (standing at x = 41.8, z = 0.4)
  const staringIbu = t >= 22.0 && t < 27.35;
  const glanceDoor = t >= 50.2;
  const bgYawCanteen = staringIbu ? Math.PI - 0.18 : 0.0;
  const bgEarpieceCanteen = (t >= 31.4 && t < 33.25) || t >= 49.8;
  const bgCanteenPose: Pose = {
    ...idle(t * 0.75),
    hy: glanceDoor
      ? lerp(0.0, 0.72, easeIO(clamp((t - 50.2) / 0.65)))
      : staringIbu
      ? 0
      : t >= 38.05 && t < 42.75
      ? -0.22
      : bgTalking
      ? -0.1
      : 0,
    hp: 0.02,
    la: [0.08, 0.08],
    ra: bgEarpieceCanteen ? [-2.25, 0.25] : t >= 37.95 && t < 38.6 ? [-1.95, 0.14] : [0.08, 0.08],
  };

  return (
    <group>
      {/* ==================== SET 1: CLASSROOM CHARACTERS (4.8u apart -> zero clipping!) ==================== */}
      {!inCanteen && (
        <>
          <group position={[-2.2, 0.2, 0]}>
            <Avatar o={UTAMA_OUTFIT} pose={utamaClassPose} expr={utamaExpr} pos={[0, 0, 0]} yaw={0.1} scale={1.0} />
          </group>

          <group position={[2.6, 0, 0.3]} rotation={[0, -0.18, 0]}>
            <Avatar o={BODYGUARD_OUTFIT} pose={bgClassPose} expr={bgExpr} pos={[0, 0, 0]} yaw={0} scale={1.03} />
            <BodyguardHeadGear headY={4.72 + bgClassPose.bob} hy={bgClassPose.hy} hp={bgClassPose.hp} sunglasses={1} />
          </group>
        </>
      )}

      {/* ==================== SET 2: CANTEEN CHARACTERS ==================== */}
      {inCanteen && (
        <>
          <group position={[38.2, 0, 0.8]} rotation={[0, 0.2, 0]}>
            <Avatar o={UTAMA_OUTFIT} pose={utamaCanteenPose} expr={utamaExpr} pos={[0, 0, 0]} yaw={0} scale={1.0} />
          </group>

          <group position={[41.8, 0, 0.4]} rotation={[0, bgYawCanteen, 0]}>
            <Avatar o={BODYGUARD_OUTFIT} pose={bgCanteenPose} expr={bgExpr} pos={[0, 0, 0]} yaw={0} scale={1.03} />
            <BodyguardHeadGear headY={4.72 + bgCanteenPose.bob} hy={bgCanteenPose.hy} hp={bgCanteenPose.hp} sunglasses={sunglasses} />
          </group>

          {/* Ibu Kantin behind gorengan counter */}
          <group position={[40.2, 0, -4.3]}>
            <Avatar
              o={IBU_KANTIN_OUTFIT}
              pose={{
                ...idle(t * 0.9),
                hy: staringIbu ? 0.18 : 0,
                la: staringIbu ? [-0.9, -0.2] : [0.1, 0.08],
                ra: staringIbu ? [-0.9, 0.2] : [0.1, 0.08],
              }}
              expr={staringIbu ? "terrified" : "neutral"}
              pos={[0, 0, 0]}
              yaw={0}
              scale={0.98}
            />
            <mesh geometry={sphere(0.36, 12, 10)} material={plastic("#261d19", 0.72)} position={[0, 4.75, -0.56]} />
          </group>
        </>
      )}
    </group>
  );
};
