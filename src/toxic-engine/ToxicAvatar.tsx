import React, { useMemo } from "react";
import * as THREE from "three";

export type ToxicExpr = "deadpan" | "annoyed" | "angry" | "shocked" | "serious" | "smug";
export type ToxicHair = "steppedFringe" | "spiky" | "bun";

export interface ToxicOutfit {
  skin: string;
  hair: string;
  shirt: string;
  pants: string;
  shoes: string;
  hairStyle: ToxicHair;
  hoodieStrings?: boolean;
  apron?: string;
}

export interface ToxicPose {
  headYaw?: number;
  headPitch?: number;
  headRoll?: number;
  lean?: number;
  la?: [number, number]; // [pitchX, spreadZ]
  ra?: [number, number];
  sit?: boolean;
  bob?: number;
}

const matCache = new Map<string, THREE.MeshStandardMaterial>();
export function flatMat(color: string, roughness = 0.86): THREE.MeshStandardMaterial {
  const key = `${color}_${roughness}`;
  let m = matCache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color: new THREE.Color(color),
      flatShading: true,
      roughness,
      metalness: 0.02,
    });
    matCache.set(key, m);
  }
  return m;
}

export const ToxicAvatar: React.FC<{
  outfit: ToxicOutfit;
  expr: ToxicExpr;
  pose?: ToxicPose;
  pos?: [number, number, number];
  yaw?: number;
  scale?: number;
  /** 0 = off/lowered, 1 = worn on eyes */
  sunglasses?: number;
  earpiecePen?: boolean;
  talking?: boolean;
  t?: number;
}> = ({
  outfit,
  expr,
  pose = {},
  pos = [0, 0, 0],
  yaw = 0,
  scale = 1,
  sunglasses = 0,
  earpiecePen = false,
  talking = false,
  t = 0,
}) => {
  const skinMat = flatMat(outfit.skin, 0.84);
  const hairMat = flatMat(outfit.hair, 0.88);
  const shirtMat = flatMat(outfit.shirt, 0.88);
  const pantsMat = flatMat(outfit.pants, 0.9);
  const shoeMat = flatMat(outfit.shoes, 0.85);
  const eyeMat = flatMat("#121318", 0.45);
  const browMat = flatMat("#1e1612", 0.85);
  const mouthMat = flatMat("#69463c", 0.8);
  const darkMouthMat = flatMat("#211210", 0.9);

  // Low-poly faceted geometries (cached per component via useMemo)
  const geos = useMemo(() => {
    const head = new THREE.SphereGeometry(0.92, 10, 7);
    head.scale(1.06, 0.96, 1.0);
    // Hair cap covers ONLY top crown (phiLength = 0.34 * PI) so forehead, 3D brows & eyes are 100% clear!
    const hairCap = new THREE.SphereGeometry(0.98, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.34);
    hairCap.scale(1.07, 0.98, 1.02);
    const eye = new THREE.CylinderGeometry(0.14, 0.14, 0.08, 8);
    eye.rotateX(Math.PI / 2);
    const nose = new THREE.ConeGeometry(0.11, 0.24, 4);
    const fist = new THREE.DodecahedronGeometry(0.24, 0);
    return { head, hairCap, eye, nose, fist };
  }, []);

  // Brow angles & Y height based on expression
  let browTilt = 0; // positive = inner down (angry)
  let browY = 0.26;
  let eyeScaleY = 1.0;
  let mouthOpen = talking ? (Math.sin(t * 24) > 0.1 ? 0.12 : 0.05) : 0.04;

  if (expr === "annoyed") {
    browTilt = 0.22;
    browY = 0.23;
  } else if (expr === "angry") {
    browTilt = 0.42;
    browY = 0.22;
    mouthOpen = talking ? 0.16 : 0.06;
  } else if (expr === "serious") {
    browTilt = 0.28;
    browY = 0.22;
  } else if (expr === "shocked") {
    browTilt = -0.22;
    browY = 0.36;
    eyeScaleY = 1.28;
    mouthOpen = 0.22;
  } else if (expr === "smug") {
    browTilt = 0.12;
    browY = 0.25;
  }

  const sit = Boolean(pose.sit);
  const bodyY = sit ? 1.35 : 1.72 + (pose.bob ?? 0);
  const la = pose.la ?? [0.08, 0.12];
  const ra = pose.ra ?? [0.08, -0.12];

  return (
    <group position={pos} rotation={[0, yaw, 0]} scale={scale}>
      {/* LEGS */}
      {sit ? (
        <group position={[0, 1.12, 0]}>
          <mesh position={[-0.28, -0.1, 0.45]} rotation={[Math.PI / 2, 0, 0]} material={pantsMat} castShadow>
            <boxGeometry args={[0.42, 0.95, 0.44]} />
          </mesh>
          <mesh position={[0.28, -0.1, 0.45]} rotation={[Math.PI / 2, 0, 0]} material={pantsMat} castShadow>
            <boxGeometry args={[0.42, 0.95, 0.44]} />
          </mesh>
          <mesh position={[-0.28, -0.68, 0.82]} material={pantsMat} castShadow>
            <boxGeometry args={[0.38, 0.95, 0.38]} />
          </mesh>
          <mesh position={[0.28, -0.68, 0.82]} material={pantsMat} castShadow>
            <boxGeometry args={[0.38, 0.95, 0.38]} />
          </mesh>
          <mesh position={[-0.28, -1.16, 0.92]} material={shoeMat}>
            <boxGeometry args={[0.4, 0.22, 0.56]} />
          </mesh>
          <mesh position={[0.28, -1.16, 0.92]} material={shoeMat}>
            <boxGeometry args={[0.4, 0.22, 0.56]} />
          </mesh>
        </group>
      ) : (
        <group position={[0, 0, 0]}>
          <mesh position={[-0.28, 0.72, 0]} material={pantsMat} castShadow>
            <boxGeometry args={[0.44, 1.25, 0.46]} />
          </mesh>
          <mesh position={[0.28, 0.72, 0]} material={pantsMat} castShadow>
            <boxGeometry args={[0.44, 1.25, 0.46]} />
          </mesh>
          <mesh position={[-0.28, 0.12, 0.08]} material={shoeMat} castShadow>
            <boxGeometry args={[0.46, 0.24, 0.62]} />
          </mesh>
          <mesh position={[0.28, 0.12, 0.08]} material={shoeMat} castShadow>
            <boxGeometry args={[0.46, 0.24, 0.62]} />
          </mesh>
        </group>
      )}

      {/* UPPER BODY (Torso + Arms + Big Chibi Head) */}
      <group position={[0, bodyY, 0]} rotation={[pose.lean ?? 0, 0, 0]}>
        {/* Torso */}
        <mesh position={[0, 0.48, 0]} material={shirtMat} castShadow receiveShadow>
          <boxGeometry args={[1.18, 1.32, 0.68]} />
        </mesh>

        {/* Optional hoodie collar & white drawstrings */}
        {outfit.hoodieStrings && (
          <group>
            <mesh position={[0, 1.1, -0.18]} material={shirtMat}>
              <boxGeometry args={[1.02, 0.32, 0.45]} />
            </mesh>
            <mesh position={[-0.18, 0.78, 0.36]} material={flatMat("#f4f6f8", 0.7)}>
              <boxGeometry args={[0.055, 0.42, 0.04]} />
            </mesh>
            <mesh position={[0.18, 0.78, 0.36]} material={flatMat("#f4f6f8", 0.7)}>
              <boxGeometry args={[0.055, 0.42, 0.04]} />
            </mesh>
          </group>
        )}

        {/* Optional apron (for Ibu Kantin) */}
        {outfit.apron && (
          <mesh position={[0, 0.32, 0.36]} material={flatMat(outfit.apron, 0.9)}>
            <boxGeometry args={[0.92, 1.1, 0.05]} />
          </mesh>
        )}

        {/* Neck */}
        <mesh position={[0, 1.24, 0]} material={skinMat}>
          <cylinderGeometry args={[0.24, 0.28, 0.26, 7]} />
        </mesh>

        {/* Left Arm */}
        <group position={[-0.78, 0.96, 0]} rotation={[la[0], 0, la[1]]}>
          <mesh position={[0, -0.42, 0]} material={shirtMat} castShadow>
            <boxGeometry args={[0.36, 0.98, 0.38]} />
          </mesh>
          <mesh position={[0, -0.96, 0.02]} geometry={geos.fist} material={skinMat} castShadow />
        </group>

        {/* Right Arm */}
        <group position={[0.78, 0.96, 0]} rotation={[ra[0], 0, ra[1]]}>
          <mesh position={[0, -0.42, 0]} material={shirtMat} castShadow>
            <boxGeometry args={[0.36, 0.98, 0.38]} />
          </mesh>
          <mesh position={[0, -0.96, 0.02]} geometry={geos.fist} material={skinMat} castShadow />
        </group>

        {/* BIG LOW-POLY CHIBI HEAD */}
        <group
          position={[0, 2.08, 0]}
          rotation={[pose.headPitch ?? 0, pose.headYaw ?? 0, pose.headRoll ?? 0]}
        >
          <mesh geometry={geos.head} material={skinMat} castShadow receiveShadow />

          {/* Small blocky ears */}
          <mesh position={[-0.98, -0.02, -0.02]} material={skinMat}>
            <boxGeometry args={[0.16, 0.3, 0.22]} />
          </mesh>
          <mesh position={[0.98, -0.02, -0.02]} material={skinMat}>
            <boxGeometry args={[0.16, 0.3, 0.22]} />
          </mesh>

          {/* Small protruding triangular nose */}
          <mesh position={[0, -0.06, 0.93]} geometry={geos.nose} material={skinMat} />

          {/* 3D PHYSICAL EYES (Octagonal pitch-black) */}
          <mesh position={[-0.32, 0.04, 0.87]} scale={[1, eyeScaleY, 1]} geometry={geos.eye} material={eyeMat} />
          <mesh position={[0.32, 0.04, 0.87]} scale={[1, eyeScaleY, 1]} geometry={geos.eye} material={eyeMat} />

          {/* 3D THICK BLOCKY EYEBROWS */}
          <mesh
            position={[-0.32, browY, 0.9]}
            rotation={[0, 0, -browTilt]}
            material={browMat}
          >
            <boxGeometry args={[0.38, 0.1, 0.09]} />
          </mesh>
          <mesh
            position={[0.32, browY, 0.9]}
            rotation={[0, 0, browTilt]}
            material={browMat}
          >
            <boxGeometry args={[0.38, 0.1, 0.09]} />
          </mesh>

          {/* 3D MOUTH */}
          {mouthOpen > 0.08 ? (
            <mesh position={[0, -0.34, 0.87]} material={darkMouthMat}>
              <boxGeometry args={[0.3, mouthOpen * 1.4, 0.08]} />
            </mesh>
          ) : (
            <mesh position={[0, -0.34, 0.88]} material={mouthMat}>
              <boxGeometry args={[0.28, 0.065, 0.07]} />
            </mesh>
          )}

          {/* HAIR STYLES */}
          <mesh geometry={geos.hairCap} material={hairMat} position={[0, 0.08, 0]} castShadow />
          {outfit.hairStyle === "steppedFringe" && (
            <group>
              {/* Classic Toxic-style stepped square bangs HIGH above eyebrows */}
              <mesh position={[-0.56, 0.54, 0.64]} material={hairMat}>
                <boxGeometry args={[0.56, 0.22, 0.34]} />
              </mesh>
              <mesh position={[0.56, 0.54, 0.64]} material={hairMat}>
                <boxGeometry args={[0.56, 0.22, 0.34]} />
              </mesh>
              <mesh position={[0, 0.64, 0.66]} material={hairMat}>
                <boxGeometry args={[0.62, 0.18, 0.3]} />
              </mesh>
              {/* Back hair block */}
              <mesh position={[0, 0.18, -0.58]} material={hairMat}>
                <boxGeometry args={[1.82, 0.85, 0.72]} />
              </mesh>
            </group>
          )}
          {outfit.hairStyle === "spiky" && (
            <group>
              <mesh position={[-0.36, 0.86, 0.35]} rotation={[0.3, 0, 0.25]} material={hairMat}>
                <coneGeometry args={[0.26, 0.48, 5]} />
              </mesh>
              <mesh position={[0.05, 0.94, 0.42]} rotation={[0.35, 0, -0.1]} material={hairMat}>
                <coneGeometry args={[0.28, 0.56, 5]} />
              </mesh>
              <mesh position={[0.42, 0.84, 0.28]} rotation={[0.25, 0, -0.32]} material={hairMat}>
                <coneGeometry args={[0.24, 0.46, 5]} />
              </mesh>
              <mesh position={[0, 0.14, -0.55]} material={hairMat}>
                <boxGeometry args={[1.76, 0.78, 0.76]} />
              </mesh>
            </group>
          )}
          {outfit.hairStyle === "bun" && (
            <group>
              <mesh position={[0, 0.65, -0.82]} material={hairMat}>
                <dodecahedronGeometry args={[0.46, 0]} />
              </mesh>
              <mesh position={[0, 0.08, -0.56]} material={hairMat}>
                <boxGeometry args={[1.84, 0.9, 0.78]} />
              </mesh>
            </group>
          )}

          {/* TACTICAL BLACK SUNGLASSES (animated 0 = lowered, 1 = on eyes!) */}
          {sunglasses > 0.02 && (
            <group
              position={[0, 0.05 - (1 - sunglasses) * 0.45, 0.96 + (1 - sunglasses) * 0.18]}
              rotation={[(1 - sunglasses) * 0.5, 0, 0]}
            >
              {/* Left & right dark lenses */}
              <mesh position={[-0.35, 0, 0]} material={flatMat("#090b10", 0.22)}>
                <boxGeometry args={[0.52, 0.28, 0.08]} />
              </mesh>
              <mesh position={[0.35, 0, 0]} material={flatMat("#090b10", 0.22)}>
                <boxGeometry args={[0.52, 0.28, 0.08]} />
              </mesh>
              {/* Bridge */}
              <mesh position={[0, 0.04, 0]} material={flatMat("#161820", 0.35)}>
                <boxGeometry args={[0.24, 0.07, 0.07]} />
              </mesh>
              {/* White glint stripe on lenses */}
              <mesh position={[-0.44, 0.04, 0.045]} rotation={[0, 0, -0.45]} material={flatMat("#8ba2ba", 0.1)}>
                <boxGeometry args={[0.06, 0.2, 0.02]} />
              </mesh>
              <mesh position={[0.26, 0.04, 0.045]} rotation={[0, 0, -0.45]} material={flatMat("#8ba2ba", 0.1)}>
                <boxGeometry args={[0.06, 0.2, 0.02]} />
              </mesh>
              {/* Side arms */}
              <mesh position={[-0.86, 0.02, -0.45]} material={flatMat("#12141a", 0.4)}>
                <boxGeometry args={[0.06, 0.07, 0.95]} />
              </mesh>
              <mesh position={[0.86, 0.02, -0.45]} material={flatMat("#12141a", 0.4)}>
                <boxGeometry args={[0.06, 0.07, 0.95]} />
              </mesh>
            </group>
          )}

          {/* PEN TUCKED BEHIND RIGHT EAR LIKE A SECRET-SERVICE EARPIECE! */}
          {earpiecePen && (
            <group position={[0.98, 0.14, 0.05]} rotation={[0.55, 0.1, -0.15]}>
              <mesh material={flatMat("#2563eb", 0.5)}>
                <cylinderGeometry args={[0.045, 0.045, 0.78, 6]} />
              </mesh>
              <mesh position={[0, 0.44, 0]} material={flatMat("#e2e8f0", 0.3)}>
                <coneGeometry args={[0.045, 0.14, 6]} />
              </mesh>
              <mesh position={[0, -0.36, 0]} material={flatMat("#0f172a", 0.4)}>
                <cylinderGeometry args={[0.055, 0.055, 0.12, 6]} />
              </mesh>
            </group>
          )}
        </group>
      </group>
    </group>
  );
};
