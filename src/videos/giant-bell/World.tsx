import React, { useMemo } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Avatar, type Outfit, type Pose } from "../../robmotion-engine/Avatar";
import type { Expr } from "../../robmotion-engine/face";
import { idle, run, pointUp, point } from "../../robmotion-engine/poses";
import { BellHand, Giant, HillGiant, fbm } from "./Giant";
import { BELL_HITS, bellAngle, clamp, easeIO, easeOut, freezeK, giantX, lerp, phaseAt, stepTimes, type Phase } from "./story";

// ------------------------------------------------------------------ environment per time of day
const ENV: Record<Phase, { top: string; bottom: string; fog: string; near: number; far: number; hemiS: string; hemiG: string; hemiI: number; dirC: string; dirI: number; dirP: [number, number, number]; win: number; stars: number }> = {
  night: { top: "#04091a", bottom: "#1c2f55", fog: "#0b1530", near: 14, far: 150, hemiS: "#5b78b8", hemiG: "#1b2230", hemiI: 0.95, dirC: "#9db8ff", dirI: 1.55, dirP: [60, 70, 40], win: 1, stars: 1 },
  dawn: { top: "#18284a", bottom: "#7b8fb0", fog: "#56678a", near: 22, far: 170, hemiS: "#8aa0c8", hemiG: "#2d3340", hemiI: 1.05, dirC: "#b7c8ee", dirI: 1.2, dirP: [-50, 40, 40], win: 0.6, stars: 0.3 },
  day: { top: "#6aa6e6", bottom: "#d9ecff", fog: "#c3dbf2", near: 70, far: 300, hemiS: "#c2dcff", hemiG: "#6b7a4c", hemiI: 1.15, dirC: "#fff0d2", dirI: 2.6, dirP: [30, 60, 35], win: 0.0, stars: 0 },
};

const SkyDome: React.FC<{ top: string; bottom: string }> = ({ top, bottom }) => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: { top: { value: new THREE.Color() }, bottom: { value: new THREE.Color() } },
        vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
        fragmentShader: "uniform vec3 top; uniform vec3 bottom; varying vec3 vP; void main(){ float h = clamp(vP.y*1.6+0.05,0.0,1.0); gl_FragColor = vec4(mix(bottom, top, pow(h,0.7)),1.0); }",
      }),
    [],
  );
  mat.uniforms.top.value.set(top);
  mat.uniforms.bottom.value.set(bottom);
  return (
    <mesh renderOrder={-10} material={mat}>
      <sphereGeometry args={[420, 24, 16]} />
    </mesh>
  );
};

const Stars: React.FC<{ k: number }> = ({ k }) => {
  const g = useMemo(() => {
    const p = new Float32Array(600 * 3);
    for (let i = 0; i < 600; i++) {
      const u = Math.random() * Math.PI * 2;
      const v = Math.acos(Math.random() * 0.95 + 0.05);
      p.set([Math.sin(v) * Math.cos(u) * 380, Math.cos(v) * 380, Math.sin(v) * Math.sin(u) * 380], i * 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(p, 3));
    return geo;
  }, []);
  if (k <= 0) return null;
  return (
    <points geometry={g}>
      <pointsMaterial color="#dfe8ff" size={2.2} sizeAttenuation={false} fog={false} transparent opacity={k} />
    </points>
  );
};

// ------------------------------------------------------------------ outfits
const HERO: Outfit = { skin: "#efc59d", hair: "#4a2a1a", shirt: "#c8362f", sleeve: "#c8362f", pants: "#27408b", shoes: "#2a2018", hat: "none" };
const GRANDPA: Outfit = { skin: "#e3b790", hair: "#dcdcdc", shirt: "#2d3b57", sleeve: "#2d3b57", pants: "#222", shoes: "#111", hat: "none", beard: "#e4e4e4" };
const KIDS: Outfit[] = [
  { skin: "#e8b88f", hair: "#1f1612", shirt: "#e8c33a", sleeve: "#e8c33a", pants: "#3a6f3a", shoes: "#222", hat: "none" },
  { skin: "#c58c63", hair: "#2a1a10", shirt: "#7a4ac4", sleeve: "#7a4ac4", pants: "#333a55", shoes: "#222", hat: "none" },
  { skin: "#f1cfae", hair: "#a8481d", shirt: "#3aa0d8", sleeve: "#3aa0d8", pants: "#7a2d2d", shoes: "#222", hat: "none" },
];

// ------------------------------------------------------------------ hero timeline
interface HeroState {
  pos: [number, number, number];
  yaw: number;
  pose: Pose;
  expr: Expr;
  visible: boolean;
}
const P = (p: Partial<Pose>, t = 0): Pose => ({ ...idle(t), ...p });

function heroState(t: number): HeroState {
  const base = (pos: [number, number, number], yaw: number, pose: Pose, expr: Expr): HeroState => ({ pos, yaw, pose, expr, visible: true });
  if (t < 5.24) return base([5.4, 0, 1.4], Math.PI / 2 - 0.15, P({ la: [1.5, 0.5], ra: [1.5, -0.5], hp: 0.5, bob: 0 }, t), "terrified");
  if (t < 7.66) return base([6.0, 0, 3.0], -Math.PI / 2 + 0.2, P({ hp: 0.5 }, t), "worried");
  if (t < 11.47) return base([3.4, 0, 2.7], -Math.PI / 2 + 0.25, pointUp(t), "smile");
  if (t < 16.9) return base([4.2, 0, 2.3], Math.PI / 2 - 0.2, point(t, "r"), "smile");
  if (t < 19.7) return base([3.2, 0, 2.9], -Math.PI / 2 + 0.3, P({ hp: 0.4, la: [0.25, 0.2], ra: [0.25, -0.2] }, t), "worried");
  if (t < 22.94) return base([4.2, 0, 1.4], Math.PI / 2 - 0.08, P({ hp: 0.05, la: [0.15, 0.15], ra: [0.15, -0.15] }, t), "shock");
  if (t < 26.98) return { pos: [8.5, 0, 1.0], yaw: 0, pose: idle(t), expr: "shock", visible: false };
  if (t < 29.12) {
    const k = easeOut((t - 26.98) / 0.7);
    return base([14.9, 0, 0.5], 2.58, P({ sit: 0.55 * k, lean: 0.75 * k, ra: [lerp(0, 1.45, k), -0.05], la: [0.3, 0.2], hp: -0.2 }, t), "shock");
  }
  if (t < 36.0) {
    const u = clamp((t - 29.12) / (35.4 - 29.12));
    const x = lerp(10.5, 1.55, easeIO(u));
    return base([x, 0, 0.3], -Math.PI / 2, run(t), "terrified");
  }
  if (t < 39.4) {
    const u = clamp((t - 36.0) / 3.3);
    const y = lerp(0.22, 9.95, u);
    const a = y * 0.92 + 0.7;
    return base([Math.cos(a) * 0.95, y, Math.sin(a) * 0.95], -a - Math.PI / 2 + 0.4, P({ la: [Math.sin(t * 9) * 0.7, 0.1], ra: [-Math.sin(t * 9) * 0.7, 0.1], ll: Math.sin(t * 9) * 0.6, rl: -Math.sin(t * 9) * 0.6, bob: 0.02 }, t), "terrified");
  }
  if (t < 43.61) {
    const swing = t > 41.5 ? Math.sin(((t - 41.5) / 2.1) * Math.PI * 2) * 0.25 : 0;
    return base([-0.75, 10.15, 0.9], Math.PI * 0.85, P({ la: [2.5 + swing, 0.2], ra: [2.3 - swing, -0.2], hp: 0.3, bob: Math.sin(t * 14) * 0.03 }, t), "terrified");
  }
  if (t < 47.0) {
    const k = clamp((t - 43.61) / 0.18);
    return base([-0.75, 10.15, 0.9], Math.PI * 0.85, P({ la: [lerp(2.5, 1.1, k), 0.2], ra: [lerp(2.3, 1.0, k), -0.2], hp: 0.1 }, t), "shock");
  }
  if (t < 52.23) return base([-0.2, 10.15, 0.4], Math.PI / 2, P({ la: [0.1, 0.1], ra: [0.1, 0.1], hp: 0.15, bob: Math.sin(t * 20) * 0.015 }, t), "terrified");
  if (t < 55.15) return base([2.3, 0, 2.4], 0.83, P({ lean: 0.2 + Math.sin(t * 3.5) * 0.05, la: [0.1, 0.1], ra: [0.1, 0.1], hp: -0.1 }, t), t < 54 ? "worried" : "calm");
  if (t < 62.29) return { pos: [4.0, 0, 7.0], yaw: 0, pose: idle(t), expr: "uneasy", visible: false };
  if (t < 64.57) return base([2.3, 0, 2.4], 0.16, P({ hp: 0.05, la: [0.1, 0.1], ra: [0.1, 0.1], bob: Math.sin(t * 22) * 0.012 }, t), "terrified");
  return { pos: [2.3, 0, 2.4], yaw: 0, pose: idle(t), expr: "neutral", visible: false };
}

// ------------------------------------------------------------------ giant timeline
interface GiantState {
  visible: boolean;
  pos: [number, number, number];
  scale: number;
  walk: number;
  mouth: number;
  stare: number;
  armSwing: number;
}
function giantState(t: number): GiantState {
  if (t < 5.24) return { visible: true, pos: [12.8, 0, 0], scale: 0.5, walk: 0, mouth: easeOut((t + 0.1) / 0.8), stare: 0.6, armSwing: 0 };
  if (t < 24.0) return { visible: false, pos: [0, 0, 0], scale: 1, walk: 0, mouth: 0, stare: 0, armSwing: 1 };
  if (t < 44.4) return { visible: true, pos: [giantX(t), 0, 0], scale: 1, walk: 1, mouth: 0.1, stare: 0, armSwing: 1 };
  if (t < 47.0) {
    const k = easeOut((t - 44.4) / 0.35);
    return { visible: true, pos: [9.2, 0, 0], scale: 1, walk: 1 - k, mouth: 0.15, stare: 0.4, armSwing: 1 };
  }
  if (t < 64.4) return { visible: true, pos: [8.7, -2.0, 0], scale: 0.6, walk: 0, mouth: t < 50 ? 0.25 : 0.05, stare: t < 50.8 ? 1 : 0.2, armSwing: 0 };
  return { visible: false, pos: [0, 0, 0], scale: 1, walk: 0, mouth: 0, stare: 0, armSwing: 0 };
}

// ------------------------------------------------------------------ town
function brickTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const x = c.getContext("2d")!;
  x.fillStyle = "#7d6f60";
  x.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 16; r++) {
    for (let k = 0; k < 8; k++) {
      const g = 90 + Math.random() * 60;
      x.fillStyle = `rgb(${g + 25},${g + 8},${g - 14})`;
      x.fillRect(k * 32 + (r % 2) * 16 + 1, r * 16 + 1, 30, 14);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 6);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const HOUSE_COLORS = ["#d9c9a3", "#c98f6a", "#8aa6a0", "#d4b04a", "#b86a5a", "#a9b6c2", "#c7a88a"];
const ROOF_COLORS = ["#7a2f2a", "#4a3b34", "#2f4a5a", "#6b3a2a"];

const Town: React.FC<{ win: number; day: boolean }> = ({ win, day }) => {
  const R = useMemo(() => {
    const houses: { x: number; z: number; w: number; d: number; h: number; c: string; r: string; face: number }[] = [];
    const xs = [-14, -7, 7.5, 15, 23, 31];
    xs.forEach((x, i) => {
      for (const side of [-1, 1]) {
        const rr = (n: number) => Math.abs(Math.sin(i * 12.9 + side * 3.3 + n)) % 1;
        houses.push({ x: x + rr(1) * 1.5, z: side * (7.6 + rr(2) * 1.3), w: 4.6 + rr(3) * 1.8, d: 5 + rr(4) * 1.6, h: 4.6 + rr(5) * 3.2, c: HOUSE_COLORS[(i * 2 + (side > 0 ? 1 : 0)) % HOUSE_COLORS.length], r: ROOF_COLORS[(i + (side > 0 ? 1 : 0)) % ROOF_COLORS.length], face: -side });
      }
    });
    // cobbles
    const cob: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 72; i++) {
      for (let j = 0; j < 9; j++) {
        const g = new THREE.BoxGeometry(0.98, 0.12 + fbm(i, j, 0) * 0.08, 0.98);
        g.translate(-12 + i * 1.04 + (j % 2) * 0.5, 0, -4.5 + j * 1.04);
        const col = new Float32Array(g.attributes.position.count * 3);
        const s = 0.38 + fbm(i * 0.7, j * 0.7, 3) * 0.32;
        for (let k = 0; k < g.attributes.position.count; k++) col.set([s, s * 0.95, s * 0.88], k * 3);
        g.setAttribute("color", new THREE.BufferAttribute(col, 3));
        cob.push(g);
      }
    }
    // pines
    const pines: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 90; i++) {
      const a = i * 2.399;
      const x = -30 + ((i * 37) % 160);
      const z = (i % 2 ? 1 : -1) * (18 + ((i * 13) % 40));
      const h = 6 + ((i * 7) % 6);
      const g = new THREE.ConeGeometry(2 + ((i * 3) % 3) * 0.4, h, 7);
      g.translate(x + Math.sin(a), h / 2 + 0.2, z);
      pines.push(g);
    }
    return {
      houses,
      cobbles: mergeGeometries(cob)!,
      pines: mergeGeometries(pines)!,
      roofGeo: new THREE.ConeGeometry(1, 1, 4),
      boxGeo: new THREE.BoxGeometry(1, 1, 1),
    };
  }, []);

  const windowCol = day ? "#9fb8d0" : "#ffcf70";
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[40, -0.02, 0]}>
        <planeGeometry args={[600, 400]} />
        <meshStandardMaterial color={day ? "#6b8a4a" : "#1e2a26"} roughness={1} />
      </mesh>
      <mesh geometry={R.cobbles}>
        <meshStandardMaterial vertexColors roughness={0.9} />
      </mesh>
      <mesh geometry={R.pines}>
        <meshStandardMaterial color={day ? "#2e5a34" : "#0e1c1a"} roughness={1} />
      </mesh>
      {R.houses.map((h, i) => (
        <group key={i} position={[h.x, 0, h.z]}>
          <mesh geometry={R.boxGeo} scale={[h.w, h.h, h.d]} position={[0, h.h / 2, 0]}>
            <meshStandardMaterial color={h.c} roughness={0.9} />
          </mesh>
          <mesh geometry={R.roofGeo} scale={[h.w * 0.78, 2.6, h.d * 0.78]} position={[0, h.h + 1.3, 0]} rotation={[0, Math.PI / 4, 0]}>
            <meshStandardMaterial color={h.r} roughness={0.85} />
          </mesh>
          <mesh geometry={R.boxGeo} scale={[0.7, 1.6, 0.7]} position={[h.w * 0.25, h.h + 1.6, h.d * 0.1]}>
            <meshStandardMaterial color="#51423a" roughness={1} />
          </mesh>
          {/* windows facing the street */}
          {[-1, 0, 1].map((k) => (
            <mesh key={k} geometry={R.boxGeo} scale={[0.1, 1.0, 0.8]} position={[h.face * (h.w / 2 + 0.03) * 0 + 0, 0, 0]} visible={false} />
          ))}
          {[-1, 1].map((k) => (
            <mesh key={k} position={[k * h.w * 0.25, h.h * 0.55, h.face * (h.d / 2 + 0.03)]} scale={[0.9, 1.15, 0.05]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color={windowCol} emissive={windowCol} emissiveIntensity={win * 2.2 + (day ? 0.05 : 0.0)} roughness={0.5} />
            </mesh>
          ))}
          <mesh position={[0, 1.0, h.face * (h.d / 2 + 0.03)]} scale={[0.9, 2.0, 0.05]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#3b2a20" roughness={1} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

// ------------------------------------------------------------------ tower + bell
const Tower: React.FC<{ t: number; night: boolean }> = ({ t, night }) => {
  const R = useMemo(() => {
    const brick = brickTexture();
    const stairs: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 27; i++) {
      const a = i * 0.52 + 0.7;
      const g = new THREE.BoxGeometry(0.62, 0.12, 0.42);
      g.rotateY(-a);
      g.translate(Math.cos(a) * 0.95, 0.12 + i * 0.37, Math.sin(a) * 0.95);
      stairs.push(g);
    }
    const prof: THREE.Vector2[] = [];
    const pts: [number, number][] = [[0.0, 0.0], [0.78, 0.0], [0.82, 0.04], [0.74, 0.14], [0.64, 0.4], [0.5, 0.7], [0.36, 0.95], [0.26, 1.15], [0.16, 1.25], [0.0, 1.28]];
    pts.forEach(([r, y]) => prof.push(new THREE.Vector2(r, y)));
    return {
      brick,
      stairs: mergeGeometries(stairs)!,
      bell: new THREE.LatheGeometry(prof, 28),
    };
  }, []);

  const ang = bellAngle(t);
  const snapped = t >= 39.0;
  const fall = easeIn(clamp((t - 39.0) / 0.5));
  return (
    <group>
      {/* shaft */}
      <mesh position={[0, 5, 0]}>
        <boxGeometry args={[3, 10, 3]} />
        <meshStandardMaterial map={R.brick} roughness={0.95} side={THREE.DoubleSide} color={night ? "#b8b0c8" : "#ffffff"} />
      </mesh>
      {/* door + lit slit windows */}
      <mesh position={[0, 1.1, 1.52]}>
        <boxGeometry args={[1.0, 2.2, 0.06]} />
        <meshStandardMaterial color="#2b1c12" roughness={1} />
      </mesh>
      {[3.0, 5.2, 7.4].map((y) => (
        <mesh key={y} position={[0, y, 1.52]}>
          <boxGeometry args={[0.28, 0.8, 0.05]} />
          <meshStandardMaterial color="#ffcf70" emissive="#ffcf70" emissiveIntensity={night ? 2.2 : 0.1} />
        </mesh>
      ))}
      {/* stairs */}
      <mesh geometry={R.stairs}>
        <meshStandardMaterial color="#6a5a48" roughness={1} />
      </mesh>
      <mesh position={[0, 5, 0]}>
        <cylinderGeometry args={[0.16, 0.16, 10, 10]} />
        <meshStandardMaterial color="#4a3a2c" roughness={1} />
      </mesh>
      {/* belfry floor, pillars, roof */}
      <mesh position={[0, 10.0, 0]}>
        <boxGeometry args={[3.5, 0.3, 3.5]} />
        <meshStandardMaterial map={R.brick} roughness={1} />
      </mesh>
      {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => (
        <mesh key={`${sx}${sz}`} position={[sx * 1.55, 11.3, sz * 1.55]}>
          <boxGeometry args={[0.36, 2.5, 0.36]} />
          <meshStandardMaterial map={R.brick} roughness={1} />
        </mesh>
      )))}
      <mesh position={[0, 12.65, 0]}>
        <boxGeometry args={[3.8, 0.3, 3.8]} />
        <meshStandardMaterial color="#4a3b34" roughness={1} />
      </mesh>
      <mesh position={[0, 14.2, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[3.2, 3.1, 4]} />
        <meshStandardMaterial color="#8a3a32" roughness={0.9} emissive="#3a1410" emissiveIntensity={0.6} />
      </mesh>
      {/* bell beam + swinging bell */}
      <mesh position={[0, 12.2, 0]}>
        <boxGeometry args={[0.2, 0.2, 3.2]} />
        <meshStandardMaterial color="#3a2a1c" roughness={1} />
      </mesh>
      <group position={[0, 12.1, 0]} rotation={[0, 0, ang]}>
        <mesh geometry={R.bell} position={[0, -1.35, 0]} scale={1.05}>
          <meshStandardMaterial color="#b98a34" roughness={0.32} metalness={0.7} emissive="#3f2808" emissiveIntensity={0.55} />
        </mesh>
        <mesh position={[0, -0.05, 0]}>
          <boxGeometry args={[0.16, 0.2, 0.2]} />
          <meshStandardMaterial color="#3a2a1c" />
        </mesh>
      </group>
      {/* rope: long before 39s, snapped stub + falling piece after */}
      {!snapped ? (
        <mesh position={[0.1, 11.0, 0.55]}>
          <cylinderGeometry args={[0.025, 0.025, 2.4, 6]} />
          <meshStandardMaterial color="#c8b48a" roughness={1} />
        </mesh>
      ) : (
        <>
          <mesh position={[0.1, 11.5, 0.55]}>
            <cylinderGeometry args={[0.025, 0.03, 1.4, 6]} />
            <meshStandardMaterial color="#c8b48a" roughness={1} />
          </mesh>
          <mesh position={[0.1, 10.5 - fall * 0.3, 0.55 + fall * 0.35]} rotation={[fall * 1.3, 0, 0.2]}>
            <cylinderGeometry args={[0.025, 0.025, 1.1, 6]} />
            <meshStandardMaterial color="#c8b48a" roughness={1} />
          </mesh>
        </>
      )}
    </group>
  );
};
const easeIn = (x: number) => x * x;

// ------------------------------------------------------------------ footprints & crater
const FOOT_POS: [number, number][] = [[16.4, -1.6], [31.6, 1.7], [46.8, -1.5]];
const Footprints: React.FC<{ t: number }> = ({ t }) => {
  const R = useMemo(() => {
    const pit = new THREE.CircleGeometry(1, 40);
    pit.scale(3.6, 1.8, 1);
    const rim = new THREE.TorusGeometry(1, 0.1, 8, 40);
    rim.scale(3.7, 1.9, 0.6);
    return { pit, rim };
  }, []);
  if (t < 19) return null;
  return (
    <group>
      {FOOT_POS.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]} rotation={[0, i === 1 ? 0.08 : -0.06, 0]}>
          <mesh geometry={R.pit} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.07, 0]}>
            <meshStandardMaterial color="#071018" roughness={0.04} metalness={0.85} emissive="#0a1830" emissiveIntensity={0.6} />
          </mesh>
          <mesh geometry={R.rim} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08, 0]}>
            <meshStandardMaterial color="#2b2822" roughness={1} />
          </mesh>
          {/* mud splashes */}
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <mesh key={k} position={[Math.cos(k * 1.1) * 4.1, 0.1, Math.sin(k * 1.1) * 2.1]} scale={[0.5 + (k % 3) * 0.2, 0.2, 0.4]}>
              <sphereGeometry args={[0.4, 8, 6]} />
              <meshStandardMaterial color="#2b2620" roughness={1} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
};

const Crater: React.FC = () => (
  <group position={[65.5, 0, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
      <circleGeometry args={[22, 40]} />
      <meshStandardMaterial color="#131814" roughness={1} />
    </mesh>
    {[...Array(22)].map((_, i) => {
      const a = (i / 22) * Math.PI * 2;
      return (
        <mesh key={i} position={[Math.cos(a) * 21, 0.4, Math.sin(a) * 17]} scale={[1.8, 0.9 + (i % 3) * 0.5, 1.8]}>
          <icosahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color="#2a2d28" roughness={1} />
        </mesh>
      );
    })}
  </group>
);

// ------------------------------------------------------------------ memorial photo of the grandfather
const Memorial: React.FC<{ t: number }> = ({ t }) => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 96;
    const x = c.getContext("2d")!;
    x.fillStyle = "#17120d";
    x.fillRect(0, 0, 256, 96);
    x.fillStyle = "#e8dcc0";
    x.font = "bold 30px serif";
    x.textAlign = "center";
    x.fillText("KAKEK SALIM", 128, 38);
    x.font = "24px serif";
    x.fillText("1951 - 2016", 128, 76);
    const tx = new THREE.CanvasTexture(c);
    tx.colorSpace = THREE.SRGBColorSpace;
    return tx;
  }, []);
  const flick = 1.4 + Math.sin(t * 17) * 0.25 + Math.sin(t * 29) * 0.15;
  return (
    <group position={[1.0, 1.55, 1.56]}>
      <mesh>
        <boxGeometry args={[0.8, 1.0, 0.06]} />
        <meshStandardMaterial color="#2b1a0e" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.02, 0.035]}>
        <boxGeometry args={[0.66, 0.84, 0.01]} />
        <meshStandardMaterial color="#8c8470" roughness={0.9} />
      </mesh>
      <group position={[0, -0.12, 0.08]}>
        <Avatar o={GRANDPA} expr="calm" scale={0.12} pos={[0, 0, 0]} pose={{ ...idle(0), bob: 0 }} />
      </group>
      {/* black mourning ribbon */}
      <mesh position={[0.32, 0.42, 0.06]} rotation={[0, 0, -0.78]}>
        <boxGeometry args={[0.5, 0.1, 0.02]} />
        <meshStandardMaterial color="#050505" />
      </mesh>
      <mesh position={[0, -0.65, 0.14]}>
        <planeGeometry args={[0.7, 0.26]} />
        <meshBasicMaterial map={tex} />
      </mesh>
      {/* candle */}
      <mesh position={[0.0, -0.95, 0.3]}>
        <cylinderGeometry args={[0.05, 0.05, 0.28, 10]} />
        <meshStandardMaterial color="#ece0c0" emissive="#6a5a30" emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[0, -0.76, 0.3]} scale={[0.6, 1.3, 0.6]}>
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshBasicMaterial color="#ffd27a" />
      </mesh>
      <pointLight position={[0, -0.6, 0.55]} color="#ffb860" intensity={flick} distance={3} decay={1.6} />
    </group>
  );
};

// ------------------------------------------------------------------ hill surface helper (for kids)
const hillY = (x: number, z: number) => {
  const dx = (x - 65.5) / 20;
  const dz = z / 16;
  const q = 1 - dx * dx - dz * dz;
  return q <= 0 ? 0 : 2.0 + 11.5 * Math.sqrt(q);
};

// ------------------------------------------------------------------ whole world
export const World: React.FC<{ frame: number; fps?: number }> = ({ frame, fps = 30 }) => {
  const t = frame / fps;
  const phase = phaseAt(t);
  const env = ENV[phase];
  const day = phase === "day";
  const night = phase !== "day";

  const hs = heroState(t);
  const gs = giantState(t);
  const frz = freezeK(t);

  // eyes of the hill open on the last shot
  const eyeOpen = t < 65.55 ? 0 : t < 65.95 ? easeOut((t - 65.55) / 0.3) * 0.35 : t < 66.2 ? 0.35 - ((t - 65.95) / 0.25) * 0.3 : easeOut((t - 66.2) / 0.5);

  const bellFlash = t >= 43.62 && t < 44.5 ? 1 - (t - 43.62) / 0.88 : 0;
  const ring = t >= 43.62 && t < 44.6 ? (t - 43.62) / 0.98 : -1;
  const showHand = t >= 57.5 && t < 62.6;
  const handIn = easeOut((t - 57.7) / 0.9);
  const eyesDark = t >= 60.8 && t < 62.4;

  // belfry lamp & tower-interior lantern (follows hero on the stairs)
  const lanternY = t >= 36 && t < 39.4 ? hs.pos[1] + 1.4 : 3;

  const stepNear = stepTimes.some((s) => t >= s && t < s + 0.12);

  return (
    <group>
      <SkyDome top={env.top} bottom={env.bottom} />
      <Stars k={env.stars} />
      {night && (
        <mesh position={[170, 92, -70]}>
          <sphereGeometry args={[11, 24, 16]} />
          <meshBasicMaterial color="#e6eeff" fog={false} />
        </mesh>
      )}
      <color attach="background" args={[env.bottom]} />
      <fog attach="fog" args={[env.fog, env.near, env.far]} />
      <hemisphereLight args={[env.hemiS, env.hemiG, env.hemiI]} />
      <directionalLight position={env.dirP} color={env.dirC} intensity={env.dirI} />
      {night && <directionalLight position={[-30, 20, -30]} color="#5a74b8" intensity={0.5} />}

      <Town win={env.win} day={day} />
      <Tower t={t} night={night} />
      <Footprints t={t} />
      {!day && t >= 16.9 && <Crater />}
      {gs.visible && (
        <>
          <pointLight position={[gs.pos[0] - 9 * gs.scale, gs.pos[1] + 21.6 * gs.scale + 1.5, 3.5 * gs.scale]} color="#cfe0ff" intensity={day ? 0 : 12} distance={65 * gs.scale + 10} decay={1.25} />
          <pointLight position={[gs.pos[0] - 4 * gs.scale, gs.pos[1] + 12 * gs.scale, -6 * gs.scale]} color="#ff9a5a" intensity={day ? 0 : 4.2} distance={42 * gs.scale + 6} decay={1.35} />
        </>
      )}
      {night && (
        <>
          <pointLight position={[0, 10.9, 0.2]} color="#ffb352" intensity={bellFlash > 0 ? 18 * bellFlash + 3 : 3.4} distance={14} decay={1.5} />
          <pointLight position={[0.2, lanternY, 0.2]} color="#ff9d4a" intensity={3.6} distance={9} decay={1.6} />
          <pointLight position={[3.2, 2.5, 3.6]} color="#ffb870" intensity={2.4} distance={12} decay={1.6} />
        </>
      )}

      {day && (
        <group position={[65.5, 0, 0]}>
          <HillGiant eyeOpen={eyeOpen} t={t} />
        </group>
      )}
      {day &&
        KIDS.map((o, k) => {
          const u = (t * 0.32 + k * 0.34) % 1;
          const x = lerp(63.5, 55.5, u);
          const z = 4.5 + k * 3.2 - u * 1.2;
          const y = hillY(x, z) + 0.5;
          return (
            <Avatar key={k} o={o} expr="grin" scale={0.85} pos={[x, y, z]} yaw={-Math.PI / 2 - 0.3} pose={{ ...idle(t, k), sit: 0.85, la: [2.4, 0.4], ra: [2.4, -0.4], bob: 0 }} />
          );
        })}

      {gs.visible && (
        <group position={gs.pos} scale={gs.scale} rotation={[0, -Math.PI / 2, 0]}>
          <Giant t={t} walk={gs.walk} freeze={frz} mouth={gs.mouth} stare={gs.stare} armSwing={gs.armSwing} />
        </group>
      )}

      {showHand && <BellHand t={t} show={handIn} />}
      {eyesDark && (
        <group position={[0, 12.1, -1.4]}>
          {[-0.28, 0.28].map((x) => (
            <mesh key={x} position={[x, 0, 0]}>
              <sphereGeometry args={[0.07, 10, 8]} />
              <meshBasicMaterial color="#f4f0dc" />
            </mesh>
          ))}
        </group>
      )}

      {hs.visible && <Avatar o={HERO} expr={hs.expr} scale={0.33} pos={hs.pos} yaw={hs.yaw} pose={hs.pose} />}
      {t >= 53 && t < 58 && <Memorial t={t} />}
      {ring >= 0 && (
        <mesh position={[0, 11.0, 0.2]} rotation={[0, 0, 0]} scale={[1 + ring * 14, 1 + ring * 14, 1]}>
          <ringGeometry args={[0.9, 1.0, 40]} />
          <meshBasicMaterial color="#ffe2a0" transparent opacity={(1 - ring) * 0.85} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      )}
      {stepNear && null}
    </group>
  );
};

export { BELL_HITS };

