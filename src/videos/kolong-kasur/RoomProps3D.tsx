import React, { useMemo } from "react";
import * as THREE from "three";
import { clamp, easeIO, FPS, lerp } from "./story";

function makeDigitalClockTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#08060a";
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = "#ff2438";
  ctx.font = "bold 76px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "#ff1e34";
  ctx.shadowBlur = 18;
  ctx.fillText("03:12", 128, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

export const RoomProps3D: React.FC<{ frame: number }> = ({ frame }) => {
  const t = frame / FPS;
  const clockTex = useMemo(() => makeDigitalClockTexture(), []);

  // Spare pillow animation:
  // 0 - 16.2s: sitting on the right-middle edge of bed
  // 16.2 - 17.8s: falls softly off the bed onto the ceramic floor!
  // 17.8 - 45.2s: rests damp on floor near dark under-bed gap
  // 45.2 - 50.8s: gets PUSHED UP toward the bed edge by the cold SCP hand!
  let pillowPos: [number, number, number] = [0.58, 0.96, 0.08];
  let pillowRot: [number, number, number] = [0.05, 0.25, 0.08];

  if (t >= 16.2 && t < 17.8) {
    const k = easeIO(clamp((t - 16.2) / 1.6));
    pillowPos = [lerp(0.58, 0.88, k), lerp(0.96, 0.14, k * k), lerp(0.08, 0.14, k)];
    pillowRot = [lerp(0.05, 0.35, k), 0.25, lerp(0.08, 0.65, k)];
  } else if (t >= 17.8 && t < 45.2) {
    pillowPos = [0.88, 0.14, 0.14];
    pillowRot = [0.12, 0.35, 0.1];
  } else if (t >= 45.2) {
    const k = easeIO(clamp((t - 45.2) / 4.2));
    pillowPos = [lerp(0.88, 0.72, k), lerp(0.14, 0.82, k), lerp(0.14, 0.10, k)];
    pillowRot = [lerp(0.12, -0.25, k), 0.35, lerp(0.1, -0.35, k)];
  }

  // Mattress left-side depression when heavy entity rolls over at 65.2s!
  const leftWeight = t >= 65.2 ? easeIO(clamp((t - 65.2) / 2.2)) * 0.08 : 0;

  return (
    <group>
      {/* DARK CERAMIC FLOOR */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial color="#1b2029" roughness={0.42} metalness={0.12} />
      </mesh>
      {/* Subtle ceramic tile grout lines */}
      {[-2, -1, 0, 1, 2].map((g, i) => (
        <React.Fragment key={i}>
          <mesh position={[g * 0.8, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.015, 7]} />
            <meshBasicMaterial color="#0e1117" />
          </mesh>
          <mesh position={[0, 0.003, g * 0.8]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[7, 0.015]} />
            <meshBasicMaterial color="#0e1117" />
          </mesh>
        </React.Fragment>
      ))}

      {/* BACK WALL (-Z = -1.6) & LEFT WALL (-X = -1.8) */}
      <mesh position={[0, 2.2, -1.65]} receiveShadow>
        <boxGeometry args={[8, 4.4, 0.15]} />
        <meshStandardMaterial color="#1f2430" roughness={0.92} />
      </mesh>
      <mesh position={[-1.85, 2.2, 0.5]} receiveShadow>
        <boxGeometry args={[0.15, 4.4, 8]} />
        <meshStandardMaterial color="#1b202b" roughness={0.92} />
      </mesh>

      {/* WINDOW WITH PARTIALLY OPEN CURTAINS + STREETLIGHT SLIVER ON BACK WALL */}
      <group position={[-0.75, 1.95, -1.56]}>
        <mesh>
          <boxGeometry args={[1.35, 1.45, 0.06]} />
          <meshStandardMaterial color="#11151d" />
        </mesh>
        {/* Faint eerie streetlamp glow coming through the narrow curtain gap */}
        <mesh position={[0, 0, 0.035]}>
          <planeGeometry args={[0.24, 1.32]} />
          <meshBasicMaterial color="#6e8bb5" />
        </mesh>
        {/* Left & right heavy dark curtains */}
        <mesh position={[-0.38, 0, 0.06]}>
          <boxGeometry args={[0.56, 1.52, 0.06]} />
          <meshStandardMaterial color="#161a24" roughness={0.95} />
        </mesh>
        <mesh position={[0.38, 0, 0.06]}>
          <boxGeometry args={[0.56, 1.52, 0.06]} />
          <meshStandardMaterial color="#161a24" roughness={0.95} />
        </mesh>
      </group>

      {/* ==================== ELEVATED WOODEN KOS BED (CLEAR DARK UNDER-BED GAP y = 0.0 - 0.52!) ==================== */}
      <group position={[-0.15, 0, -0.25]}>
        {/* 4 Sturdy Wooden Bed Legs creating clear 52cm dark gap underneath */}
        {[
          [-0.78, 0.26, -1.02],
          [0.78, 0.26, -1.02],
          [-0.78, 0.26, 1.02],
          [0.78, 0.26, 1.02],
        ].map(([lx, ly, lz], i) => (
          <mesh key={i} position={[lx, ly, lz]} castShadow>
            <boxGeometry args={[0.12, 0.52, 0.12]} />
            <meshStandardMaterial color="#3b2618" roughness={0.85} />
          </mesh>
        ))}

        {/* Wooden Bed Frame Base (y = 0.54) */}
        <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.72, 0.12, 2.22]} />
          <meshStandardMaterial color="#4a301e" roughness={0.82} />
        </mesh>
        {/* Tall Wooden Headboard against back wall */}
        <mesh position={[0, 1.08, -1.08]} castShadow>
          <boxGeometry args={[1.74, 1.05, 0.10]} />
          <meshStandardMaterial color="#3d2718" roughness={0.85} />
        </mesh>

        {/* Mattress (dark slate-blue fitted sheet, dips slightly on left side at 65.2s!) */}
        <mesh position={[0, 0.76 - leftWeight * 0.4, 0]} rotation={[0, 0, leftWeight * 0.45]} castShadow receiveShadow>
          <boxGeometry args={[1.64, 0.28, 2.12]} />
          <meshStandardMaterial color="#2a3548" roughness={0.88} />
        </mesh>

        {/* Blanket folded over lower half of bed */}
        <mesh position={[0.02, 0.91 - leftWeight * 0.3, 0.35]} rotation={[0, 0, leftWeight * 0.35]} receiveShadow>
          <boxGeometry args={[1.68, 0.10, 1.38]} />
          <meshStandardMaterial color="#3b4963" roughness={0.92} />
        </mesh>

        {/* Hero's Main Pillow (right side of headboard) */}
        <mesh position={[0.36, 0.96, -0.78]} scale={[1.0, 0.45, 0.72]} castShadow>
          <sphereGeometry args={[0.32, 14, 10]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.88} />
        </mesh>

        {/* Left Pillow (where the hidden twist entity lies!) */}
        <mesh position={[-0.38, 0.95 - leftWeight, -0.78]} scale={[1.0, 0.45, 0.72]} castShadow>
          <sphereGeometry args={[0.32, 14, 10]} />
          <meshStandardMaterial color="#b8c4d4" roughness={0.88} />
        </mesh>

        {/* Dark shadow void box deep under the bed */}
        <mesh position={[0, 0.25, -0.15]}>
          <boxGeometry args={[1.45, 0.48, 1.85]} />
          <meshBasicMaterial color="#030407" />
        </mesh>
      </group>

      {/* SPARE PILLOW THAT FALLS OFF & GETS PUSHED BACK UP BY COLD SCP HAND */}
      <group position={pillowPos} rotation={pillowRot}>
        <mesh scale={[1.0, 0.44, 0.72]} castShadow receiveShadow>
          <sphereGeometry args={[0.30, 16, 12]} />
          <meshStandardMaterial color={t >= 30.0 ? "#9fb0c4" : "#cfd8e3"} roughness={t >= 30.0 ? 0.35 : 0.84} />
        </mesh>
      </group>

      {/* NIGHTSTAND WITH GLOWING RED 03:12 DIGITAL CLOCK (on right-back side of bed) */}
      <group position={[1.18, 0, -1.18]}>
        <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.62, 0.72, 0.52]} />
          <meshStandardMaterial color="#382518" roughness={0.86} />
        </mesh>
        {/* Digital Alarm Clock */}
        <mesh position={[0, 0.79, 0.05]} rotation={[0, -0.35, 0]}>
          <boxGeometry args={[0.28, 0.14, 0.12]} />
          <meshStandardMaterial color="#11131a" roughness={0.5} />
        </mesh>
        <mesh position={[0.02, 0.79, 0.112]} rotation={[0, -0.35, 0]}>
          <planeGeometry args={[0.24, 0.11]} />
          <meshBasicMaterial map={clockTex} />
        </mesh>
        <pointLight position={[0.05, 0.85, 0.25]} color="#ff2438" intensity={1.1} distance={2.2} decay={2} />
      </group>
    </group>
  );
};
