// Head geometry (rounded "can" head) and decal faces painted on its texture.
// Lathe u=0.5 faces +Z (phiStart = -PI), v is arc length along the profile, so the face texture is
// painted in world units without distortion.
import { CanvasTexture, Color, LatheGeometry, MeshStandardMaterial, SRGBColorSpace, Vector2 } from "three";

export const HEAD = { r: 0.66, h: 1.24, cr: 0.3 };

const profile = (() => {
  const { r, h, cr } = HEAD;
  const raw: [number, number][] = [];
  raw.push([0, 0]);
  for (let i = 0; i <= 12; i++) {
    const a = -Math.PI / 2 + (i / 12) * (Math.PI / 2);
    raw.push([r - cr + Math.cos(a) * cr, cr + Math.sin(a) * cr]);
  }
  for (let i = 0; i <= 12; i++) {
    const a = (i / 12) * (Math.PI / 2);
    raw.push([r - cr + Math.cos(a) * cr, h - cr + Math.sin(a) * cr]);
  }
  raw.push([0, h]);
  // resample uniformly in arc length
  const seg: number[] = [0];
  for (let i = 1; i < raw.length; i++) seg.push(seg[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
  const L = seg[seg.length - 1];
  const N = 64;
  const out: Vector2[] = [];
  for (let k = 0; k <= N; k++) {
    const s = (k / N) * L;
    let i = 1;
    while (i < seg.length - 1 && seg[i] < s) i++;
    const f = (s - seg[i - 1]) / Math.max(1e-6, seg[i] - seg[i - 1]);
    out.push(new Vector2(raw[i - 1][0] + (raw[i][0] - raw[i - 1][0]) * f, raw[i - 1][1] + (raw[i][1] - raw[i - 1][1]) * f));
  }
  // arc length from bottom to the side's mid height
  const sMid = r - cr + (Math.PI / 2) * cr + (h / 2 - cr);
  return { pts: out, L, sMid };
})();

let headGeo: LatheGeometry | null = null;
export const headGeometry = () => {
  if (!headGeo) {
    headGeo = new LatheGeometry(profile.pts, 72, -Math.PI, Math.PI * 2);
    headGeo.translate(0, -HEAD.h / 2, 0);
  }
  return headGeo;
};

export type Expr =
  | "neutral"
  | "smile"
  | "grin"
  | "shock"
  | "determined"
  | "angry"
  | "cry"
  | "calm"
  | "worried"
  | "smug"
  | "think"
  | "coldSmile"
  | "bored"
  | "squint"
  | "uneasy"
  | "terrified"
  | "abuCalm"
  | "abuSmirk"
  | "abuCold"
  | "doppel"
  | "paleHorror"
  | "babyHorror"
  | "sleeping"
  | "gauntHorror"
  | "scpHorror";

const W = 2048;
const H = Math.round((W * profile.L) / (2 * Math.PI * HEAD.r));
const PX = W / (2 * Math.PI * HEAD.r); // pixels per world unit, both axes

const cache = new Map<string, MeshStandardMaterial>();

/** Head material with the face painted on. `dy` = face centre offset from head centre (world units). */
export const faceMaterial = (skin: string, expr: Expr) => {
  const key = skin + expr;
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  g.fillStyle = skin;
  g.fillRect(0, 0, W, H);
  // face centre (canvas): u = 0.5, v = arc length at mid side, slightly lower
  const cx = W / 2;
  const cy = H - (profile.sMid - 0.02) * PX;
  const u = (n: number) => n * PX;
  g.lineCap = "round";
  g.lineJoin = "round";
  const ink = "#15110f";
  const ex = 0.19, ey = -0.07; // eye offsets (y up in world → minus in canvas)
  const oval = (x: number, y: number, rx: number, ry: number, col = ink) => {
    g.fillStyle = col;
    g.beginPath();
    g.ellipse(cx + u(x), cy + u(y), u(rx), u(ry), 0, 0, Math.PI * 2);
    g.fill();
  };
  const stroke = (w: number, col = ink) => {
    g.strokeStyle = col;
    g.lineWidth = u(w);
    g.stroke();
  };
  const brow = (side: -1 | 1, inner: number, outer: number) => {
    g.beginPath();
    g.moveTo(cx + u(side * 0.09), cy + u(-0.2 - inner));
    g.lineTo(cx + u(side * 0.29), cy + u(-0.2 - outer));
    stroke(0.035);
  };
  const smileArc = (w: number, depth: number, y = 0.17) => {
    g.beginPath();
    g.moveTo(cx - u(w), cy + u(y));
    g.quadraticCurveTo(cx, cy + u(y + depth), cx + u(w), cy + u(y));
    stroke(0.032);
  };
  const openMouth = (w: number, d: number, y = 0.15) => {
    g.beginPath();
    g.moveTo(cx - u(w), cy + u(y));
    g.quadraticCurveTo(cx, cy + u(y + d * 2), cx + u(w), cy + u(y));
    g.closePath();
    g.fillStyle = "#3a1012";
    g.fill();
    // tongue
    g.save();
    g.clip();
    g.fillStyle = "#e0333c";
    g.beginPath();
    g.ellipse(cx, cy + u(y + d * 1.05), u(w * 0.55), u(d * 0.55), 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  };
  const closedEye = (x: number, up: boolean) => {
    g.beginPath();
    if (up) {
      g.moveTo(cx + u(x - 0.07), cy + u(ey + 0.02));
      g.quadraticCurveTo(cx + u(x), cy + u(ey - 0.06), cx + u(x + 0.07), cy + u(ey + 0.02));
    } else {
      g.moveTo(cx + u(x - 0.075), cy + u(ey - 0.01));
      g.quadraticCurveTo(cx + u(x), cy + u(ey + 0.06), cx + u(x + 0.075), cy + u(ey - 0.01));
    }
    stroke(0.028);
  };
  const ovalEyes = (ry = 0.075) => {
    oval(-ex, ey, 0.042, ry);
    oval(ex, ey, 0.042, ry);
    g.fillStyle = "rgba(255,255,255,0.85)";
    for (const s of [-1, 1]) {
      g.beginPath();
      g.arc(cx + u(s * ex + 0.012), cy + u(ey - ry * 0.45), u(0.012), 0, Math.PI * 2);
      g.fill();
    }
  };
  const roundEyes = () => {
    for (const s of [-1, 1]) {
      oval(s * ex, ey, 0.085, 0.085, "#ffffff");
      g.beginPath();
      g.arc(cx + u(s * ex), cy + u(ey), u(0.085), 0, Math.PI * 2);
      stroke(0.022);
      oval(s * ex, ey + 0.005, 0.035, 0.035);
    }
  };
  switch (expr) {
    case "neutral":
      ovalEyes();
      smileArc(0.09, 0.03);
      break;
    case "smile":
      ovalEyes();
      smileArc(0.14, 0.09);
      break;
    case "grin":
      ovalEyes();
      openMouth(0.15, 0.08);
      break;
    case "shock":
      roundEyes();
      oval(0, 0.2, 0.05, 0.065, "#3a1012");
      break;
    case "determined":
      ovalEyes(0.065);
      brow(-1, -0.03, 0.03);
      brow(1, -0.03, 0.03);
      g.beginPath();
      g.moveTo(cx - u(0.1), cy + u(0.19));
      g.quadraticCurveTo(cx + u(0.02), cy + u(0.2), cx + u(0.12), cy + u(0.165));
      stroke(0.03);
      break;
    case "angry":
      ovalEyes(0.06);
      brow(-1, -0.06, 0.04);
      brow(1, -0.06, 0.04);
      smileArc(0.1, -0.05, 0.22);
      break;
    case "cry":
      closedEye(-ex, false);
      closedEye(ex, false);
      g.fillStyle = "#4fb3f0";
      for (const s of [-1, 1]) g.fillRect(cx + u(s * ex - 0.02), cy + u(ey + 0.04), u(0.04), u(0.28));
      openMouth(0.1, 0.06, 0.2);
      break;
    case "calm":
      closedEye(-ex, true);
      closedEye(ex, true);
      smileArc(0.12, 0.07);
      break;
    case "worried":
      ovalEyes();
      brow(-1, 0.06, -0.01);
      brow(1, 0.06, -0.01);
      oval(0, 0.2, 0.04, 0.03, "#3a1012");
      break;
    case "smug":
      ovalEyes(0.06);
      brow(-1, 0.0, 0.0);
      brow(1, -0.05, 0.04);
      g.beginPath();
      g.moveTo(cx - u(0.06), cy + u(0.19));
      g.quadraticCurveTo(cx + u(0.06), cy + u(0.21), cx + u(0.15), cy + u(0.13));
      stroke(0.03);
      break;
    case "think":
      ovalEyes();
      brow(-1, 0.02, 0.0);
      brow(1, -0.04, 0.03);
      g.beginPath();
      g.moveTo(cx - u(0.06), cy + u(0.2));
      g.lineTo(cx + u(0.08), cy + u(0.18));
      stroke(0.03);
      break;
    case "coldSmile":
      ovalEyes(0.055);
      brow(-1, 0.0, 0.0);
      brow(1, 0.0, 0.0);
      g.beginPath();
      g.moveTo(cx - u(0.14), cy + u(0.19));
      g.quadraticCurveTo(cx, cy + u(0.24), cx + u(0.14), cy + u(0.18));
      stroke(0.026);
      break;
    case "bored":
      // Half-lidded heavy bored eyes + flat unamused mouth
      ovalEyes(0.068);
      g.fillStyle = skin;
      g.fillRect(cx - u(0.32), cy + u(ey - 0.12), u(0.64), u(0.11));
      g.beginPath();
      g.moveTo(cx - u(0.26), cy + u(ey - 0.01));
      g.lineTo(cx - u(0.12), cy + u(ey - 0.01));
      g.moveTo(cx + u(0.12), cy + u(ey - 0.01));
      g.lineTo(cx + u(0.26), cy + u(ey - 0.01));
      stroke(0.028);
      g.beginPath();
      g.moveTo(cx - u(0.11), cy + u(0.21));
      g.lineTo(cx + u(0.11), cy + u(0.19));
      stroke(0.03);
      break;
    case "squint":
      // Suspicious narrowed eyes + asymmetric brow + skeptical mouth
      ovalEyes(0.042);
      brow(-1, -0.02, 0.04);
      brow(1, 0.05, -0.02);
      g.beginPath();
      g.moveTo(cx - u(0.1), cy + u(0.21));
      g.quadraticCurveTo(cx, cy + u(0.17), cx + u(0.12), cy + u(0.2));
      stroke(0.03);
      break;
    case "uneasy":
      // Tense eyes + raised worried brows + sweat drop + wavy mouth
      roundEyes();
      brow(-1, 0.08, -0.02);
      brow(1, 0.08, -0.02);
      // Sweat drop on temple
      g.fillStyle = "#7fd4ff";
      g.beginPath();
      g.moveTo(cx + u(0.34), cy + u(-0.22));
      g.quadraticCurveTo(cx + u(0.4), cy + u(-0.08), cx + u(0.34), cy + u(-0.05));
      g.quadraticCurveTo(cx + u(0.28), cy + u(-0.08), cx + u(0.34), cy + u(-0.22));
      g.fill();
      g.beginPath();
      g.moveTo(cx - u(0.12), cy + u(0.21));
      g.quadraticCurveTo(cx - u(0.04), cy + u(0.17), cx, cy + u(0.21));
      g.quadraticCurveTo(cx + u(0.05), cy + u(0.24), cx + u(0.12), cy + u(0.19));
      stroke(0.028);
      break;
    case "terrified":
      // Dread shadow on forehead + huge white eyes + tiny pupils + sweat drop + open mouth
      {
        const grad = g.createLinearGradient(0, cy - u(0.45), 0, cy + u(0.05));
        grad.addColorStop(0, "rgba(10, 18, 36, 0.58)");
        grad.addColorStop(1, "rgba(10, 18, 36, 0)");
        g.fillStyle = grad;
        g.fillRect(cx - u(0.55), cy - u(0.45), u(1.1), u(0.5));
      }
      for (const s of [-1, 1]) {
        oval(s * ex, ey, 0.095, 0.095, "#ffffff");
        g.beginPath();
        g.arc(cx + u(s * ex), cy + u(ey), u(0.095), 0, Math.PI * 2);
        stroke(0.024);
        oval(s * ex, ey + 0.008, 0.02, 0.02, "#0b0b0d");
      }
      brow(-1, 0.1, 0.0);
      brow(1, 0.1, 0.0);
      g.fillStyle = "#7fd4ff";
      g.beginPath();
      g.ellipse(cx + u(0.36), cy + u(-0.12), u(0.032), u(0.065), 0.1, 0, Math.PI * 2);
      g.fill();
      oval(0, 0.21, 0.065, 0.085, "#2b0c0e");
      break;
    case "abuCalm":
      // Distinct middle-aged adult face: sleek glasses + trimmed mustache + calm eyes
      ovalEyes(0.042);
      for (const s of [-1, 1]) {
        g.beginPath();
        g.arc(cx + u(s * ex), cy + u(ey + 0.048), u(0.068), 0.25, Math.PI - 0.25);
        stroke(0.015, "rgba(70, 50, 40, 0.45)");
        // Sleek dark-rimmed rectangular glasses right over eyes!
        g.strokeStyle = "#161922";
        g.lineWidth = u(0.022);
        g.strokeRect(cx + u(s * ex - 0.115), cy + u(ey - 0.075), u(0.23), u(0.15));
      }
      g.beginPath();
      g.moveTo(cx - u(ex - 0.115), cy + u(ey - 0.01));
      g.lineTo(cx + u(ex - 0.115), cy + u(ey - 0.01));
      stroke(0.022, "#161922");
      brow(-1, -0.02, -0.02);
      brow(1, -0.02, -0.02);
      g.fillStyle = "#32353d";
      g.beginPath();
      g.moveTo(cx - u(0.14), cy + u(0.14));
      g.quadraticCurveTo(cx, cy + u(0.09), cx + u(0.14), cy + u(0.14));
      g.quadraticCurveTo(cx, cy + u(0.145), cx - u(0.14), cy + u(0.14));
      g.fill();
      g.beginPath();
      g.moveTo(cx - u(0.09), cy + u(0.21));
      g.lineTo(cx + u(0.09), cy + u(0.21));
      stroke(0.024);
      break;
    case "abuSmirk":
      ovalEyes(0.036);
      for (const s of [-1, 1]) {
        g.beginPath();
        g.arc(cx + u(s * ex), cy + u(ey + 0.045), u(0.068), 0.2, Math.PI - 0.2);
        stroke(0.016, "rgba(65, 45, 38, 0.5)");
        g.strokeStyle = "#161922";
        g.lineWidth = u(0.022);
        g.strokeRect(cx + u(s * ex - 0.115), cy + u(ey - 0.075), u(0.23), u(0.15));
      }
      g.beginPath();
      g.moveTo(cx - u(ex - 0.115), cy + u(ey - 0.01));
      g.lineTo(cx + u(ex - 0.115), cy + u(ey - 0.01));
      stroke(0.022, "#161922");
      brow(-1, -0.04, 0.03);
      brow(1, 0.03, -0.03);
      g.fillStyle = "#32353d";
      g.beginPath();
      g.moveTo(cx - u(0.14), cy + u(0.14));
      g.quadraticCurveTo(cx, cy + u(0.09), cx + u(0.14), cy + u(0.14));
      g.quadraticCurveTo(cx, cy + u(0.145), cx - u(0.14), cy + u(0.14));
      g.fill();
      g.beginPath();
      g.moveTo(cx - u(0.08), cy + u(0.22));
      g.quadraticCurveTo(cx + u(0.05), cy + u(0.24), cx + u(0.16), cy + u(0.16));
      stroke(0.026);
      break;
    case "abuCold":
      {
        const grad = g.createLinearGradient(0, cy - u(0.42), 0, cy + u(0.06));
        grad.addColorStop(0, "rgba(8, 14, 26, 0.58)");
        grad.addColorStop(1, "rgba(8, 14, 26, 0)");
        g.fillStyle = grad;
        g.fillRect(cx - u(0.55), cy - u(0.42), u(1.1), u(0.48));
      }
      for (const s of [-1, 1]) {
        oval(s * ex, ey, 0.068, 0.052, "#e6edf2");
        g.beginPath();
        g.arc(cx + u(s * ex), cy + u(ey), u(0.062), 0, Math.PI * 2);
        stroke(0.02);
        oval(s * ex, ey, 0.016, 0.016, "#090a0d");
        g.strokeStyle = "#12151c";
        g.lineWidth = u(0.024);
        g.strokeRect(cx + u(s * ex - 0.115), cy + u(ey - 0.075), u(0.23), u(0.15));
      }
      g.beginPath();
      g.moveTo(cx - u(ex - 0.115), cy + u(ey - 0.01));
      g.lineTo(cx + u(ex - 0.115), cy + u(ey - 0.01));
      stroke(0.024, "#12151c");
      brow(-1, -0.03, 0.01);
      brow(1, -0.03, 0.01);
      g.fillStyle = "#2b2e36";
      g.beginPath();
      g.moveTo(cx - u(0.14), cy + u(0.14));
      g.quadraticCurveTo(cx, cy + u(0.09), cx + u(0.14), cy + u(0.14));
      g.quadraticCurveTo(cx, cy + u(0.145), cx - u(0.14), cy + u(0.14));
      g.fill();
      g.beginPath();
      g.moveTo(cx - u(0.14), cy + u(0.21));
      g.quadraticCurveTo(cx, cy + u(0.25), cx + u(0.14), cy + u(0.19));
      stroke(0.024);
      break;
    case "doppel":
      // Doppelganger Raka at Loket 2: uncanny wide unblinking eyes + overly wide frozen grin
      {
        const grad = g.createLinearGradient(0, cy - u(0.4), 0, cy + u(0.02));
        grad.addColorStop(0, "rgba(10, 16, 30, 0.45)");
        grad.addColorStop(1, "rgba(10, 16, 30, 0)");
        g.fillStyle = grad;
        g.fillRect(cx - u(0.55), cy - u(0.4), u(1.1), u(0.42));
      }
      for (const s of [-1, 1]) {
        oval(s * ex, ey, 0.088, 0.082, "#f0f5f9");
        g.beginPath();
        g.arc(cx + u(s * ex), cy + u(ey), u(0.085), 0, Math.PI * 2);
        stroke(0.022);
        oval(s * ex, ey, 0.022, 0.022, "#07080a");
      }
      brow(-1, 0.04, 0.04);
      brow(1, 0.04, 0.04);
      g.beginPath();
      g.moveTo(cx - u(0.22), cy + u(0.15));
      g.quadraticCurveTo(cx, cy + u(0.32), cx + u(0.22), cy + u(0.15));
      stroke(0.032);
      break;
    case "paleHorror":
      // Nightmare horror face: corpse-pale skin wash, deep black hollow sockets, tiny glowing white pinpoints, wide shadowed grin
      g.fillStyle = "#b8c4ce";
      g.fillRect(0, 0, W, H);
      {
        const grad = g.createLinearGradient(0, cy - u(0.48), 0, cy + u(0.25));
        grad.addColorStop(0, "rgba(4, 8, 16, 0.78)");
        grad.addColorStop(0.55, "rgba(4, 8, 16, 0.28)");
        grad.addColorStop(1, "rgba(4, 8, 16, 0.65)");
        g.fillStyle = grad;
        g.fillRect(cx - u(0.6), cy - u(0.48), u(1.2), u(0.85));
      }
      for (const s of [-1, 1]) {
        // Deep hollow pitch-black eye sockets
        oval(s * ex, ey, 0.092, 0.11, "#04060a");
        // Tiny cold glowing white pinpoint pupils staring straight at viewer
        oval(s * ex, ey, 0.018, 0.018, "#e6f7ff");
      }
      // Unnaturally wide shadowed grin with faint pale teeth glint
      g.fillStyle = "#06080c";
      g.beginPath();
      g.moveTo(cx - u(0.27), cy + u(0.12));
      g.quadraticCurveTo(cx, cy + u(0.36), cx + u(0.27), cy + u(0.12));
      g.quadraticCurveTo(cx, cy + u(0.20), cx - u(0.27), cy + u(0.12));
      g.closePath();
      g.fill();
      g.strokeStyle = "#d8e8f2";
      g.lineWidth = u(0.016);
      g.beginPath();
      g.moveTo(cx - u(0.22), cy + u(0.16));
      g.quadraticCurveTo(cx, cy + u(0.26), cx + u(0.22), cy + u(0.16));
      g.stroke();
      break;
    case "babyHorror":
      // Ultra-creepy ghost face: sunken corpse-grey skin, heavy dark eye bags, oversized hollow sockets with tiny piercing white pupils, ear-to-ear torn grin with faint teeth
      g.fillStyle = "#9aa5b0";
      g.fillRect(0, 0, W, H);
      {
        const grad = g.createLinearGradient(0, cy - u(0.52), 0, cy + u(0.45));
        grad.addColorStop(0, "rgba(2, 4, 9, 0.92)");
        grad.addColorStop(0.45, "rgba(4, 7, 14, 0.32)");
        grad.addColorStop(1, "rgba(2, 4, 9, 0.85)");
        g.fillStyle = grad;
        g.fillRect(cx - u(0.65), cy - u(0.52), u(1.3), u(1.0));
      }
      // Hollow cheek shadows
      oval(-0.34, 0.08, 0.11, 0.17, "rgba(5, 8, 15, 0.42)");
      oval(0.34, 0.08, 0.11, 0.17, "rgba(5, 8, 15, 0.42)");
      for (const s of [-1, 1]) {
        // Dark bruised under-eye shadow
        oval(s * ex, ey + 0.03, 0.135, 0.145, "rgba(4, 6, 12, 0.65)");
        // Pitch-black deep eye socket (slightly asymmetric for uncanny dread)
        oval(s * ex, ey, 0.105, s === -1 ? 0.125 : 0.115, "#020306");
        // Tiny piercing cold white pinpoint staring straight into your soul
        oval(s * ex, ey - 0.01, 0.015, 0.015, "#f0fbff");
      }
      // Ear-to-ear unnaturally wide dark grin
      g.fillStyle = "#030407";
      g.beginPath();
      g.moveTo(cx - u(0.33), cy + u(0.08));
      g.quadraticCurveTo(cx, cy + u(0.42), cx + u(0.33), cy + u(0.08));
      g.quadraticCurveTo(cx, cy + u(0.19), cx - u(0.33), cy + u(0.08));
      g.closePath();
      g.fill();
      // Faint crooked pale teeth line inside the wide grin
      g.strokeStyle = "rgba(218, 232, 240, 0.78)";
      g.lineWidth = u(0.014);
      g.beginPath();
      g.moveTo(cx - u(0.28), cy + u(0.14));
      g.quadraticCurveTo(cx, cy + u(0.27), cx + u(0.28), cy + u(0.14));
      g.stroke();
      // Vertical tooth dividers
      g.strokeStyle = "#040508";
      g.lineWidth = u(0.008);
      for (let i = -3; i <= 3; i++) {
        const tx = cx + u(i * 0.07);
        g.beginPath();
        g.moveTo(tx, cy + u(0.14));
        g.lineTo(tx, cy + u(0.25));
        g.stroke();
      }
      break;
    case "sleeping":
      // Peaceful deep sleep: closed downward-curved eyelids, relaxed brows, slightly parted mouth
      for (const s of [-1, 1]) {
        g.beginPath();
        g.arc(cx + u(s * ex), cy + u(ey - 0.02), u(0.085), 0.15 * Math.PI, 0.85 * Math.PI);
        stroke(0.032);
      }
      brow(-1, 0.02, -0.01);
      brow(1, 0.02, -0.01);
      oval(0, 0.19, 0.055, 0.04, "#241917");
      break;
    case "gauntHorror":
      // Gaunt skull-like horror face (Russian Sleep Experiment inspired): pale wrinkled ash skin, deep sunken eye sockets, hollow nasal cavity, wide lipless grimace exposing upper & lower jagged teeth!
      g.fillStyle = "#b9bec2";
      g.fillRect(0, 0, W, H);
      // Forehead & cheek gaunt shading + dark wrinkles
      {
        const grad = g.createRadialGradient(cx, cy - u(0.05), u(0.15), cx, cy, u(0.75));
        grad.addColorStop(0, "rgba(220, 224, 228, 0.25)");
        grad.addColorStop(0.55, "rgba(45, 48, 54, 0.45)");
        grad.addColorStop(1, "rgba(8, 10, 14, 0.92)");
        g.fillStyle = grad;
        g.fillRect(cx - u(0.75), cy - u(0.65), u(1.5), u(1.3));
      }
      // Forehead crease lines
      g.strokeStyle = "rgba(28, 30, 36, 0.55)";
      g.lineWidth = u(0.012);
      for (const wy of [-0.34, -0.28, -0.23]) {
        g.beginPath();
        g.moveTo(cx - u(0.3), cy + u(wy));
        g.quadraticCurveTo(cx, cy + u(wy - 0.025), cx + u(0.3), cy + u(wy));
        g.stroke();
      }
      // Deep sunken cheek hollows
      oval(-0.34, 0.08, 0.13, 0.21, "rgba(18, 20, 25, 0.62)");
      oval(0.34, 0.08, 0.13, 0.21, "rgba(18, 20, 25, 0.62)");
      // Deep bony sunken eye sockets + staring bloodshot/pale eyes inside
      for (const s of [-1, 1]) {
        oval(s * ex, ey, 0.145, 0.125, "rgba(12, 13, 17, 0.85)");
        oval(s * ex, ey, 0.11, 0.095, "#050608");
        // Sunken pale eyeball + tiny staring dark iris
        oval(s * ex, ey, 0.058, 0.052, "#c8ccd0");
        oval(s * ex, ey, 0.022, 0.022, "#06070a");
        oval(s * ex - 0.01, ey - 0.01, 0.008, 0.008, "#ffffff");
      }
      // Skeletal sunken nasal shadow
      oval(-0.032, 0.04, 0.025, 0.045, "rgba(12, 13, 16, 0.78)");
      oval(0.032, 0.04, 0.025, 0.045, "rgba(12, 13, 16, 0.78)");
      // Wide lipless skeletal grimace exposing upper & lower teeth!
      g.fillStyle = "#080608";
      g.beginPath();
      g.moveTo(cx - u(0.3), cy + u(0.14));
      g.quadraticCurveTo(cx, cy + u(0.09), cx + u(0.3), cy + u(0.14));
      g.quadraticCurveTo(cx + u(0.24), cy + u(0.36), cx, cy + u(0.37));
      g.quadraticCurveTo(cx - u(0.24), cy + u(0.36), cx - u(0.3), cy + u(0.14));
      g.closePath();
      g.fill();
      // Upper & lower jagged pale teeth rows
      for (let i = -4; i <= 4; i++) {
        const tx = cx + u(i * 0.058);
        const edgeFade = Math.abs(i) * 0.006;
        // Upper tooth
        g.fillStyle = i % 2 === 0 ? "#d9d6cc" : "#b8b4a8";
        g.fillRect(tx - u(0.02), cy + u(0.14 + edgeFade), u(0.038), u(0.088 - edgeFade));
        // Lower tooth
        g.fillStyle = i % 2 === 0 ? "#c9c5ba" : "#a8a396";
        g.fillRect(tx - u(0.019), cy + u(0.255), u(0.036), u(0.082 - edgeFade));
      }
      // Dark cracks between teeth & around jaw
      g.strokeStyle = "#080608";
      g.lineWidth = u(0.012);
      g.beginPath();
      g.moveTo(cx - u(0.28), cy + u(0.24));
      g.quadraticCurveTo(cx, cy + u(0.265), cx + u(0.28), cy + u(0.24));
      g.stroke();
      break;
    case "scpHorror":
      // SCP-096 / SCP-087-B inspired uncanny nightmare face:
      // organic soft-shaded desiccated corpse skin, deep bruised sunken eye voids, bleeding black ichor streaks,
      // skeletal nasal slits, and an unhinged ragged gaping vertical jaw with irregular crooked teeth!
      g.fillStyle = "#b8bec4";
      g.fillRect(0, 0, W, H);
      // Organic mottled corpse-skin vignette & forehead dread
      {
        const grad = g.createRadialGradient(cx, cy - u(0.06), u(0.12), cx, cy + u(0.02), u(0.76));
        grad.addColorStop(0, "rgba(224, 228, 232, 0.28)");
        grad.addColorStop(0.50, "rgba(42, 46, 54, 0.45)");
        grad.addColorStop(1, "rgba(4, 5, 8, 0.96)");
        g.fillStyle = grad;
        g.fillRect(cx - u(0.8), cy - u(0.7), u(1.6), u(1.4));
      }
      // Soft organic gaunt cheek hollows & brow ridge shadow (blurred, NO hard oval edges!)
      g.save();
      g.filter = `blur(${Math.round(u(0.055))}px)`;
      oval(-0.34, 0.12, 0.14, 0.26, "rgba(10, 12, 16, 0.78)");
      oval(0.34, 0.12, 0.14, 0.26, "rgba(10, 12, 16, 0.78)");
      oval(0, -0.34, 0.44, 0.14, "rgba(8, 10, 14, 0.62)");
      // Deep bruised sunken orbital cavities
      oval(-ex, ey + 0.01, 0.16, 0.16, "rgba(4, 5, 8, 0.92)");
      oval(ex, ey + 0.01, 0.16, 0.15, "rgba(4, 5, 8, 0.92)");
      // Black ichor / tear streaks bleeding down from eye voids
      for (const s of [-1, 1]) {
        g.fillStyle = "rgba(6, 7, 10, 0.85)";
        g.beginPath();
        g.moveTo(cx + u(s * ex - 0.055), cy + u(ey + 0.06));
        g.lineTo(cx + u(s * ex + 0.045), cy + u(ey + 0.06));
        g.lineTo(cx + u(s * ex + 0.01), cy + u(0.30));
        g.lineTo(cx + u(s * ex - 0.03), cy + u(0.33));
        g.closePath();
        g.fill();
      }
      g.restore();

      // Subtle organic veins on forehead & temples
      g.save();
      g.filter = `blur(${Math.round(u(0.008))}px)`;
      g.strokeStyle = "rgba(24, 18, 28, 0.36)";
      g.lineWidth = u(0.007);
      const veins: [number, number, number, number, number, number][] = [
        [-0.36, -0.34, -0.27, -0.25, -0.20, -0.18],
        [-0.27, -0.25, -0.33, -0.17, -0.38, -0.10],
        [0.35, -0.32, 0.26, -0.23, 0.19, -0.17],
        [0.26, -0.23, 0.33, -0.15, 0.40, -0.06],
      ];
      for (const [x1, y1, mx, my, x2, y2] of veins) {
        g.beginPath();
        g.moveTo(cx + u(x1), cy + u(y1));
        g.quadraticCurveTo(cx + u(mx), cy + u(my), cx + u(x2), cy + u(y2));
        g.stroke();
      }
      g.restore();

      // Pitch-black abyssal eye voids (soft inner edge) + tiny unblinking dead pinpoint pupils
      for (const s of [-1, 1]) {
        g.save();
        g.filter = `blur(${Math.round(u(0.018))}px)`;
        oval(s * ex, ey, 0.105, s === -1 ? 0.118 : 0.104, "#010102");
        g.restore();
        // Tiny dead pale pinpoint staring straight at viewer
        oval(s * ex + (s === -1 ? 0.008 : -0.006), ey - 0.004, 0.013, 0.013, "#e8f6ff");
        oval(s * ex + (s === -1 ? 0.008 : -0.006), ey - 0.004, 0.006, 0.006, "#ffffff");
      }

      // Hollow skeletal nasal slits (soft blurred shadow + crisp inner void)
      g.save();
      g.filter = `blur(${Math.round(u(0.008))}px)`;
      g.fillStyle = "#08090c";
      g.beginPath();
      g.moveTo(cx - u(0.01), cy + u(0.015));
      g.lineTo(cx - u(0.042), cy + u(0.075));
      g.lineTo(cx - u(0.008), cy + u(0.068));
      g.closePath();
      g.fill();
      g.beginPath();
      g.moveTo(cx + u(0.01), cy + u(0.015));
      g.lineTo(cx + u(0.042), cy + u(0.075));
      g.lineTo(cx + u(0.008), cy + u(0.068));
      g.closePath();
      g.fill();
      g.restore();

      // Unhinged elongated SCP-096-style organic gaping vertical jaw chasm!
      // Soft shadow rim pulling down from cheekbones into the stretched mouth
      g.save();
      g.filter = `blur(${Math.round(u(0.025))}px)`;
      g.fillStyle = "rgba(18, 6, 9, 0.85)";
      g.beginPath();
      g.moveTo(cx - u(0.24), cy + u(0.14));
      g.quadraticCurveTo(cx, cy + u(0.08), cx + u(0.24), cy + u(0.14));
      g.bezierCurveTo(cx + u(0.27), cy + u(0.32), cx + u(0.17), cy + u(0.51), cx, cy + u(0.53));
      g.bezierCurveTo(cx - u(0.17), cy + u(0.51), cx - u(0.27), cy + u(0.32), cx - u(0.24), cy + u(0.14));
      g.closePath();
      g.fill();
      g.restore();

      // Deep pitch-black gaping mouth void (organic arched top lip, stretched jagged chasm)
      g.fillStyle = "#020203";
      g.beginPath();
      g.moveTo(cx - u(0.21), cy + u(0.16));
      g.bezierCurveTo(cx - u(0.10), cy + u(0.10), cx + u(0.10), cy + u(0.10), cx + u(0.21), cy + u(0.16));
      g.bezierCurveTo(cx + u(0.23), cy + u(0.33), cx + u(0.14), cy + u(0.48), cx, cy + u(0.50));
      g.bezierCurveTo(cx - u(0.14), cy + u(0.48), cx - u(0.23), cy + u(0.33), cx - u(0.21), cy + u(0.16));
      g.closePath();
      g.fill();

      // Irregular crooked decaying upper & lower teeth receding into dark gums
      const upperTeeth = [-0.155, -0.115, -0.075, -0.032, 0.012, 0.055, 0.098, 0.142];
      upperTeeth.forEach((tx, idx) => {
        const len = 0.052 + ((idx * 17) % 4) * 0.016;
        const w = 0.014 + (idx % 2) * 0.004;
        const archY = 0.12 + Math.pow(tx * 2.2, 2) * 0.16;
        g.fillStyle = idx % 3 === 0 ? "#8d877a" : "#bdb7a8";
        g.beginPath();
        g.moveTo(cx + u(tx - w), cy + u(archY));
        g.lineTo(cx + u(tx + w), cy + u(archY));
        g.lineTo(cx + u(tx + (idx % 2 === 0 ? 0.004 : -0.004)), cy + u(archY + len));
        g.closePath();
        g.fill();
      });
      const lowerTeeth = [-0.12, -0.08, -0.038, 0.004, 0.046, 0.088, 0.125];
      lowerTeeth.forEach((tx, idx) => {
        const len = 0.048 + ((idx * 13) % 3) * 0.015;
        const w = 0.013 + (idx % 2) * 0.004;
        const baseY = 0.48 - Math.pow(tx * 2.4, 2) * 0.35;
        g.fillStyle = idx % 2 === 0 ? "#868074" : "#b0aa9c";
        g.beginPath();
        g.moveTo(cx + u(tx - w), cy + u(baseY));
        g.lineTo(cx + u(tx + w), cy + u(baseY));
        g.lineTo(cx + u(tx), cy + u(baseY - len));
        g.closePath();
        g.fill();
      });
      // Faint translucent saliva strands stretching across the gaping jaw
      g.strokeStyle = "rgba(180, 192, 200, 0.22)";
      g.lineWidth = u(0.005);
      for (const sx of [-0.09, 0.06, 0.11]) {
        g.beginPath();
        g.moveTo(cx + u(sx), cy + u(0.16));
        g.quadraticCurveTo(cx + u(sx * 0.85), cy + u(0.31), cx + u(sx * 0.9), cy + u(0.43));
        g.stroke();
      }
      break;
  }
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 8;
  const m = new MeshStandardMaterial({ map: tex, color: new Color("#ffffff"), roughness: 0.5, metalness: 0 });
  cache.set(key, m);
  return m;
};
