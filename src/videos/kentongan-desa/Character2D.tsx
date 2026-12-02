import React, { useMemo } from "react";
import * as THREE from "three";
import { Avatar, type Outfit, type Pose } from "../../robmotion-engine/Avatar";
import type { Expr } from "../../robmotion-engine/face";
import { idle } from "../../robmotion-engine/poses";
import { FPS, getMonsterPos } from "./story";

const HERO_OUTFIT: Outfit = {
  skin: "#efc59d",
  hair: "#1a1716",
  shirt: "#1f2937",
  sleeve: "#17202d",
  trim: "#dc2626",
  pants: "#141820",
  shoes: "#cbd5e1",
  hat: "none",
};

const PAKRT_OUTFIT: Outfit = {
  skin: "#e3b58c",
  hair: "#2b2522",
  shirt: "#7c2d12",
  sleeve: "#6b260e",
  trim: "#fde047",
  pants: "#1e2430",
  shoes: "#11131a",
  hat: "none",
};

const VILLAGER_OUTFITS: Outfit[] = [
  { skin: "#efc59d", hair: "#211d1a", shirt: "#1d4ed8", sleeve: "#1e40af", trim: "#93c5fd", pants: "#1e293b", shoes: "#111827", hat: "none" },
  { skin: "#e6b890", hair: "#1a1716", shirt: "#047857", sleeve: "#065f46", trim: "#a7f3d0", pants: "#1f2937", shoes: "#111827", hat: "none" },
  { skin: "#f0c8a4", hair: "#332822", shirt: "#b45309", sleeve: "#92400e", trim: "#fde68a", pants: "#1e293b", shoes: "#111827", hat: "none" },
  { skin: "#deb089", hair: "#1f1a18", shirt: "#6d28d9", sleeve: "#5b21b6", trim: "#ddd6fe", pants: "#1e293b", shoes: "#111827", hat: "none" },
];

function makeSignTexture(label: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#f1e9d2";
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = "#2b1d12";
  ctx.lineWidth = 8;
  ctx.strokeRect(6, 6, 244, 116);
  ctx.fillStyle = "#991b1b";
  ctx.font = "900 48px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, 128, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// High-detail organic SCP-096 Anomaly Skull Face CanvasTexture (NOT Roblox Lego!)
function makeScpAnomalyFaceTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#cfd6df";
  ctx.fillRect(0, 0, 512, 512);

  // Gaunt grey cheek hollows & wrinkled brow
  const leftHollow = ctx.createRadialGradient(170, 290, 12, 170, 290, 95);
  leftHollow.addColorStop(0, "rgba(35, 42, 54, 0.72)");
  leftHollow.addColorStop(1, "rgba(35, 42, 54, 0)");
  ctx.fillStyle = leftHollow;
  ctx.fillRect(70, 180, 200, 220);

  const rightHollow = ctx.createRadialGradient(342, 290, 12, 342, 290, 95);
  rightHollow.addColorStop(0, "rgba(35, 42, 54, 0.72)");
  rightHollow.addColorStop(1, "rgba(35, 42, 54, 0)");
  ctx.fillStyle = rightHollow;
  ctx.fillRect(240, 180, 200, 220);

  // Deep pitch-black sunken eye sockets + tiny piercing glowing white pinpricks
  for (const ex of [195, 317]) {
    const g = ctx.createRadialGradient(ex, 205, 10, ex, 205, 58);
    g.addColorStop(0, "#020306");
    g.addColorStop(0.65, "rgba(5, 8, 15, 0.92)");
    g.addColorStop(1, "rgba(5, 8, 15, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(ex, 205, 58, 0, Math.PI * 2);
    ctx.fill();

    // Glowing pinprick pupil
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(ex, 204, 6.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Elongated vertical unhinged screaming black maw (SCP-096 signature!)
  ctx.fillStyle = "#030408";
  ctx.beginPath();
  ctx.ellipse(256, 365, 58, 108, 0, 0, Math.PI * 2);
  ctx.fill();

  // Thin jagged pale teeth lining top & bottom of screaming jaw
  ctx.fillStyle = "#e2e8f0";
  for (let i = -3; i <= 3; i++) {
    const tx = 256 + i * 14;
    ctx.beginPath();
    ctx.moveTo(tx - 5, 278);
    ctx.lineTo(tx, 304);
    ctx.lineTo(tx + 5, 278);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(tx - 5, 452);
    ctx.lineTo(tx, 426);
    ctx.lineTo(tx + 5, 452);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Custom 3D Sculpted Tall Pale SCP Anomaly Creature (NO Roblox blocks — gaunt skeletal limbs, claws & unhinged jaw!)
const ScpAnomaly3D: React.FC<{
  x: number;
  z: number;
  yaw: number;
  t: number;
  fleeing: boolean;
  faceTex: THREE.CanvasTexture;
}> = ({ x, z, yaw, t, fleeing, faceTex }) => {
  const stride = Math.sin(t * (fleeing ? 9.0 : 3.2));
  const paleSkin = "#cad2dc";
  const darkJoint = "#949fad";

  return (
    <group position={[x, 0, z]} rotation={[0, yaw, 0]}>
      {/* IMPOSSIBLY LONG SPINDLY LEGS (~3.0m tall!) */}
      {[-0.36, 0.36].map((lx, i) => {
        const s = i === 0 ? stride : -stride;
        return (
          <group key={i} position={[lx, 2.95, 0]} rotation={[s * 0.34, 0, 0]}>
            {/* Upper thigh bone */}
            <mesh position={[0, -0.78, 0.08]} rotation={[0.14, 0, 0]} castShadow>
              <cylinderGeometry args={[0.10, 0.07, 1.62, 10]} />
              <meshStandardMaterial color={paleSkin} roughness={0.72} />
            </mesh>
            {/* Bony knee joint */}
            <mesh position={[0, -1.55, 0.16]}>
              <sphereGeometry args={[0.11, 10, 10]} />
              <meshStandardMaterial color={darkJoint} roughness={0.78} />
            </mesh>
            {/* Long gaunt shin */}
            <mesh position={[0, -2.28, 0.05]} rotation={[-0.14, 0, 0]} castShadow>
              <cylinderGeometry args={[0.07, 0.05, 1.52, 10]} />
              <meshStandardMaterial color={paleSkin} roughness={0.72} />
            </mesh>
            {/* Clawed foot */}
            <mesh position={[0, -2.92, 0.18]} scale={[1, 0.35, 1.8]}>
              <sphereGeometry args={[0.11, 8, 8]} />
              <meshStandardMaterial color={darkJoint} roughness={0.8} />
            </mesh>
          </group>
        );
      })}

      {/* HUNCHED GAUNT TORSO & RIBCAGE */}
      <group position={[0, 3.0, 0]} rotation={[fleeing ? -0.1 : 0.24, 0, 0]}>
        {/* Narrow waist / pelvis */}
        <mesh position={[0, 0.15, 0]}>
          <cylinderGeometry args={[0.22, 0.28, 0.55, 12]} />
          <meshStandardMaterial color={paleSkin} roughness={0.75} />
        </mesh>
        {/* Hunched bony ribcage */}
        <mesh position={[0, 0.85, 0.06]} scale={[1.05, 1.35, 0.72]} castShadow>
          <sphereGeometry args={[0.42, 14, 12]} />
          <meshStandardMaterial color={paleSkin} roughness={0.72} />
        </mesh>
        {/* Prominent gaunt collarbones / shoulder ridge */}
        <mesh position={[0, 1.32, 0.06]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.10, 0.10, 1.12, 10]} />
          <meshStandardMaterial color={darkJoint} roughness={0.76} />
        </mesh>

        {/* LONG ELONGATED NECK & UNHINGED SCP SKULL HEAD */}
        <group position={[0, 1.48, 0.14]} rotation={[-0.18, Math.sin(t * 1.9) * 0.08, 0]}>
          <mesh position={[0, 0.16, 0]}>
            <cylinderGeometry args={[0.11, 0.13, 0.38, 10]} />
            <meshStandardMaterial color={paleSkin} roughness={0.75} />
          </mesh>
          {/* Stretched organic skull head facing +Z (textured with SCP-096 unhinged screaming face!) */}
          <mesh position={[0, 0.62, 0.05]} rotation={[0, -Math.PI / 2, 0]} scale={[0.88, 1.32, 0.92]} castShadow>
            <sphereGeometry args={[0.38, 20, 18]} />
            <meshStandardMaterial map={faceTex} roughness={0.62} />
          </mesh>
        </group>

        {/* IMPOSSIBLY LONG DANGLING ARMS + CLAWED HANDS (covers ears when fleeing!) */}
        {[-0.58, 0.58].map((ax, i) => {
          const sign = i === 0 ? -1 : 1;
          const armRotX = fleeing ? -2.35 : -0.35 + (i === 0 ? -stride : stride) * 0.22;
          const armRotZ = fleeing ? -sign * 0.42 : sign * 0.14;
          return (
            <group key={i} position={[ax, 1.30, 0.08]} rotation={[armRotX, 0, armRotZ]}>
              <mesh position={[0, -0.68, 0]} castShadow>
                <cylinderGeometry args={[0.075, 0.058, 1.42, 10]} />
                <meshStandardMaterial color={paleSkin} roughness={0.72} />
              </mesh>
              <mesh position={[0, -1.40, 0.04]}>
                <sphereGeometry args={[0.08, 8, 8]} />
                <meshStandardMaterial color={darkJoint} />
              </mesh>
              <mesh position={[0, -2.08, 0.12]} rotation={[-0.15, 0, 0]} castShadow>
                <cylinderGeometry args={[0.058, 0.042, 1.38, 10]} />
                <meshStandardMaterial color={paleSkin} roughness={0.72} />
              </mesh>
              {/* 3 long thin claws */}
              {[-0.06, 0, 0.06].map((cx, ci) => (
                <mesh key={ci} position={[cx, -2.86, 0.22]} rotation={[-0.25, 0, cx * 2.2]}>
                  <coneGeometry args={[0.022, 0.34, 6]} />
                  <meshStandardMaterial color="#3c4452" roughness={0.5} />
                </mesh>
              ))}
            </group>
          );
        })}
      </group>
    </group>
  );
};

export const Characters3D: React.FC<{ frame: number }> = ({ frame }) => {
  const t = frame / FPS;
  const signBerisik = useMemo(() => makeSignTexture("BERISIK!"), []);
  const scpFaceTex = useMemo(() => makeScpAnomalyFaceTexture(), []);
  const monster = getMonsterPos(t);

  // --- EXPRESSIVE HERO IN ELEVATED GARDU (y = 2.63) ---
  let heroExpr: Expr = "determined";
  if (t >= 48.0 && t <= 58.0) heroExpr = "smile";
  else if (t >= 58.0 && t < 74.0) heroExpr = "worried";
  else if (t >= 74.0 && t < 82.0) heroExpr = "angry";
  else if (t >= 82.0 && t < 116.5) heroExpr = "terrified";
  else if (t >= 116.5 && t < 120.5) heroExpr = "determined"; // flipping TOA switch!
  else if (t >= 120.5 && t < 126.8) heroExpr = "shock"; // SHOUTING WIDE-MOUTH into TOA mic!
  else if (t >= 126.8 && t < 142.0) heroExpr = "determined";
  else if (t >= 142.0 && t < 156.0) heroExpr = "grin"; // warm triumphant smile!
  else if (t >= 156.0) heroExpr = "uneasy";

  const isStriking =
    t < 10.0 ||
    (t >= 54.9 && t <= 57.5) ||
    (t >= 59.5 && t <= 71.0) ||
    (t >= 148.0 && t <= 155.5);
  const strikeSwing = isStriking ? -0.95 + Math.sin(t * (t >= 59.5 ? 14 : 7)) * 0.45 : -0.35;

  const isFlippingSwitch = t >= 116.8 && t < 120.5;
  const isShoutingMic = t >= 120.5 && t <= 126.5;

  // Hero moves slightly toward the TOA mic shelf (x = +0.78, z = +0.52) and faces 3/4 toward mic + camera!
  const heroX = isFlippingSwitch || isShoutingMic ? 0.20 : 0;
  const heroZ = isFlippingSwitch || isShoutingMic ? 0.14 : -0.15;
  const heroYaw = isFlippingSwitch || isShoutingMic ? Math.PI * 0.24 : Math.PI;

  const heroPose: Pose = {
    ...idle(t),
    la: isShoutingMic ? [-1.35 + Math.sin(t * 16) * 0.15, 0.25] : isFlippingSwitch ? [-0.95, 0.15] : [-0.35, -0.05],
    ra: isShoutingMic ? [-1.35 - Math.sin(t * 16) * 0.15, -0.25] : isFlippingSwitch ? [-1.18, -0.22] : [strikeSwing, 0.08],
    hy: isShoutingMic ? Math.sin(t * 18) * 0.08 : 0,
    hp: isShoutingMic ? -0.12 : isFlippingSwitch ? 0.15 : 0,
    lean: isShoutingMic ? 0.18 : isFlippingSwitch ? 0.14 : 0.04,
    bob: isShoutingMic ? Math.abs(Math.sin(t * 14)) * 0.06 : 0,
  };

  const showProtest = t >= 68.8 && t <= 79.4;
  const showGift = t >= 142.6 && t <= 148.0;
  const showPanCrowd = t >= 126.2 && t <= 140.0;

  return (
    <group>
      {/* HERO AVATAR inside elevated bamboo gardu */}
      <group position={[heroX, 2.63, heroZ]} rotation={[0, heroYaw, 0]}>
        <Avatar o={HERO_OUTFIT} pose={heroPose} expr={heroExpr} pos={[0, 0, 0]} yaw={0} scale={0.34} />
      </group>

      {/* PAK RT & ANGRY PROTEST CROWD BELOW GARDU (68.8 - 79.4s) */}
      {showProtest && (
        <group>
          <group position={[0, 0, 1.8]} rotation={[0, Math.PI, 0]}>
            <Avatar o={PAKRT_OUTFIT} pose={{ ...idle(t), ra: [-1.2, 0.1] }} expr="angry" pos={[0, 0, 0]} yaw={0} scale={0.36} />
          </group>
          {[
            [-1.3, 2.4, 0],
            [1.3, 2.3, 1],
            [-0.7, 3.2, 2],
            [0.8, 3.1, 3],
          ].map(([vx, vz, idx], i) => (
            <group key={i} position={[vx, 0, vz]} rotation={[0, Math.PI, 0]}>
              <Avatar o={VILLAGER_OUTFITS[idx]} pose={{ ...idle(t + i), la: [-1.4, 0.1] }} expr="angry" pos={[0, 0, 0]} yaw={0} scale={0.34} />
              <group position={[0.45, 1.75 + Math.sin(t * 6 + i) * 0.06, 0.15]}>
                <mesh position={[0, -0.45, 0]}>
                  <cylinderGeometry args={[0.025, 0.025, 0.9, 6]} />
                  <meshStandardMaterial color="#4a3322" />
                </mesh>
                <mesh>
                  <boxGeometry args={[0.85, 0.42, 0.04]} />
                  <meshStandardMaterial map={signBerisik} />
                </mesh>
              </group>
            </group>
          ))}
        </group>
      )}

      {/* PAK RT RETURNING NEW TEAK KENTONGAN NEXT MORNING (142.6 - 148.0s) */}
      {showGift && (
        <group position={[0.3, 0, 1.8]} rotation={[0, Math.PI, 0]}>
          <Avatar o={PAKRT_OUTFIT} pose={{ ...idle(t), la: [-0.7, 0.1], ra: [-0.7, -0.1] }} expr="smile" pos={[0, 0, 0]} yaw={0} scale={0.36} />
          <mesh position={[0, 1.15, 0.45]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.10, 0.11, 0.65, 10]} />
            <meshStandardMaterial color="#8f5b2c" roughness={0.6} />
          </mesh>
        </group>
      )}

      {/* VILLAGERS POURING OUT BANGING SHINY PANS & POTS (126.2 - 140.0s) */}
      {showPanCrowd &&
        [
          [-2.2, 6.5, 0],
          [2.2, 7.2, 1],
          [-2.1, 10.5, 2],
          [2.3, 10.8, 3],
          [-1.9, 13.5, 0],
          [2.1, 13.2, 1],
        ].map(([vx, vz, idx], i) => (
          <group key={i} position={[vx, 0, vz]} rotation={[0, vx < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
            <Avatar
              o={VILLAGER_OUTFITS[idx]}
              pose={{
                ...idle(t * 2 + i),
                la: [-1.4 + Math.sin(t * 18 + i) * 0.35, 0.15],
                ra: [-1.4 - Math.sin(t * 18 + i) * 0.35, -0.15],
              }}
              expr="determined"
              pos={[0, 0, 0]}
              yaw={0}
              scale={0.35}
            />
            <mesh position={[0.42, 1.55 + Math.sin(t * 18 + i) * 0.12, 0.32]}>
              <cylinderGeometry args={[0.24, 0.24, 0.05, 14]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.2} metalness={0.85} />
            </mesh>
          </group>
        ))}

      {/* SCULPTED 3D TALL PALE SCP ANOMALY CREATURE (NO ROBLOX BLOCKS!) */}
      {monster.visible && (
        <ScpAnomaly3D
          x={monster.x}
          z={monster.z}
          yaw={monster.yaw}
          t={t}
          fleeing={monster.fleeing}
          faceTex={scpFaceTex}
        />
      )}
    </group>
  );
};
