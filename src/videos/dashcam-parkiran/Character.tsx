import React from "react";
import { Avatar, type Outfit, type Pose } from "../../robmotion-engine/Avatar.tsx";
import { idle, mixPose, sitExplain, sitPose, walk } from "../../robmotion-engine/poses.ts";
import { box, sphere } from "../../robmotion-engine/geo.ts";
import { plastic } from "../../robmotion-engine/mats.ts";
import { clamp, easeIO, FPS, getBayuExpr, getDimitriExpr, lerp } from "./story.ts";

// Bayu: Olive casual hoodie + white inner tee, thick dark brown curly/wavy blocky fringe
const BAYU_OUTFIT: Outfit = {
  skin: "#efc7a5",
  shirt: "#4b5f3d", // olive hoodie
  sleeve: "#425436",
  trim: "#eef2ee",  // white inner tee
  pants: "#222730",
  shoes: "#16191f",
  hat: "none",
  hair: "#241b16",
};

// Dimitri: Dark windbreaker jacket over grey tee, neat short side-parted hair
const DIMITRI_OUTFIT: Outfit = {
  skin: "#e6be9c",
  shirt: "#1d2738", // dark windbreaker
  sleeve: "#17202e",
  trim: "#8a94a3",  // grey inner tee
  pants: "#1d2129",
  shoes: "#12151a",
  hat: "none",
  hair: "#17171a",
};

// Dark figure behind the trunk in Scene 1
const FIGURE_OUTFIT: Outfit = {
  skin: "#b8c2cc",
  shirt: "#0d1017",
  sleeve: "#0a0d13",
  pants: "#090b10",
  shoes: "#06080c",
  hat: "none",
  hair: "#07080a",
};

export const Characters: React.FC<{ frame: number }> = ({ frame }) => {
  const t = frame / FPS;

  // --- BAYU (front passenger at x = -2.4, z = 0, facing -Z) ---
  const bayuExpr = getBayuExpr(t);
  const bayuTalking =
    (t >= 0.6 && t <= 4.35) ||
    (t >= 9.2 && t <= 12.1) ||
    (t >= 16.65 && t <= 18.6) ||
    (t >= 20.65 && t <= 24.7) ||
    (t >= 28.7 && t <= 32.05) ||
    (t >= 39.65 && t <= 42.45) ||
    (t >= 48.2 && t <= 51.75);

  let bayuPose: Pose;
  if (t < 16.5) {
    bayuPose = {
      ...(bayuTalking ? mixPose(sitPose(t), sitExplain(t * 0.9), 0.45) : sitPose(t)),
      hy: t >= 4.5 && t < 8.9 ? -0.35 : Math.sin(t * 0.9) * 0.14,
      hp: 0.02,
    };
  } else if (t < 39.5) {
    // Leaning forward staring intently at the dashcam screen
    bayuPose = {
      ...(bayuTalking ? mixPose(sitPose(t), sitExplain(t * 1.1), 0.5) : sitPose(t)),
      hy: -0.25,
      hp: -0.06,
      lean: 0.12,
    };
  } else if (t < 52.0) {
    // Panicking & gesturing at the dashcam!
    bayuPose = {
      ...mixPose(sitPose(t), sitExplain(t * 1.35), 0.65),
      hy: -0.4,
      hp: 0.04,
      lean: 0.06,
      bob: Math.sin(t * 24) * 0.014,
    };
  } else {
    // Frozen completely stiff with terror!
    bayuPose = {
      ...sitPose(t),
      la: [0.45, 0.15],
      ra: [0.45, 0.15],
      hy: 0.0,
      hp: 0.02,
      lean: -0.08,
      bob: Math.sin(t * 28) * 0.01,
    };
  }

  // --- DIMITRI (driver at x = +2.4, z = 0, facing -Z) ---
  // Steps out at 33.2s -> checks behind trunk (36.4-39.1s) -> back in driver seat at 39.2s!
  const dimitriOutside = t >= 33.4 && t < 39.2;
  const dimitriExpr = getDimitriExpr(t);
  const dimitriTalking =
    (t >= 4.6 && t <= 8.55) ||
    (t >= 12.35 && t <= 16.35) ||
    (t >= 18.85 && t <= 20.4) ||
    (t >= 24.95 && t <= 28.45) ||
    (t >= 32.3 && t <= 36.15) ||
    (t >= 42.7 && t <= 47.95) ||
    (t >= 52.1 && t <= 56.1);

  let dimitriPose: Pose;
  if (dimitriOutside) {
    const walkOut = easeIO(clamp((t - 33.4) / 3.0));
    dimitriPose = walkOut < 0.95 ? walk(t, 0.9) : { ...idle(t), hy: Math.sin(t * 2.2) * 0.55 };
  } else if (t >= 52.0) {
    // Slowly tilts head up & slightly left toward rearview mirror in frozen dread!
    const mirrorK = easeIO(clamp((t - 52.2) / 1.8));
    dimitriPose = {
      ...sitPose(t),
      la: [1.05, -0.05], // hands gripping steering wheel
      ra: [1.05, -0.05],
      hy: lerp(0.25, 0.18, mirrorK),
      hp: lerp(0.0, 0.24, mirrorK),
      lean: -0.06,
      bob: 0,
    };
  } else {
    dimitriPose = {
      ...(dimitriTalking ? mixPose(sitPose(t), sitExplain(t * 0.85), 0.35) : sitPose(t)),
      la: [1.05, -0.05],
      ra: [0.98, -0.05],
      hy: dimitriTalking ? 0.32 : 0.08,
      hp: 0.0,
    };
  }

  // --- DARK FIGURE BEHIND TRUNK (Scene 1: 20.4s - 32.5s, full crouched -> standing body at z = 15.0!) ---
  const showTrunkFigure = t >= 20.4 && t < 32.5;
  const standK = easeIO(clamp((t - 28.65) / 1.9));
  const figPose: Pose = {
    la: [lerp(0.85, 0.08, standK), 0.14],
    ra: [lerp(0.85, 0.08, standK), 0.14],
    ll: lerp(-0.35, 0, standK),
    rl: lerp(-0.35, 0, standK),
    hy: 0,
    hp: lerp(0.16, 0.02, standK),
    lean: lerp(0.32, 0.0, standK),
    bob: lerp(-0.82, 0, standK),
    sit: lerp(0.85, 0, standK),
  };

  // --- NIGHTMARE BACKSEAT APPARITION (Scene 4: 57.5s+ slowly leans forward right between Bayu & Dimitri's necks!) ---
  const showBackseatGhost = t >= 57.4;
  const creepK = easeIO(clamp((t - 57.6) / 6.6));
  const ghostZ = lerp(3.45, 1.05, creepK);
  const ghostPose: Pose = {
    ...sitPose(t),
    la: [lerp(0.4, 1.15, creepK), 0.25],
    ra: [lerp(0.4, 1.15, creepK), 0.25],
    hy: Math.sin(t * 1.4) * 0.06,
    hp: lerp(-0.1, 0.04, creepK),
    lean: lerp(0.15, 0.42, creepK), // leans eerily forward between the two front seats!
    bob: 0,
  };

  return (
    <group>
      {/* BAYU (passenger at x = -2.4) */}
      <group position={[-2.4, 0.2, 0]}>
        <Avatar o={BAYU_OUTFIT} pose={bayuPose} expr={bayuExpr} pos={[0, 0, 0]} yaw={Math.PI} scale={1.0} />
        {/* Thick curly/wavy blocky fringe tufts on top of Bayu's head */}
        <group position={[0, 4.18, 0]} rotation={[0, bayuPose.hy, 0]}>
          <mesh geometry={sphere(0.32, 14, 10)} material={plastic("#241b16", 0.72)} position={[-0.36, 0.05, -0.45]} />
          <mesh geometry={sphere(0.34, 14, 10)} material={plastic("#241b16", 0.72)} position={[0.0, 0.12, -0.52]} />
          <mesh geometry={sphere(0.32, 14, 10)} material={plastic("#241b16", 0.72)} position={[0.36, 0.05, -0.45]} />
        </group>
      </group>

      {/* DIMITRI (driver at x = +2.4, or outside behind trunk during 33.4-39.2s) */}
      {!dimitriOutside ? (
        <group position={[2.4, 0.2, 0]}>
          <Avatar o={DIMITRI_OUTFIT} pose={dimitriPose} expr={dimitriExpr} pos={[0, 0, 0]} yaw={Math.PI} scale={1.02} />
          {/* Neat side-part hair wave accent for Dimitri */}
          <mesh
            geometry={box(0.75, 0.18, 0.55, 0.06)}
            material={plastic("#17171a", 0.6)}
            position={[0.2, 4.38, -0.22]}
            rotation={[0, dimitriPose.hy, -0.12]}
          />
        </group>
      ) : (
        <Avatar
          o={DIMITRI_OUTFIT}
          pose={dimitriPose}
          expr="squint"
          pos={[1.9, 0, lerp(1.5, 8.6, easeIO(clamp((t - 33.4) / 3.0)))]}
          yaw={-0.65}
          scale={1.02}
        />
      )}

      {/* DARK FIGURE BEHIND TRUNK at z = 15.0 (clearly crouched -> stands tall head-to-toe!) */}
      {showTrunkFigure && (
        <Avatar
          o={FIGURE_OUTFIT}
          pose={figPose}
          expr="paleHorror"
          pos={[0, 0, 15.0]}
          yaw={Math.PI}
          scale={1.0}
        />
      )}

      {/* SOSOK JOK BELAKANG: Full pale-faced hollow-eyed apparition leaning forward between their necks! */}
      {showBackseatGhost && (
        <Avatar
          o={FIGURE_OUTFIT}
          pose={ghostPose}
          expr="paleHorror"
          pos={[0, 0.32, ghostZ]}
          yaw={Math.PI}
          scale={1.06}
        />
      )}
    </group>
  );
};
