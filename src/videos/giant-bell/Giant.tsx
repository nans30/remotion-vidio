import React, { useMemo } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { clamp, lerp } from "./story";

// ------------------------------------------------------------------ noise
const hash = (x: number, y: number, z: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
const sm = (t: number) => t * t * (3 - 2 * t);
export const vnoise = (x: number, y: number, z: number) => {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = sm(x - xi), yf = sm(y - yi), zf = sm(z - zi);
  const l = (a: number, b: number, t: number) => a + (b - a) * t;
  const c = (dx: number, dy: number, dz: number) => hash(xi + dx, yi + dy, zi + dz);
  return l(
    l(l(c(0, 0, 0), c(1, 0, 0), xf), l(c(0, 1, 0), c(1, 1, 0), xf), yf),
    l(l(c(0, 0, 1), c(1, 0, 1), xf), l(c(0, 1, 1), c(1, 1, 1), xf), yf),
    zf,
  );
};
export const fbm = (x: number, y: number, z: number) => vnoise(x, y, z) * 0.55 + vnoise(x * 2.1, y * 2.1, z * 2.1) * 0.3 + vnoise(x * 4.3, y * 4.3, z * 4.3) * 0.15;

function displace(g: THREE.BufferGeometry, amp: number, freq: number, seed = 0) {
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = fbm(v.x * freq + seed, v.y * freq + seed * 1.7, v.z * freq - seed) - 0.5;
    const len = v.length() || 1;
    v.addScaledVector(v.clone().divideScalar(len), n * amp);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

// ------------------------------------------------------------------ geometry
/** tapered, knobbly limb along +y from 0..len (LatheGeometry with a noisy profile, then displaced) */
export function limbGeo(len: number, r0: number, r1: number, knob = 0.12, seed = 1) {
  const pts: THREE.Vector2[] = [];
  const N = 18;
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const r = lerp(r0, r1, u) * (1 + knob * Math.sin(u * 11 + seed) + knob * 0.6 * Math.sin(u * 23 + seed * 2)) * (i === 0 || i === N ? 0.55 : 1);
    pts.push(new THREE.Vector2(Math.max(0.02, r), u * len));
  }
  const g = new THREE.LatheGeometry(pts, 20);
  return displace(g, Math.min(r0, r1) * 0.35, 1.3, seed);
}

export function ellipsoid(rx: number, ry: number, rz: number, amp = 0.12, freq = 0.9, seed = 3, seg = 40) {
  const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.75));
  g.scale(rx, ry, rz);
  return amp > 0 ? displace(g, amp, freq, seed) : g;
}

function teethGeo(n: number, arc: number, rx: number, rz: number, up: boolean, size = 1) {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < n; i++) {
    const a = lerp(-arc, arc, i / (n - 1));
    const h = (0.36 + ((i * 7) % 5) * 0.07) * size;
    const c = new THREE.ConeGeometry(0.09 * size + (i % 2) * 0.02, h, 5);
    if (!up) c.rotateX(Math.PI); // upper teeth point down
    c.translate(Math.sin(a) * rx, up ? h / 2 : -h / 2, Math.cos(a) * rz);
    c.rotateZ(((i % 3) - 1) * 0.06);
    parts.push(c);
  }
  return mergeGeometries(parts)!;
}

function hairGeo() {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const rr = 1.9 + (i % 3) * 0.12;
    const x = Math.sin(a) * rr * 0.95;
    const z = Math.cos(a) * rr * 0.9 - 0.15;
    const y0 = 2.7 - (Math.abs(Math.sin(a)) * 0.2);
    const len = 3.4 + (i % 4) * 1.1;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x * 0.55, y0 + 0.2, z * 0.55),
      new THREE.Vector3(x, y0 - 0.4, z),
      new THREE.Vector3(x * 1.08, y0 - len * 0.5, z * 1.05 + Math.sin(i) * 0.25),
      new THREE.Vector3(x * 1.1 + Math.cos(i * 1.7) * 0.3, y0 - len, z * 1.05),
    ]);
    parts.push(new THREE.TubeGeometry(curve, 14, 0.035 + (i % 3) * 0.015, 5));
  }
  return mergeGeometries(parts)!;
}

function mossGeo(n: number, spread: THREE.Vector3, size: number, seed: number) {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < n; i++) {
    const g = new THREE.IcosahedronGeometry(size * (0.5 + hash(i, seed, 1) * 0.9), 1);
    g.translate((hash(i, seed, 2) - 0.5) * spread.x, (hash(i, seed, 3) - 0.5) * spread.y, (hash(i, seed, 4) - 0.5) * spread.z);
    parts.push(g);
  }
  return displace(mergeGeometries(parts)!, size * 0.25, 2.0, seed);
}

// ------------------------------------------------------------------ textures
function skinTexture(kind: "giant" | "hill") {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const x = c.getContext("2d")!;
  if (kind === "giant") {
    x.fillStyle = "#7d8574";
    x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 900; i++) {
      const g = 70 + Math.random() * 90;
      x.fillStyle = `rgba(${g * 0.85},${g},${g * 0.8},${0.05 + Math.random() * 0.14})`;
      x.beginPath();
      x.arc(Math.random() * 512, Math.random() * 512, 6 + Math.random() * 38, 0, Math.PI * 2);
      x.fill();
    }
    x.strokeStyle = "rgba(50,40,60,0.35)";
    x.lineWidth = 1.2;
    for (let i = 0; i < 70; i++) {
      x.beginPath();
      let px = Math.random() * 512, py = Math.random() * 512;
      x.moveTo(px, py);
      for (let k = 0; k < 6; k++) {
        px += (Math.random() - 0.5) * 40;
        py += (Math.random() - 0.3) * 40;
        x.lineTo(px, py);
      }
      x.stroke();
    }
    for (let i = 0; i < 160; i++) {
      x.fillStyle = `rgba(${40 + Math.random() * 30},${70 + Math.random() * 50},${30 + Math.random() * 20},${0.10 + Math.random() * 0.2})`;
      x.beginPath();
      x.arc(Math.random() * 512, Math.random() * 512, 5 + Math.random() * 18, 0, Math.PI * 2);
      x.fill();
    }
  } else {
    x.fillStyle = "#5f7a3a";
    x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1400; i++) {
      const gg = Math.random();
      x.fillStyle = gg > 0.78 ? `rgba(120,118,104,${0.25 + Math.random() * 0.3})` : `rgba(${60 + Math.random() * 40},${100 + Math.random() * 70},${40 + Math.random() * 30},${0.25 + Math.random() * 0.3})`;
      x.beginPath();
      x.arc(Math.random() * 512, Math.random() * 512, 3 + Math.random() * 20, 0, Math.PI * 2);
      x.fill();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ------------------------------------------------------------------ GIANT
export interface GiantProps {
  t: number;
  walk: number; // 0..1 walking intensity
  freeze: number; // 0..1 turn to stone
  mouth: number; // 0..1 jaw open
  stare?: number; // 0..1 eyes bulge / pupils shrink
  armSwing?: number;
}

export const Giant: React.FC<GiantProps> = ({ t, walk, freeze, mouth, stare = 0, armSwing = 1 }) => {
  const R = useMemo(() => {
    const skinMap = skinTexture("giant");
    const skin = new THREE.MeshStandardMaterial({ map: skinMap, bumpMap: skinMap, bumpScale: 2.5, roughness: 0.92, metalness: 0 });
    const hair = new THREE.MeshStandardMaterial({ color: "#14120f", roughness: 0.35, metalness: 0.1 });
    const mossM = new THREE.MeshStandardMaterial({ color: "#3c5a2a", roughness: 1 });
    const eyeW = new THREE.MeshStandardMaterial({ color: "#e9e6d6", roughness: 0.25, emissive: "#2a2418", emissiveIntensity: 0.35 });
    const dark = new THREE.MeshStandardMaterial({ color: "#050304", roughness: 1 });
    const mouthIn = new THREE.MeshStandardMaterial({ color: "#2a0709", roughness: 0.6, emissive: "#1a0305", emissiveIntensity: 0.5 });
    const tooth = new THREE.MeshStandardMaterial({ color: "#cdbf8f", roughness: 0.5 });
    const pupil = new THREE.MeshBasicMaterial({ color: "#020202" });
    return {
      skin, hair, mossM, eyeW, dark, mouthIn, tooth, pupil,
      leg: limbGeo(11.4, 1.15, 0.62, 0.1, 1),
      thigh: limbGeo(5.8, 1.3, 1.0, 0.08, 4),
      arm: limbGeo(10.4, 0.82, 0.45, 0.16, 2),
      torso: limbGeo(8.6, 1.95, 1.5, 0.07, 5),
      neck: limbGeo(3.1, 0.78, 0.7, 0.1, 6),
      finger: limbGeo(3.3, 0.14, 0.04, 0.2, 7),
      skull: ellipsoid(2.35, 3.0, 2.45, 0.22, 0.85, 3, 48),
      jaw: ellipsoid(1.75, 1.35, 1.75, 0.14, 1.0, 9, 32),
      brow: ellipsoid(1.55, 0.34, 0.8, 0.05, 1.3, 2, 20),
      foot: ellipsoid(1.1, 0.5, 2.5, 0.1, 0.8, 8, 20),
      toothU: teethGeo(13, 1.05, 1.55, 1.75, false, 1.0),
      toothL: teethGeo(11, 0.95, 1.4, 1.6, true, 0.9),
      hairG: hairGeo(),
      mossHead: mossGeo(26, new THREE.Vector3(3.8, 1.2, 3.8), 0.32, 4),
      mossBody: mossGeo(46, new THREE.Vector3(6.0, 2.2, 3.4), 0.5, 7),
    };
  }, []);

  // stone freeze: desaturate + colder skin, reduce roughness variety
  const col = useMemo(() => new THREE.Color(), []);
  col.lerpColors(new THREE.Color("#ffffff"), new THREE.Color("#8e96a3"), freeze);
  R.skin.color.copy(col);
  R.skin.roughness = lerp(0.92, 1.0, freeze);
  R.mossM.color.set(freeze > 0.5 ? "#47563f" : "#3c5a2a");

  const ph = t * 4.05; // step phase (period = 1.55s)
  const sw = Math.sin(ph) * 0.5 * walk;
  const sw2 = -sw;
  const bob = Math.abs(Math.cos(ph)) * 0.22 * walk;
  const sway = Math.sin(ph) * 0.06 * walk;
  const breath = Math.sin(t * 1.4) * 0.03 * (1 - freeze);
  const lean = 0.2 + 0.1 * walk;
  const headTilt = Math.sin(t * 0.9) * 0.05 * (1 - freeze);
  const jawRot = mouth * 0.62;
  const eyeR = 0.56 + stare * 0.12;
  const pupilS = lerp(1, 0.55, stare);
  const gaze = Math.sin(t * 0.8) * 0.2 * (1 - freeze);

  const Leg = ({ side, swing }: { side: number; swing: number }) => (
    <group position={[side * 1.2, 11.2 + bob, 0]} rotation={[swing, 0, side * 0.04]}>
      <mesh geometry={R.leg} material={R.skin} position={[0, -11.4, 0]} />
      <mesh geometry={R.foot} material={R.skin} position={[0, -11.1, 1.0]} />
    </group>
  );

  const Hand = ({ side, curl }: { side: number; curl: number }) => (
    <group position={[0, -10.3, 0]}>
      <mesh geometry={ellipsoid(0.55, 0.9, 0.35, 0.05, 1, 3, 12)} material={R.skin} position={[0, -0.2, 0]} />
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh
          key={i}
          geometry={R.finger}
          material={R.skin}
          position={[(i - 2) * 0.2 * side, -0.55, (i === 0 ? 0.25 : 0) * side]}
          rotation={[Math.PI + curl * 0.35 + (i % 2) * 0.08, 0, (i - 2) * 0.08]}
          scale={[1, 0.8 + (i % 3) * 0.12, 1]}
        />
      ))}
    </group>
  );

  return (
    <group>
      <Leg side={-1} swing={sw} />
      <Leg side={1} swing={sw2} />
      {/* pelvis + torso (hunched forward) */}
      <group position={[sway * 3, 11.0 + bob + breath, 0]} rotation={[lean, 0, sway]}>
        <mesh geometry={R.torso} material={R.skin} position={[0, -0.4, 0]} />
        <mesh geometry={R.mossBody} material={R.mossM} position={[0, 8.0, -0.4]} />
        {/* shoulders + arms */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 2.55, 7.6, 0.1]} rotation={[(s < 0 ? sw2 : sw) * 0.9 * armSwing - 0.12, 0, s * 0.1]}>
            <mesh geometry={ellipsoid(0.95, 0.85, 0.95, 0.1, 1, 5, 16)} material={R.skin} />
            <mesh geometry={R.arm} material={R.skin} position={[0, -10.4, 0]} />
            <Hand side={s} curl={0.3 + Math.sin(t * 2 + s) * 0.1} />
          </group>
        ))}
        <mesh geometry={R.neck} material={R.skin} position={[0, 7.7, 0.4]} rotation={[0.28, 0, 0]} />
        {/* head */}
        <group position={[0, 11.1, 1.6]} rotation={[0.18 - lean * 0.4, gaze * 0.4, headTilt]}>
          <mesh geometry={R.skull} material={R.skin} />
          <mesh geometry={R.hairG} material={R.hair} />
          <mesh geometry={R.mossHead} material={R.mossM} position={[0, 2.5, -0.3]} />
          {/* brow */}
          <mesh geometry={R.brow} material={R.skin} position={[0, 0.95, 1.95]} rotation={[-0.2, 0, 0]} />
          {/* eyes */}
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 1.0, 0.35, 1.95]}>
              <mesh material={R.dark} position={[0, 0, -0.1]} scale={[0.82, 0.86, 0.45]}>
                <sphereGeometry args={[0.95, 20, 14]} />
              </mesh>
              <mesh material={R.eyeW} position={[0, 0, 0.14]} scale={[1, 1, 1]}>
                <sphereGeometry args={[eyeR, 24, 18]} />
              </mesh>
              <mesh material={R.pupil} position={[gaze * 0.15, -0.02, eyeR - 0.02]} scale={[pupilS, pupilS, 0.25]}>
                <sphereGeometry args={[0.2, 14, 10]} />
              </mesh>
            </group>
          ))}
          {/* nose */}
          <mesh geometry={ellipsoid(0.16, 0.7, 0.2, 0, 1, 1, 10)} material={R.skin} position={[0, -0.55, 2.35]} rotation={[-0.25, 0, 0]} />
          {[-1, 1].map((s) => (
            <mesh key={s} material={R.dark} position={[s * 0.24, -1.0, 2.28]} scale={[0.55, 1, 0.5]}>
              <sphereGeometry args={[0.16, 8, 6]} />
            </mesh>
          ))}
          {/* mouth cavity */}
          <mesh material={R.mouthIn} position={[0, -1.95, 1.2]} scale={[1.05, 0.15 + mouth * 1.05, 1.05]}>
            <sphereGeometry args={[1.0, 24, 16]} />
          </mesh>
          <mesh geometry={R.toothU} material={R.tooth} position={[0, -1.45 - mouth * 0.05, 0.2]} />
          {/* jaw */}
          <group position={[0, -1.55, 0.2]} rotation={[jawRot, 0, 0]}>
            <mesh geometry={R.jaw} material={R.skin} position={[0, -1.3, 0.55]} />
            <mesh geometry={R.toothL} material={R.tooth} position={[0, -0.7, 0.3]} />
          </group>
        </group>
      </group>
    </group>
  );
};

// ------------------------------------------------------------------ HILL (the frozen giant by day)
export const HillGiant: React.FC<{ eyeOpen: number; t: number }> = ({ eyeOpen, t }) => {
  const R = useMemo(() => {
    const tex = skinTexture("hill");
    tex.repeat.set(3, 2);
    const grass = new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 3, roughness: 1 });
    const stone = new THREE.MeshStandardMaterial({ color: "#7c7f78", roughness: 1 });
    const rock = new THREE.MeshStandardMaterial({ color: "#6e716a", roughness: 1 });
    const eyeW = new THREE.MeshStandardMaterial({ color: "#efe8d2", roughness: 0.25, emissive: "#3a2a12", emissiveIntensity: 0.55 });
    const iris = new THREE.MeshStandardMaterial({ color: "#b3a21e", roughness: 0.3, emissive: "#6a5a08", emissiveIntensity: 0.8 });
    const slit = new THREE.MeshBasicMaterial({ color: "#020202" });
    const dark = new THREE.MeshStandardMaterial({ color: "#060504", roughness: 1 });
    // a curled-up giant: big mound + shoulder hump + knee hump, all noise displaced
    return {
      grass, stone, rock, eyeW, iris, slit, dark,
      mound: ellipsoid(20, 11.5, 16, 1.6, 0.18, 11, 56),
      hump: ellipsoid(9, 7, 8, 1.2, 0.25, 5, 32),
      knee: ellipsoid(7, 5.5, 6, 1.0, 0.3, 8, 28),
      lid: ellipsoid(1.55, 1.7, 1.15, 0.12, 1.8, 4, 20),
      moss: mossGeo(60, new THREE.Vector3(30, 3, 22), 1.0, 9),
    };
  }, []);
  const open = clamp(eyeOpen);
  return (
    <group>
      <mesh geometry={R.mound} material={R.grass} position={[0, 2.0, 0]} />
      <mesh geometry={R.hump} material={R.grass} position={[12, 10, -3]} />
      <mesh geometry={R.knee} material={R.grass} position={[-5, 6, 14]} />
      <mesh geometry={R.moss} material={R.stone} position={[0, 12, 0]} />
      {/* the two "stones" = eyelids, set on the outer -x face of the mound */}
      {[-1, 1].map((s) => (
        <group key={s} position={[-17.2, 8.3, s * 2.65]}>
          <mesh material={R.dark} position={[0.4, 0, 0]} scale={[0.55, 1.1, 1.0]}>
            <sphereGeometry args={[1.6, 18, 14]} />
          </mesh>
          <mesh material={R.eyeW} position={[-0.25, 0, 0]} rotation={[0, 0, 0]}>
            <sphereGeometry args={[1.28, 28, 22]} />
          </mesh>
          <mesh material={R.iris} position={[-1.12, 0, 0]} scale={[0.35, 1, 1]}>
            <sphereGeometry args={[0.8, 20, 16]} />
          </mesh>
          <mesh material={R.slit} position={[-1.37, 0, 0]} scale={[0.25, 1, 0.22]}>
            <sphereGeometry args={[0.7, 14, 12]} />
          </mesh>
          {/* stone eyelid slides up when eyes open */}
          <mesh geometry={R.lid} material={R.rock} position={[-0.6, open * 2.2, 0]} scale={[1, 1 - open * 0.55, 1]} rotation={[0, 0, 0.0]} />
        </group>
      ))}
    </group>
  );
};

// ------------------------------------------------------------------ the thin dark hand that rings the bell
export const BellHand: React.FC<{ t: number; show: number }> = ({ t, show }) => {
  const R = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ color: "#0b0b10", roughness: 0.4, metalness: 0.2 });
    const claw = new THREE.MeshStandardMaterial({ color: "#d9d4c0", roughness: 0.5 });
    const fingers: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 4; i++) {
      const o = (i - 1.5) * 0.11;
      const c = new THREE.CatmullRomCurve3([
        new THREE.Vector3(o, 0, 0),
        new THREE.Vector3(o * 1.2, -0.4, 0.18 + i * 0.02),
        new THREE.Vector3(o * 1.1, -0.72, 0.5),
        new THREE.Vector3(o * 0.9, -0.82, 0.88),
      ]);
      fingers.push(new THREE.TubeGeometry(c, 16, 0.032, 6));
    }
    const arm = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.25, 3.6, -1.4),
      new THREE.Vector3(0.12, 2.1, -1.1),
      new THREE.Vector3(0.0, 0.9, -0.55),
      new THREE.Vector3(0.0, 0.0, -0.12),
    ]);
    return { m, claw, fingers: mergeGeometries(fingers)!, arm: new THREE.TubeGeometry(arm, 24, 0.075, 8), claws: mergeGeometries([0, 1, 2, 3].map((i) => {
      const g = new THREE.ConeGeometry(0.035, 0.2, 5);
      g.rotateX(Math.PI / 2 + 0.3);
      g.translate((i - 1.5) * 0.11 * 0.9, -0.84, 0.97);
      return g;
    }))! };
  }, []);
  if (show <= 0) return null;
  const grip = 0.5 + Math.sin(t * 3.2) * 0.04;
  return (
    <group position={[0, 11.9 - (1 - show) * 2.2, 0.55]} scale={1.0}>
      <mesh geometry={R.arm} material={R.m} />
      <mesh position={[0, 0.02, -0.1]} material={R.m} scale={[0.34, 0.3, 0.2]}>
        <sphereGeometry args={[0.6, 12, 10]} />
      </mesh>
      <group rotation={[grip * 0.1, 0, 0]}>
        <mesh geometry={R.fingers} material={R.m} />
        <mesh geometry={R.claws} material={R.claw} />
      </group>
    </group>
  );
};
