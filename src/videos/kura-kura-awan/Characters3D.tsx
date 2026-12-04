import React, { useMemo } from "react";
import * as THREE from "three";
import { Avatar, type Outfit, type Pose } from "../../robmotion-engine/Avatar";
import type { Expr } from "../../robmotion-engine/face";
import { idle } from "../../robmotion-engine/poses";
import { clamp, easeIO, FPS, lerp } from "./story";

// High-res horrifying SCP-096 Anomaly face texture for the Cloud Monsters!
function makeScpMonsterFaceTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;

  ctx.fillStyle = "#b8bfad";
  ctx.fillRect(0, 0, 512, 512);

  // Gaunt grey-black bruising across face
  const g = ctx.createRadialGradient(256, 250, 20, 256, 250, 200);
  g.addColorStop(0, "rgba(25, 30, 22, 0.38)");
  g.addColorStop(1, "rgba(25, 30, 22, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  // Sunken black eye sockets + piercing glowing white eyes
  const drawEye = (cx: number, cy: number) => {
    const eg = ctx.createRadialGradient(cx, cy, 8, cx, cy, 46);
    eg.addColorStop(0, "#020305");
    eg.addColorStop(0.65, "#080a0d");
    eg.addColorStop(1, "rgba(20, 24, 18, 0)");
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.arc(cx, cy, 46, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(cx, cy, 9.5, 0, Math.PI * 2);
    ctx.fill();
  };
  drawEye(212, 206);
  drawEye(300, 206);

  // Unhinged vertical screaming SCP-096 jaw with sharp needle teeth
  ctx.fillStyle = "#040204";
  ctx.beginPath();
  ctx.ellipse(256, 336, 48, 84, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#e2e8dc";
  for (let i = 0; i < 8; i++) {
    const tx = 216 + i * 11.5;
    const h = 16 + (i % 2) * 8;
    ctx.beginPath();
    ctx.moveTo(tx - 4, 268);
    ctx.lineTo(tx + 4, 268);
    ctx.lineTo(tx, 268 + h);
    ctx.closePath();
    ctx.fill();
  }
  for (let i = 0; i < 6; i++) {
    const tx = 226 + i * 12;
    const h = 13 + ((i + 1) % 2) * 6;
    ctx.beginPath();
    ctx.moveTo(tx - 3.5, 405);
    ctx.lineTo(tx + 3.5, 405);
    ctx.lineTo(tx, 405 - h);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

const HERO_OUTFIT: Outfit = {
  skin: "#f3c7a2",
  hair: "#1a1a22",
  shirt: "#eab308", // Iconic bright yellow hoodie matching Lam Studio visual contrast!
  sleeve: "#ca8a04",
  pants: "#1e293b",
  shoes: "#0f172a",
  hat: "none",
};

const NOFAL_OUTFIT: Outfit = {
  skin: "#e8b893",
  hair: "#241913",
  shirt: "#ef4444",
  sleeve: "#dc2626",
  pants: "#1f2937",
  shoes: "#111827",
  hat: "none",
};

const SATRIA_OUTFIT: Outfit = {
  skin: "#f0c19d",
  hair: "#1e1b18",
  shirt: "#3b82f6",
  sleeve: "#2563eb",
  pants: "#1e293b",
  shoes: "#0f172a",
  hat: "none",
};

const VILLAGER_OUTFITS: Outfit[] = [
  { skin: "#f0c3a0", hair: "#2b1d14", shirt: "#10b981", sleeve: "#059669", pants: "#1e293b", shoes: "#111827", hat: "none" },
  { skin: "#e5b48e", hair: "#1c1917", shirt: "#ec4899", sleeve: "#db2777", pants: "#334155", shoes: "#0f172a", hat: "none" },
  { skin: "#f4cbb0", hair: "#3d2817", shirt: "#8b5cf6", sleeve: "#7c3aed", pants: "#1f2937", shoes: "#111827", hat: "none" },
  { skin: "#e6b895", hair: "#18181b", shirt: "#f97316", sleeve: "#ea580c", pants: "#1e293b", shoes: "#0f172a", hat: "none" },
];

// Sculpted 3D Organic Creepy SCP Cloud Monster (NOT Roblox blocks! Unhinged SCP face + glowing white eyes)
const CloudMonster3D: React.FC<{
  pos: [number, number, number];
  yaw: number;
  t: number;
  seed: number;
  faceTex: THREE.CanvasTexture;
  flinging?: boolean;
}> = ({ pos, yaw, t, seed, faceTex, flinging = false }) => {
  const stride = Math.sin(t * 7.5 + seed * 2.1);
  const skin = "#aeb5a3"; // Pale ash-skeletal SCP flesh
  const darkJoint = "#4e5446";

  return (
    <group
      position={pos}
      rotation={[flinging ? t * 4.5 + seed : 0.18, yaw, flinging ? t * 3.2 : 0]}
      scale={0.78}
    >
      {/* Spindly Legs */}
      {[-0.24, 0.24].map((lx, i) => (
        <group key={i} position={[lx, 1.55, 0]} rotation={[(i === 0 ? stride : -stride) * 0.45, 0, 0]}>
          <mesh position={[0, -0.75, 0]}>
            <cylinderGeometry args={[0.075, 0.055, 1.55, 8]} />
            <meshStandardMaterial color={skin} roughness={0.78} />
          </mesh>
        </group>
      ))}
      {/* Hunched Bony Ribcage */}
      <mesh position={[0, 2.08, 0.05]} scale={[0.92, 1.25, 0.65]}>
        <sphereGeometry args={[0.38, 12, 10]} />
        <meshStandardMaterial color={skin} roughness={0.75} />
      </mesh>
      {/* Organic Stretched SCP Skull Head facing +Z */}
      <group position={[0, 2.88, 0.16]}>
        <mesh rotation={[0, -Math.PI / 2, 0]} scale={[0.92, 1.32, 0.94]}>
          <sphereGeometry args={[0.42, 18, 16]} />
          <meshStandardMaterial map={faceTex} roughness={0.58} />
        </mesh>
      </group>
      {/* Long Clawed Reaching Arms */}
      {[-0.45, 0.45].map((ax, i) => (
        <group
          key={i}
          position={[ax, 2.45, 0.06]}
          rotation={[-1.05 + (i === 0 ? -stride : stride) * 0.28, 0, i === 0 ? -0.15 : 0.15]}
        >
          <mesh position={[0, -0.78, 0]}>
            <cylinderGeometry args={[0.06, 0.04, 1.62, 8]} />
            <meshStandardMaterial color={darkJoint} roughness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

export const Characters3D: React.FC<{ frame: number }> = ({ frame }) => {
  const t = frame / FPS;
  const scpMonsterTex = useMemo(() => makeScpMonsterFaceTexture(), []);

  // --- NOFAL AT CLOTHESLINE (5.5 - 13.5s) ---
  const showNofal = t >= 5.2 && t <= 13.5;
  const nofalExpr: Expr = t >= 10.2 ? "shock" : "smile";
  const nofalPose: Pose = {
    ...idle(t),
    la: t >= 10.2 ? [-1.5, 0.25] : [-0.85, 0.1],
    ra: t >= 10.2 ? [-1.5, -0.25] : [-1.1, -0.12],
    bob: t >= 10.2 ? Math.abs(Math.sin(t * 22)) * 0.06 : 0,
  };

  // --- SATRIA FISHING + GIANT SKY FISH (25.0 - 35.5s) ---
  const showSatria = t >= 24.8 && t <= 35.5;
  const satriaPulled = t >= 30.6;
  const pullK = satriaPulled ? easeIO(clamp((t - 30.6) / 2.2)) : 0;
  const satriaX = lerp(-6.45, -13.5, pullK);
  const satriaY = lerp(3.32, -7.8, pullK * pullK);
  const satriaExpr: Expr = satriaPulled ? "terrified" : t >= 27.2 ? "shock" : "grin";
  const satriaPose: Pose = {
    ...idle(t),
    la: satriaPulled ? [-2.2, 0.3] : [-0.95, 0.12],
    ra: satriaPulled ? [-2.2, -0.3] : [-1.05, -0.12],
    lean: satriaPulled ? 0.55 : 0.1,
  };

  // Giant Sky Fish leaping beside the left cliff edge (larger than a house!)
  const fishLeap = t >= 26.5 ? Math.sin(clamp((t - 26.5) / 5.5) * Math.PI) : 0;
  const fishY = lerp(-4.5, 2.2, fishLeap) - (satriaPulled ? pullK * 6.5 : 0);

  // --- HERO (Bed wake-up 35.3-39.0s -> Running to front edge 48.0-77.2s) ---
  const heroInBedroom = t >= 35.0 && t < 39.2;
  const heroAtFront = t >= 48.0 && t <= 77.5;
  const heroRunK = easeIO(clamp((t - 48.2) / 3.0));
  const heroPos: [number, number, number] = heroInBedroom
    ? [-4.25, 3.28, -14.9]
    : [lerp(0.8, 3.8, heroRunK), 3.26, lerp(11.0, 15.6, heroRunK)];
  // In bedroom, Hero faces 3/4 toward open camera & glass of water so worried expression reads clearly!
  const heroYaw = heroInBedroom ? Math.PI * 0.18 : 0.45;
  const heroExpr: Expr =
    t >= 71.0 ? "grin" : t >= 51.5 ? "shock" : t >= 48.0 ? "determined" : "worried";
  const heroPose: Pose = {
    ...idle(t),
    la: t >= 71.0 ? [-2.1 + Math.sin(t * 14) * 0.25, 0.2] : [-0.6, 0.1],
    ra: t >= 71.0 ? [-2.1 - Math.sin(t * 14) * 0.25, -0.2] : [-0.85, -0.1],
  };

  // --- TOWN VILLAGERS STROLLING & CHEERING ---
  const cheering = t >= 71.5 && t <= 77.5;

  // --- CLOUD MONSTERS HORDE ---
  // 1) Below in cloud sea (13.0 - 48.2s): swarming below the shell rim, rising at 42.6 - 48.2s!
  const showMonstersBelow = t >= 13.0 && t <= 48.5;
  const riseK = t >= 42.6 ? easeIO(clamp((t - 42.6) / 5.4)) : 0;

  // 2) Invading town street on the shell (61.5 - 76.5s) -> FLUNG AWAY during roar (71.5 - 76.5s)!
  const showMonstersTown = t >= 61.5 && t <= 76.8;
  const flingK = t >= 71.5 ? easeIO(clamp((t - 71.5) / 3.2)) : 0;

  return (
    <group>
      {/* NOFAL + LAUNDRY SCENE — faces 3/4 toward camera so shocked expression & frozen clothes both read! */}
      {showNofal && (
        <group position={[2.2, 3.26, 2.55]} rotation={[0, -Math.PI * 0.16, 0]}>
          <Avatar o={NOFAL_OUTFIT} pose={nofalPose} expr={nofalExpr} pos={[0, 0, 0]} yaw={0} scale={0.34} />
        </group>
      )}

      {/* SATRIA FISHING + GIANT SKY FISH */}
      {showSatria && (
        <group>
          <group position={[satriaX, satriaY, -5.0]} rotation={[pullK * 1.4, -Math.PI / 2, pullK * 0.8]}>
            <Avatar o={SATRIA_OUTFIT} pose={satriaPose} expr={satriaExpr} pos={[0, 0, 0]} yaw={0} scale={0.34} />
            {/* Fishing Rod */}
            <mesh position={[0.25, 1.35, 1.15]} rotation={[0.95, 0, 0]}>
              <cylinderGeometry args={[0.025, 0.04, 2.8, 6]} />
              <meshStandardMaterial color="#78350f" />
            </mesh>
          </group>

          {/* GIANT SKY FISH (bigger than a house!) */}
          <group position={[-11.8, fishY, -6.4]} rotation={[0.15, Math.PI * 0.25, satriaPulled ? -0.45 : 0.2]}>
            {/* Huge shiny turquoise-silver fish body */}
            <mesh scale={[1.8, 2.2, 4.4]} castShadow>
              <sphereGeometry args={[1.0, 16, 14]} />
              <meshStandardMaterial color="#0ea5e9" roughness={0.28} metalness={0.35} />
            </mesh>
            {/* Glowing dorsal fin */}
            <mesh position={[0, 2.35, -0.3]} rotation={[0.25, 0, 0]}>
              <coneGeometry args={[1.1, 2.2, 4]} />
              <meshStandardMaterial color="#38bdf8" roughness={0.35} />
            </mesh>
            {/* Huge Tail Fin */}
            <mesh position={[0, 0, -4.8]} rotation={[Math.PI / 2, 0, 0]} scale={[0.35, 2.4, 2.4]}>
              <coneGeometry args={[1.2, 2.2, 4]} />
              <meshStandardMaterial color="#0284c7" roughness={0.35} />
            </mesh>
            {/* Big Fish Eyes */}
            {[-1.3, 1.3].map((ex, ei) => (
              <mesh key={ei} position={[ex, 0.65, 2.9]}>
                <sphereGeometry args={[0.45, 10, 10]} />
                <meshBasicMaterial color="#fef08a" />
              </mesh>
            ))}
          </group>
        </group>
      )}

      {/* HERO CHARACTER */}
      {(heroInBedroom || heroAtFront) && (
        <group position={heroPos} rotation={[0, heroYaw, 0]}>
          <Avatar o={HERO_OUTFIT} pose={heroPose} expr={heroExpr} pos={[0, 0, 0]} yaw={0} scale={0.35} />
        </group>
      )}

      {/* BUSTLING PASTEL TOWN VILLAGERS */}
      {[
        [-1.1, 4.5, 0],
        [1.2, -1.8, 1],
        [-0.9, -6.2, 2],
        [0.8, -9.8, 3],
        [-1.3, 8.2, 0],
        [1.4, 6.4, 1],
      ].map(([vx, vz, idx], i) => {
        const walkZ = cheering ? (vz as number) : (vz as number) + Math.sin(t * 0.6 + i) * 1.4;
        const vPose: Pose = {
          ...idle(t + i),
          la: cheering ? [-2.2 + Math.sin(t * 14 + i) * 0.25, 0.2] : [-0.25, 0],
          ra: cheering ? [-2.2 - Math.sin(t * 14 + i) * 0.25, -0.2] : [-0.25, 0],
        };
        return (
          <group key={i} position={[vx as number, 3.26, walkZ]} rotation={[0, i % 2 === 0 ? 0.3 : Math.PI - 0.3, 0]}>
            <Avatar
              o={VILLAGER_OUTFITS[idx as number]}
              pose={vPose}
              expr={cheering ? "grin" : t >= 62 && t < 71 ? "terrified" : "smile"}
              pos={[0, 0, 0]}
              yaw={0}
              scale={0.33}
            />
          </group>
        );
      })}

      {/* CLOUD MONSTERS SWARMING BELOW SHELL & RISING (13.0 - 48.5s) — white glowing eyes facing camera! */}
      {showMonstersBelow &&
        Array.from({ length: 14 }, (_, i) => {
          const mx = 9.2 + (i % 4) * 2.1;
          const mz = -11 + Math.floor(i / 4) * 5.2 + (i % 2) * 1.4;
          const my = lerp(-4.4, 1.4, riseK) + Math.sin(t * 2.2 + i) * 0.35;
          return (
            <CloudMonster3D
              key={`mb_${i}`}
              pos={[mx, my, mz]}
              yaw={Math.PI * 0.42}
              t={t}
              seed={i}
              faceTex={scpMonsterTex}
            />
          );
        })}

      {/* CLOUD MONSTERS INVADING TOWN STREET & GETTING BLASTED OFF BY ROAR (61.5 - 76.8s) */}
      {showMonstersTown &&
        [
          [1.8, -9.5],
          [-1.2, -7.8],
          [0.6, -5.4],
          [2.2, -3.6],
          [-0.8, -2.2],
          [1.5, -0.8],
          [-1.5, 1.2],
          [0.9, 2.8],
          [2.4, -6.8],
          [-1.8, -4.5],
        ].map(([mx, mz], i) => {
          const advance = easeIO(clamp((t - 61.5) / 8.5)) * 4.5;
          const fx = (mx as number) + flingK * (i % 2 === 0 ? 18 : -18);
          const fy = 3.26 + flingK * 7.5 - flingK * flingK * 22;
          const fz = (mz as number) + advance - flingK * 8.0;
          return (
            <CloudMonster3D
              key={`mt_${i}`}
              pos={[fx, fy, fz]}
              yaw={0}
              t={t}
              seed={i + 20}
              faceTex={scpMonsterTex}
              flinging={flingK > 0.01}
            />
          );
        })}
    </group>
  );
};
