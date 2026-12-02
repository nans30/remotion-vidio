import React from "react";
import { Avatar, type Outfit, type Pose } from "../../robmotion-engine/Avatar";
import type { Expr } from "../../robmotion-engine/face";
import { idle } from "../../robmotion-engine/poses";
import { clamp, easeIO, FPS, lerp } from "./story";

const HERO_OUTFIT: Outfit = {
  skin: "#f0c9a4",
  hair: "#1a1716",
  shirt: "#1f2937", // dark hoodie/shirt
  sleeve: "#17202d",
  trim: "#94a3b8",
  pants: "#131720",
  shoes: "#e2e8f0", // bright sneakers so the P3K box stopping right in front of shoes pops clearly!
  hat: "none",
};

const ENTITY_OUTFIT: Outfit = {
  skin: "#c4cacf",
  // Hairless pale desiccated SCP skull!
  shirt: "#1c1e24",
  sleeve: "#16181d",
  pants: "#121418",
  shoes: "#0d0f12",
  hat: "none",
};

export const Characters3D: React.FC<{ frame: number }> = ({ frame }) => {
  const t = frame / FPS;

  // --- HERO EXPRESSION & POSE (standing in corridor at [0, 0, 0.35], facing -Z toward P3K box!) ---
  let heroExpr: Expr = "bored";
  if (t >= 14.8 && t < 29.0) heroExpr = "squint";
  else if (t >= 29.0 && t < 42.5) heroExpr = "uneasy";
  else if (t >= 42.5) heroExpr = "terrified";

  const tremble = t >= 42.5 ? Math.sin(t * 28) * 0.025 : 0;
  const heroPose: Pose = {
    ...idle(t * 0.9),
    la: [-0.25, -0.05],
    ra: [-0.88, 0.08], // right hand holding small flashlight/phone forward!
    hy: tremble,
    hp: t >= 17.5 ? 0.22 : 0.08, // looking down at the P3K box
    lean: t >= 28.8 && t < 37.3 ? 0.12 : t >= 46.6 ? -0.08 : 0.03,
    bob: 0,
  };

  // --- SCP HORROR ENTITY (scpHorror) ---
  // 1. Subtle early shadow glimpse far down corridor at 4.0 - 6.0s
  // 2. Climax Twist (58.0 - 70.0s): rises menacingly from behind/inside the cracked P3K box!
  let showEntity = false;
  let entityPos: [number, number, number] = [0, -0.82, -0.82];
  let entityYaw = 0;

  if (t >= 4.0 && t <= 6.2) {
    showEntity = true;
    const pulse = Math.sin(((t - 4.0) / 2.2) * Math.PI);
    entityPos = [lerp(0.85, 0.42, pulse), 0.0, -4.65];
    entityYaw = 0;
  } else if (t >= 57.9) {
    showEntity = true;
    const k = easeIO(clamp((t - 57.9) / 1.15));
    // Looming crouched right behind the cracked P3K box (z = -1.12, full SCP head & shoulders frame cleanly!)
    entityPos = [0, lerp(-1.28, -0.92, k), -1.12];
    entityYaw = 0;
  }

  // Unnatural twitchy SCP head movement
  const scpTwitch = t >= 58.0 ? Math.sin(t * 19.3) * Math.pow(Math.max(0, Math.sin(t * 2.4)), 6) * 0.14 : 0;
  const entityPose: Pose = {
    ...idle(t * 0.55),
    la: [-1.05, 0.28],
    ra: [-1.05, -0.28],
    hy: Math.sin(t * 1.6) * 0.05 + scpTwitch,
    hp: -0.05,
    lean: 0.16,
    bob: 0,
  };

  return (
    <group>
      {/* HERO AVATAR standing in narrow kos corridor (facing -Z toward the P3K box) */}
      <group position={[0, 0, 0.35]} rotation={[0, Math.PI, 0]}>
        <Avatar o={HERO_OUTFIT} pose={heroPose} expr={heroExpr} pos={[0, 0, 0]} yaw={0} scale={0.34} />
        {/* Small handheld flashlight cylinder in right hand */}
        <group position={[-0.44, 0.92, 0.42]} rotation={[0.35, 0, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.028, 0.024, 0.18, 10]} />
            <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.5} />
          </mesh>
          <mesh position={[0, 0, 0.095]}>
            <sphereGeometry args={[0.026, 8, 8]} />
            <meshBasicMaterial color="#fff3cc" />
          </mesh>
        </group>
      </group>

      {/* SCP HORROR ENTITY (elongated gaunt proportions + unhinged SCP face!) */}
      {showEntity && (
        <group position={entityPos} rotation={[0, entityYaw, scpTwitch * 0.7]} scale={[0.92, 1.12, 0.92]}>
          <Avatar o={ENTITY_OUTFIT} pose={entityPose} expr="scpHorror" pos={[0, 0, 0]} yaw={0} scale={0.34} />
        </group>
      )}
    </group>
  );
};
