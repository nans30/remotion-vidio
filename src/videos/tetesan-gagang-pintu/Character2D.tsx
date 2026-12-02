import React from "react";
import { Avatar, type Outfit, type Pose } from "../../robmotion-engine/Avatar";
import type { Expr } from "../../robmotion-engine/face";
import { idle } from "../../robmotion-engine/poses";
import { FPS, getHeroZ } from "./story";

const HERO_OUTFIT: Outfit = {
  skin: "#f0c9a4",
  hair: "#1a1716",
  shirt: "#1f2937",
  sleeve: "#17202d",
  trim: "#94a3b8",
  pants: "#131720",
  shoes: "#cbd5e1",
  hat: "none",
};

const ENTITY_OUTFIT: Outfit = {
  skin: "#aeb4ba",
  hair: "#8f969d",
  shirt: "#23262c",
  sleeve: "#1b1e23",
  pants: "#15171c",
  shoes: "#0e1014",
  hat: "none",
};

export const Characters3D: React.FC<{ frame: number }> = ({ frame }) => {
  const t = frame / FPS;
  const heroZ = getHeroZ(t);

  // --- HERO EXPRESSION & POSE ---
  let heroExpr: Expr = "bored";
  if (t >= 11.7 && t < 29.4) heroExpr = "squint";
  else if (t >= 29.4 && t < 41.2) heroExpr = "uneasy";
  else if (t >= 41.2) heroExpr = "terrified";

  const tremble = t >= 41.2 ? Math.sin(t * 28) * 0.025 : 0;
  const heroPose: Pose = {
    ...idle(t * 0.9),
    la: [-0.22, -0.05],
    ra: [-0.72, 0.12], // right arm forward holding phone flashlight cleanly away from face!
    hy: t >= 61.9 && t <= 63.4 ? 0.55 + tremble : tremble,
    hp: t >= 15.0 && t <= 17.5 ? 0.18 : 0.02,
    lean: t >= 52.0 ? -0.08 : 0.04,
    bob: 0,
  };

  // --- SCP HORROR ENTITY STANDING INSIDE THE DARK BEDROOM CORNER BEHIND HERO (z = 1.95, facing -Z!) ---
  // Uses "scpHorror" (super creepy SCP face from previous video) + blocky Roblox toy knife in raised hand!
  const showEntity = t >= 58.6 && t <= 66.2;
  const entityPose: Pose = {
    ...idle(t * 0.6),
    la: [-0.22, 0.08],
    ra: [-1.08, -0.18], // raised right hand holding blocky toy knife!
    hy: Math.sin(t * 1.6) * 0.05,
    hp: 0.02,
    lean: 0.08,
    bob: 0,
  };

  return (
    <group>
      {/* HERO AVATAR (uses Avatar's clean built-in hair cap — ZERO protruding artifacts!) */}
      <group position={[0, 0, heroZ]} rotation={[0, Math.PI, 0]}>
        <Avatar o={HERO_OUTFIT} pose={heroPose} expr={heroExpr} pos={[0, 0, 0]} yaw={0} scale={0.34} />
        {/* Phone flashlight held cleanly in right hand */}
        <group position={[-0.42, 0.88, 0.42]} rotation={[0.18, 0, 0]}>
          <mesh>
            <boxGeometry args={[0.065, 0.12, 0.015]} />
            <meshStandardMaterial color="#1e293b" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.03, 0.01]}>
            <sphereGeometry args={[0.018, 8, 8]} />
            <meshBasicMaterial color="#fff3cc" />
          </mesh>
        </group>
      </group>

      {/* SCP HORROR ENTITY (scpHorror face + blocky Roblox toy knife gripped directly in raised right hand!) */}
      {showEntity && (
        <group position={[0.0, 0.0, 1.95]} rotation={[0, Math.PI, 0]}>
          <Avatar o={ENTITY_OUTFIT} pose={entityPose} expr="scpHorror" pos={[0, 0, 0]} yaw={0} scale={0.35} />
          {/* Blocky Toy Knife gripped directly at the tip of the raised right fist (local x = -0.41, y = 1.12, z = 0.50) */}
          <group position={[-0.41, 1.12, 0.50]} rotation={[0.12, 0.10, 0.08]} scale={1.1}>
            {/* Blocky fist grip around handle */}
            <mesh position={[0, -0.02, 0]}>
              <boxGeometry args={[0.046, 0.14, 0.046]} />
              <meshStandardMaterial color="#141820" roughness={0.65} />
            </mesh>
            {/* Crossguard */}
            <mesh position={[0, 0.055, 0]}>
              <boxGeometry args={[0.072, 0.026, 0.092]} />
              <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.55} />
            </mesh>
            {/* Blocky metallic blade pointing straight up beside shoulder */}
            <mesh position={[0, 0.21, 0.01]}>
              <boxGeometry args={[0.020, 0.29, 0.074]} />
              <meshStandardMaterial color="#d8e2ef" roughness={0.18} metalness={0.85} />
            </mesh>
            {/* Subtle YouTube-safe dark-crimson glint on blade tip */}
            <mesh position={[0, 0.32, 0.012]}>
              <boxGeometry args={[0.022, 0.065, 0.062]} />
              <meshStandardMaterial color="#590810" roughness={0.15} transparent opacity={0.90} />
            </mesh>
          </group>
        </group>
      )}
    </group>
  );
};
