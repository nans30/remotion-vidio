import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AryaExpression, clamp, smootherstep } from "../story";

interface Arya2DProps {
  frame: number;
  expression: AryaExpression;
  position: [number, number, number];
  lookDir?: number;
  greenRim?: number;
  shakingLaras?: boolean;
}

const INK = "#1A1A1A";

function drawAryaToCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  frame: number,
  expression: AryaExpression,
  lookDir: number,
  greenRim: number,
  shakingLaras: boolean
) {
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.translate(w * 0.5, h * 0.62);

  const t = frame / 30;
  const breathRate = expression === "panicked" ? 7.5 : expression === "frozen" ? 1.1 : 2.1;
  const breathAmp = expression === "frozen" ? 1.5 : 5;
  const breathY = Math.sin(t * breathRate) * breathAmp;
  const shiverX = expression === "panicked" ? Math.sin(t * 50) * 4.5 : expression === "frozen" ? Math.sin(t * 40) * 1.8 : 0;

  ctx.translate(shiverX, -breathY);

  // Torso (dark sleepwear tee, thick #1A1A1A outline)
  ctx.fillStyle = "#202b40";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 10;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(-78, 145);
  ctx.quadraticCurveTo(-86, 20, -56, -24);
  ctx.quadraticCurveTo(0, -42, 56, -24);
  ctx.quadraticCurveTo(86, 20, 78, 145);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.clip();
  ctx.fillStyle = "#121a2a";
  ctx.fillRect(10, -50, 90, 210);
  if (greenRim > 0.02) {
    ctx.strokeStyle = `rgba(95, 255, 155, ${0.62 * greenRim})`;
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(-72, 130);
    ctx.quadraticCurveTo(-78, 22, -52, -20);
    ctx.stroke();
  }
  ctx.restore();
  ctx.stroke();

  // Noodle arms (frantically reaching out to shake Laras awake when shakingLaras is true!)
  ctx.strokeStyle = INK;
  ctx.lineWidth = 14;
  ctx.lineCap = "round";
  if (shakingLaras) {
    const shakeY = Math.sin(t * 36) * 14;
    ctx.beginPath();
    ctx.moveTo(-68, 10);
    ctx.quadraticCurveTo(-98, 52, -74, 96);
    ctx.moveTo(64, 4);
    ctx.quadraticCurveTo(138, -8 + shakeY * 0.5, 212, 18 + shakeY);
    ctx.stroke();
    // Panicked ink-ball hand shaking Laras's shoulder
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(214, 18 + shakeY, 17, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(-68, 10);
    ctx.quadraticCurveTo(-96, 65, -72, 118);
    ctx.moveTo(68, 10);
    ctx.quadraticCurveTo(96, 65, 72, 118);
    ctx.stroke();
  }

  // Bean Head
  ctx.save();
  ctx.translate(lookDir * 10, -112 - breathY * 0.4);
  ctx.rotate(lookDir * 0.07);

  ctx.fillStyle = expression === "frozen" || expression === "panicked" ? "#ced8e3" : "#e6e2d8";
  ctx.beginPath();
  ctx.moveTo(0, -90);
  ctx.bezierCurveTo(92, -90, 108, -14, 92, 44);
  ctx.bezierCurveTo(74, 88, 32, 92, 0, 92);
  ctx.bezierCurveTo(-32, 92, -74, 88, -92, 44);
  ctx.bezierCurveTo(-108, -14, -92, -90, 0, -90);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.clip();
  ctx.fillStyle = "rgba(14, 18, 34, 0.28)";
  ctx.beginPath();
  ctx.ellipse(56, 22, 68, 105, 0.14, 0, Math.PI * 2);
  ctx.fill();
  if (greenRim > 0.02) {
    ctx.strokeStyle = `rgba(95, 255, 155, ${0.68 * greenRim})`;
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.arc(-16, -8, 92, Math.PI * 0.65, Math.PI * 1.38);
    ctx.stroke();
  }
  // Dread shadow falling over forehead when frozen
  if (expression === "frozen") {
    const sh = ctx.createLinearGradient(0, -90, 0, 10);
    sh.addColorStop(0, "rgba(6, 10, 20, 0.72)");
    sh.addColorStop(1, "rgba(6, 10, 20, 0)");
    ctx.fillStyle = sh;
    ctx.fillRect(-110, -95, 220, 105);
  }
  ctx.restore();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 11;
  ctx.stroke();

  // Messy hair
  ctx.fillStyle = "#15161f";
  ctx.beginPath();
  ctx.moveTo(-88, -32);
  ctx.bezierCurveTo(-84, -106, 84, -106, 88, -32);
  ctx.quadraticCurveTo(38, -62, -6, -48);
  ctx.quadraticCurveTo(-48, -66, -88, -32);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const fx = lookDir * 24;
  const eyeSep = 30;
  const eyeY = -4;
  const blink = (expression === "sleepy" || expression === "suspicious") && frame % 78 > 74;

  // Hollow sleepless dark under-eye circles
  ctx.fillStyle = "rgba(24, 28, 48, 0.34)";
  ctx.beginPath();
  ctx.ellipse(fx - eyeSep, eyeY + 14, 18, 7, 0, 0, Math.PI * 2);
  ctx.ellipse(fx + eyeSep, eyeY + 14, 18, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = INK;
  ctx.fillStyle = INK;
  ctx.lineCap = "round";

  if (blink) {
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(fx - eyeSep - 14, eyeY);
    ctx.lineTo(fx - eyeSep + 14, eyeY);
    ctx.moveTo(fx + eyeSep - 14, eyeY);
    ctx.lineTo(fx + eyeSep + 14, eyeY);
    ctx.stroke();
  } else if (expression === "sleepy") {
    [-1, 1].forEach((s) => {
      ctx.beginPath();
      ctx.arc(fx + s * eyeSep, eyeY + 4, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(fx + s * eyeSep - 18, eyeY - 6);
      ctx.lineTo(fx + s * eyeSep + 18, eyeY - 6);
      ctx.stroke();
    });
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(fx - 12, 38);
    ctx.lineTo(fx + 12, 38);
    ctx.stroke();
  } else if (expression === "suspicious") {
    [-1, 1].forEach((s) => {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.ellipse(fx + s * eyeSep, eyeY, 13, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 5.5;
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(fx + s * eyeSep + lookDir * 4, eyeY, 5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(fx - eyeSep - 16, eyeY - 24);
    ctx.lineTo(fx - eyeSep + 14, eyeY - 16);
    ctx.moveTo(fx + eyeSep - 14, eyeY - 16);
    ctx.lineTo(fx + eyeSep + 16, eyeY - 24);
    ctx.stroke();
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(fx - 14, 40);
    ctx.quadraticCurveTo(fx, 34, fx + 14, 40);
    ctx.stroke();
  } else if (expression === "panicked") {
    [-1, 1].forEach((s) => {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(fx + s * eyeSep, eyeY - 2, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(fx + s * eyeSep + lookDir * 5, eyeY - 2, 5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = "#7cc6ff";
    ctx.beginPath();
    ctx.ellipse(fx + 66, -26 + ((frame % 24) * 1.6), 7, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(fx - eyeSep - 16, eyeY - 30);
    ctx.lineTo(fx - eyeSep + 12, eyeY - 38);
    ctx.moveTo(fx + eyeSep - 12, eyeY - 38);
    ctx.lineTo(fx + eyeSep + 16, eyeY - 30);
    ctx.stroke();

    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.ellipse(fx, 42, 21, 17, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Frozen terror — unblinking wide bloodshot eyes, tiny pinpoint pupils, dripping cold sweat
    [-1, 1].forEach((s) => {
      ctx.fillStyle = "#f4f7fb";
      ctx.beginPath();
      ctx.arc(fx + s * eyeSep, eyeY - 2, 23, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 6.5;
      ctx.stroke();
      // Subtle bloodshot veins
      ctx.strokeStyle = "rgba(180, 25, 35, 0.55)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(fx + s * eyeSep - 18, eyeY - 6);
      ctx.lineTo(fx + s * eyeSep - 8, eyeY - 2);
      ctx.moveTo(fx + s * eyeSep + 18, eyeY + 4);
      ctx.lineTo(fx + s * eyeSep + 9, eyeY);
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(fx + s * eyeSep, eyeY - 2, 3.6, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = "#7cc6ff";
    ctx.beginPath();
    ctx.ellipse(fx + 66, -18 + ((frame % 32) * 1.4), 6.5, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(fx - 18, 44);
    ctx.lineTo(fx + 18, 44);
    ctx.stroke();
  }

  ctx.restore();
  ctx.restore();
}

export const Arya2D: React.FC<Arya2DProps> = ({
  frame,
  expression,
  position,
  lookDir = 0,
  greenRim = 0.9,
  shakingLaras = false
}) => {
  const { canvas, texture } = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 640;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return { canvas: c, texture: tex };
  }, []);

  useEffect(() => {
    return () => texture.dispose();
  }, [texture]);

  const ctx = canvas.getContext("2d");
  if (ctx) {
    drawAryaToCanvas(ctx, canvas.width, canvas.height, frame, expression, lookDir, greenRim, shakingLaras);
    texture.needsUpdate = true;
  }

  return (
    <mesh position={position}>
      <planeGeometry args={[0.92, 1.15]} />
      <meshBasicMaterial map={texture} transparent alphaTest={0.05} side={THREE.DoubleSide} />
    </mesh>
  );
};

// Creepy ghostly shadow leaning right behind Arya's ear during Laras's cold whisper (frames 2180-2580)
export const WhisperShadow2D: React.FC<{ frame: number }> = ({ frame }) => {
  const { canvas, texture } = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 420;
    c.height = 560;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return { canvas: c, texture: tex };
  }, []);

  useEffect(() => () => texture.dispose(), [texture]);

  if (frame < 2160 || frame > 2590) return null;

  const fade =
    smootherstep(clamp((frame - 2160) / 45, 0, 1)) *
    (1 - smootherstep(clamp((frame - 2555) / 30, 0, 1)));

  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(canvas.width * 0.5, canvas.height * 0.56);
    ctx.rotate(-0.18 + Math.sin(frame * 0.08) * 0.03);

    // Tall shadowy hooded/long-hair silhouette
    ctx.fillStyle = "rgba(4, 5, 10, 0.94)";
    ctx.beginPath();
    ctx.moveTo(-78, 220);
    ctx.quadraticCurveTo(-86, 40, -56, -65);
    ctx.quadraticCurveTo(0, -145, 58, -65);
    ctx.quadraticCurveTo(88, 40, 82, 220);
    ctx.closePath();
    ctx.fill();

    // Unblinking pale eyes + stretched whisper smile inches from Arya's ear
    ctx.fillStyle = "rgba(210, 255, 225, 0.85)";
    ctx.beginPath();
    ctx.arc(-22, -62, 4, 0, Math.PI * 2);
    ctx.arc(16, -62, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(225, 240, 230, 0.85)";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-36, -30);
    ctx.quadraticCurveTo(-4, -2, 30, -32);
    ctx.stroke();

    ctx.restore();
    texture.needsUpdate = true;
  }

  return (
    <mesh position={[-0.12, 1.15, -0.34]}>
      <planeGeometry args={[0.88, 1.16]} />
      <meshBasicMaterial map={texture} transparent opacity={fade * 0.92} depthWrite={false} />
    </mesh>
  );
};

// Terrifying smiling apparition peeking & looming out of the creaking bedroom door crack (frames 2985 - 3210)
export const DoorApparition2D: React.FC<{ frame: number }> = ({ frame }) => {
  const { canvas, texture } = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 640;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return { canvas: c, texture: tex };
  }, []);

  useEffect(() => () => texture.dispose(), [texture]);

  if (frame < 2970) return null;

  const peek = smootherstep(clamp((frame - 2975) / 115, 0, 1));
  const lunge = smootherstep(clamp((frame - 3105) / 70, 0, 1));
  const jitterX = frame % 4 === 0 ? ((frame % 8 === 0 ? 1 : -1) * (2.5 + lunge * 5)) : 0;

  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(canvas.width * 0.5 + jitterX, canvas.height * 0.5);
    ctx.rotate(-0.22 + lunge * 0.08 + Math.sin(frame * 0.14) * 0.03);

    // Tall pitch-black silhouette body + long tangled hair draped around face
    ctx.fillStyle = "#030406";
    ctx.beginPath();
    ctx.moveTo(-135, 320);
    ctx.quadraticCurveTo(-148, 30, -108, -110);
    ctx.bezierCurveTo(-92, -225, 92, -225, 108, -110);
    ctx.quadraticCurveTo(148, 30, 135, 320);
    ctx.closePath();
    ctx.fill();

    // Pale ghostly face emerging from dark hair shadow
    const faceGrad = ctx.createRadialGradient(0, -52, 16, 0, -44, 120);
    faceGrad.addColorStop(0, `rgba(195, 220, 208, ${0.42 + lunge * 0.4})`);
    faceGrad.addColorStop(0.75, "rgba(18, 24, 22, 0.85)");
    faceGrad.addColorStop(1, "rgba(3, 4, 6, 0)");
    ctx.fillStyle = faceGrad;
    ctx.beginPath();
    ctx.ellipse(0, -46, 86, 108, 0, 0, Math.PI * 2);
    ctx.fill();

    // Long dripping hair strands hanging across face
    ctx.strokeStyle = "#030406";
    ctx.lineWidth = 11;
    ctx.lineCap = "round";
    for (let s = -4; s <= 4; s++) {
      ctx.beginPath();
      ctx.moveTo(s * 22, -165);
      ctx.quadraticCurveTo(s * 26, -40, s * 20 + Math.sin(frame * 0.08 + s) * 6, 130);
      ctx.stroke();
    }

    // Pitch-black hollow eye sockets + glowing pinpoint eyes locked onto the viewer!
    [-1, 1].forEach((side) => {
      ctx.fillStyle = "#020305";
      ctx.beginPath();
      ctx.ellipse(side * 34, -70, 22, 24, side * 0.15, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#e6fff0";
      ctx.beginPath();
      ctx.arc(side * 34, -70, 4.5 + lunge * 1.8, 0, Math.PI * 2);
      ctx.fill();
    });

    // UNNATURALLY WIDE STARK-WHITE GRIN stretching wider as she looms closer!
    const smileW = 62 + lunge * 30;
    const smileDrop = 48 + lunge * 28;
    ctx.fillStyle = "#040608";
    ctx.strokeStyle = "#f2fff6";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-smileW, -18);
    ctx.quadraticCurveTo(0, -18 + smileDrop, smileW, -18);
    ctx.quadraticCurveTo(0, -18 + smileDrop * 0.42, -smileW, -18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Faint vertical teeth lines inside the wide grin
    ctx.strokeStyle = "rgba(235, 255, 242, 0.72)";
    ctx.lineWidth = 2.6;
    for (let tx = -smileW + 16; tx <= smileW - 16; tx += 14) {
      ctx.beginPath();
      ctx.moveTo(tx, -12);
      ctx.lineTo(tx, -12 + smileDrop * 0.46);
      ctx.stroke();
    }

    ctx.restore();
    texture.needsUpdate = true;
  }

  // Starts peeking through door crack at z=3.26, then looms closer into bedroom toward z=2.55!
  const posX = 0.24 - peek * 0.18;
  const posY = 1.05 - lunge * 0.08;
  const posZ = 3.28 - peek * 0.22 - lunge * 0.52;
  const sc = 0.85 + peek * 0.25 + lunge * 0.45;

  return (
    <mesh position={[posX, posY, posZ]} rotation={[0, Math.PI, 0]} scale={[sc, sc, 1]}>
      <planeGeometry args={[0.92, 1.15]} />
      <meshBasicMaterial map={texture} transparent opacity={clamp(peek * 1.4, 0, 1)} depthWrite={false} />
    </mesh>
  );
};
