import React from "react";
import { Avatar, type Outfit, type Pose } from "../../robmotion-engine/Avatar";
import type { Expr } from "../../robmotion-engine/face";
import { box, sphere } from "../../robmotion-engine/geo";
import { plastic } from "../../robmotion-engine/mats";
import { idle, sitPose } from "../../robmotion-engine/poses";
import { clamp, easeIO, FPS, lerp } from "./story";

const HERO_OUTFIT: Outfit = {
  skin: "#f0c9a4",
  hair: "#1b1817",
  shirt: "#24344d",
  sleeve: "#1c293d",
  trim: "#dbeafe",
  pants: "#171c26",
  shoes: "#11131a",
  hat: "none",
};

const FRIEND_OUTFIT: Outfit = {
  skin: "#e8be9a",
  hair: "#241d19",
  shirt: "#5b6d85",
  sleeve: "#4d5e75",
  pants: "#232a38",
  shoes: "#151820",
  hat: "none",
};

const ENTITY_OUTFIT: Outfit = {
  skin: "#b9bec2",
  hair: "#9aa0a6", // bald pale-ash scalp matching gaunt horror reference!
  shirt: "#4f5257",
  sleeve: "#45484d",
  pants: "#3a3d42",
  shoes: "#282a2e",
  hat: "none",
};

export const Characters2D: React.FC<{ frame: number }> = ({ frame }) => {
  const t = frame / FPS;

  // --- HERO EXPRESSION & POSE (seated at desk x = -1.35, z = 0.25, scale 0.34 -> 1.7m tall!) ---
  let heroExpr: Expr = "bored";
  if (t >= 13.3 && t < 25.4) heroExpr = "squint";
  else if (t >= 25.4 && t < 34.0) heroExpr = "uneasy";
  else if (t >= 34.0) heroExpr = "terrified";

  let heroHy = -0.35; // looking at laptop on left
  if (t >= 13.3 && t < 34.0) heroHy = 0.65; // glancing right toward bathroom door
  else if (t >= 34.0 && t < 41.3) heroHy = -0.75; // glancing back-left toward sleeping friend
  else if (t >= 41.3) heroHy = 0.72; // frozen staring at bathroom door

  const heroTremble = t >= 41.3 ? Math.sin(t * 28) * 0.025 : 0;
  const heroPose: Pose = {
    ...sitPose(t),
    la: [-0.75, -0.05],
    ra: [-0.75, 0.05],
    hy: heroHy + heroTremble,
    hp: t >= 34.0 ? 0.06 : -0.05,
    lean: t >= 41.3 ? -0.08 : 0.08,
    bob: 0,
  };

  // --- SLEEPING FRIEND ON CORNER BED (x = -2.1, z = -3.4) ---
  const friendPose: Pose = {
    ...idle(t * 0.8),
    la: [0.15, 0.06],
    ra: [0.15, 0.06],
    hy: 0.12,
    hp: 0.04,
    bob: Math.sin(t * 2.2) * 0.04,
  };

  // --- HORROR ENTITY IN DARK BATHROOM CRACK (x = 2.12, z = -4.34) ---
  // Rewatch Easter Egg: brief chilling glimpse at 6.1-7.6s (sekilas aja!), then emerges fully at 45.6-58.5s!
  let showEntity = false;
  let entityX = 2.22;
  let entityZ = -4.65;
  if (t >= 6.1 && t <= 7.6) {
    showEntity = true;
    const pulse = Math.sin(((t - 6.1) / 1.5) * Math.PI);
    entityX = lerp(2.40, 2.18, pulse);
    entityZ = lerp(-4.72, -4.34, pulse);
  } else if (t >= 45.6) {
    showEntity = true;
    const k = easeIO(clamp((t - 45.6) / 1.5));
    entityX = lerp(2.34, 2.12, k);
    entityZ = lerp(-4.72, -4.34, k);
  }

  const entityPose: Pose = {
    ...idle(t * 0.5),
    la: [0.15, 0.1],
    ra: [-0.65, 0.2],
    hy: Math.sin(t * 1.6) * 0.06,
    hp: 0.03,
    lean: 0.12,
    bob: 0,
  };

  return (
    <group>
      {/* HERO AVATAR seated at study desk + 3D styled hair tufts! */}
      <group position={[-1.35, 0.02, 0.25]} rotation={[0, 0.45, 0]}>
        <Avatar o={HERO_OUTFIT} pose={heroPose} expr={heroExpr} pos={[0, 0, 0]} yaw={0} scale={0.34} />
        {/* Neat 3D messy side-swept hair volume on top & front forehead */}
        <group position={[0, 4.18 * 0.34, 0]} rotation={[heroPose.hp, heroPose.hy, 0]} scale={0.34}>
          <mesh geometry={sphere(0.24, 14, 10)} material={plastic("#1b1817", 0.72)} position={[-0.36, 0.06, 0.44]} />
          <mesh geometry={sphere(0.27, 14, 10)} material={plastic("#1b1817", 0.72)} position={[0.04, 0.12, 0.48]} />
          <mesh geometry={sphere(0.24, 14, 10)} material={plastic("#1b1817", 0.72)} position={[0.4, 0.05, 0.4]} />
          <mesh geometry={box(0.88, 0.18, 0.55, 0.08)} material={plastic("#1b1817", 0.72)} position={[-0.08, 0.34, 0.14]} rotation={[0.14, 0, -0.14]} />
        </group>
      </group>

      {/* FRIEND SLEEPING PEACEFULLY ON CORNER BED (eyes closed + neat hair high above forehead!) */}
      <group position={[-2.1, 0.72, -3.72]} rotation={[-Math.PI / 2 + 0.32, 0, 0.12]}>
        <Avatar o={FRIEND_OUTFIT} pose={friendPose} expr="sleeping" pos={[0, -1.2, 0]} yaw={0} scale={0.33} />
        <group position={[0, 0.50, 0]} scale={0.33}>
          <mesh geometry={sphere(0.22, 12, 10)} material={plastic("#241d19", 0.75)} position={[-0.26, 0.12, 0.34]} />
          <mesh geometry={sphere(0.24, 12, 10)} material={plastic("#241d19", 0.75)} position={[0.14, 0.16, 0.36]} />
        </group>
      </group>

      {/* HORROR APPARITION (gauntHorror skull-like grinning face!) PEEKING FROM DARK BATHROOM CRACK */}
      {showEntity && (
        <group position={[entityX, 0.0, entityZ]} rotation={[0, -0.15, 0]}>
          <Avatar o={ENTITY_OUTFIT} pose={entityPose} expr="gauntHorror" pos={[0, 0, 0]} yaw={0} scale={0.35} />
        </group>
      )}
    </group>
  );
};
