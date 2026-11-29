import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { clamp, lerp, smootherstep } from "../story";

interface SceneProps3DProps {
  frame: number;
}

// Live creepy night-vision baby monitor screen (synced to 107s TTS!)
function drawMonitorScreen(ctx: CanvasRenderingContext2D, w: number, h: number, frame: number) {
  const t = frame / 30;
  const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 18, w * 0.5, h * 0.5, w * 0.65);
  bg.addColorStop(0, "#1a3824");
  bg.addColorStop(1, "#040c06");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Nursery baseboard seam
  ctx.strokeStyle = "#08170d";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.76);
  ctx.lineTo(w, h * 0.76);
  ctx.stroke();

  // Bima's baby crib
  const cx = 135;
  const cy = 152;
  const cw = 240;
  const ch = 124;

  ctx.fillStyle = "#102418";
  ctx.fillRect(cx, cy + 72, cw, 38);

  // Small baby blanket lump (GONE at frame >= 2760 -> BOKS KOSONG!)
  if (frame < 2760) {
    ctx.fillStyle = "#295238";
    ctx.beginPath();
    ctx.ellipse(cx + 120, cy + 74, 48, 18, 0, Math.PI, Math.PI * 2);
    ctx.fill();
  }

  // Crib bars
  ctx.strokeStyle = "#366e49";
  ctx.lineWidth = 6;
  ctx.strokeRect(cx, cy, cw, ch);
  ctx.lineWidth = 4;
  for (let i = 1; i < 8; i++) {
    const bx = cx + (cw / 8) * i;
    ctx.beginPath();
    ctx.moveTo(bx, cy);
    ctx.lineTo(bx, cy + ch);
    ctx.stroke();
  }

  // CREEPY SOSOK PEREMPUAN inside baby monitor (frames 750 - 1920)
  if (frame >= 750 && frame < 1920) {
    const turnProgress = smootherstep(clamp((frame - 1260) / 110, 0, 1));
    const waveProgress = smootherstep(clamp((frame - 1440) / 36, 0, 1));
    const waveOsc = Math.sin(t * 7.5) * 20 * waveProgress;
    // Uncanny jerky stop-motion jitter when turning!
    const jerkX = turnProgress > 0.1 && turnProgress < 0.95 ? ((frame % 5 === 0 ? 1 : -1) * 3.5) : 0;

    ctx.save();
    ctx.translate(318 + jerkX, 136);

    // Tall hunched black silhouette body
    ctx.fillStyle = "#030604";
    ctx.beginPath();
    ctx.moveTo(-44, 140);
    ctx.quadraticCurveTo(-54, 18, -30, -24);
    ctx.quadraticCurveTo(0, -38, 32, -20);
    ctx.quadraticCurveTo(48, 34, 44, 140);
    ctx.closePath();
    ctx.fill();

    // Head turning slowly with uncanny tilt
    const headX = lerp(-30, -6, turnProgress);
    const headY = lerp(-32, -48, turnProgress);
    const headTilt = lerp(-0.38, 0.22, turnProgress);

    ctx.save();
    ctx.translate(headX, headY);
    ctx.rotate(headTilt);

    ctx.fillStyle = "#020503";
    ctx.beginPath();
    ctx.ellipse(0, 0, 30, 36, 0, 0, Math.PI * 2);
    ctx.fill();

    // Long tangled hair strands hanging down over the crib
    ctx.strokeStyle = "#020503";
    ctx.lineWidth = 7.5;
    ctx.lineCap = "round";
    for (let s = -3; s <= 3; s++) {
      ctx.beginPath();
      ctx.moveTo(s * 9, 10);
      ctx.quadraticCurveTo(
        s * 12 - (1 - turnProgress) * 32,
        58,
        s * 11 - (1 - turnProgress) * 48,
        98 + (s % 2) * 14
      );
      ctx.stroke();
    }

    // Hollow dark sockets + glowing night-vision pinprick eyes + wide stretched teeth grin!
    if (turnProgress > 0.18) {
      ctx.globalAlpha = clamp((turnProgress - 0.18) / 0.45, 0, 1);

      // Glowing night-vision pinpoint eyes
      ctx.fillStyle = "#c4ffd6";
      ctx.beginPath();
      ctx.arc(-11, -7, 2.8, 0, Math.PI * 2);
      ctx.arc(11, -7, 2.8, 0, Math.PI * 2);
      ctx.fill();

      // Unnaturally wide grinning mouth with stark white teeth glint
      ctx.fillStyle = "#061009";
      ctx.strokeStyle = "#e6ffed";
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(-27, 7);
      ctx.quadraticCurveTo(0, 34, 27, 7);
      ctx.quadraticCurveTo(0, 18, -27, 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    // Raised spindly hand waving slowly at Arya (frames 1440 - 1650)
    if (waveProgress > 0.02) {
      ctx.strokeStyle = "#030604";
      ctx.lineWidth = 10;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-26, -4);
      ctx.quadraticCurveTo(-58, -26, -68 + waveOsc * 0.45, -72);
      ctx.stroke();
      ctx.fillStyle = "#030604";
      ctx.beginPath();
      ctx.arc(-68 + waveOsc * 0.45, -76, 11, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // Night-vision HUD overlay
  ctx.fillStyle = "#7dff9e";
  ctx.font = "700 16px 'Courier New', monospace";
  ctx.fillText("CAM-01 • KAMAR BIMA", 18, 28);
  ctx.fillText("03:12:" + String(Math.floor(t) % 60).padStart(2, "0"), w - 118, 28);

  if (frame % 30 < 18) {
    ctx.fillStyle = "#ff3b3b";
    ctx.beginPath();
    ctx.arc(w - 134, 22, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Pulsing green audio waveform (dead flat during 1.8s silence frames 1560-1615!)
  const isSilent = frame >= 1560 && frame <= 1615;
  ctx.strokeStyle = isSilent ? "rgba(110, 255, 155, 0.28)" : "#6eff9c";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let x = 20; x < w - 20; x += 6) {
    const env = Math.sin(((x - 20) / (w - 40)) * Math.PI);
    const amp = isSilent ? 0.5 : (frame >= 2760 ? 15 : 22) * env;
    const y = h - 24 + Math.sin(x * 0.14 + t * 12) * Math.cos(x * 0.05 - t * 6) * amp;
    if (x === 20) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Heavy CRT scanlines + creepy night-vision glitch bars
  ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
  for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1.5);

  if ((frame >= 1250 && frame <= 1560) || (frame >= 1840 && frame <= 1920) || frame >= 2760) {
    if (frame % 7 < 2) {
      const gy = ((frame * 73) % (h - 30));
      ctx.fillStyle = "rgba(130, 255, 175, 0.22)";
      ctx.fillRect(0, gy, w, 12);
    }
  }
}

function drawClockCanvas(ctx: CanvasRenderingContext2D, w: number, h: number, frame: number) {
  ctx.fillStyle = "#08060a";
  ctx.fillRect(0, 0, w, h);
  const blink = frame % 30 < 18 ? "." : " ";
  ctx.fillStyle = "#ff2424";
  ctx.font = "900 72px 'Courier New', monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(`03${blink}12`, w * 0.5, h * 0.52);
}

// Draws an unmistakably eerie human-shaped hollow indentation + stray black hair + faint ghostly afterimage on empty bed!
function drawEmptyBedHollow(ctx: CanvasRenderingContext2D, w: number, h: number, frame: number) {
  ctx.clearRect(0, 0, w, h);
  const t = frame / 30;

  // Crumpled dark blanket hollow shaped like a person who was JUST lying there
  const grad = ctx.createRadialGradient(w * 0.5, h * 0.52, 18, w * 0.5, h * 0.52, w * 0.48);
  grad.addColorStop(0, "rgba(4, 6, 12, 0.96)");
  grad.addColorStop(0.55, "rgba(12, 17, 29, 0.88)");
  grad.addColorStop(1, "rgba(23, 32, 51, 0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.58, w * 0.34, h * 0.38, 0, 0, Math.PI * 2);
  ctx.fill();

  // Deep head indentation on pillow
  ctx.fillStyle = "rgba(5, 7, 14, 0.92)";
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.19, 52, 42, 0, 0, Math.PI * 2);
  ctx.fill();

  // Creepy wrinkled fabric crease lines radiating from hollow
  ctx.strokeStyle = "rgba(75, 95, 130, 0.35)";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  for (let i = 0; i < 6; i++) {
    const y = h * 0.34 + i * 48;
    ctx.beginPath();
    ctx.moveTo(w * 0.22, y);
    ctx.quadraticCurveTo(w * 0.5, y + 18, w * 0.78, y - 6);
    ctx.stroke();
  }

  // Stray long black hairs left behind on the indented pillow!
  ctx.strokeStyle = "#08090f";
  ctx.lineWidth = 3.2;
  for (let i = 0; i < 7; i++) {
    const sx = w * 0.38 + i * 16;
    ctx.beginPath();
    ctx.moveTo(sx, h * 0.12);
    ctx.bezierCurveTo(sx - 18, h * 0.22, sx + 22, h * 0.28, sx - 8, h * 0.38);
    ctx.stroke();
  }

  // Eerie ghostly faint pale silhouette afterimage flickering inside the warm hollow!
  const flicker = frame % 19 < 3 ? 0.32 : 0.08 + Math.sin(t * 4) * 0.04;
  ctx.fillStyle = `rgba(175, 225, 210, ${flicker})`;
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.2, 34, 38, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.56, 62, 118, 0, 0, Math.PI * 2);
  ctx.fill();

  // Faint ghostly handprint pressed into the empty sheet
  ctx.fillStyle = `rgba(140, 235, 185, ${flicker * 1.15})`;
  ctx.beginPath();
  ctx.ellipse(w * 0.31, h * 0.56, 15, 20, -0.25, 0, Math.PI * 2);
  ctx.fill();
}

export const SceneProps3D: React.FC<SceneProps3DProps> = ({ frame }) => {
  const t = frame / 30;

  const { monitorCanvas, monitorTex, clockCanvas, clockTex, hollowCanvas, hollowTex } = useMemo(() => {
    const mc = document.createElement("canvas");
    mc.width = 512;
    mc.height = 320;
    const mt = new THREE.CanvasTexture(mc);
    mt.colorSpace = THREE.SRGBColorSpace;

    const cc = document.createElement("canvas");
    cc.width = 256;
    cc.height = 110;
    const ct = new THREE.CanvasTexture(cc);
    ct.colorSpace = THREE.SRGBColorSpace;

    const hc = document.createElement("canvas");
    hc.width = 384;
    hc.height = 512;
    const ht = new THREE.CanvasTexture(hc);
    ht.colorSpace = THREE.SRGBColorSpace;

    return { monitorCanvas: mc, monitorTex: mt, clockCanvas: cc, clockTex: ct, hollowCanvas: hc, hollowTex: ht };
  }, []);

  useEffect(() => {
    return () => {
      monitorTex.dispose();
      clockTex.dispose();
      hollowTex.dispose();
    };
  }, [monitorTex, clockTex, hollowTex]);

  const mctx = monitorCanvas.getContext("2d");
  if (mctx) {
    drawMonitorScreen(mctx, monitorCanvas.width, monitorCanvas.height, frame);
    monitorTex.needsUpdate = true;
  }

  const cctx = clockCanvas.getContext("2d");
  if (cctx) {
    drawClockCanvas(cctx, clockCanvas.width, clockCanvas.height, frame);
    clockTex.needsUpdate = true;
  }

  const hctx = hollowCanvas.getContext("2d");
  if (hctx && frame >= 2580) {
    drawEmptyBedHollow(hctx, hollowCanvas.width, hollowCanvas.height, frame);
    hollowTex.needsUpdate = true;
  }

  // Laras sleeping mound: breathing 0-2040, dead still 2040-2580, EMPTY warm indentation + vapor 2580+
  const larasPresent = frame < 2580;
  const larasBreathing = frame < 2040 ? Math.sin(t * 2.0) * 0.035 : 0;
  const showVapor = frame >= 2580 && frame < 2800;

  // Shadow under closed bedroom door crack creeping closer in Scene 5 (frames 2925 - 3185)
  const doorShadowProgress = smootherstep(clamp((frame - 2925) / 245, 0, 1));

  return (
    <group>
      {/* Bedroom Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.8]}>
        <planeGeometry args={[9, 9]} />
        <meshStandardMaterial color="#0d111c" roughness={0.92} />
      </mesh>

      {/* Back Wall */}
      <mesh position={[0, 2.2, -1.2]}>
        <planeGeometry args={[9, 5]} />
        <meshStandardMaterial color="#101524" roughness={0.95} />
      </mesh>

      {/* Left & Right Walls */}
      <mesh rotation={[0, Math.PI / 2, 0]} position={[-3.2, 2.2, 1.2]}>
        <planeGeometry args={[7, 5]} />
        <meshStandardMaterial color="#0d1220" roughness={0.95} />
      </mesh>
      <mesh rotation={[0, -Math.PI / 2, 0]} position={[3.2, 2.2, 1.2]}>
        <planeGeometry args={[7, 5]} />
        <meshStandardMaterial color="#0d1220" roughness={0.95} />
      </mesh>

      {/* Bed */}
      <group position={[0.05, 0, -0.1]}>
        <mesh position={[0, 0.95, -0.98]}>
          <boxGeometry args={[2.3, 1.15, 0.12]} />
          <meshStandardMaterial color="#171a28" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.42, 0]}>
          <boxGeometry args={[2.2, 0.42, 1.9]} />
          <meshStandardMaterial color="#1e2536" roughness={0.9} />
        </mesh>
        <mesh position={[-0.55, 0.68, -0.68]}>
          <boxGeometry args={[0.72, 0.16, 0.42]} />
          <meshStandardMaterial color="#273044" roughness={0.9} />
        </mesh>
        <mesh position={[0.55, 0.68, -0.68]}>
          <boxGeometry args={[0.72, 0.16, 0.42]} />
          <meshStandardMaterial color="#242c40" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.66, 0.25]}>
          <boxGeometry args={[2.24, 0.12, 1.38]} />
          <meshStandardMaterial color="#172033" roughness={0.95} />
        </mesh>

        {larasPresent ? (
          <group position={[0.52, 0.80 + larasBreathing, 0.02]}>
            {/* Clearly readable sleeping silhouette under blanket (stops dead after frame 2040!) */}
            <mesh scale={[0.42, 0.26, 0.72]}>
              <sphereGeometry args={[1, 20, 16]} />
              <meshStandardMaterial color="#25324f" roughness={0.88} />
            </mesh>
            {/* Pale shoulder/cheek rim so viewer clearly sees Laras motionless when Arya shakes her */}
            <mesh position={[-0.08, 0.06, -0.54]} scale={[0.16, 0.14, 0.17]}>
              <sphereGeometry args={[1, 16, 12]} />
              <meshStandardMaterial color="#b9c6d6" roughness={0.85} />
            </mesh>
            {/* Long dark hair draped over pillow */}
            <mesh position={[0.05, 0.07, -0.62]} scale={[0.26, 0.20, 0.25]}>
              <sphereGeometry args={[1, 16, 12]} />
              <meshStandardMaterial color="#0b0d14" roughness={0.92} />
            </mesh>
          </group>
        ) : (
          <group position={[0.52, 0.735, -0.04]}>
            {/* Sculpted empty human-shaped bed hollow + stray black hair + flickering ghostly afterimage */}
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[1.05, 1.48]} />
              <meshBasicMaterial map={hollowTex} transparent depthWrite={false} />
            </mesh>

            {/* Dark spindly shadow fingers slowly creeping up from the far side of the mattress! */}
            {showVapor && (() => {
              const creep = smootherstep(clamp((frame - 2610) / 110, 0, 1));
              return (
                <group position={[0.56, lerp(-0.18, 0.02, creep), 0.15]}>
                  {[-0.09, -0.03, 0.03, 0.09].map((fz, fi) => (
                    <mesh key={fi} position={[0, 0.03, fz]} rotation={[0, 0, 0.35]}>
                      <boxGeometry args={[0.16, 0.024, 0.024]} />
                      <meshBasicMaterial color="#030407" />
                    </mesh>
                  ))}
                </group>
              );
            })()}

            {/* Rising warm vapor wisps */}
            {showVapor &&
              [0, 1, 2, 3, 4, 5].map((idx) => {
                const cycle = (t * 0.48 + idx * 0.17) % 1;
                const vy = 0.06 + cycle * 0.52;
                const vx = Math.sin(t * 2.1 + idx * 1.6) * 0.09 + (idx - 2.5) * 0.06;
                const op = Math.sin(cycle * Math.PI) * 0.34;
                return (
                  <mesh key={idx} position={[vx, vy, ((idx % 2) - 0.5) * 0.22]}>
                    <sphereGeometry args={[0.06 + cycle * 0.08, 10, 10]} />
                    <meshBasicMaterial color="#bfe2d4" transparent opacity={op} depthWrite={false} />
                  </mesh>
                );
              })}
          </group>
        )}
      </group>

      {/* Nightstand + Clock 03.12 + 3D Baby Monitor */}
      <group position={[-1.45, 0, 0.15]}>
        <mesh position={[0, 0.34, 0]}>
          <boxGeometry args={[0.68, 0.68, 0.54]} />
          <meshStandardMaterial color="#171a26" roughness={0.85} />
        </mesh>

        <group position={[0.18, 0.74, -0.1]}>
          <mesh>
            <boxGeometry args={[0.24, 0.11, 0.09]} />
            <meshStandardMaterial color="#0e1017" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0, 0.047]}>
            <planeGeometry args={[0.21, 0.085]} />
            <meshBasicMaterial map={clockTex} />
          </mesh>
        </group>

        <group position={[-0.04, 0.87, 0.02]} rotation={[0, 0.12, 0]}>
          <mesh>
            <boxGeometry args={[0.42, 0.3, 0.07]} />
            <meshStandardMaterial color="#191e29" roughness={0.65} />
          </mesh>
          <mesh position={[0.16, 0.23, -0.01]}>
            <cylinderGeometry args={[0.012, 0.014, 0.2, 8]} />
            <meshStandardMaterial color="#111520" roughness={0.5} />
          </mesh>
          <mesh position={[-0.17, -0.11, 0.038]}>
            <sphereGeometry args={[0.012, 8, 8]} />
            <meshBasicMaterial color="#4eff8a" />
          </mesh>
          <mesh position={[0, 0.01, 0.037]}>
            <planeGeometry args={[0.37, 0.23]} />
            <meshBasicMaterial map={monitorTex} />
          </mesh>
        </group>
      </group>

      {/* Closed Bedroom Door that slowly CREAKS OPEN a dark crack in Scene 5 (frames 2945 - 3180)! */}
      <group position={[0.1, 0, 3.25]} rotation={[0, Math.PI, 0]}>
        {/* Front wall left, right, and top around doorway opening */}
        <mesh position={[-2.52, 2.2, -0.05]}>
          <planeGeometry args={[4, 5]} />
          <meshStandardMaterial color="#0d111f" roughness={0.95} />
        </mesh>
        <mesh position={[2.52, 2.2, -0.05]}>
          <planeGeometry args={[4, 5]} />
          <meshStandardMaterial color="#0d111f" roughness={0.95} />
        </mesh>
        <mesh position={[0, 3.45, -0.05]}>
          <planeGeometry args={[1.1, 2.5]} />
          <meshStandardMaterial color="#0d111f" roughness={0.95} />
        </mesh>
        {/* Pitch-black hallway void behind the opening door */}
        <mesh position={[0, 1.12, -0.22]}>
          <planeGeometry args={[1.2, 2.3]} />
          <meshBasicMaterial color="#010203" />
        </mesh>
        {/* Hinged Door Leaf (pivots open inward from left hinge at x=-0.52) */}
        <group position={[-0.52, 0, 0]} rotation={[0, lerp(0, 0.38, smootherstep(clamp((frame - 2945) / 145, 0, 1))), 0]}>
          <mesh position={[0.52, 1.12, 0]}>
            <boxGeometry args={[1.05, 2.2, 0.08]} />
            <meshStandardMaterial color="#181b29" roughness={0.85} />
          </mesh>
          <mesh position={[0.90, 1.02, 0.06]}>
            <sphereGeometry args={[0.04, 10, 10]} />
            <meshStandardMaterial color="#68728a" metalness={0.6} roughness={0.3} />
          </mesh>
          {/* Spindly black shadow fingers gripping the edge of the opening door! */}
          {frame >= 2975 && (
            <group position={[1.03, 1.18, 0.04]}>
              {[-0.08, -0.025, 0.03, 0.085].map((fy, idx) => (
                <mesh key={idx} position={[0, fy, 0]}>
                  <boxGeometry args={[0.09, 0.022, 0.03]} />
                  <meshBasicMaterial color="#020305" />
                </mesh>
              ))}
            </group>
          )}
        </group>
        {/* Cold eerie light under door crack */}
        <mesh position={[0, 0.026, 0.045]}>
          <planeGeometry args={[1.02, 0.052]} />
          <meshBasicMaterial color="#496b57" transparent opacity={0.85} />
        </mesh>
        {/* Dark looming shadow moving directly in front of the door crack */}
        <mesh position={[lerp(0.38, 0, doorShadowProgress), 0.029, 0.048]}>
          <planeGeometry args={[lerp(0.16, 0.78, doorShadowProgress), 0.058]} />
          <meshBasicMaterial color="#020305" transparent opacity={0.97} />
        </mesh>
      </group>
    </group>
  );
};
