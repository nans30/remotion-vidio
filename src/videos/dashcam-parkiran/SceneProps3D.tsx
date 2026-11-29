import React from "react";
import { box, cyl, torus } from "../../robmotion-engine/geo.ts";
import { glow, metal, plastic } from "../../robmotion-engine/mats.ts";
import { FPS } from "./story.ts";

const S = { castShadow: true, receiveShadow: true } as const;

const CarSeat: React.FC<{ pos: [number, number, number] }> = ({ pos }) => (
  <group position={pos}>
    {/* Seat base */}
    <mesh geometry={box(2.1, 0.38, 1.9, 0.1)} material={plastic("#1b2029", 0.72)} position={[0, 1.0, 0]} {...S} />
    {/* Tall seat backrest */}
    <mesh geometry={box(2.05, 2.35, 0.32, 0.1)} material={plastic("#171c24", 0.75)} position={[0, 2.25, 0.86]} {...S} />
    {/* Headrest */}
    <mesh geometry={box(1.15, 0.72, 0.3, 0.09)} material={plastic("#141820", 0.75)} position={[0, 3.85, 0.88]} {...S} />
  </group>
);

export const SceneProps3D: React.FC<{ frame: number }> = ({ frame }) => {
  const t = frame / FPS;
  const engineOn = t >= 4.7;
  // Distant basement neon flicker
  const neonFlicker = Math.sin(frame * 1.3) * Math.cos(frame * 3.7) > 0.72;

  return (
    <group>
      {/* Cold dark concrete basement parking floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2]} receiveShadow>
        <planeGeometry args={[42, 42]} />
        <meshStandardMaterial color="#1b212b" roughness={0.88} metalness={0.05} />
      </mesh>

      {/* Low concrete basement ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 9.2, 2]}>
        <planeGeometry args={[42, 42]} />
        <meshStandardMaterial color="#12161f" roughness={0.95} />
      </mesh>

      {/* Back basement wall behind car (visible in rear dashcam!) */}
      <mesh position={[0, 4.6, 17.5]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[42, 10]} />
        <meshStandardMaterial color="#161c26" roughness={0.92} />
      </mesh>

      {/* Concrete parking pillars with yellow/black hazard stripes */}
      {[
        [-8.5, 6.0],
        [8.5, 6.0],
        [-8.5, 13.5],
        [8.5, 13.5],
        [-8.5, -6.5],
        [8.5, -6.5],
      ].map(([px, pz], idx) => (
        <group key={idx} position={[px, 0, pz]}>
          <mesh geometry={box(1.5, 9.2, 1.5, 0.05)} material={plastic("#262d3a", 0.85)} position={[0, 4.6, 0]} {...S} />
          <mesh geometry={box(1.54, 0.65, 1.54, 0.02)} material={plastic("#b59424", 0.7)} position={[0, 1.8, 0]} />
          <mesh geometry={box(1.54, 0.24, 1.54, 0.02)} material={plastic("#14171f", 0.7)} position={[0, 1.8, 0]} />
        </group>
      ))}

      {/* Overhead basement neon tubes — HALF OF THEM ARE OFF! */}
      <mesh
        geometry={cyl(0.08, 0.08, 5.2, 12)}
        material={neonFlicker ? plastic("#1c2430", 0.6) : glow("#c4e0ff", 1.8)}
        rotation={[0, 0, Math.PI / 2]}
        position={[0, 8.9, 10.0]}
      />
      <mesh
        geometry={cyl(0.08, 0.08, 5.2, 12)}
        material={plastic("#19202b", 0.6)} // DEAD NEON TUBE!
        rotation={[0, 0, Math.PI / 2]}
        position={[0, 8.9, -4.0]}
      />

      {/* === CAR INTERIOR CABIN (centered around Bayu x=-2.4 & Dimitri x=+2.4) === */}
      {/* Car floor & lower chassis */}
      <mesh geometry={box(7.4, 0.35, 9.4, 0.08)} material={plastic("#12161e", 0.8)} position={[0, 0.18, 1.2]} />

      {/* Front Seats (Bayu left -2.4, Dimitri right +2.4) */}
      <CarSeat pos={[-2.4, 0, 0]} />
      <CarSeat pos={[2.4, 0, 0]} />

      {/* Backseat bench (where Sosok Jok Belakang hides!) */}
      <mesh geometry={box(6.8, 0.45, 2.0, 0.1)} material={plastic("#131720", 0.8)} position={[0, 1.05, 3.6]} />
      <mesh geometry={box(6.8, 2.2, 0.35, 0.1)} material={plastic("#10141c", 0.8)} position={[0, 2.35, 4.45]} />

      {/* Dashboard + glowing instrument cluster + steering wheel (Dimitri's side x = +2.4) */}
      <group position={[0, 0, -2.5]}>
        <mesh geometry={box(7.2, 1.45, 1.25, 0.1)} material={plastic("#151a24", 0.68)} position={[0, 1.65, 0]} />
        {/* Pale blue dashboard instrument glow when engine is on */}
        <mesh position={[2.4, 2.15, 0.64]}>
          <planeGeometry args={[1.6, 0.42]} />
          <meshBasicMaterial color={engineOn ? "#4aa3ff" : "#0b1420"} />
        </mesh>
        {/* Center dashcam / head-unit screen */}
        <mesh geometry={box(1.35, 0.72, 0.14, 0.04)} material={plastic("#0e121a", 0.4)} position={[0, 2.55, 0.35]} />
        <mesh position={[0, 2.55, 0.43]}>
          <planeGeometry args={[1.22, 0.58]} />
          <meshBasicMaterial color={t >= 39.6 ? "#8fd4ff" : engineOn ? "#264d73" : "#09101a"} />
        </mesh>
        {/* Steering wheel in front of Dimitri (+2.4) */}
        <group position={[2.4, 2.55, 0.95]} rotation={[0.35, 0, 0]}>
          <mesh geometry={torus(0.55, 0.08, 12, 28)} material={plastic("#12151c", 0.5)} />
          <mesh geometry={cyl(0.14, 0.14, 0.12, 14)} material={metal("#2a3140", 0.4)} rotation={[Math.PI / 2, 0, 0]} />
        </group>
      </group>

      {/* Center Rearview Mirror at top windshield */}
      <group position={[0, 4.95, -2.1]}>
        <mesh geometry={box(1.35, 0.36, 0.12, 0.04)} material={plastic("#12161e", 0.45)} />
        <mesh position={[0, 0, 0.07]}>
          <planeGeometry args={[1.22, 0.26]} />
          <meshBasicMaterial color="#1f2d40" />
        </mesh>
      </group>

      {/* Car side pillars (A-pillars & roof rails) */}
      <mesh geometry={box(0.28, 3.6, 0.35, 0.04)} material={plastic("#141922", 0.7)} position={[-3.55, 3.8, -2.2]} rotation={[0.25, 0, 0]} />
      <mesh geometry={box(0.28, 3.6, 0.35, 0.04)} material={plastic("#141922", 0.7)} position={[3.55, 3.8, -2.2]} rotation={[0.25, 0, 0]} />
      {/* Rear trunk silhouette behind backseat */}
      <mesh geometry={box(7.2, 2.1, 0.35, 0.08)} material={plastic("#18202c", 0.55)} position={[0, 1.3, 5.8]} />
      {/* Red glowing rear brake/tail lights */}
      <mesh geometry={box(1.1, 0.38, 0.12, 0.03)} material={glow("#ff2828", engineOn ? 1.8 : 0.2)} position={[-2.6, 1.75, 5.98]} />
      <mesh geometry={box(1.1, 0.38, 0.12, 0.03)} material={glow("#ff2828", engineOn ? 1.8 : 0.2)} position={[2.6, 1.75, 5.98]} />
    </group>
  );
};
