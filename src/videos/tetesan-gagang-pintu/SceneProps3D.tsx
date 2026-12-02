import React, { useMemo } from "react";
import * as THREE from "three";
import { clamp, FPS, lerp } from "./story";

function makeClock0310Texture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#06070b";
  ctx.fillRect(0, 0, 256, 128);
  ctx.font = "900 74px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "#ff2b3a";
  ctx.shadowBlur = 18;
  ctx.fillStyle = "#ff4552";
  ctx.fillText("03:10", 128, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Organic, fading 4-finger dark-crimson wipe smear texture (YouTube-safe, NOT blocky rectangles!)
function makeKusenSmearTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 256, 512);

  // 4 thin organic tapering finger-drag streaks
  const streaks = [
    { x: 64, y0: 45, y1: 420, w: 22, a: 0.82 },
    { x: 108, y0: 25, y1: 470, w: 26, a: 0.90 },
    { x: 152, y0: 55, y1: 440, w: 23, a: 0.80 },
    { x: 192, y0: 95, y1: 370, w: 18, a: 0.65 },
  ];
  for (const s of streaks) {
    const grad = ctx.createLinearGradient(0, s.y0, 0, s.y1);
    grad.addColorStop(0, `rgba(72, 6, 12, ${s.a})`);
    grad.addColorStop(0.55, `rgba(58, 5, 10, ${s.a * 0.72})`);
    grad.addColorStop(1, "rgba(45, 4, 8, 0)");
    ctx.strokeStyle = grad;
    ctx.lineCap = "round";
    ctx.lineWidth = s.w;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y0);
    ctx.bezierCurveTo(s.x - 8, (s.y0 + s.y1) * 0.35, s.x + 10, (s.y0 + s.y1) * 0.7, s.x - 4, s.y1);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Organic under-door creepy clawed shadow canvas texture (CENTERED twisted clawed feet/hands so always 100% in frame!)
function makeUnderDoorShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  const bg = ctx.createLinearGradient(0, 0, 0, 256);
  bg.addColorStop(0, "rgba(155, 212, 255, 0.88)");
  bg.addColorStop(0.38, "rgba(90, 150, 218, 0.40)");
  bg.addColorStop(1, "rgba(10, 15, 25, 0)");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 256);

  ctx.fillStyle = "rgba(2, 3, 7, 0.95)";
  ctx.strokeStyle = "rgba(2, 3, 7, 0.94)";
  ctx.lineCap = "round";

  // Left twisted inward-pointing clawed foot silhouette (centered around x=195)
  ctx.beginPath();
  ctx.ellipse(195, 36, 36, 22, 0.25, 0, Math.PI * 2);
  ctx.fill();
  const leftClaws = [
    [168, 42, 138, 168, 13],
    [186, 46, 174, 198, 12],
    [206, 46, 212, 192, 12],
    [224, 40, 242, 155, 11],
  ];
  for (const [x0, y0, x1, y1, w] of leftClaws) {
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) / 2 - 10, (y0 + y1) / 2, x1, y1);
    ctx.stroke();
  }

  // Right unnatural twisted clawed foot silhouette (centered around x=315)
  ctx.beginPath();
  ctx.ellipse(318, 34, 40, 24, -0.2, 0, Math.PI * 2);
  ctx.fill();
  const rightClaws = [
    [288, 42, 272, 170, 12],
    [308, 46, 306, 205, 13],
    [330, 46, 344, 196, 12],
    [350, 40, 378, 158, 11],
  ];
  for (const [x0, y0, x1, y1, w] of rightClaws) {
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) / 2 + 10, (y0 + y1) / 2, x1, y1);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const SceneProps3D: React.FC<{ frame: number }> = ({ frame }) => {
  const t = frame / FPS;
  const clockTex = useMemo(() => makeClock0310Texture(), []);
  const kusenSmearTex = useMemo(() => makeKusenSmearTexture(), []);
  const underShadowTex = useMemo(() => makeUnderDoorShadowTexture(), []);

  // Door shudders & silver lever handle slowly twitches downward during dragging/breathing (32.4 - 38.8s)!
  const doorShudder = t >= 32.4 && t <= 38.8 ? Math.sin(t * 26) * 0.009 : 0;
  const handleTwitch =
    t >= 32.6 && t <= 38.4
      ? Math.max(0, Math.sin((t - 32.6) * 1.45)) * 0.24 + Math.sin(t * 18) * 0.025
      : 0;

  // Slowly falling glossy wet crimson droplet off the door handle (loops cleanly!)
  const dripPhase = (t * 0.48) % 1;
  const dripY = dripPhase < 0.72 ? lerp(0.0, -0.028, dripPhase / 0.72) : lerp(-0.028, -1.08, Math.pow((dripPhase - 0.72) / 0.28, 2));

  // Flickering ceiling bulb (39.3 - 58.8s)
  const bulbOff = t >= 39.3 && t < 58.8 && Math.sin(frame * 2.9) > 0.30;

  // Under-door creepy clawed shadow active 40.5 - 52.2s
  const showUnderShadow = t >= 40.5 && t <= 52.2;
  const shadowDrift = Math.sin(t * 2.1) * 0.06;

  return (
    <group>
      {/* ==================== DARK MOODY KOS BEDROOM SHELL ==================== */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[4.4, 6.6]} />
        <meshStandardMaterial color="#12161f" roughness={0.75} />
      </mesh>
      {/* Subtle dark tile lines */}
      {[-2.4, -1.6, -0.8, 0, 0.8, 1.6].map((gz, i) => (
        <mesh key={i} position={[0, 0.002, gz]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[4.2, 0.018]} />
          <meshBasicMaterial color="#090c12" />
        </mesh>
      ))}
      <mesh position={[0, 3.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.4, 6.6]} />
        <meshStandardMaterial color="#080a10" roughness={0.96} />
      </mesh>
      <mesh position={[0, 1.6, -2.98]} receiveShadow>
        <planeGeometry args={[4.4, 3.3]} />
        <meshStandardMaterial color="#151924" roughness={0.92} />
      </mesh>
      <mesh position={[0, 1.6, 2.95]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[4.4, 3.3]} />
        <meshStandardMaterial color="#0b0e16" roughness={0.96} />
      </mesh>
      <mesh position={[-2.15, 1.6, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[6.6, 3.3]} />
        <meshStandardMaterial color="#131822" roughness={0.92} />
      </mesh>
      <mesh position={[2.15, 1.6, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[6.6, 3.3]} />
        <meshStandardMaterial color="#111520" roughness={0.92} />
      </mesh>

      {/* ==================== CEILING FLICKERING BULB ==================== */}
      <group position={[0, 3.12, -0.8]}>
        <mesh position={[0, 0.04, 0]}>
          <cylinderGeometry args={[0.08, 0.10, 0.08, 12]} />
          <meshStandardMaterial color="#252c3b" roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.04, 0]}>
          <sphereGeometry args={[0.075, 12, 12]} />
          <meshBasicMaterial color={bulbOff ? "#151a24" : "#ffe2aa"} />
        </mesh>
      </group>

      {/* ==================== SIDE STOOL + TISSUE BOX & FOLDED CLOTH BESIDE DOOR ==================== */}
      {/* Directly reinforces "jangan pernah lo lap pakai tisu atau kain apapun!" */}
      <group position={[1.05, 0, -2.62]}>
        <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.52, 0.68, 0.44]} />
          <meshStandardMaterial color="#261b14" roughness={0.86} />
        </mesh>
        {/* White Tissue Box with pulling tissue sticking out */}
        <group position={[-0.08, 0.74, 0.02]} rotation={[0, -0.25, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.24, 0.12, 0.14]} />
            <meshStandardMaterial color="#d8e0ea" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.09, 0]} rotation={[0.15, 0.2, -0.18]}>
            <planeGeometry args={[0.09, 0.11]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.9} side={THREE.DoubleSide} />
          </mesh>
        </group>
        {/* Folded damp cloth/rag beside tissue box */}
        <mesh position={[0.14, 0.70, 0.05]} rotation={[0, 0.3, 0]}>
          <boxGeometry args={[0.16, 0.035, 0.18]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.92} />
        </mesh>
      </group>

      {/* ==================== NIGHTSTAND + CLOCK 03:10 + WATER GLASS (LEFT WALL) ==================== */}
      <group position={[-1.72, 0, -1.65]}>
        <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.58, 0.72, 0.56]} />
          <meshStandardMaterial color="#261a13" roughness={0.86} />
        </mesh>
        <group position={[0.05, 0.80, 0.0]} rotation={[0, Math.PI / 2, 0]}>
          <mesh>
            <boxGeometry args={[0.30, 0.15, 0.11]} />
            <meshStandardMaterial color="#0d0f15" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0, 0.058]}>
            <planeGeometry args={[0.26, 0.12]} />
            <meshBasicMaterial map={clockTex} />
          </mesh>
        </group>
        <mesh position={[0.10, 0.81, -0.18]}>
          <cylinderGeometry args={[0.042, 0.036, 0.15, 12]} />
          <meshStandardMaterial color="#b9d6f2" roughness={0.15} transparent opacity={0.45} />
        </mesh>
      </group>

      {/* ==================== DARK WEATHERED BEDROOM DOOR + WET HANDLE + ORGANIC KUSEN SMEAR ==================== */}
      <group position={[0, 0, -2.94]}>
        {/* Wooden Door Frame (Kusen) */}
        <mesh position={[-0.56, 1.20, 0.04]} castShadow receiveShadow>
          <boxGeometry args={[0.12, 2.42, 0.12]} />
          <meshStandardMaterial color="#241812" roughness={0.85} />
        </mesh>
        <mesh position={[0.56, 1.20, 0.04]} castShadow receiveShadow>
          <boxGeometry args={[0.12, 2.42, 0.12]} />
          <meshStandardMaterial color="#241812" roughness={0.85} />
        </mesh>
        <mesh position={[0, 2.40, 0.04]}>
          <boxGeometry args={[1.24, 0.12, 0.12]} />
          <meshStandardMaterial color="#241812" roughness={0.85} />
        </mesh>

        {/* REWATCH EASTER EGG: Organic 4-finger fading dark-crimson wipe smear on RIGHT kusen (PRESENT FROM t=0.0s!) */}
        <mesh position={[0.56, 1.26, 0.104]}>
          <planeGeometry args={[0.11, 0.28]} />
          <meshStandardMaterial map={kusenSmearTex} transparent roughness={0.22} depthWrite={false} />
        </mesh>

        {/* Closed Dark Wooden Door Panel */}
        <group position={[0, 0, doorShudder]}>
          <mesh position={[0, 1.22, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.02, 2.34, 0.07]} />
            <meshStandardMaterial color="#2d1f17" roughness={0.84} />
          </mesh>
          <mesh position={[0, 1.72, 0.04]}>
            <boxGeometry args={[0.72, 0.82, 0.015]} />
            <meshStandardMaterial color="#221711" roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.68, 0.04]}>
            <boxGeometry args={[0.72, 0.78, 0.015]} />
            <meshStandardMaterial color="#221711" roughness={0.88} />
          </mesh>

          {/* SILVER LEVER DOOR HANDLE (twitches downward when something pulls from outside at 32.6-38.4s!) */}
          <group position={[0.34, 1.12, 0.055]}>
            {/* Backplate */}
            <mesh>
              <boxGeometry args={[0.055, 0.18, 0.018]} />
              <meshStandardMaterial color="#8a96a8" roughness={0.32} metalness={0.7} />
            </mesh>
            {/* Pivoting Lever Arm */}
            <group position={[0, 0.02, 0.035]} rotation={[0, 0, handleTwitch]}>
              <mesh>
                <cylinderGeometry args={[0.017, 0.017, 0.065, 10]} />
                <meshStandardMaterial color="#cbd5e1" roughness={0.26} metalness={0.75} />
              </mesh>
              <mesh position={[-0.065, 0, 0.03]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.014, 0.014, 0.15, 12]} />
                <meshStandardMaterial color="#cbd5e1" roughness={0.24} metalness={0.78} />
              </mesh>
              {/* Subtle, eerie dark-crimson wet smudge streaks on lever grip (NOT a chunky red block!) */}
              <mesh position={[-0.06, -0.004, 0.042]} rotation={[0, 0, 0.06]}>
                <planeGeometry args={[0.095, 0.018]} />
                <meshStandardMaterial color="#4f060d" roughness={0.12} metalness={0.15} transparent opacity={0.92} />
              </mesh>
              {/* Slowly forming & falling wet crimson droplet */}
              <mesh position={[-0.05, -0.016 + dripY, 0.032]} scale={[0.75, 1.25, 0.75]}>
                <sphereGeometry args={[0.0085, 10, 10]} />
                <meshStandardMaterial color="#5c0810" roughness={0.08} />
              </mesh>
            </group>
          </group>
        </group>

        {/* COLD HALLWAY LIGHT GAP UNDER THE DOOR + CREEPY CLAWED SHADOW SPILL */}
        <mesh position={[0, 0.022, 0.01]}>
          <planeGeometry args={[1.02, 0.044]} />
          <meshBasicMaterial color="#9ad0ff" />
        </mesh>
        {showUnderShadow ? (
          <mesh position={[shadowDrift, 0.004, 0.36]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.08, 0.72]} />
            <meshBasicMaterial map={underShadowTex} transparent depthWrite={false} />
          </mesh>
        ) : (
          <mesh position={[0, 0.003, 0.24]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.05, 0.44]} />
            <meshBasicMaterial color="#6098cf" transparent opacity={0.22} />
          </mesh>
        )}
      </group>

      {/* ==================== TWO SMALL GLOSSY DARK CRIMSON DROPS ON FLOOR UNDER HANDLE ==================== */}
      <mesh position={[0.31, 0.004, -2.74]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.026, 14]} />
        <meshStandardMaterial color="#52070e" roughness={0.10} metalness={0.1} />
      </mesh>
      <mesh position={[0.38, 0.004, -2.67]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.018, 12]} />
        <meshStandardMaterial color="#52070e" roughness={0.10} metalness={0.1} />
      </mesh>
    </group>
  );
};
