import React, { useMemo } from "react";
import * as THREE from "three";
import { clamp, easeIO, FPS, lerp } from "./story";

function makeClock0200Texture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#08090d";
  ctx.fillRect(0, 0, 256, 128);
  ctx.font = "900 76px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "#ff2b3a";
  ctx.shadowBlur = 16;
  ctx.fillStyle = "#ff4552";
  ctx.fillText("02:00", 128, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const SceneProps3D: React.FC<{ frame: number }> = ({ frame }) => {
  const t = frame / FPS;
  const clockTex = useMemo(() => makeClock0200Texture(), []);

  // Door starts cracked at 0.50 rad (clear dark gap for early glimpse!), creaks wider to 0.92 rad at 13.4-16.8s, shudders on knocks at 45.45s!
  const openK = easeIO(clamp((t - 13.4) / 3.4));
  const knockJitter =
    t >= 45.40 && t <= 46.45 ? Math.sin((t - 45.40) * 48) * 0.058 * (1 - (t - 45.40) / 1.05) : 0;
  const doorAngle = lerp(0.50, 0.92, openK) + knockJitter;

  // Animated water drop falling inside the dark bathroom (19.0 - 25.5s)
  const dropCycle = ((t * 0.72) % 1);
  const dropY = lerp(1.22, 0.65, dropCycle * dropCycle);
  const showDrop = t >= 19.0 && t <= 25.5;

  return (
    <group>
      {/* ==================== KOS ROOM SHELL (Warm desk side -> Cold dark hallway) ==================== */}
      {/* Floor (cold tiled kos floor) */}
      <mesh position={[0, 0, -2.0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[9.5, 11.5]} />
        <meshStandardMaterial color="#181c26" roughness={0.85} />
      </mesh>
      {/* Ceiling */}
      <mesh position={[0, 3.6, -2.0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[9.5, 11.5]} />
        <meshStandardMaterial color="#0d1018" roughness={0.95} />
      </mesh>
      {/* Left wall */}
      <mesh position={[-3.3, 1.8, -2.0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[11.5, 3.8]} />
        <meshStandardMaterial color="#212533" roughness={0.92} />
      </mesh>
      {/* Right wall */}
      <mesh position={[3.1, 1.8, -2.0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[11.5, 3.8]} />
        <meshStandardMaterial color="#171d2b" roughness={0.92} />
      </mesh>

      {/* Back wall split around bathroom doorway (doorway centered at x = +1.75, z = -4.2) */}
      {/* Left section behind friend's bed */}
      <mesh position={[-1.05, 1.8, -4.2]} receiveShadow>
        <boxGeometry args={[4.5, 3.8, 0.18]} />
        <meshStandardMaterial color="#1c2130" roughness={0.92} />
      </mesh>
      {/* Right section */}
      <mesh position={[2.75, 1.8, -4.2]}>
        <boxGeometry args={[0.9, 3.8, 0.18]} />
        <meshStandardMaterial color="#151b28" roughness={0.92} />
      </mesh>
      {/* Wall above bathroom door */}
      <mesh position={[1.75, 3.1, -4.2]}>
        <boxGeometry args={[1.25, 1.2, 0.18]} />
        <meshStandardMaterial color="#151b28" roughness={0.92} />
      </mesh>

      {/* Subtle half-pillar framing the hallway without blocking the camera */}
      <mesh position={[-0.05, 1.8, -3.6]} castShadow receiveShadow>
        <boxGeometry args={[0.16, 3.6, 1.15]} />
        <meshStandardMaterial color="#1f2638" roughness={0.92} />
      </mesh>

      {/* ==================== STUDY DESK + WARM LAMP + LAPTOP (x = -1.65, z = -0.1) ==================== */}
      <group position={[-1.75, 0, -0.15]}>
        {/* Wooden desk */}
        <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.65, 0.08, 0.92]} />
          <meshStandardMaterial color="#4a3324" roughness={0.78} />
        </mesh>
        {[
          [-0.72, -0.38],
          [0.72, -0.38],
          [-0.72, 0.38],
          [0.72, 0.38],
        ].map(([lx, lz], i) => (
          <mesh key={i} position={[lx, 0.38, lz]} castShadow>
            <boxGeometry args={[0.07, 0.76, 0.07]} />
            <meshStandardMaterial color="#332218" roughness={0.85} />
          </mesh>
        ))}

        {/* Open Laptop glowing softly on desk */}
        <group position={[0.15, 0.83, -0.06]} rotation={[0, 0.15, 0]}>
          <mesh>
            <boxGeometry args={[0.52, 0.03, 0.36]} />
            <meshStandardMaterial color="#252a36" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.17, -0.16]} rotation={[-0.22, 0, 0]}>
            <boxGeometry args={[0.52, 0.34, 0.025]} />
            <meshStandardMaterial color="#1e222d" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.17, -0.145]} rotation={[-0.22, 0, 0]}>
            <planeGeometry args={[0.46, 0.28]} />
            <meshBasicMaterial color="#9dc4f2" />
          </mesh>
        </group>

        {/* Warm Amber Study Desk Lamp (creates stark warm-vs-cold horror contrast!) */}
        <group position={[-0.58, 0.82, -0.2]}>
          <mesh position={[0, 0.03, 0]}>
            <cylinderGeometry args={[0.11, 0.13, 0.06, 12]} />
            <meshStandardMaterial color="#2b2623" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.28, -0.02]} rotation={[0.12, 0, -0.18]}>
            <cylinderGeometry args={[0.02, 0.02, 0.52, 8]} />
            <meshStandardMaterial color="#3d3632" roughness={0.5} />
          </mesh>
          <mesh position={[0.1, 0.52, 0.02]} rotation={[0.15, 0, -0.45]}>
            <coneGeometry args={[0.16, 0.22, 12, 1, true]} />
            <meshStandardMaterial color="#8f5426" roughness={0.65} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0.11, 0.47, 0.03]}>
            <sphereGeometry args={[0.055, 10, 10]} />
            <meshBasicMaterial color="#ffd27d" />
          </mesh>
        </group>

        {/* Red Digital Clock 02:00 on desk corner */}
        <group position={[-0.52, 0.89, 0.22]} rotation={[0, 0.45, 0]}>
          <mesh>
            <boxGeometry args={[0.28, 0.14, 0.12]} />
            <meshStandardMaterial color="#11131a" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0, 0.062]}>
            <planeGeometry args={[0.24, 0.11]} />
            <meshBasicMaterial map={clockTex} />
          </mesh>
        </group>
      </group>

      {/* ==================== FRIEND'S CORNER BED (x = -2.1, z = -3.4) ==================== */}
      <group position={[-2.1, 0, -3.4]}>
        {/* Wooden bed frame */}
        <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.65, 0.32, 2.25]} />
          <meshStandardMaterial color="#36241a" roughness={0.85} />
        </mesh>
        {/* Mattress */}
        <mesh position={[0, 0.48, 0]} receiveShadow>
          <boxGeometry args={[1.55, 0.24, 2.12]} />
          <meshStandardMaterial color="#9aa6ba" roughness={0.92} />
        </mesh>
        {/* Pillow */}
        <mesh position={[0, 0.65, -0.78]}>
          <boxGeometry args={[0.92, 0.16, 0.46]} />
          <meshStandardMaterial color="#cfd7e6" roughness={0.9} />
        </mesh>
        {/* Cozy blanket rising & falling gently with friend's steady breathing! */}
        <mesh position={[0, 0.66 + Math.sin(t * 2.2) * 0.015, 0.22]} castShadow receiveShadow>
          <boxGeometry args={[1.48, 0.24, 1.52]} />
          <meshStandardMaterial color="#2c415e" roughness={0.92} />
        </mesh>
      </group>

      {/* ==================== HALLWAY CEILING FLICKERING NEON TUBE ==================== */}
      <group position={[1.45, 3.48, -2.55]}>
        <mesh>
          <boxGeometry args={[0.16, 0.08, 1.35]} />
          <meshStandardMaterial color="#2a3140" roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.05, 0]}>
          <boxGeometry args={[0.07, 0.04, 1.24]} />
          <meshBasicMaterial color={t >= 25.0 && Math.sin(frame * 2.8) > 0.35 ? "#1b2838" : "#9bd4ff"} />
        </mesh>
      </group>

      {/* ==================== DARK BATHROOM + CREAKING DOOR (x = +1.75, z = -4.2) ==================== */}
      <group position={[1.75, 0, -4.2]}>
        {/* Pitch-black bathroom interior box behind doorway */}
        <mesh position={[0, 1.5, -1.4]}>
          <boxGeometry args={[2.2, 3.2, 2.6]} />
          <meshStandardMaterial color="#030508" roughness={1} side={THREE.BackSide} />
        </mesh>

        {/* Faint bathroom wall tiles & dripping metal faucet inside the dark */}
        <mesh position={[0.35, 1.25, -1.65]}>
          <boxGeometry args={[0.16, 0.12, 0.26]} />
          <meshStandardMaterial color="#4b5c6e" roughness={0.4} metalness={0.5} />
        </mesh>
        <mesh position={[0.35, 0.62, -1.62]}>
          <boxGeometry args={[0.72, 0.08, 0.56]} />
          <meshStandardMaterial color="#27323d" roughness={0.6} />
        </mesh>
        {showDrop && (
          <mesh position={[0.35, dropY, -1.52]}>
            <sphereGeometry args={[0.028, 8, 8]} />
            <meshBasicMaterial color="#9ee3ff" />
          </mesh>
        )}

        {/* Door frame */}
        <mesh position={[-0.6, 1.26, 0]}>
          <boxGeometry args={[0.1, 2.52, 0.22]} />
          <meshStandardMaterial color="#2d2018" roughness={0.85} />
        </mesh>
        <mesh position={[0.6, 1.26, 0]}>
          <boxGeometry args={[0.1, 2.52, 0.22]} />
          <meshStandardMaterial color="#2d2018" roughness={0.85} />
        </mesh>
        <mesh position={[0, 2.5, 0]}>
          <boxGeometry args={[1.3, 0.1, 0.22]} />
          <meshStandardMaterial color="#2d2018" roughness={0.85} />
        </mesh>

        {/* Hinged Bathroom Door (pivots from left edge x = -0.55, swings inward into dark bathroom!) */}
        <group position={[-0.55, 0, 0]} rotation={[0, -doorAngle, 0]}>
          <mesh position={[0.55, 1.24, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.1, 2.46, 0.08]} />
            <meshStandardMaterial color="#38281e" roughness={0.82} />
          </mesh>
          {/* Bathroom plastic/wood door vent louvers at bottom */}
          {[0.38, 0.48, 0.58, 0.68].map((ly, i) => (
            <mesh key={i} position={[0.55, ly, 0.045]}>
              <boxGeometry args={[0.72, 0.035, 0.02]} />
              <meshStandardMaterial color="#221711" roughness={0.9} />
            </mesh>
          ))}
          {/* Silver doorknob */}
          <mesh position={[0.96, 1.15, 0.065]}>
            <sphereGeometry args={[0.045, 10, 10]} />
            <meshStandardMaterial color="#b4becb" roughness={0.35} metalness={0.6} />
          </mesh>
        </group>

        {/* Wall Light Switch right beside bathroom door (the forbidden switch!) */}
        <group position={[-0.82, 1.32, 0.11]}>
          <mesh>
            <boxGeometry args={[0.18, 0.25, 0.035]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0, 0.025]}>
            <boxGeometry args={[0.07, 0.12, 0.025]} />
            <meshStandardMaterial color="#b8c2d1" roughness={0.45} />
          </mesh>
          {/* Tiny red standby indicator LED on switch so it reads unmistakably in the dark */}
          <mesh position={[0, 0.085, 0.022]}>
            <sphereGeometry args={[0.014, 8, 8]} />
            <meshBasicMaterial color="#ff3b4a" />
          </mesh>
        </group>
      </group>
    </group>
  );
};
