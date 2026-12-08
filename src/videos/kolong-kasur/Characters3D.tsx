import React, { useMemo } from "react";
import * as THREE from "three";
import { Avatar, type Outfit, type Pose } from "../../robmotion-engine/Avatar";
import type { Expr } from "../../robmotion-engine/face";
import { idle } from "../../robmotion-engine/poses";
import { clamp, easeIO, FPS, lerp } from "./story";

const HERO_OUTFIT: Outfit = {
  skin: "#efc59d",
  hair: "#1a1716",
  shirt: "#242c3b",
  sleeve: "#1d2432",
  pants: "#131720",
  shoes: "#0c0f14",
  hat: "none",
};

// High-res terrifying SCP-096 Anomaly face texture
function makeScpHorrorFaceTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;

  ctx.fillStyle = "#c8ced4";
  ctx.fillRect(0, 0, 512, 512);

  const g = ctx.createRadialGradient(256, 250, 20, 256, 250, 220);
  g.addColorStop(0, "rgba(18, 22, 28, 0.42)");
  g.addColorStop(1, "rgba(18, 22, 28, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  const drawSocket = (cx: number, cy: number) => {
    const eg = ctx.createRadialGradient(cx, cy, 8, cx, cy, 50);
    eg.addColorStop(0, "#020305");
    eg.addColorStop(0.64, "#06080c");
    eg.addColorStop(1, "rgba(20, 24, 30, 0)");
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.arc(cx, cy, 50, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(cx, cy, 8.5, 0, Math.PI * 2);
    ctx.fill();
  };
  drawSocket(208, 204);
  drawSocket(304, 204);

  ctx.fillStyle = "#161a20";
  ctx.beginPath();
  ctx.ellipse(246, 252, 4, 8, -0.25, 0, Math.PI * 2);
  ctx.ellipse(266, 252, 4, 8, 0.25, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#040204";
  ctx.beginPath();
  ctx.ellipse(256, 342, 52, 90, 0, 0, Math.PI * 2);
  ctx.fill();

  const throat = ctx.createRadialGradient(256, 342, 8, 256, 342, 70);
  throat.addColorStop(0, "#24040a");
  throat.addColorStop(1, "#020103");
  ctx.fillStyle = throat;
  ctx.beginPath();
  ctx.ellipse(256, 342, 42, 72, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#e6ece8";
  for (let i = 0; i < 9; i++) {
    const tx = 212 + i * 11;
    const h = 18 + (i % 2) * 9;
    ctx.beginPath();
    ctx.moveTo(tx - 4, 272);
    ctx.lineTo(tx + 4, 272);
    ctx.lineTo(tx, 272 + h);
    ctx.closePath();
    ctx.fill();
  }
  for (let i = 0; i < 7; i++) {
    const tx = 222 + i * 11;
    const h = 14 + ((i + 1) % 2) * 7;
    ctx.beginPath();
    ctx.moveTo(tx - 3.5, 412);
    ctx.lineTo(tx + 3.5, 412);
    ctx.lineTo(tx, 412 - h);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

export const Characters3D: React.FC<{ frame: number }> = ({ frame }) => {
  const t = frame / FPS;
  const scpFaceTex = useMemo(() => makeScpHorrorFaceTexture(), []);

  // --- HERO SLEEPING -> SHARP JOLT WAKE-UP TRANSITION (0 - 17.5s) ---
  // 0.0 - 15.0s: Hero is LYING DOWN ASLEEP on the right side of the bed (uneasy/tense expression, NOT standing smiling!)
  // 15.0 - 16.5s: Sharp startled JOLT sitting up when the spare pillow falls!
  const wakeK = t < 15.0 ? 0 : easeIO(clamp((t - 15.0) / 1.35));
  const joltStartle = t >= 15.1 && t <= 18.2 ? Math.sin(clamp((t - 15.1) / 3.1) * Math.PI) : 0;

  let heroExpr: Expr = "uneasy"; // Tense sleeping/night mood from second 0!
  if (t >= 15.1 && t < 19.8) heroExpr = "shock"; // Startled awake when pillow drops!
  else if (t >= 19.8 && t < 32.5) heroExpr = "worried";
  else if (t >= 32.5 && t < 41.8) heroExpr = "shock";
  else if (t >= 41.8) heroExpr = "terrified";

  const reachK =
    t < 20.5
      ? 0
      : t < 24.5
        ? easeIO(clamp((t - 20.5) / 4.0))
        : t < 47.0
          ? 1
          : 1 - easeIO(clamp((t - 47.0) / 1.1));

  // Position & pitch smoothly transition from lying flat on bed -> sitting naturally on bed -> leaning right to reach floor!
  const heroX = lerp(0.24, 0.24, wakeK) + reachK * 0.12;
  const heroY = lerp(0.92, 0.72, wakeK);
  const heroZ = lerp(0.42, -0.22, wakeK);
  const heroRotX = lerp(-Math.PI * 0.44, 0, wakeK); // Lying down -> sitting upright!
  const heroRotY = lerp(0.05, Math.PI * 0.14, wakeK) + reachK * 0.35;
  const heroRotZ = -reachK * 0.28;

  const heroPose: Pose = {
    ...idle(t),
    la: joltStartle > 0.1 ? [-1.1 * joltStartle, 0.25 * joltStartle] : t >= 51.0 ? [-0.12, 0.02] : [-0.18, 0.04],
    ra:
      joltStartle > 0.1
        ? [-1.15 * joltStartle, -0.25 * joltStartle]
        : reachK > 0.05
          ? [lerp(-0.25, 0.55, reachK), lerp(0, -0.35, reachK)]
          : [-0.28, -0.08],
    lean: reachK * 0.25,
    hy: t >= 65.0 ? -0.18 : joltStartle > 0.1 ? 0.35 * joltStartle : reachK * 0.25,
    hp: reachK * 0.22,
    bob: t >= 51.0 ? Math.sin(t * 28) * 0.008 : 0,
  };

  // --- GLINTING WHITE EYES DEEP UNDER THE BED (35.5 - 38.6s) ---
  const showUnderGlint = t >= 35.5 && t <= 38.6;

  // --- SCP #1 UNDER THE BED: PALE CLAWED HAND & JUMPSCARE SCP HEAD ---
  const showClawHand = t >= 38.2 && t <= 65.1;
  const clawOut = t < 45.2 ? easeIO(clamp((t - 38.2) / 3.2)) : 1;
  const pushUpK = t >= 45.2 ? easeIO(clamp((t - 45.2) / 4.2)) : 0;
  const scrapeX = t >= 39.2 && t < 45.0 ? Math.sin(t * 16) * 0.07 : 0;

  // SCP #1 head snaps out from under the bed during Track B (58.4 - 65.2s) with flicker rim light!
  const showUnderHead = t >= 58.0 && t <= 65.4;
  const peekK = showUnderHead ? easeIO(clamp((t - 58.4) / 0.85)) : 0; // Faster, sharper jumpscare pop!
  const strobe1 = 0.75 + 0.25 * Math.sin(t * 42);

  // --- SCP #2 BESIDE THE BED ON THE LEFT SIDE ---
  // 1) REWATCH CLUE (03.0 - 15.0s): Hidden dark shadow silhouette + faint blinking white eyes clearly discoverable from second 00:03!
  // 2) FINAL TWIST JUMPSCARE (65.0 - 78.3s): Rolls over right next to Hero with stark cold rim light!
  const clueVisible = t >= 3.0 && t < 64.9;
  const clueEyeAlpha = clueVisible ? 0.65 + 0.35 * Math.sin(t * 2.5) : 0;
  const twistRevealK = t >= 64.95 ? easeIO(clamp((t - 64.95) / 2.6)) : 0;
  // Second stage at 67.8s ("miring menghadap ke muka gue!"): SCP #2 leans IN closely & turns straight toward Hero's cheek!
  const leanToFaceK = t >= 67.8 ? easeIO(clamp((t - 67.8) / 1.8)) : 0;
  const strobe2 = 0.82 + 0.18 * Math.sin(t * 36);

  return (
    <group>
      {/* HERO: LYING ASLEEP (0-15s) -> JOLTS AWAKE (15-17s) -> REACHES UNDER BED -> FROZEN IN TERROR */}
      <group position={[heroX, heroY, heroZ]} rotation={[heroRotX, heroRotY, heroRotZ]}>
        <Avatar o={HERO_OUTFIT} pose={heroPose} expr={heroExpr} pos={[0, 0, 0]} yaw={0} scale={0.34} />
      </group>

      {/* FAINT GLINTING WHITE EYES PEEKING FROM THE DARK UNDER-BED VOID (35.5 - 38.6s) */}
      {showUnderGlint && (
        <group position={[0.63, 0.28, -0.18]}>
          <mesh position={[0, 0, -0.055]}>
            <sphereGeometry args={[0.026, 8, 8]} />
            <meshBasicMaterial color="#e8f5ff" />
          </mesh>
          <mesh position={[0, 0, 0.055]}>
            <sphereGeometry args={[0.026, 8, 8]} />
            <meshBasicMaterial color="#e8f5ff" />
          </mesh>
          <pointLight position={[0.25, 0.02, 0]} color="#7ec0ff" intensity={1.3} distance={1.4} decay={2} />
        </group>
      )}

      {/* SCP #1 PALE CLAWED HAND SCRAPING CERAMIC FLOOR & PUSHING PILLOW UP */}
      {showClawHand && (
        <group
          position={[
            lerp(0.28, 0.76, clawOut) + scrapeX,
            lerp(0.08, 0.56, pushUpK),
            lerp(0.05, 0.14, clawOut),
          ]}
          rotation={[0, 0, lerp(0.10, 0.52, pushUpK)]}
        >
          <mesh position={[-0.42, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.042, 0.055, 0.88, 10]} />
            <meshStandardMaterial color="#b4bcc4" roughness={0.68} />
          </mesh>
          <mesh position={[0.04, 0, 0]} scale={[1.2, 0.55, 0.9]}>
            <sphereGeometry args={[0.075, 10, 10]} />
            <meshStandardMaterial color="#bcc4cc" roughness={0.65} />
          </mesh>
          {[-0.06, -0.02, 0.02, 0.06].map((fz, fi) => (
            <group key={fi} position={[0.10, 0.01, fz]} rotation={[0, 0, -0.18 + fi * 0.04]}>
              <mesh position={[0.08, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.011, 0.016, 0.18, 6]} />
                <meshStandardMaterial color="#c4ccd4" roughness={0.65} />
              </mesh>
              <mesh position={[0.19, -0.02, 0]} rotation={[0, 0, -Math.PI / 2 - 0.35]}>
                <coneGeometry args={[0.012, 0.09, 6]} />
                <meshStandardMaterial color="#2a2f38" roughness={0.45} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* SCP #1 JUMPSCARE HEAD SNAPPING OUT FROM UNDER BED DURING TRACK B (58.55 - 65.0s)! */}
      {showUnderHead && (
        <group
          position={[lerp(0.24, 0.80, peekK), 0.28, 0.08]}
          rotation={[0, Math.PI * 0.38, Math.sin(t * 4.5) * 0.11]}
        >
          <mesh rotation={[0, -Math.PI / 2, 0]} scale={[0.88, 1.18, 0.92]} castShadow>
            <sphereGeometry args={[0.25, 22, 18]} />
            <meshStandardMaterial map={scpFaceTex} roughness={0.52} />
          </mesh>
          {/* Stark flickering cold-white + crimson horror spotlight on SCP #1 face */}
          <pointLight position={[0.38, 0.10, 0.38]} color="#c8e6ff" intensity={3.8 * peekK * strobe1} distance={2.2} decay={1.7} />
          <pointLight position={[0.20, -0.05, 0.32]} color="#ff1f38" intensity={1.8 * peekK * strobe1} distance={1.6} decay={1.8} />
        </group>
      )}

      {/* SCP #2 BESIDE THE BED ON THE LEFT SIDE:
          - At t = 03.0 - 15.0s: DISCOVERABLE REWATCH CLUE! Dark hunched silhouette + faint glinting eyes peeking beside left pillow!
          - At t = 64.95 - 67.8s: Rises on left side of bed making mattress heavy!
          - At t = 67.8 - 77.3s: LEANS RIGHT IN AT HEAD HEIGHT (y=2.04, z=-0.04) & TURNS DIRECTLY TOWARD HERO'S CHEEK — 100% UNOBSTRUCTED! */}
      <group
        position={[
          -0.76 + twistRevealK * 0.14 + leanToFaceK * 0.12,
          1.14 + twistRevealK * 0.62 + leanToFaceK * 0.28,
          -0.42 + twistRevealK * 0.24 + leanToFaceK * 0.18,
        ]}
        rotation={[
          lerp(-0.22, 0.04, twistRevealK),
          lerp(-Math.PI * 0.12, Math.PI * 0.14, twistRevealK) + leanToFaceK * 0.45,
          lerp(0.14, -0.04, twistRevealK) - leanToFaceK * 0.14,
        ]}
      >
        {/* Dark hunched silhouette visible subtly from second 3! */}
        {(t >= 2.8) && (
          <group>
            <mesh position={[0, -0.30, 0]} scale={[0.95, 1.15, 0.65]}>
              <sphereGeometry args={[0.24, 12, 10]} />
              <meshStandardMaterial color="#0d1017" roughness={0.9} />
            </mesh>
            <mesh position={[0, 0.06, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[0.86, 1.24, 0.92]}>
              <sphereGeometry args={[0.23, 22, 18]} />
              <meshStandardMaterial
                map={scpFaceTex}
                color={twistRevealK > 0.12 ? "#dce4ec" : "#1a1f2b"}
                roughness={0.55}
              />
            </mesh>
          </group>
        )}

        {/* REWATCH CLUE: Two tiny faint eerie white pinpoint eyes peeking from the dark shadow at 03.0 - 15.0s! */}
        {clueVisible && t < 16.0 && (
          <group position={[0.04, 0.09, 0.21]}>
            <mesh position={[-0.045, 0, 0]}>
              <sphereGeometry args={[0.015, 8, 8]} />
              <meshBasicMaterial color="#cbd5e1" transparent opacity={clueEyeAlpha * 0.75} />
            </mesh>
            <mesh position={[0.045, 0, 0]}>
              <sphereGeometry args={[0.015, 8, 8]} />
              <meshBasicMaterial color="#cbd5e1" transparent opacity={clueEyeAlpha * 0.75} />
            </mesh>
          </group>
        )}

        {/* High-contrast stark moonlight + red horror rim during FINAL TWIST (65.0 - 78.3s) */}
        {twistRevealK > 0.05 && (
          <>
            <pointLight
              position={[0.42, 0.22, 0.48]}
              color="#c4e4ff"
              intensity={4.2 * twistRevealK * strobe2}
              distance={2.6}
              decay={1.6}
            />
            <pointLight
              position={[-0.25, 0.12, 0.32]}
              color="#ff2038"
              intensity={2.2 * twistRevealK * strobe2}
              distance={2.0}
              decay={1.7}
            />
          </>
        )}
      </group>
    </group>
  );
};
