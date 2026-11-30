import React from "react";
import { flatMat } from "../../toxic-engine/ToxicAvatar";

export const SceneProps3D: React.FC = () => {
  const creamWall = flatMat("#e8dec8", 0.92);
  const floorTile = flatMat("#d8cbb2", 0.9);
  const deskWood = flatMat("#d8bc8e", 0.86);
  const metalGray = flatMat("#6c7782", 0.78);
  const boardBrown = flatMat("#9e6f44", 0.9);
  const boardFrame = flatMat("#634227", 0.88);
  const blueChair = flatMat("#45657d", 0.85);

  return (
    <group>
      {/* ==================== SET 1: WARM GOLDEN-HOUR CLASSROOM (x = 0) ==================== */}
      <group position={[0, 0, 0]}>
        {/* Floor & warm cream walls */}
        <mesh position={[0, -0.15, 2]} material={floorTile} receiveShadow>
          <boxGeometry args={[22, 0.3, 20]} />
        </mesh>
        <mesh position={[0, 5.5, -3.5]} material={creamWall} receiveShadow>
          <boxGeometry args={[22, 12, 0.4]} />
        </mesh>
        <mesh position={[-7.5, 5.5, 2]} material={flatMat("#dfd3ba", 0.92)} receiveShadow>
          <boxGeometry args={[0.4, 12, 20]} />
        </mesh>

        {/* Low-poly wall clock showing 08:00 */}
        <group position={[-1.4, 5.65, -3.22]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={flatMat("#2c384a", 0.85)}>
            <cylinderGeometry args={[0.85, 0.85, 0.14, 10]} />
          </mesh>
          <mesh position={[0, 0, 0.08]} rotation={[Math.PI / 2, 0, 0]} material={flatMat("#f5f3ec", 0.85)}>
            <cylinderGeometry args={[0.7, 0.7, 0.06, 10]} />
          </mesh>
          {/* Minute hand (12) & Hour hand (8) */}
          <mesh position={[0, 0.22, 0.14]} material={flatMat("#1e2430", 0.8)}>
            <boxGeometry args={[0.07, 0.48, 0.04]} />
          </mesh>
          <mesh position={[-0.18, -0.1, 0.14]} rotation={[0, 0, 2.05]} material={flatMat("#1e2430", 0.8)}>
            <boxGeometry args={[0.08, 0.36, 0.04]} />
          </mesh>
        </group>

        {/* Cork Bulletin Board (Papan Mading) with pastel notes */}
        <group position={[2.6, 5.1, -3.22]}>
          <mesh material={boardFrame}>
            <boxGeometry args={[4.4, 3.2, 0.18]} />
          </mesh>
          <mesh position={[0, 0, 0.08]} material={boardBrown}>
            <boxGeometry args={[4.0, 2.8, 0.08]} />
          </mesh>
          <mesh position={[-1.1, 0.55, 0.14]} rotation={[0, 0, 0.08]} material={flatMat("#f7f5f0", 0.9)}>
            <boxGeometry args={[0.85, 0.95, 0.03]} />
          </mesh>
          <mesh position={[0.2, 0.65, 0.14]} rotation={[0, 0, -0.06]} material={flatMat("#84a98c", 0.9)}>
            <boxGeometry args={[0.9, 1.05, 0.03]} />
          </mesh>
          <mesh position={[1.25, 0.3, 0.14]} rotation={[0, 0, 0.04]} material={flatMat("#d8979c", 0.9)}>
            <boxGeometry args={[0.75, 0.9, 0.03]} />
          </mesh>
          <mesh position={[-0.85, -0.65, 0.14]} rotation={[0, 0, -0.05]} material={flatMat("#f2e8cf", 0.9)}>
            <boxGeometry args={[0.8, 0.85, 0.03]} />
          </mesh>
        </group>

        {/* Bookshelf on back-left */}
        <group position={[-4.8, 1.6, -2.5]}>
          <mesh material={flatMat("#a87a4e", 0.88)} castShadow>
            <boxGeometry args={[2.8, 3.2, 1.1]} />
          </mesh>
          {[-0.8, -0.45, -0.1, 0.25, 0.6].map((bx, i) => (
            <mesh
              key={i}
              position={[bx, 2.0, 0.05]}
              material={flatMat(["#c85a47", "#3d8577", "#e0a458", "#476c9b", "#d97757"][i], 0.85)}
            >
              <boxGeometry args={[0.26, 0.82, 0.68]} />
            </mesh>
          ))}
        </group>

        {/* Student Desk & Chair for Tokoh Utama (x = -2.2, z = 1.45) */}
        <group position={[-2.2, 0, 1.45]}>
          {/* Desk top */}
          <mesh position={[0, 1.95, 0]} material={deskWood} castShadow receiveShadow>
            <boxGeometry args={[2.45, 0.16, 1.55]} />
          </mesh>
          {/* Desk metal frame */}
          {[
            [-1.05, -0.62],
            [1.05, -0.62],
            [-1.05, 0.62],
            [1.05, 0.62],
          ].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, 0.95, lz]} material={metalGray}>
              <boxGeometry args={[0.14, 1.9, 0.14]} />
            </mesh>
          ))}
          {/* Paper worksheet on desk */}
          <mesh position={[0.05, 2.05, 0.02]} material={flatMat("#f8f9fa", 0.9)}>
            <boxGeometry args={[0.92, 0.02, 1.12]} />
          </mesh>
          {[0, 1, 2, 3].map((r) => (
            <mesh key={r} position={[0.05, 2.07, -0.25 + r * 0.16]} material={flatMat("#333842", 0.9)}>
              <boxGeometry args={[0.66, 0.01, 0.05]} />
            </mesh>
          ))}
        </group>
        {/* Chair backrest behind Utama */}
        <mesh position={[-2.2, 2.25, -0.68]} material={blueChair} castShadow>
          <boxGeometry args={[1.65, 1.05, 0.16]} />
        </mesh>

        {/* Second student desk on right */}
        <group position={[2.2, 0, 1.85]}>
          <mesh position={[0, 1.95, 0]} material={deskWood} castShadow receiveShadow>
            <boxGeometry args={[2.35, 0.16, 1.45]} />
          </mesh>
          {[
            [-1.0, -0.58],
            [1.0, -0.58],
            [-1.0, 0.58],
            [1.0, 0.58],
          ].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, 0.95, lz]} material={metalGray}>
              <boxGeometry args={[0.14, 1.9, 0.14]} />
            </mesh>
          ))}
        </group>

        {/* Classroom Trash Bin near front-left */}
        <mesh position={[-3.8, 0.72, 2.2]} material={flatMat("#52606e", 0.85)} castShadow>
          <cylinderGeometry args={[0.55, 0.42, 1.44, 8]} />
        </mesh>
      </group>

      {/* ==================== SET 2: BRIGHT WARM SCHOOL CANTEEN (x = 40) ==================== */}
      <group position={[40, 0, 0]}>
        {/* Floor & warm pastel canteen walls */}
        <mesh position={[0, -0.15, 1]} material={flatMat("#ded3be", 0.9)} receiveShadow>
          <boxGeometry args={[22, 0.3, 20]} />
        </mesh>
        <mesh position={[0, 5.5, -6.2]} material={flatMat("#f0e4cd", 0.92)} receiveShadow>
          <boxGeometry args={[22, 12, 0.4]} />
        </mesh>
        <mesh position={[-7.5, 5.5, 1]} material={flatMat("#e6d8be", 0.92)}>
          <boxGeometry args={[0.4, 12, 20]} />
        </mesh>
        <mesh position={[7.5, 5.5, 1]} material={flatMat("#e6d8be", 0.92)}>
          <boxGeometry args={[0.4, 12, 20]} />
        </mesh>

        {/* Canteen Door on right wall (where Bodyguard glances at the end!) */}
        <group position={[7.22, 3.0, -0.5]}>
          <mesh material={flatMat("#7c5334", 0.88)}>
            <boxGeometry args={[0.22, 6.0, 2.8]} />
          </mesh>
          <mesh position={[-0.12, 1.0, 0]} material={flatMat("#a8d5e5", 0.4)}>
            <boxGeometry args={[0.08, 1.9, 1.8]} />
          </mesh>
        </group>

        {/* Canteen Menu Board behind Ibu Kantin */}
        <group position={[0.2, 6.2, -5.88]}>
          <mesh material={flatMat("#3f2e21", 0.88)}>
            <boxGeometry args={[5.8, 2.1, 0.16]} />
          </mesh>
          <mesh position={[0, 0, 0.09]} material={flatMat("#2d4739", 0.92)}>
            <boxGeometry args={[5.4, 1.75, 0.06]} />
          </mesh>
          {[-1.5, 0, 1.5].map((mx, i) => (
            <mesh key={i} position={[mx, 0.1, 0.14]} material={flatMat("#f7e8c8", 0.9)}>
              <boxGeometry args={[1.1, 0.22, 0.03]} />
            </mesh>
          ))}
        </group>

        {/* Gorengan Counter & Glass Display Case (z = -2.8) */}
        <group position={[0.2, 0, -2.8]}>
          {/* Counter body */}
          <mesh position={[0, 1.25, 0]} material={flatMat("#c98a5b", 0.86)} castShadow receiveShadow>
            <boxGeometry args={[7.4, 2.5, 1.8]} />
          </mesh>
          {/* Counter top */}
          <mesh position={[0, 2.55, 0]} material={flatMat("#f0e6d2", 0.82)}>
            <boxGeometry args={[7.6, 0.16, 2.0]} />
          </mesh>
          {/* Gorengan tray with golden low-poly fritters (bakwan/tahu/risol) */}
          <mesh position={[-1.0, 2.7, 0.15]} material={flatMat("#9aa4ad", 0.6)}>
            <boxGeometry args={[2.2, 0.1, 1.1]} />
          </mesh>
          {[-1.6, -1.1, -0.6, -1.35, -0.85, -0.35].map((gx, i) => (
            <mesh
              key={i}
              position={[gx, 2.86, i < 3 ? -0.1 : 0.3]}
              material={flatMat(i % 2 === 0 ? "#d98c2b" : "#c77424", 0.85)}
            >
              <dodecahedronGeometry args={[0.22, 0]} />
            </mesh>
          ))}
          {/* Drink dispenser jar on right */}
          <mesh position={[1.8, 3.3, 0]} material={flatMat("#e89f38", 0.45)}>
            <cylinderGeometry args={[0.48, 0.48, 1.2, 8]} />
          </mesh>
        </group>

        {/* Canteen Dining Table in foreground (z = 2.6) */}
        <group position={[-0.2, 0, 2.6]}>
          <mesh position={[0, 1.85, 0]} material={deskWood} castShadow receiveShadow>
            <boxGeometry args={[5.2, 0.18, 2.0]} />
          </mesh>
          {[-2.2, 2.2].map((tx, i) => (
            <mesh key={i} position={[tx, 0.9, 0]} material={metalGray}>
              <boxGeometry args={[0.2, 1.8, 1.6]} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
};
