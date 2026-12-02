import React from "react";
import * as THREE from "three";
import { FPS } from "./story";

export const SceneProps3D: React.FC<{ frame: number }> = ({ frame }) => {
  const t = frame / FPS;

  const kentonganActive =
    t < 10.0 ||
    (t >= 54.9 && t <= 57.5) ||
    (t >= 59.5 && t <= 71.0) ||
    (t >= 148.0 && t <= 155.5);
  const kRingPhase = (t * (t >= 59.5 && t <= 71.0 ? 2.1 : 1.05)) % 1;

  const toaActive = t >= 120.5 && t <= 138.5;
  const toaPhase1 = (t * 1.4) % 1;
  const toaPhase2 = (t * 1.4 + 0.5) % 1;

  const ibuBlink =
    t >= 48.6 && t <= 54.6
      ? Math.sin((t - 48.6) * 4.2) > 0
        ? 1
        : 0.12
      : t >= 85.0 && t <= 105.0
      ? 0.05
      : 1;
  const allBlink = t >= 148.0 && t <= 156.0 ? (Math.sin((t - 148.0) * 4.2) > 0 ? 1 : 0.15) : 1;

  const isMorning = (t >= 68.8 && t <= 79.3) || (t >= 142.6 && t <= 148.0);
  const switchOn = t >= 118.2;

  return (
    <group>
      {/* ==================== GROUND: VILLAGE ROAD + MISTY RICE FIELDS (SAWAH) ==================== */}
      <mesh position={[0, -0.02, -16]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[48, 32]} />
        <meshStandardMaterial color={isMorning ? "#2d4c2b" : "#112217"} roughness={0.95} />
      </mesh>
      {[-9, -13, -17, -21].map((pz, i) => (
        <mesh key={i} position={[0, 0.08, pz]}>
          <boxGeometry args={[36, 0.18, 0.45]} />
          <meshStandardMaterial color={isMorning ? "#3f3425" : "#1b1d1a"} roughness={0.95} />
        </mesh>
      ))}
      {!isMorning &&
        [-10, -14, -18].map((mz, i) => (
          <mesh key={i} position={[Math.sin(t * 0.3 + i) * 1.5, 0.9 + i * 0.2, mz]}>
            <planeGeometry args={[28, 2.6]} />
            <meshBasicMaterial color="#7da2c9" transparent opacity={0.11} depthWrite={false} />
          </mesh>
        ))}

      <mesh position={[0, 0, 14]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[44, 34]} />
        <meshStandardMaterial color={isMorning ? "#384d30" : "#161d24"} roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.02, 12]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[4.4, 28]} />
        <meshStandardMaterial color={isMorning ? "#4b515c" : "#222834"} roughness={0.88} />
      </mesh>

      {/* Wooden Bridge over irrigation ditch at z = -6.0 */}
      <group position={[0, 0.05, -6.0]}>
        <mesh position={[0, 0.1, 0]}>
          <boxGeometry args={[3.2, 0.16, 2.8]} />
          <meshStandardMaterial color="#4a3525" roughness={0.88} />
        </mesh>
        {[-1.55, 1.55].map((rx, i) => (
          <mesh key={i} position={[rx, 0.55, 0]}>
            <boxGeometry args={[0.12, 0.85, 2.8]} />
            <meshStandardMaterial color="#3a281b" roughness={0.9} />
          </mesh>
        ))}
      </group>

      {!isMorning && (
        <mesh position={[-5.5, 16.5, -28]}>
          <sphereGeometry args={[2.1, 20, 20]} />
          <meshBasicMaterial color="#f2f4dc" />
        </mesh>
      )}

      {/* ==================== ELEVATED BAMBOO GARDU POS RONDA (AT [0, 0, 0]) ==================== */}
      <group position={[0, 0, 0]}>
        {[
          [-1.3, -1.2],
          [1.3, -1.2],
          [-1.3, 1.2],
          [1.3, 1.2],
        ].map(([px, pz], i) => (
          <mesh key={i} position={[px, 2.6, pz]} castShadow>
            <cylinderGeometry args={[0.10, 0.12, 5.2, 10]} />
            <meshStandardMaterial color="#5c432c" roughness={0.85} />
          </mesh>
        ))}
        <mesh position={[0, 2.55, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.9, 0.16, 2.7]} />
          <meshStandardMaterial color="#4f3824" roughness={0.85} />
        </mesh>
        <mesh position={[0, 3.05, -1.22]}>
          <boxGeometry args={[2.6, 0.72, 0.10]} />
          <meshStandardMaterial color="#694d32" roughness={0.88} />
        </mesh>
        <mesh position={[-1.32, 3.05, 0]}>
          <boxGeometry args={[0.10, 0.72, 2.4]} />
          <meshStandardMaterial color="#694d32" roughness={0.88} />
        </mesh>
        <mesh position={[1.32, 3.05, 0]}>
          <boxGeometry args={[0.10, 0.72, 2.4]} />
          <meshStandardMaterial color="#694d32" roughness={0.88} />
        </mesh>
        <mesh position={[0, 5.55, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[2.6, 1.35, 4]} />
          <meshStandardMaterial color="#6e3322" roughness={0.82} />
        </mesh>

        {/* HANGING BAMBOO KENTONGAN positioned to Hero's side */}
        <group position={[-0.62, 4.05, -0.78]}>
          <mesh rotation={[0, 0, Math.sin(t * 14) * (kentonganActive ? 0.08 : 0)]}>
            <cylinderGeometry args={[0.13, 0.14, 0.78, 12]} />
            <meshStandardMaterial color="#b58d52" roughness={0.68} />
          </mesh>
          <mesh position={[0, 0, 0.13]}>
            <boxGeometry args={[0.055, 0.44, 0.03]} />
            <meshBasicMaterial color="#1a120a" />
          </mesh>
          {kentonganActive && (
            <mesh rotation={[Math.PI / 2, 0, 0]} scale={[1 + kRingPhase * 12, 1 + kRingPhase * 12, 1]}>
              <ringGeometry args={[0.42, 0.56, 36]} />
              <meshBasicMaterial
                color="#38f5e8"
                transparent
                opacity={(1 - kRingPhase) * 0.85}
                side={THREE.DoubleSide}
              />
            </mesh>
          )}
        </group>

        {/* THERMOS OF TEA */}
        <mesh position={[-0.85, 2.90, 0.42]}>
          <cylinderGeometry args={[0.08, 0.08, 0.34, 12]} />
          <meshStandardMaterial color="#dc2626" roughness={0.35} metalness={0.3} />
        </mesh>

        {/* OLD MOSQUE TOA MICROPHONE + ANIMATED TOGGLE SWITCH BOX on right corner shelf */}
        <group position={[0.78, 3.18, 0.52]}>
          {/* Metal amplifier/switch box */}
          <mesh position={[0, -0.08, 0]}>
            <boxGeometry args={[0.42, 0.18, 0.32]} />
            <meshStandardMaterial color="#27303f" roughness={0.55} />
          </mesh>
          {/* Animated physical toggle switch lever (flips UP at t = 118.2s!) */}
          <mesh position={[0.12, 0.04, 0.06]} rotation={[switchOn ? -0.45 : 0.45, 0, 0]}>
            <boxGeometry args={[0.045, 0.10, 0.035]} />
            <meshStandardMaterial color={switchOn ? "#22d3ee" : "#ef4444"} roughness={0.3} />
          </mesh>
          {/* Bright status LED */}
          <mesh position={[0.12, -0.02, 0.165]}>
            <sphereGeometry args={[0.036, 10, 10]} />
            <meshBasicMaterial color={switchOn ? "#22d3ee" : "#ef4444"} />
          </mesh>
          {/* Vintage silver TOA microphone on stand */}
          <mesh position={[-0.06, 0.16, 0]}>
            <cylinderGeometry args={[0.016, 0.016, 0.32, 8]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.4} metalness={0.6} />
          </mesh>
          <mesh position={[-0.06, 0.34, 0]}>
            <sphereGeometry args={[0.062, 12, 12]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.28} metalness={0.75} />
          </mesh>
          {/* Local fill light on switch & Hero's face when flipping switch / shouting */}
          <pointLight
            position={[0.15, 0.75, 0.55]}
            intensity={switchOn ? 3.2 : 1.6}
            distance={4.5}
            color={switchOn ? "#67e8f9" : "#fde68a"}
          />
        </group>
      </group>

      {/* ==================== 5 DETAILED INDONESIAN VILLAGE HOUSES (PROPERLY ORIENTED PORCH, WINDOWS & DOORS!) ==================== */}
      {[
        { x: -5.8, z: 8.5, isIbu: true, wall: "#d4c8b4" },
        { x: -5.8, z: 14.8, isIbu: false, wall: "#c7ced6" },
        { x: -5.8, z: 21.0, isIbu: false, wall: "#d2c5b8" },
        { x: 5.8, z: 8.5, isIbu: false, wall: "#cbd5d0" },
        { x: 5.8, z: 21.0, isIbu: false, wall: "#d1c9bd" },
      ].map((h, i) => {
        const lightPower = h.isIbu ? ibuBlink * allBlink : allBlink;
        const rotY = h.x < 0 ? Math.PI / 2 : -Math.PI / 2; // rotates entire house so local +Z faces the street!
        return (
          <group key={i} position={[h.x, 0, h.z]} rotation={[0, rotY, 0]}>
            {/* Main concrete house body */}
            <mesh position={[0, 1.55, 0]} castShadow receiveShadow>
              <boxGeometry args={[4.4, 3.1, 3.8]} />
              <meshStandardMaterial color={h.wall} roughness={0.88} />
            </mesh>
            {/* Concrete porch floor slab (teras) */}
            <mesh position={[0, 0.14, 2.35]} receiveShadow>
              <boxGeometry args={[4.5, 0.28, 1.1]} />
              <meshStandardMaterial color="#596270" roughness={0.9} />
            </mesh>
            {/* Porch wooden pillars */}
            {[-1.95, 1.95].map((px, pi) => (
              <mesh key={pi} position={[px, 1.55, 2.75]}>
                <boxGeometry args={[0.16, 2.8, 0.16]} />
                <meshStandardMaterial color="#4a3322" roughness={0.85} />
              </mesh>
            ))}
            {/* Porch overhang awning */}
            <mesh position={[0, 2.95, 2.38]} rotation={[0.16, 0, 0]}>
              <boxGeometry args={[4.7, 0.14, 1.25]} />
              <meshStandardMaterial color="#6e3322" roughness={0.82} />
            </mesh>
            {/* Terracotta pitched main roof */}
            <mesh position={[0, 3.85, 0]} rotation={[0, Math.PI / 4, 0]}>
              <coneGeometry args={[3.75, 1.7, 4]} />
              <meshStandardMaterial color="#6e3322" roughness={0.82} />
            </mesh>

            {/* Wooden Front Door with frame & silver knob (on local +Z street-facing wall!) */}
            <group position={[0.95, 1.22, 1.92]}>
              <mesh>
                <boxGeometry args={[1.08, 2.24, 0.08]} />
                <meshStandardMaterial color="#2b1b12" roughness={0.85} />
              </mesh>
              <mesh position={[0, 0, 0.03]}>
                <boxGeometry args={[0.92, 2.12, 0.06]} />
                <meshStandardMaterial color="#4a3121" roughness={0.82} />
              </mesh>
              <mesh position={[-0.32, -0.05, 0.08]}>
                <sphereGeometry args={[0.05, 8, 8]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.3} />
              </mesh>
            </group>

            {/* Framed Glass Window with Wooden Cross Mullions (on local +Z street-facing wall!) */}
            <group position={[-0.95, 1.65, 1.92]}>
              <mesh>
                <boxGeometry args={[1.28, 1.18, 0.08]} />
                <meshStandardMaterial color="#2b1b12" roughness={0.85} />
              </mesh>
              <mesh position={[0, 0, 0.045]}>
                <planeGeometry args={[1.12, 1.02]} />
                <meshBasicMaterial color={lightPower > 0.4 ? "#fde68a" : "#111827"} />
              </mesh>
              {/* Window mullion bars (+) */}
              <mesh position={[0, 0, 0.055]}>
                <boxGeometry args={[0.06, 1.06, 0.02]} />
                <meshStandardMaterial color="#2b1b12" />
              </mesh>
              <mesh position={[0, 0, 0.055]}>
                <boxGeometry args={[1.16, 0.06, 0.02]} />
                <meshStandardMaterial color="#2b1b12" />
              </mesh>
            </group>

            {/* Hanging Porch Lamp Fixture + Glowing Bulb */}
            <group position={[0, 2.68, 2.38]}>
              <mesh position={[0, 0.14, 0]}>
                <cylinderGeometry args={[0.025, 0.025, 0.25, 8]} />
                <meshStandardMaterial color="#1f2937" />
              </mesh>
              <mesh position={[0, 0.02, 0]}>
                <coneGeometry args={[0.18, 0.12, 12]} />
                <meshStandardMaterial color="#27303f" roughness={0.5} />
              </mesh>
              <mesh position={[0, -0.06, 0]}>
                <sphereGeometry args={[0.12, 12, 12]} />
                <meshBasicMaterial color={lightPower > 0.4 ? "#ffe88a" : "#222938"} />
              </mesh>
            </group>
          </group>
        );
      })}

      {/* ==================== VILLAGE MOSQUE (MASJID) + SILVER TOA SPEAKERS ==================== */}
      <group position={[5.8, 0, 14.5]}>
        <mesh position={[0, 1.9, 0]} castShadow>
          <boxGeometry args={[4.4, 3.8, 4.8]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.82} />
        </mesh>
        <mesh position={[0, 4.4, 0]}>
          <sphereGeometry args={[1.65, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
          <meshStandardMaterial color="#15803d" roughness={0.45} metalness={0.25} />
        </mesh>
        <mesh position={[-1.4, 5.1, -1.2]}>
          <cylinderGeometry args={[0.07, 0.08, 2.6, 8]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.4} metalness={0.6} />
        </mesh>
        <mesh position={[-1.6, 6.2, -1.2]} rotation={[0, 0, Math.PI / 2]}>
          <coneGeometry args={[0.32, 0.55, 14, 1, true]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.35} metalness={0.6} side={THREE.DoubleSide} />
        </mesh>
        {toaActive && (
          <>
            <mesh position={[-1.6, 6.2, -1.2]} rotation={[Math.PI / 2, 0, 0]} scale={[1 + toaPhase1 * 24, 1 + toaPhase1 * 24, 1]}>
              <ringGeometry args={[0.5, 0.72, 42]} />
              <meshBasicMaterial color="#fde047" transparent opacity={(1 - toaPhase1) * 0.9} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[-1.6, 6.2, -1.2]} rotation={[Math.PI / 2, 0, 0]} scale={[1 + toaPhase2 * 24, 1 + toaPhase2 * 24, 1]}>
              <ringGeometry args={[0.5, 0.72, 42]} />
              <meshBasicMaterial color="#38f5e8" transparent opacity={(1 - toaPhase2) * 0.9} side={THREE.DoubleSide} />
            </mesh>
          </>
        )}
      </group>
    </group>
  );
};
