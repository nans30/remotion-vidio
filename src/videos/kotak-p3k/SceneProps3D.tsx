import React, { useMemo } from "react";
import * as THREE from "three";
import { clamp, easeIO, FPS, getBoxZ, lerp } from "./story";

function makeClock0130Texture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#08090d";
  ctx.fillRect(0, 0, 256, 128);
  ctx.font = "900 74px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "#ff2b3a";
  ctx.shadowBlur = 16;
  ctx.fillStyle = "#ff4552";
  ctx.fillText("01:30", 128, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeRoomNumTexture(num: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 64;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#1b202b";
  ctx.fillRect(0, 0, 128, 64);
  ctx.strokeStyle = "#64748b";
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 120, 56);
  ctx.fillStyle = "#e2e8f0";
  ctx.font = "900 36px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(num, 64, 34);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCreepyFloorTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 1024;
  const ctx = c.getContext("2d")!;

  // Base cold damp concrete-ceramic corridor tile color (light enough for creepy dark shadow contrast!)
  ctx.fillStyle = "#374254";
  ctx.fillRect(0, 0, 512, 1024);

  // Subtle tile-by-tile grime & damp discoloration
  const cols = 4;
  const rows = 12;
  const tw = 512 / cols;
  const th = 1024 / rows;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const seed = (r * 31 + col * 17) % 13;
      const shade = 48 + seed * 1.8;
      ctx.fillStyle = `rgb(${shade}, ${shade + 8}, ${shade + 18})`;
      ctx.fillRect(col * tw + 2, r * th + 2, tw - 4, th - 4);

      // Damp mold / water-stain blotches along wall edges (col 0 and col 3)
      if (col === 0 || col === cols - 1 || seed % 4 === 0) {
        const gx = col * tw + (col === 0 ? 18 : col === cols - 1 ? tw - 18 : tw * 0.5);
        const gy = r * th + th * 0.5;
        const grad = ctx.createRadialGradient(gx, gy, 4, gx, gy, tw * 0.7);
        grad.addColorStop(0, "rgba(7, 10, 14, 0.58)");
        grad.addColorStop(0.6, "rgba(12, 17, 22, 0.28)");
        grad.addColorStop(1, "rgba(12, 17, 22, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(col * tw, r * th, tw, th);
      }

      // Hairline cracks on selected tiles
      if ((r + col * 3) % 5 === 0) {
        ctx.strokeStyle = "rgba(6, 8, 12, 0.72)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        const sx = col * tw + 14 + (seed * 7) % 60;
        const sy = r * th + 10;
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + 18, sy + 24);
        ctx.lineTo(sx + 9, sy + 48);
        ctx.lineTo(sx + 28, sy + th - 12);
        ctx.stroke();
      }
    }
  }

  // Heavy dark wet grout lines
  ctx.strokeStyle = "#090c12";
  ctx.lineWidth = 4;
  for (let col = 0; col <= cols; col++) {
    ctx.beginPath();
    ctx.moveTo(col * tw, 0);
    ctx.lineTo(col * tw, 1024);
    ctx.stroke();
  }
  for (let r = 0; r <= rows; r++) {
    ctx.beginPath();
    ctx.moveTo(0, r * th);
    ctx.lineTo(512, r * th);
    ctx.stroke();
  }

  // Dark moisture grime hugging left & right baseboards
  const leftGrime = ctx.createLinearGradient(0, 0, 110, 0);
  leftGrime.addColorStop(0, "rgba(4, 6, 10, 0.85)");
  leftGrime.addColorStop(1, "rgba(4, 6, 10, 0)");
  ctx.fillStyle = leftGrime;
  ctx.fillRect(0, 0, 110, 1024);

  const rightGrime = ctx.createLinearGradient(512, 0, 402, 0);
  rightGrime.addColorStop(0, "rgba(4, 6, 10, 0.85)");
  rightGrime.addColorStop(1, "rgba(4, 6, 10, 0)");
  ctx.fillStyle = rightGrime;
  ctx.fillRect(402, 0, 110, 1024);

  // Subtle dark scratch/drag marks down the center aisle
  ctx.strokeStyle = "rgba(8, 10, 14, 0.45)";
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 6; i++) {
    const x = 225 + i * 11;
    ctx.beginPath();
    ctx.moveTo(x, 260 + i * 35);
    ctx.quadraticCurveTo(x + (i % 2 === 0 ? 7 : -6), 540, x - 4, 810 - i * 20);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function makeCreepyShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 768;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 512, 768);

  // Soft eerie dark mist halo underneath the anomalous shadow
  ctx.save();
  ctx.filter = "blur(10px)";
  ctx.fillStyle = "rgba(2, 3, 6, 0.92)";

  // Hunched narrow skeletal torso + twisted spine
  ctx.beginPath();
  ctx.moveTo(256, 680);
  ctx.bezierCurveTo(185, 580, 175, 420, 210, 320);
  ctx.bezierCurveTo(230, 275, 290, 275, 308, 325);
  ctx.bezierCurveTo(340, 425, 325, 585, 256, 680);
  ctx.closePath();
  ctx.fill();

  // Unnaturally long crooked neck + gaunt elongated SCP skull tilted sideways
  ctx.beginPath();
  ctx.moveTo(235, 315);
  ctx.quadraticCurveTo(222, 260, 240, 220);
  ctx.lineTo(272, 226);
  ctx.quadraticCurveTo(286, 268, 278, 315);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.translate(256, 155);
  ctx.rotate(0.22);
  ctx.beginPath();
  ctx.ellipse(0, 0, 48, 82, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Left gaunt crooked arm + 5 spindly claw fingers stretching out
  ctx.lineWidth = 26;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = "rgba(2, 3, 6, 0.95)";
  ctx.beginPath();
  ctx.moveTo(212, 345);
  ctx.lineTo(132, 255);
  ctx.lineTo(106, 138);
  ctx.stroke();

  // 5 long skeletal claw fingers (left hand)
  ctx.lineWidth = 8;
  const leftFingers = [
    [-44, -95],
    [-22, -118],
    [4, -124],
    [28, -110],
    [46, -84],
  ];
  for (const [dx, dy] of leftFingers) {
    ctx.beginPath();
    ctx.moveTo(106, 138);
    ctx.quadraticCurveTo(106 + dx * 0.55, 138 + dy * 0.45, 106 + dx, 138 + dy);
    ctx.stroke();
  }

  // Right gaunt crooked arm + 5 elongated claw fingers reaching even further
  ctx.lineWidth = 26;
  ctx.beginPath();
  ctx.moveTo(304, 348);
  ctx.lineTo(392, 248);
  ctx.lineTo(416, 118);
  ctx.stroke();

  ctx.lineWidth = 8;
  const rightFingers = [
    [-42, -88],
    [-18, -116],
    [10, -128],
    [36, -112],
    [54, -82],
  ];
  for (const [dx, dy] of rightFingers) {
    ctx.beginPath();
    ctx.moveTo(416, 118);
    ctx.quadraticCurveTo(416 + dx * 0.55, 118 + dy * 0.45, 416 + dx, 118 + dy);
    ctx.stroke();
  }

  // Jagged shadowy tendrils creeping outward from the base
  ctx.lineWidth = 10;
  for (let i = 0; i < 6; i++) {
    const sx = 175 + i * 32;
    ctx.beginPath();
    ctx.moveTo(sx, 620);
    ctx.quadraticCurveTo(sx + (i % 2 === 0 ? -24 : 26), 690, sx + (i % 2 === 0 ? -38 : 34), 748);
    ctx.stroke();
  }
  ctx.restore();

  // Faint eerie pinpoint eye glints inside the tilted floor shadow head
  ctx.fillStyle = "rgba(210, 232, 255, 0.32)";
  ctx.beginPath();
  ctx.arc(248, 148, 4.5, 0, Math.PI * 2);
  ctx.arc(276, 155, 4.5, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const SceneProps3D: React.FC<{ frame: number }> = ({ frame }) => {
  const t = frame / FPS;
  const clockTex = useMemo(() => makeClock0130Texture(), []);
  const num04 = useMemo(() => makeRoomNumTexture("04"), []);
  const num05 = useMemo(() => makeRoomNumTexture("05"), []);
  const num06 = useMemo(() => makeRoomNumTexture("06"), []);
  const floorTex = useMemo(() => makeCreepyFloorTexture(), []);
  const shadowTex = useMemo(() => makeCreepyShadowTexture(), []);

  const boxZ = getBoxZ(t);

  // Subtle heartbeat scale throb on the P3K box (stops dead at 56.2s!)
  const beatRate = t < 29.4 ? 0.74 : t < 56.2 ? lerp(0.95, 1.85, clamp((t - 29.4) / 16.8)) : 0;
  const beatPulse = beatRate > 0 ? Math.pow(Math.max(0, Math.sin(t * Math.PI * 2 * beatRate)), 6) : 0;
  const boxScaleY = 1 + beatPulse * 0.045;

  // Lid knocking vibration from inside (33.8 - 39.4s) & slight eerie crack open at Zephlyn twist (58.0s+)
  const knockActive = t >= 33.8 && t <= 39.4;
  const knockLift = knockActive ? Math.abs(Math.sin(t * 22)) * 0.045 : 0;
  const twistCrack = t >= 58.0 ? easeIO(clamp((t - 58.0) / 1.1)) * 0.55 : 0;
  const lidAngle = knockLift + twistCrack;

  // Flickering corridor neon tube (40.0 - 67.5s)
  const neonOff = t >= 40.0 && t < 67.5 && Math.sin(frame * 2.9) > 0.35;

  // Weird elongated SCP clawed shadow on floor (most prominent 42.0 - 52.0s, subtle twitch!)
  const shadowOpacity = t >= 41.5 && t <= 53.0 ? 0.94 : 0.34;
  const shadowTwitch = t >= 42.5 && t <= 47.0 ? Math.sin(t * 11.5) * 0.035 : 0;

  return (
    <group>
      {/* ==================== NARROW KOS CORRIDOR SHELL ==================== */}
      {/* Grimy, cracked, damp-stained creepy tiled floor */}
      <mesh position={[0, 0, -1.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[3.6, 12.5]} />
        <meshStandardMaterial map={floorTex} roughness={0.62} metalness={0.08} />
      </mesh>
      {/* Dark glossy damp puddles along the corridor tiles */}
      {[
        { x: -0.62, z: -2.9, rx: 0.42, rz: 0.28, rot: 0.3 },
        { x: 0.54, z: -1.65, rx: 0.34, rz: 0.24, rot: -0.4 },
        { x: -0.25, z: -4.1, rx: 0.52, rz: 0.32, rot: 0.15 },
      ].map((p, i) => (
        <mesh key={`puddle-${i}`} position={[p.x, 0.003, p.z]} rotation={[-Math.PI / 2, 0, p.rot]} scale={[p.rx, p.rz, 1]}>
          <circleGeometry args={[1, 20]} />
          <meshStandardMaterial color="#070a10" roughness={0.12} metalness={0.35} transparent opacity={0.62} />
        </mesh>
      ))}

      {/* Ceiling */}
      <mesh position={[0, 3.4, -1.5]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.6, 12.5]} />
        <meshStandardMaterial color="#0e121b" roughness={0.95} />
      </mesh>
      {/* Left wall */}
      <mesh position={[-1.75, 1.7, -1.5]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[12.5, 3.5]} />
        <meshStandardMaterial color="#212836" roughness={0.9} />
      </mesh>
      {/* Right wall */}
      <mesh position={[1.75, 1.7, -1.5]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[12.5, 3.5]} />
        <meshStandardMaterial color="#1d2432" roughness={0.9} />
      </mesh>
      {/* Far dark corridor end wall */}
      <mesh position={[0, 1.7, -6.8]}>
        <planeGeometry args={[3.6, 3.5]} />
        <meshStandardMaterial color="#0a0d14" roughness={0.96} />
      </mesh>

      {/* Kos Room Doors along left & right walls */}
      {[
        { x: -1.7, z: -0.6, ry: Math.PI / 2, tex: num04 },
        { x: -1.7, z: -3.8, ry: Math.PI / 2, tex: num05 },
        { x: 1.7, z: -2.6, ry: -Math.PI / 2, tex: num06 },
      ].map((d, i) => (
        <group key={i} position={[d.x, 0, d.z]} rotation={[0, d.ry, 0]}>
          <mesh position={[0, 1.22, 0.03]} receiveShadow>
            <boxGeometry args={[1.05, 2.42, 0.06]} />
            <meshStandardMaterial color="#38281e" roughness={0.85} />
          </mesh>
          <mesh position={[0.38, 1.12, 0.08]}>
            <sphereGeometry args={[0.045, 10, 10]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.35} metalness={0.6} />
          </mesh>
          <mesh position={[0, 1.85, 0.07]}>
            <planeGeometry args={[0.26, 0.13]} />
            <meshBasicMaterial map={d.tex} />
          </mesh>
        </group>
      ))}

      {/* Glowing Red Digital Wall Clock "01:30" on left wall */}
      <group position={[-1.68, 2.05, -2.2]} rotation={[0, Math.PI / 2, 0]}>
        <mesh>
          <boxGeometry args={[0.52, 0.24, 0.08]} />
          <meshStandardMaterial color="#0f1219" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.045]}>
          <planeGeometry args={[0.46, 0.20]} />
          <meshBasicMaterial map={clockTex} />
        </mesh>
      </group>

      {/* Flickering Corridor Ceiling Fluorescent Neon Tube (front & distant corridor) */}
      {[-1.8, -4.8].map((nz, idx) => (
        <group key={`neon-${idx}`} position={[0, 3.30, nz]}>
          <mesh>
            <boxGeometry args={[0.16, 0.08, 1.55]} />
            <meshStandardMaterial color="#2a3242" roughness={0.7} />
          </mesh>
          <mesh position={[0, -0.05, 0]}>
            <boxGeometry args={[0.07, 0.04, 1.42]} />
            <meshBasicMaterial color={neonOff ? "#1a2536" : idx === 0 ? "#a3d8ff" : "#78b4e6"} />
          </mesh>
        </group>
      ))}

      {/* ==================== YOUTUBE-SAFE SUBTLE DARK CRIMSON DRAG STREAKS ON TILES ==================== */}
      {/* Thin, dark, understated smear behind the P3K box (no graphic gore/splatter!) */}
      <mesh position={[0.08, 0.004, -2.35]} rotation={[-Math.PI / 2, 0, 0.06]}>
        <planeGeometry args={[0.10, 0.42]} />
        <meshStandardMaterial color="#4a0a10" roughness={0.55} transparent opacity={0.72} />
      </mesh>
      <mesh position={[-0.14, 0.004, -2.55]} rotation={[-Math.PI / 2, 0, -0.18]}>
        <planeGeometry args={[0.06, 0.34]} />
        <meshStandardMaterial color="#3b080d" roughness={0.55} transparent opacity={0.62} />
      </mesh>
      {t >= 52.2 && (
        <mesh
          position={[0.05, 0.004, lerp(-1.85, -1.15, clamp((t - 52.2) / 3.4))]}
          rotation={[-Math.PI / 2, 0, -0.03]}
        >
          <planeGeometry args={[0.08, lerp(0.25, 1.25, clamp((t - 52.2) / 3.4))]} />
          <meshStandardMaterial color="#4a0a10" roughness={0.55} transparent opacity={0.68} />
        </mesh>
      )}

      {/* ==================== CREEPY SCP-LIKE NON-HUMAN ELONGATED SHADOW ON FLOOR (42.5-46.6s) ==================== */}
      <mesh
        position={[0.08, 0.006, -3.15]}
        rotation={[-Math.PI / 2, 0, -0.14 + shadowTwitch]}
        scale={[1.0, 1.0 + Math.sin(t * 2.2) * 0.03, 1]}
      >
        <planeGeometry args={[1.95, 2.85]} />
        <meshBasicMaterial map={shadowTex} transparent opacity={shadowOpacity} depthWrite={false} />
      </mesh>

      {/* ==================== HERO PROP: WHITE P3K FIRST-AID BOX ==================== */}
      <group position={[0, 0, boxZ]} scale={[1, boxScaleY, 1]}>
        {/* Lower box body (white plastic) */}
        <mesh position={[0, 0.09, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.54, 0.18, 0.36]} />
          <meshStandardMaterial color="#e6ebf2" roughness={0.38} />
        </mesh>
        {/* Dark hollow interior visible when lid cracks open at twist! */}
        <mesh position={[0, 0.175, 0]}>
          <boxGeometry args={[0.48, 0.04, 0.30]} />
          <meshBasicMaterial color="#050609" />
        </mesh>

        {/* Subtle dark crimson smudge on front-right latch corner (YouTube-safe!) */}
        <mesh position={[0.18, 0.15, 0.182]}>
          <planeGeometry args={[0.11, 0.055]} />
          <meshStandardMaterial color="#590c14" roughness={0.48} transparent opacity={0.82} />
        </mesh>
        <mesh position={[0.21, 0.09, 0.182]} rotation={[0, 0, -0.12]}>
          <planeGeometry args={[0.032, 0.09]} />
          <meshStandardMaterial color="#4a0910" roughness={0.5} transparent opacity={0.76} />
        </mesh>

        {/* Front Red Cross (+) emblem */}
        <mesh position={[0, 0.095, 0.182]}>
          <boxGeometry args={[0.12, 0.036, 0.008]} />
          <meshStandardMaterial color="#cc1f2b" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.095, 0.182]}>
          <boxGeometry args={[0.036, 0.12, 0.008]} />
          <meshStandardMaterial color="#cc1f2b" roughness={0.4} />
        </mesh>

        {/* Metal front clasps */}
        {[-0.17, 0.17].map((cx, i) => (
          <mesh key={i} position={[cx, 0.16, 0.186]}>
            <boxGeometry args={[0.05, 0.04, 0.015]} />
            <meshStandardMaterial color="#8f9bad" roughness={0.35} metalness={0.65} />
          </mesh>
        ))}

        {/* Hinged Top Lid (pivots from back edge z = -0.18, lifts on knocks & cracks open at twist!) */}
        <group position={[0, 0.18, -0.18]} rotation={[-lidAngle, 0, 0]}>
          <mesh position={[0, 0.03, 0.18]} castShadow receiveShadow>
            <boxGeometry args={[0.55, 0.06, 0.37]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.35} />
          </mesh>
          {/* Top Red Cross (+) emblem */}
          <mesh position={[0, 0.062, 0.18]}>
            <boxGeometry args={[0.18, 0.01, 0.055]} />
            <meshStandardMaterial color="#d61f2c" roughness={0.38} />
          </mesh>
          <mesh position={[0, 0.062, 0.18]}>
            <boxGeometry args={[0.055, 0.01, 0.18]} />
            <meshStandardMaterial color="#d61f2c" roughness={0.38} />
          </mesh>
          {/* Carry handle on front of lid */}
          <mesh position={[0, 0.03, 0.385]}>
            <boxGeometry args={[0.18, 0.025, 0.035]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.45} />
          </mesh>
          {/* Subtle crimson fingertip smudge on lid rim */}
          <mesh position={[0.18, 0.062, 0.31]} rotation={[-Math.PI / 2, 0, 0.25]}>
            <planeGeometry args={[0.085, 0.045]} />
            <meshStandardMaterial color="#590c14" roughness={0.48} transparent opacity={0.78} />
          </mesh>
        </group>
      </group>
    </group>
  );
};
