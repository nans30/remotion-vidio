import React, { useMemo } from "react";
import * as THREE from "three";
import { box, cyl, sphere } from "../../robmotion-engine/geo";
import { glow, plastic } from "../../robmotion-engine/mats";
import { clamp, easeIO, FPS, lerp } from "./story";

const matte = (color: string, r = 0.92) => plastic(color, r);
const emissive = (color: string, intensity = 1) => glow(color, intensity);

function makeClockTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#080b10";
  ctx.fillRect(0, 0, 256, 128);
  ctx.font = "900 76px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "#ff2438";
  ctx.shadowBlur = 18;
  ctx.fillStyle = "#ff3b4a";
  ctx.fillText("03:12", 128, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeMonitorScreenTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 192;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#091b12";
  ctx.fillRect(0, 0, 256, 192);
  // Green night-vision glow + crib silhouette
  const grad = ctx.createRadialGradient(128, 96, 10, 128, 96, 120);
  grad.addColorStop(0, "#245c3c");
  grad.addColorStop(1, "#06120b");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 192);
  // Crib bars
  ctx.fillStyle = "#113621";
  for (let i = 0; i < 9; i++) {
    ctx.fillRect(58 + i * 17, 102, 5, 62);
  }
  ctx.fillRect(52, 98, 152, 8);
  // Subtle dark figure silhouette behind crib
  ctx.fillStyle = "#040b07";
  ctx.beginPath();
  ctx.arc(128, 62, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(108, 78, 40, 48);
  // REC dot & label
  ctx.fillStyle = "#4ade80";
  ctx.font = "bold 14px monospace";
  ctx.fillText("● CAM-01  03:12", 14, 22);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const SceneProps3D: React.FC<{ frame: number }> = ({ frame }) => {
  const t = frame / FPS;
  const clockTex = useMemo(() => makeClockTexture(), []);
  const monTex = useMemo(() => makeMonitorScreenTexture(), []);

  // Bed right side becomes empty hollow dent at t >= 86.0s
  const larasGone = t >= 86.0;
  // Crib becomes completely empty at t >= 92.0s
  const bimaGone = t >= 92.0;
  // Bedroom door slowly creaks open starting at t >= 97.5s
  const doorOpenK = easeIO(clamp((t - 97.5) / 5.5));
  const doorAngle = lerp(0.06, 1.05, doorOpenK);

  const wallMat = matte("#171d2b", 0.92);
  const floorMat = matte("#1b1718", 0.88);
  const woodDark = plastic("#33231b", 0.72);
  const sheetMat = matte("#27344b", 0.94);
  const pillowMat = matte("#c8d0dc", 0.92);

  return (
    <group>
      {/* ==================== SET 1: MASTER BEDROOM (x = 0) ==================== */}
      <group position={[0, 0, 0]}>
        {/* Floor, ceiling, walls */}
        <mesh geometry={box(20, 0.3, 24)} material={floorMat} position={[0, -0.15, 4]} receiveShadow />
        <mesh geometry={box(20, 0.3, 24)} material={matte("#111622", 0.95)} position={[0, 10.5, 4]} />
        {/* Headboard wall (z = -3.8) */}
        <mesh geometry={box(20, 11, 0.4)} material={wallMat} position={[0, 5.2, -3.8]} receiveShadow />
        {/* Left & right side walls */}
        <mesh geometry={box(0.4, 11, 24)} material={matte("#141a28", 0.92)} position={[-9.2, 5.2, 4]} />
        <mesh geometry={box(0.4, 11, 24)} material={matte("#141a28", 0.92)} position={[9.2, 5.2, 4]} />

        {/* Moonlight window on left wall */}
        <group position={[-8.95, 5.8, 2.2]}>
          <mesh geometry={box(0.18, 4.4, 3.6)} material={woodDark} />
          <mesh geometry={box(0.12, 3.9, 3.1)} material={emissive("#3b5f94", 0.65)} position={[0.06, 0, 0]} />
          <mesh geometry={box(0.22, 4.0, 0.14)} material={woodDark} position={[0.08, 0, 0]} />
          <mesh geometry={box(0.22, 0.14, 3.2)} material={woodDark} position={[0.08, 0, 0]} />
        </group>

        {/* KING BED (centered at x = 0.1, z = 0.2) */}
        <group position={[0.1, 0, 0.2]}>
          {/* Headboard */}
          <mesh geometry={box(8.8, 4.4, 0.45, 0.08)} material={woodDark} position={[0, 2.4, -3.45]} castShadow />
          {/* Bed base */}
          <mesh geometry={box(8.6, 1.35, 7.2, 0.1)} material={woodDark} position={[0, 0.68, 0]} castShadow receiveShadow />
          {/* Mattress */}
          <mesh geometry={box(8.2, 0.85, 6.8, 0.18)} material={matte("#bfc8d6", 0.92)} position={[0, 1.65, 0]} receiveShadow />

          {/* Left pillow (Arya) & Right pillow (Laras) */}
          <mesh geometry={box(2.8, 0.55, 1.5, 0.18)} material={pillowMat} position={[-2.3, 2.25, -2.3]} castShadow />
          <mesh geometry={box(2.8, 0.55, 1.5, 0.18)} material={pillowMat} position={[2.3, 2.25, -2.3]} castShadow />

          {/* Left blanket (over Arya's legs) */}
          <mesh geometry={box(4.1, 0.55, 4.7, 0.2)} material={sheetMat} position={[-2.1, 2.28, 1.1]} receiveShadow />

          {/* Right blanket: lump when Laras is there, hollow depressed dent when she vanishes! */}
          {!larasGone ? (
            <mesh geometry={box(3.9, 0.85, 4.8, 0.24)} material={sheetMat} position={[2.2, 2.42, 0.95]} castShadow receiveShadow />
          ) : (
            <group position={[2.2, 2.08, 0.95]}>
              {/* Rumpled outer edges with sunken empty hollow in the middle */}
              <mesh geometry={box(0.95, 0.45, 4.6, 0.16)} material={sheetMat} position={[-1.4, 0.12, 0]} />
              <mesh geometry={box(0.95, 0.45, 4.6, 0.16)} material={sheetMat} position={[1.4, 0.12, 0]} />
              <mesh geometry={box(2.2, 0.14, 4.5, 0.08)} material={matte("#1b2538", 0.96)} position={[0, -0.02, 0]} />
              <mesh geometry={box(3.6, 0.42, 1.0, 0.16)} material={sheetMat} position={[0, 0.1, 1.9]} />
            </group>
          )}
        </group>

        {/* NIGHTSTAND ON LEFT (x = -5.6, z = 0.4) with Digital Clock 03:12 & Baby Monitor */}
        <group position={[-5.6, 0, 0.4]}>
          <mesh geometry={box(2.2, 2.35, 1.9, 0.08)} material={woodDark} position={[0, 1.18, 0]} castShadow receiveShadow />
          {/* Drawer handle */}
          <mesh geometry={box(0.7, 0.08, 0.12)} material={plastic("#a8b0bc", 0.35)} position={[0, 1.65, 0.98]} />

          {/* Red Digital Alarm Clock 03:12 */}
          <group position={[-0.55, 2.62, 0.25]} rotation={[0, 0.28, 0]}>
            <mesh geometry={box(0.92, 0.48, 0.42, 0.05)} material={plastic("#13161d", 0.5)} />
            <mesh position={[0, 0.02, 0.215]}>
              <planeGeometry args={[0.8, 0.36]} />
              <meshBasicMaterial map={clockTex} />
            </mesh>
          </group>

          {/* Glowing Green Baby Monitor Device */}
          <group position={[0.45, 2.86, 0.15]} rotation={[-0.12, 0.22, 0]}>
            <mesh geometry={box(1.15, 0.92, 0.22, 0.06)} material={plastic("#d6dce6", 0.45)} castShadow />
            {/* Antenna */}
            <mesh geometry={cyl(0.035, 0.045, 0.65, 10)} material={plastic("#c4ccd8", 0.5)} position={[0.46, 0.72, -0.02]} />
            {/* Glowing screen */}
            <mesh position={[0, 0.04, 0.115]}>
              <planeGeometry args={[0.96, 0.68]} />
              <meshBasicMaterial map={monTex} />
            </mesh>
            {/* Green LED indicator */}
            <mesh geometry={sphere(0.035, 8, 8)} material={emissive("#4ade80", 2.5)} position={[-0.42, -0.36, 0.12]} />
          </group>
        </group>

        {/* FRONT BEDROOM WALL WITH CREAKING DOOR (z = +11.2) */}
        <group position={[0, 0, 11.2]}>
          {/* Wall left & right of doorway */}
          <mesh geometry={box(8.1, 11, 0.45)} material={wallMat} position={[-5.95, 5.2, 0]} />
          <mesh geometry={box(8.1, 11, 0.45)} material={wallMat} position={[5.95, 5.2, 0]} />
          {/* Wall above doorway */}
          <mesh geometry={box(3.8, 3.6, 0.45)} material={wallMat} position={[0, 8.9, 0]} />
          {/* Door frame */}
          <mesh geometry={box(0.24, 7.2, 0.55)} material={woodDark} position={[-1.9, 3.6, 0]} />
          <mesh geometry={box(0.24, 7.2, 0.55)} material={woodDark} position={[1.9, 3.6, 0]} />
          <mesh geometry={box(4.05, 0.24, 0.55)} material={woodDark} position={[0, 7.15, 0]} />

          {/* Dark hallway void behind the door */}
          <mesh geometry={box(7, 9, 0.3)} material={matte("#020306", 1)} position={[0, 4.5, 4.5]} />

          {/* Hinged Door Leaf (pivots from left edge x = -1.78, swings outward into hallway) */}
          <group position={[-1.78, 0, 0]} rotation={[0, -doorAngle, 0]}>
            <mesh geometry={box(3.56, 7.05, 0.22, 0.04)} material={plastic("#2d1f18", 0.72)} position={[1.78, 3.53, 0]} castShadow />
            {/* Recessed door panels */}
            <mesh geometry={box(2.5, 2.5, 0.26)} material={matte("#231712", 0.85)} position={[1.78, 5.05, 0]} />
            <mesh geometry={box(2.5, 2.5, 0.26)} material={matte("#231712", 0.85)} position={[1.78, 1.95, 0]} />
            {/* Brass doorknob */}
            <mesh geometry={sphere(0.14, 12, 10)} material={plastic("#d4b46a", 0.32)} position={[3.18, 3.35, -0.2]} />
          </group>
        </group>
      </group>

      {/* ==================== SET 2: BIMA'S NURSERY (x = 40) ==================== */}
      <group position={[40, 0, 0]}>
        {/* Nursery floor, walls, ceiling */}
        <mesh geometry={box(16, 0.3, 18)} material={matte("#131d19", 0.92)} position={[0, -0.15, 1]} receiveShadow />
        <mesh geometry={box(16, 10, 0.4)} material={matte("#16231e", 0.94)} position={[0, 4.8, -5.2]} receiveShadow />
        <mesh geometry={box(0.4, 10, 18)} material={matte("#121e19", 0.94)} position={[-7.5, 4.8, 1]} />
        <mesh geometry={box(0.4, 10, 18)} material={matte("#121e19", 0.94)} position={[7.5, 4.8, 1]} />

        {/* Nursery Wall Shelf + Teddy Bear silhouette */}
        <group position={[-4.2, 4.8, -4.8]}>
          <mesh geometry={box(2.8, 0.16, 0.8)} material={woodDark} />
          <mesh geometry={sphere(0.36, 12, 10)} material={matte("#32453b", 0.9)} position={[-0.6, 0.44, 0]} />
          <mesh geometry={sphere(0.24, 12, 10)} material={matte("#32453b", 0.9)} position={[-0.6, 0.9, 0]} />
          <mesh geometry={box(0.65, 0.65, 0.65, 0.08)} material={matte("#2c3f36", 0.9)} position={[0.6, 0.4, 0]} />
        </group>

        {/* WOODEN BABY CRIB (centered at x = 0, z = -0.3) */}
        <group position={[0, 0, -0.3]}>
          {/* 4 corner posts */}
          {[
            [-2.2, -1.3],
            [2.2, -1.3],
            [-2.2, 1.3],
            [2.2, 1.3],
          ].map(([px, pz], i) => (
            <mesh key={i} geometry={box(0.22, 3.0, 0.22, 0.04)} material={plastic("#47584e", 0.72)} position={[px, 1.5, pz]} />
          ))}
          {/* Top & bottom rails */}
          <mesh geometry={box(4.6, 0.2, 0.22)} material={plastic("#47584e", 0.72)} position={[0, 2.88, 1.3]} />
          <mesh geometry={box(4.6, 0.2, 0.22)} material={plastic("#47584e", 0.72)} position={[0, 2.88, -1.3]} />
          <mesh geometry={box(0.22, 0.2, 2.8)} material={plastic("#47584e", 0.72)} position={[-2.2, 2.88, 0]} />
          <mesh geometry={box(0.22, 0.2, 2.8)} material={plastic("#47584e", 0.72)} position={[2.2, 2.88, 0]} />

          {/* Vertical crib slats (front & back) */}
          {[-1.65, -1.1, -0.55, 0, 0.55, 1.1, 1.65].map((sx, idx) => (
            <React.Fragment key={idx}>
              <mesh geometry={cyl(0.055, 0.055, 1.85, 8)} material={plastic("#4c5f54", 0.75)} position={[sx, 1.95, 1.3]} />
              <mesh geometry={cyl(0.055, 0.055, 1.85, 8)} material={plastic("#4c5f54", 0.75)} position={[sx, 1.95, -1.3]} />
            </React.Fragment>
          ))}

          {/* Crib mattress */}
          <mesh geometry={box(4.2, 0.55, 2.4, 0.1)} material={matte("#344a3f", 0.95)} position={[0, 1.05, 0]} receiveShadow />

          {/* Baby Bima bundled inside crib — VANISHES completely at t >= 92.0s! */}
          {!bimaGone && (
            <group position={[0.1, 1.48, 0.05]}>
              {/* Swaddle blanket */}
              <mesh geometry={box(1.55, 0.45, 0.9, 0.2)} material={matte("#587a6a", 0.92)} position={[0.2, 0, 0]} />
              {/* Tiny blocky baby head */}
              <mesh geometry={sphere(0.32, 12, 10)} material={plastic("#9eb5a8", 0.7)} position={[-0.7, 0.14, 0]} />
            </group>
          )}

          {/* Hanging nursery mobile high above crib (clear of the apparition's face!) */}
          <group position={[0, 6.1, 0]} rotation={[0, t * 0.35, 0]}>
            <mesh geometry={cyl(0.02, 0.02, 1.5, 6)} material={matte("#2d3d35", 0.9)} position={[0, 0.75, 0]} />
            <mesh geometry={box(1.8, 0.06, 0.06)} material={matte("#3d5247", 0.9)} />
            <mesh geometry={box(0.06, 0.06, 1.8)} material={matte("#3d5247", 0.9)} />
            {[-0.8, 0.8].map((mx, i) => (
              <mesh key={i} geometry={sphere(0.14, 10, 8)} material={matte("#638574", 0.85)} position={[mx, -0.35, 0]} />
            ))}
          </group>
        </group>
      </group>
    </group>
  );
};
