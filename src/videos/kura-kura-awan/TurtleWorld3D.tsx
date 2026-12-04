import React, { useMemo } from "react";
import * as THREE from "three";
import { clamp, easeIO, FPS, getBiome, lerp } from "./story";

// Deterministic pseudo-random helper
function seeded(i: number) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

const HOUSE_COLORS = ["#f59e0b", "#60a5fa", "#f472b6", "#34d399", "#fbbf24", "#a78bfa", "#fb7185", "#38bdf8"];
const ROOF_COLORS = ["#b91c1c", "#1d4ed8", "#b45309", "#0f766e", "#9a3412", "#4338ca"];

// High-res uncanny SCP creepy turtle face texture (pale mossy flesh, deep black sockets, piercing tiny white pupils, huge gaping black maw with needle teeth!)
function makeScpTurtleFaceTexture(baseHex = "#8ea688"): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle dark bruised shading around eyes & mouth
  const centerGrad = ctx.createRadialGradient(256, 256, 25, 256, 256, 210);
  centerGrad.addColorStop(0, "rgba(25, 34, 28, 0.28)");
  centerGrad.addColorStop(1, "rgba(25, 34, 28, 0)");
  ctx.fillStyle = centerGrad;
  ctx.fillRect(0, 0, 512, 512);

  // Deep sunken black SCP eye sockets + pinpoint glowing white pupils
  const drawSocket = (cx: number, cy: number) => {
    const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, 52);
    g.addColorStop(0, "#020305");
    g.addColorStop(0.62, "#07090d");
    g.addColorStop(1, "rgba(18, 26, 20, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52, 44, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#020305";
    ctx.beginPath();
    ctx.ellipse(cx, cy, 34, 28, 0, 0, Math.PI * 2);
    ctx.fill();

    // Piercing uncanny white pinpoint pupil
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(cx, cy, 8.5, 0, Math.PI * 2);
    ctx.fill();
  };
  drawSocket(202, 208);
  drawSocket(310, 208);

  // Dark gaunt nostril slits
  ctx.fillStyle = "#18201a";
  ctx.beginPath();
  ctx.ellipse(246, 252, 4, 8, -0.25, 0, Math.PI * 2);
  ctx.ellipse(266, 252, 4, 8, 0.25, 0, Math.PI * 2);
  ctx.fill();

  // Giant uncanny gaping SCP smiling maw (like Lam Studio worm / Trevor Henderson)
  ctx.fillStyle = "#040204";
  ctx.beginPath();
  ctx.moveTo(155, 290);
  ctx.quadraticCurveTo(256, 268, 357, 290);
  ctx.quadraticCurveTo(342, 405, 256, 412);
  ctx.quadraticCurveTo(170, 405, 155, 290);
  ctx.closePath();
  ctx.fill();

  // Subtle dark crimson-black depth inside throat
  const throat = ctx.createRadialGradient(256, 348, 8, 256, 348, 80);
  throat.addColorStop(0, "#24040a");
  throat.addColorStop(1, "#020103");
  ctx.fillStyle = throat;
  ctx.beginPath();
  ctx.ellipse(256, 346, 62, 44, 0, 0, Math.PI * 2);
  ctx.fill();

  // Jagged pale needle teeth along top & bottom jaw
  ctx.fillStyle = "#d9e2d5";
  for (let i = 0; i < 11; i++) {
    const tx = 178 + i * 15.5;
    const h = 15 + (i % 2) * 8;
    ctx.beginPath();
    ctx.moveTo(tx - 5, 286);
    ctx.lineTo(tx + 5, 286);
    ctx.lineTo(tx, 286 + h);
    ctx.closePath();
    ctx.fill();
  }
  for (let i = 0; i < 9; i++) {
    const tx = 194 + i * 15.5;
    const h = 12 + ((i + 1) % 2) * 6;
    ctx.beginPath();
    ctx.moveTo(tx - 4.5, 398);
    ctx.lineTo(tx + 4.5, 398);
    ctx.lineTo(tx, 398 - h);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

export const TurtleWorld3D: React.FC<{ frame: number }> = ({ frame }) => {
  const t = frame / FPS;
  const biome = getBiome(t);
  const scpTurtleTex = useMemo(() => makeScpTurtleFaceTexture("#8fa68a"), []);
  const scpMotherTex = useMemo(() => makeScpTurtleFaceTexture("#7c9478"), []);

  // Swim cycle stops completely between 35.3s and 70.8s!
  const swimTime = t < 35.3 ? t : t < 70.8 ? 35.3 : 35.3 + (t - 70.8);
  const paddle = Math.sin(swimTime * 2.1);
  const gentleBob = biome.isStopped ? 0 : Math.sin(swimTime * 1.4) * 0.14;

  // Roar animation when anchor snaps! (70.8 - 76.8s)
  const roarActive = t >= 71.0 && t <= 76.8;
  const roarPhase = roarActive ? clamp((t - 71.0) / 5.8) : 0;
  const headLift = roarActive ? Math.sin(clamp((t - 71.0) / 1.4) * Math.PI * 0.5) * 2.8 * (1 - clamp((t - 75.2) / 1.6)) : 0;
  const jawOpen = roarActive ? 0.55 + Math.sin(t * 16) * 0.08 : 0.12;

  // Anchor & chain state
  const showAnchor = t >= 47.0 && t <= 73.0;
  const anchorSnapped = t >= 68.5;
  const anchorDropY = anchorSnapped ? -easeIO(clamp((t - 68.5) / 2.2)) * 18 : 0;
  const showTrucks = t >= 56.5 && t <= 77.2;
  const truckShake = showTrucks && !anchorSnapped ? Math.sin(t * 36) * 0.05 : 0;

  // Mother Turtle visible in Act 5 (77.0 - 99.5s) — positioned grandly ahead so full head + shell island read unmistakably!
  const showMother = t >= 77.0;
  const motherApproach = showMother ? easeIO(clamp((t - 77.0) / 16.0)) : 0;
  const motherZ = lerp(165, 132, motherApproach);

  // Pre-generate cloud field coordinates
  const clouds = useMemo(() => {
    const arr: { x: number; y: number; z: number; sx: number; sy: number; sz: number }[] = [];
    for (let i = 0; i < 64; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const x = (seeded(i * 3) * 44 + 4) * side * (i % 5 === 0 ? 0.25 : 1);
      const y = -4.8 - seeded(i * 3 + 1) * 4.2;
      const z = (seeded(i * 3 + 2) - 0.5) * 140;
      const sx = 4.5 + seeded(i * 7) * 6.5;
      const sy = 1.6 + seeded(i * 7 + 1) * 1.8;
      const sz = 4.2 + seeded(i * 7 + 2) * 6.0;
      arr.push({ x, y, z, sx, sy, sz });
    }
    return arr;
  }, []);

  // Pre-generate snow particles during Nofal ice storm (10.2 - 13.0s)
  const snowflakes = useMemo(() => {
    return Array.from({ length: 48 }, (_, i) => ({
      x: (seeded(i * 11) - 0.5) * 16 + 2.5,
      y0: 3.5 + seeded(i * 11 + 1) * 6.5,
      z: (seeded(i * 11 + 2) - 0.5) * 14 + 1.5,
      spd: 2.2 + seeded(i * 11 + 3) * 2.0,
    }));
  }, []);

  // Pre-generate pastel town houses along left and right of central road
  const houses = useMemo(() => {
    const arr: { x: number; z: number; w: number; h: number; d: number; wall: string; roof: string; side: number }[] = [];
    const zs = [-11.5, -7.8, -4.2, -0.6, 3.0, 6.6];
    zs.forEach((z, idx) => {
      // Left side (skip z = -11.5 slot for bedroom cutout? Keep houses clean & place bedroom at z = -14.8)
      arr.push({
        x: -4.4,
        z,
        w: 2.6,
        h: 2.2 + (idx % 3) * 0.35,
        d: 2.8,
        wall: HOUSE_COLORS[idx % HOUSE_COLORS.length],
        roof: ROOF_COLORS[idx % ROOF_COLORS.length],
        side: -1,
      });
      // Right side (leave a nice open porch slot at z=1.5 for Nofal's laundry!)
      if (idx !== 3) {
        arr.push({
          x: 4.4,
          z,
          w: 2.6,
          h: 2.3 + ((idx + 1) % 3) * 0.35,
          d: 2.8,
          wall: HOUSE_COLORS[(idx + 4) % HOUSE_COLORS.length],
          roof: ROOF_COLORS[(idx + 2) % ROOF_COLORS.length],
          side: 1,
        });
      }
    });
    return arr;
  }, []);

  const cloudColor = biome.isDesert ? "#f7dec0" : biome.isSnow ? "#e8f3ff" : "#edf5ff";

  return (
    <group>
      {/* ==================== SEA OF CLOUDS / SKY LAKE BELOW ==================== */}
      {/* Base sky-ocean plane far below */}
      <mesh position={[0, -9.2, 10]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[320, 320]} />
        <meshStandardMaterial
          color={biome.isLake ? "#1c8bd6" : biome.isDesert ? "#e8b468" : "#3a5a85"}
          roughness={biome.isLake ? 0.25 : 0.92}
          metalness={biome.isLake ? 0.25 : 0.0}
        />
      </mesh>

      {/* Flowing 3D Cloud Sea puffs (move backward while swimming, freeze completely when stopped!) */}
      {clouds.map((c, i) => {
        const zWrap = (((c.z - swimTime * 6.5) % 140) + 210) % 140 - 70;
        return (
          <mesh key={i} position={[c.x, c.y, zWrap]} scale={[c.sx, c.sy, c.sz]}>
            <sphereGeometry args={[1, 10, 8]} />
            <meshStandardMaterial color={cloudColor} roughness={0.95} />
          </mesh>
        );
      })}

      {/* Distant mountain peaks / cloud islands drifting past */}
      {[-42, 42].map((mx, i) => {
        const mz = (((i * 60 - swimTime * 3.8) % 160) + 240) % 160 - 80;
        return (
          <mesh key={i} position={[mx, -2, mz]}>
            <coneGeometry args={[18, 28, 6]} />
            <meshStandardMaterial color={biome.isDesert ? "#d69c5c" : "#7c9ab8"} roughness={0.9} />
          </mesh>
        );
      })}

      {/* ==================== MAIN GIANT SKY TURTLE + COLORFUL TOWN ==================== */}
      <group position={[0, gentleBob, 0]}>
        {/* LOWER BELLY (Plastron) */}
        <mesh position={[0, 0.3, 0]} scale={[8.4, 1.5, 18.8]} receiveShadow>
          <sphereGeometry args={[1, 20, 14]} />
          <meshStandardMaterial color="#d8c593" roughness={0.85} />
        </mesh>

        {/* GIANT EMERALD SHELL DOME (flattened top platform at y = 3.2) */}
        <mesh position={[0, 1.75, 0]} scale={[8.9, 1.75, 19.8]} castShadow receiveShadow>
          <cylinderGeometry args={[0.84, 1.0, 1.65, 18]} />
          <meshStandardMaterial color="#2a7d56" roughness={0.78} />
        </mesh>

        {/* Decorative emerald hexagonal shell rim ridges along both edges */}
        {Array.from({ length: 10 }, (_, i) => {
          const z = -14.5 + i * 3.2;
          return (
            <React.Fragment key={i}>
              <mesh position={[-7.6, 2.35, z]} rotation={[0, 0, 0.28]}>
                <boxGeometry args={[1.4, 0.7, 2.5]} />
                <meshStandardMaterial color="#1f6343" roughness={0.8} />
              </mesh>
              <mesh position={[7.6, 2.35, z]} rotation={[0, 0, -0.28]}>
                <boxGeometry args={[1.4, 0.7, 2.5]} />
                <meshStandardMaterial color="#1f6343" roughness={0.8} />
              </mesh>
            </React.Fragment>
          );
        })}

        {/* FLAT TOWN DECK SURFACE ON TOP OF SHELL (y = 3.20) */}
        <mesh position={[0, 3.16, 0]} receiveShadow>
          <boxGeometry args={[13.8, 0.16, 33.5]} />
          <meshStandardMaterial color={biome.isSnow ? "#e8f2fc" : "#4ea855"} roughness={0.88} />
        </mesh>

        {/* Central Cobblestone Main Street running the full length of the shell */}
        <mesh position={[0, 3.26, 0]} receiveShadow>
          <boxGeometry args={[4.4, 0.06, 31.5]} />
          <meshStandardMaterial color={biome.isSnow ? "#cbd8e6" : "#8b95a5"} roughness={0.9} />
        </mesh>

        {/* Wooden Safety Railings along left & right cliff edges of the shell */}
        {[-6.7, 6.7].map((rx, ri) => (
          <group key={ri} position={[rx, 3.24, 0]}>
            <mesh position={[0, 0.65, 0]}>
              <boxGeometry args={[0.14, 0.12, 32.5]} />
              <meshStandardMaterial color="#7a5130" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0.34, 0]}>
              <boxGeometry args={[0.12, 0.10, 32.5]} />
              <meshStandardMaterial color="#7a5130" roughness={0.85} />
            </mesh>
            {Array.from({ length: 15 }, (_, pi) => (
              <mesh key={pi} position={[0, 0.42, -15.5 + pi * 2.2]}>
                <boxGeometry args={[0.16, 0.85, 0.16]} />
                <meshStandardMaterial color="#5c3b20" roughness={0.88} />
              </mesh>
            ))}
          </group>
        ))}

        {/* 11 DETAILED PASTEL TOWN HOUSES LINING THE SHELL ROAD */}
        {houses.map((h, i) => {
          const rotY = h.side < 0 ? Math.PI / 2 : -Math.PI / 2; // local +Z faces central street!
          return (
            <group key={i} position={[h.x, 3.24, h.z]} rotation={[0, rotY, 0]}>
              {/* House Body */}
              <mesh position={[0, h.h / 2, 0]} castShadow receiveShadow>
                <boxGeometry args={[h.d, h.h, h.w]} />
                <meshStandardMaterial color={h.wall} roughness={0.78} />
              </mesh>
              {/* Gable Roof */}
              <mesh position={[0, h.h + 0.65, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
                <coneGeometry args={[2.25, 1.35, 4]} />
                <meshStandardMaterial color={biome.isSnow ? "#e2eefb" : h.roof} roughness={0.82} />
              </mesh>
              {/* Framed Wooden Door + Silver Knob facing street (+Z) */}
              <mesh position={[0.45, 0.68, h.w / 2 + 0.02]}>
                <boxGeometry args={[0.68, 1.32, 0.05]} />
                <meshStandardMaterial color="#4a2c16" roughness={0.85} />
              </mesh>
              <mesh position={[0.66, 0.66, h.w / 2 + 0.07]}>
                <sphereGeometry args={[0.055, 8, 8]} />
                <meshStandardMaterial color="#e5e7eb" metalness={0.6} roughness={0.3} />
              </mesh>
              {/* Framed Bright Window facing street (+Z) */}
              <mesh position={[-0.55, 1.15, h.w / 2 + 0.02]}>
                <boxGeometry args={[0.78, 0.68, 0.05]} />
                <meshStandardMaterial color="#3b2618" />
              </mesh>
              <mesh position={[-0.55, 1.15, h.w / 2 + 0.048]}>
                <boxGeometry args={[0.66, 0.56, 0.02]} />
                <meshStandardMaterial color="#fef3c7" emissive="#fcd34d" emissiveIntensity={0.45} />
              </mesh>
            </group>
          );
        })}

        {/* HERO'S OPEN BEDROOM SET (z = -14.8, visible clearly during 35.3 - 38.9s stillness scene!) */}
        <group position={[-5.0, 3.24, -14.8]}>
          {/* Floor & two back walls */}
          <mesh position={[0, 0.04, 0]}>
            <boxGeometry args={[3.4, 0.08, 3.2]} />
            <meshStandardMaterial color="#9c734c" roughness={0.85} />
          </mesh>
          <mesh position={[0, 1.3, -1.55]}>
            <boxGeometry args={[3.4, 2.6, 0.14]} />
            <meshStandardMaterial color="#e8dcc8" roughness={0.88} />
          </mesh>
          <mesh position={[-1.65, 1.3, 0]}>
            <boxGeometry args={[0.14, 2.6, 3.2]} />
            <meshStandardMaterial color="#dfd1ba" roughness={0.88} />
          </mesh>
          {/* Open Window looking out at frozen clouds */}
          <mesh position={[-0.2, 1.55, -1.46]}>
            <boxGeometry args={[1.35, 1.05, 0.08]} />
            <meshStandardMaterial color="#4a311c" />
          </mesh>
          <mesh position={[-0.2, 1.55, -1.41]}>
            <boxGeometry args={[1.18, 0.88, 0.04]} />
            <meshStandardMaterial color="#9ec5e6" emissive="#7fb3de" emissiveIntensity={0.35} />
          </mesh>
          {/* Bed */}
          <mesh position={[0.75, 0.35, -0.5]}>
            <boxGeometry args={[1.2, 0.5, 1.9]} />
            <meshStandardMaterial color="#3b82f6" roughness={0.8} />
          </mesh>
          {/* Nightstand + STILL GLASS OF WATER */}
          <mesh position={[-0.65, 0.45, -0.5]}>
            <boxGeometry args={[0.72, 0.88, 0.65]} />
            <meshStandardMaterial color="#6e4726" roughness={0.8} />
          </mesh>
          <mesh position={[-0.65, 1.04, -0.5]}>
            <cylinderGeometry args={[0.11, 0.09, 0.30, 12]} />
            <meshStandardMaterial color="#bae6fd" transparent opacity={0.85} roughness={0.12} />
          </mesh>
          {/* Ceiling hanging lamp (100% STILL because turtle stopped!) */}
          <mesh position={[-0.1, 2.25, -0.3]}>
            <cylinderGeometry args={[0.02, 0.02, 0.65, 6]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          <mesh position={[-0.1, 1.90, -0.3]}>
            <sphereGeometry args={[0.16, 12, 12]} />
            <meshBasicMaterial color="#fef08a" />
          </mesh>
        </group>

        {/* NOFAL'S LAUNDRY LINE (Desert Hot -> Ice Storm Frozen Stiff Clothes! 5.9 - 13.0s) */}
        <group position={[2.6, 3.24, 1.5]}>
          {/* Two wooden clothesline poles */}
          {[-1.3, 1.3].map((px, i) => (
            <mesh key={i} position={[px, 1.05, 0]}>
              <cylinderGeometry args={[0.055, 0.065, 2.1, 8]} />
              <meshStandardMaterial color="#6b4423" />
            </mesh>
          ))}
          {/* Rope */}
          <mesh position={[0, 1.95, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.02, 0.02, 2.65, 6]} />
            <meshStandardMaterial color="#d6d3d1" />
          </mesh>
          {/* 3 Hanging Shirts — flutter softly in desert, FREEZE STIFF sideways like boards in ice storm! */}
          {[-0.75, 0, 0.75].map((cx, ci) => {
            const frozen = biome.isSnow;
            const sway = frozen ? 0.82 : Math.sin(t * 5.2 + ci) * 0.16;
            const shirtColor = frozen ? "#a5f3fc" : ["#ef4444", "#facc15", "#3b82f6"][ci];
            return (
              <group key={ci} position={[cx, 1.92, 0]} rotation={[sway, 0, 0]}>
                <mesh position={[0, -0.35, 0]}>
                  <boxGeometry args={[0.52, 0.64, frozen ? 0.09 : 0.05]} />
                  <meshStandardMaterial
                    color={shirtColor}
                    roughness={frozen ? 0.15 : 0.85}
                    metalness={frozen ? 0.25 : 0.0}
                  />
                </mesh>
                {/* Sleeves */}
                <mesh position={[0, -0.14, 0]}>
                  <boxGeometry args={[0.88, 0.22, frozen ? 0.08 : 0.05]} />
                  <meshStandardMaterial color={shirtColor} roughness={frozen ? 0.15 : 0.85} />
                </mesh>
              </group>
            );
          })}
        </group>

        {/* GIANT UNCANNY SCP-STYLE TURTLE HEAD & NECK (Front +Z = +20.5) */}
        <group position={[0, 1.3 + headLift * 0.4, 19.2]} rotation={[-headLift * 0.14, Math.sin(swimTime * 0.9) * 0.07, 0]}>
          {/* Pale eerie segmented neck */}
          <mesh position={[0, 0.1, 1.2]} rotation={[Math.PI / 2 - 0.12, 0, 0]} castShadow>
            <cylinderGeometry args={[1.55, 2.05, 5.2, 14]} />
            <meshStandardMaterial color="#7d9478" roughness={0.78} />
          </mesh>
          {/* Creepy SCP Giant Turtle Head facing +Z */}
          <group position={[0, 0.85 + headLift * 0.25, 4.4]} rotation={[jawOpen * 0.22, 0, 0]}>
            <mesh position={[0, 0.35, 0.2]} rotation={[0, -Math.PI / 2, 0]} scale={[1.22, 1.12, 1.32]} castShadow>
              <sphereGeometry args={[2.35, 24, 20]} />
              <meshStandardMaterial map={scpTurtleTex} roughness={0.62} />
            </mesh>

            {/* COLOSSAL SOUND SHOCKWAVE RINGS DURING ROAR (71.0 - 76.8s)! */}
            {roarActive &&
              [0, 1, 2].map((ri) => {
                const p = (roarPhase * 3.2 + ri * 0.33) % 1;
                const sc = 1.5 + p * 22;
                return (
                  <mesh key={ri} position={[0, 0.1, 3.2 + p * 10]} scale={[sc, sc, 1]}>
                    <ringGeometry args={[0.78, 0.96, 36]} />
                    <meshBasicMaterial
                      color={ri % 2 === 0 ? "#38f5ff" : "#fde047"}
                      transparent
                      opacity={(1 - p) * 0.85}
                      side={THREE.DoubleSide}
                    />
                  </mesh>
                );
              })}
          </group>
        </group>

        {/* 4 GIANT SWIMMING FLIPPERS / LEGS */}
        {[
          { x: -8.6, z: 12.2, s: -1, front: true },
          { x: 8.6, z: 12.2, s: 1, front: true },
          { x: -8.0, z: -11.5, s: -1, front: false },
          { x: 8.0, z: -11.5, s: 1, front: false },
        ].map((f, i) => {
          const rotY = f.s * (0.25 + paddle * (f.front ? 0.38 : -0.25));
          const rotZ = f.s * (0.18 + Math.cos(swimTime * 2.1) * 0.14);
          return (
            <group key={i} position={[f.x, 0.6, f.z]} rotation={[0, rotY, rotZ]}>
              <mesh position={[f.s * 3.2, -0.3, 0]} scale={[3.8, 0.65, 1.85]} castShadow>
                <sphereGeometry args={[1, 14, 10]} />
                <meshStandardMaterial color="#5e9654" roughness={0.78} />
              </mesh>
            </group>
          );
        })}

        {/* GIANT RUSTED SHIP ANCHOR + MASSIVE CHAIN TANGLED ON FRONT RIGHT FLIPPER (47.0 - 73.0s) */}
        {showAnchor && (
          <group position={[7.4, 0.4 + anchorDropY, 13.8]} rotation={[0.18, -0.4, anchorSnapped ? 0.5 : -0.22]}>
            {/* Anchor Central Iron Shaft (larger than a house!) */}
            <mesh position={[0, -0.6, 0]} castShadow>
              <cylinderGeometry args={[0.42, 0.52, 6.8, 10]} />
              <meshStandardMaterial color="#5c3525" roughness={0.85} metalness={0.45} />
            </mesh>
            {/* Crossbar */}
            <mesh position={[0, 1.9, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.32, 0.32, 3.6, 10]} />
              <meshStandardMaterial color="#4a2b1d" roughness={0.82} metalness={0.5} />
            </mesh>
            {/* Curved Flukes (Bottom Hooks) */}
            {[-1, 1].map((side, si) => (
              <group key={si} position={[side * 1.4, -3.1, 0]} rotation={[0, 0, side * 0.55]}>
                <mesh>
                  <boxGeometry args={[2.8, 0.65, 0.65]} />
                  <meshStandardMaterial color="#543020" roughness={0.82} metalness={0.5} />
                </mesh>
                <mesh position={[side * 1.35, 0.45, 0]} rotation={[0, 0, -side * 0.6]}>
                  <coneGeometry args={[0.58, 1.5, 4]} />
                  <meshStandardMaterial color="#6e3e28" roughness={0.78} metalness={0.55} />
                </mesh>
              </group>
            ))}
            {/* Massive Top Ring */}
            <mesh position={[0, 3.1, 0]}>
              <torusGeometry args={[0.78, 0.22, 10, 20]} />
              <meshStandardMaterial color="#633a27" roughness={0.8} metalness={0.55} />
            </mesh>
            {/* Giant Chain Links stretching cleanly along the deck rim toward the trucks */}
            {!anchorSnapped &&
              Array.from({ length: 7 }, (_, li) => (
                <mesh
                  key={li}
                  position={[-li * 0.68, 2.95 + li * 0.04, -li * 0.22]}
                  rotation={[0.25, 0.4, li % 2 === 0 ? 0.15 : 1.45]}
                >
                  <torusGeometry args={[0.38, 0.11, 8, 14]} />
                  <meshStandardMaterial color="#475569" roughness={0.62} metalness={0.68} />
                </mesh>
              ))}
          </group>
        )}

        {/* GOLDEN SPARK BURST WHEN ANCHOR CHAIN SNAPS (68.4 - 69.8s) */}
        {t >= 68.4 && t <= 69.8 && (
          <group position={[5.6, 3.6, 12.8]}>
            {Array.from({ length: 14 }, (_, si) => {
              const dt = t - 68.4;
              const ang = (si / 14) * Math.PI * 2;
              return (
                <mesh
                  key={si}
                  position={[Math.cos(ang) * dt * 5.2, Math.sin(ang) * dt * 4.2 + 0.6, Math.cos(ang * 2) * dt * 3.5]}
                >
                  <sphereGeometry args={[0.16 * (1 - dt / 1.4), 6, 6]} />
                  <meshBasicMaterial color={si % 2 === 0 ? "#fde047" : "#fb923c"} />
                </mesh>
              );
            })}
          </group>
        )}

        {/* FLEET OF 9 COLORFUL TRUCKS & CRANES PULLING THE GIANT CHAIN (56.5 - 77.2s) */}
        {showTrucks &&
          [
            [-1.8, 12.8, "#ef4444"],
            [0.2, 13.0, "#eab308"],
            [2.1, 12.6, "#2563eb"],
            [-2.2, 10.6, "#16a34a"],
            [0.0, 10.8, "#f97316"],
            [2.0, 10.5, "#dc2626"],
            [-1.5, 8.6, "#0284c7"],
            [0.6, 8.7, "#ca8a04"],
            [2.4, 8.5, "#7c3aed"],
          ].map(([tx, tz, col], ti) => {
            const x = tx as number;
            const z = tz as number;
            // Exact vector from truck rear to anchor chain hub [5.8, 3.65, 13.2]
            const dx = 5.8 - x;
            const dz = 13.2 - z;
            const cableLen = Math.hypot(dx, dz);
            const cableYaw = Math.atan2(dx, dz);
            return (
              <React.Fragment key={ti}>
                <group
                  position={[x, 3.3 + Math.abs(truckShake), z + truckShake * (ti % 2 === 0 ? 1 : -1)]}
                  rotation={[0, -0.42, 0]}
                >
                  {/* Truck Chassis */}
                  <mesh position={[0, 0.42, 0]} castShadow>
                    <boxGeometry args={[1.05, 0.55, 1.75]} />
                    <meshStandardMaterial color={col as string} roughness={0.5} />
                  </mesh>
                  {/* Truck Cab */}
                  <mesh position={[0, 0.88, -0.35]} castShadow>
                    <boxGeometry args={[0.92, 0.52, 0.78]} />
                    <meshStandardMaterial color={col as string} roughness={0.45} />
                  </mesh>
                  {/* Windshield */}
                  <mesh position={[0, 0.92, -0.75]}>
                    <boxGeometry args={[0.78, 0.34, 0.04]} />
                    <meshStandardMaterial color="#bae6fd" roughness={0.15} metalness={0.4} />
                  </mesh>
                  {/* 4 Black Wheels */}
                  {[
                    [-0.54, 0.22, -0.52],
                    [0.54, 0.22, -0.52],
                    [-0.54, 0.22, 0.52],
                    [0.54, 0.22, 0.52],
                  ].map(([wx, wy, wz], wi) => (
                    <mesh key={wi} position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]}>
                      <cylinderGeometry args={[0.24, 0.24, 0.18, 10]} />
                      <meshStandardMaterial color="#111827" roughness={0.9} />
                    </mesh>
                  ))}
                </group>
                {/* Exact taut pull cable from each truck straight to the giant anchor chain hub! */}
                {!anchorSnapped && (
                  <mesh position={[x + dx * 0.5, 3.68, z + dz * 0.5]} rotation={[Math.PI / 2, 0, -cableYaw]}>
                    <cylinderGeometry args={[0.032, 0.032, cableLen, 6]} />
                    <meshStandardMaterial color="#1f2937" />
                  </mesh>
                )}
              </React.Fragment>
            );
          })}
      </group>

      {/* SNOW PARTICLES DURING NOFAL'S ICE STORM (10.2 - 13.0s) */}
      {biome.isSnow &&
        snowflakes.map((sf, i) => {
          const yFall = 9.5 - (((t - 10.2) * sf.spd + sf.y0) % 6.5);
          return (
            <mesh key={i} position={[sf.x + Math.sin(t * 4 + i) * 0.25, yFall, sf.z]}>
              <sphereGeometry args={[0.08, 6, 6]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          );
        })}

      {/* ==================== COLOSSAL MOTHER TURTLE SCALE TWIST (77.0 - 99.5s) ==================== */}
      {showMother && (
        <group position={[-8, -10.5, motherZ]} rotation={[0, Math.PI * 0.94, 0]}>
          {/* ENORMOUS MOTHER SHELL (10x wider than the entire town!) */}
          <mesh position={[0, 14, 0]} scale={[48, 22, 62]}>
            <sphereGeometry args={[1, 24, 18]} />
            <meshStandardMaterial color="#1f6b4b" roughness={0.82} />
          </mesh>
          {/* Mountain-sized shell ridges & ancient forest crown on Mother Turtle's back */}
          {[-22, 0, 22].map((mx, mi) => (
            <mesh key={mi} position={[mx, 33 - Math.abs(mx) * 0.2, -6 + mi * 7]}>
              <coneGeometry args={[12, 15, 6]} />
              <meshStandardMaterial color="#2f855a" roughness={0.88} />
            </mesh>
          ))}
          {/* COLOSSAL UNCANNY SCP MOTHER TURTLE HEAD towering over the horizon facing our tiny baby turtle! */}
          <group position={[0, 15, 62]} rotation={[0.06, -0.14, 0]}>
            <mesh position={[0, -2, -8]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[10, 13, 22, 16]} />
              <meshStandardMaterial color="#6b8267" roughness={0.8} />
            </mesh>
            <mesh position={[0, 2, 8]} rotation={[0, -Math.PI / 2, 0]} scale={[1.2, 1.1, 1.3]}>
              <sphereGeometry args={[15.2, 26, 22]} />
              <meshStandardMaterial map={scpMotherTex} roughness={0.62} />
            </mesh>
          </group>
          {/* Massive Mother Flippers */}
          {[-48, 48].map((fx, fi) => (
            <mesh key={fi} position={[fx, 2, 20]} scale={[22, 4.2, 12]} rotation={[0, fi === 0 ? 0.35 : -0.35, 0]}>
              <sphereGeometry args={[1, 14, 10]} />
              <meshStandardMaterial color="#4e8546" roughness={0.82} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};
