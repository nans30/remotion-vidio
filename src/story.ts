export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const DURATION_SECONDS = 107;
export const TOTAL_FRAMES = DURATION_SECONDS * FPS; // 3210 frames (matches 104s TTS + 3s ending fade)

export type AryaExpression = "sleepy" | "suspicious" | "panicked" | "frozen";
export type SubtitleKind = "narrator" | "arya" | "laras" | "baby" | "ghost";

export interface SubtitleCue {
  id: string;
  startFrame: number;
  endFrame: number;
  text: string;
  kind: SubtitleKind;
  floating?: boolean;
}

export interface CameraKeyframe {
  frame: number;
  pos: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
  roll?: number;
}

export const SCENES = {
  HOOK: { start: 0, end: 360 },             // 00:00 - 00:12
  LARAS_DIALOG: { start: 360, end: 750 },   // 00:12 - 00:25
  MONITOR_FIGURE: { start: 750, end: 1230 },// 00:25 - 00:41
  WAVE_AND_BABY: { start: 1230, end: 1920 },// 00:41 - 01:04
  LARAS_TWIST: { start: 1920, end: 2760 },  // 01:04 - 01:32
  EMPTY_AND_DOOR: { start: 2760, end: 3210 }// 01:32 - 01:47
} as const;

// 100% synced to public/vo.mp3 (00:00 - 01:44)
export const SUBTITLES: SubtitleCue[] = [
  { id: "s1a", startFrame: 6,    endFrame: 65,   text: "Jam 03.12...", kind: "narrator" },
  { id: "s1b", startFrame: 68,   endFrame: 175,  text: "Arya kebangun gara-gara suara dari baby monitor.", kind: "narrator" },
  { id: "s1c", startFrame: 180,  endFrame: 345,  text: "Ada yang nyanyi lagu nina bobo... suara perempuan.", kind: "narrator" },

  { id: "s2a", startFrame: 360,  endFrame: 515,  text: "Laras tidur di sebelahnya. Napasnya teratur.", kind: "narrator" },
  { id: "s2b", startFrame: 525,  endFrame: 625,  text: "\"Yang... kamu tadi ke kamar Bima?\"", kind: "arya" },
  { id: "s2c", startFrame: 635,  endFrame: 745,  text: "\"Enggak, Mas... tidur aja.\"", kind: "laras" },

  { id: "s3a", startFrame: 760,  endFrame: 945,  text: "Di kamar bayi yang remang, ada sosok perempuan di samping boks Bima.", kind: "narrator" },
  { id: "s3b", startFrame: 950,  endFrame: 1085, text: "Membungkuk... rambutnya panjang menjuntai ke wajah bayi.", kind: "ghost" },
  { id: "s3c", startFrame: 1095, endFrame: 1205, text: "\"Anjir! Yang, bangun! Ada orang di kamar Bima!\"", kind: "arya" },

  { id: "s4a", startFrame: 1215, endFrame: 1365, text: "Laras nggak gerak. Di layar, sosok itu pelan-pelan nengok ke kamera...", kind: "narrator" },
  { id: "s4b", startFrame: 1370, endFrame: 1465, text: "Cuma senyum yang kelewat lebar.", kind: "ghost" },
  { id: "s4c", startFrame: 1470, endFrame: 1560, text: "Dia ngangkat tangan... terus melambai ke arah Arya.", kind: "ghost" },
  { id: "s4d", startFrame: 1565, endFrame: 1835, text: "Nyanyian berhenti. Dari speaker terdengar suara bayi...", kind: "narrator" },
  { id: "s4e", startFrame: 1845, endFrame: 1935, text: "\"Ibu udah pulang.\"", kind: "baby", floating: true },

  { id: "s5a", startFrame: 1945, endFrame: 2170, text: "Arya kaku. Napas di sebelahnya udah berhenti dari tadi...", kind: "narrator" },
  { id: "s5b", startFrame: 2180, endFrame: 2395, text: "Suara Laras berbisik tepat di telinganya, dingin dan datar.", kind: "narrator" },
  { id: "s5c", startFrame: 2410, endFrame: 2575, text: "\"Mas... kamu tau nggak, aku daritadi nggak pernah tidur di sini.\"", kind: "ghost" },
  { id: "s5d", startFrame: 2585, endFrame: 2755, text: "Selimut di sebelahnya kosong... cekungannya masih hangat.", kind: "narrator" },

  { id: "s6a", startFrame: 2765, endFrame: 2915, text: "Di layar monitor, kamar bayi kosong. Boksnya kosong.", kind: "ghost" },
  { id: "s6b", startFrame: 2925, endFrame: 3145, text: "Dari balik pintu, nyanyian itu terdengar lagi... makin deket.", kind: "ghost" }
];

export const CAMERA_KEYS: CameraKeyframe[] = [
  // 00:00 - 00:12: Dolly-in to glowing baby monitor & clock 03.12, then pan to Arya waking up
  { frame: 0,    pos: [-1.45, 1.05, 1.55], lookAt: [-1.45, 0.88, 0.15], fov: 44, roll: 0 },
  { frame: 140,  pos: [-1.42, 0.94, 0.85], lookAt: [-1.45, 0.88, 0.15], fov: 38, roll: -0.01 },
  { frame: 240,  pos: [-0.72, 1.15, 1.42], lookAt: [-0.55, 1.05, 0.0],  fov: 42, roll: 0.015 },
  { frame: 360,  pos: [-0.45, 1.18, 1.38], lookAt: [-0.25, 1.02, 0.0],  fov: 40, roll: 0.01 },

  // 00:12 - 00:25: Arya turns to Laras sleeping peacefully
  { frame: 520,  pos: [-0.08, 1.24, 1.62], lookAt: [0.22, 0.90, -0.05], fov: 42, roll: 0 },
  { frame: 745,  pos: [-0.18, 1.22, 1.52], lookAt: [0.15, 0.92, -0.05], fov: 40, roll: -0.01 },

  // 00:25 - 00:41: Tight close-up on baby monitor (figure over crib), then clear dramatic 2-shot of Arya shaking motionless Laras
  { frame: 750,  pos: [-1.40, 0.92, 0.72], lookAt: [-1.45, 0.88, 0.15], fov: 34, roll: -0.015 },
  { frame: 1080, pos: [-1.43, 0.89, 0.57], lookAt: [-1.45, 0.88, 0.15], fov: 29, roll: -0.03 },
  { frame: 1090, pos: [-0.08, 1.24, 1.88], lookAt: [-0.02, 0.96, -0.05], fov: 44, roll: 0.025 },
  { frame: 1225, pos: [-0.04, 1.18, 1.56], lookAt: [0.06, 0.92, -0.05],  fov: 39, roll: 0.035 },

  // 00:41 - 01:04: Monitor close-up (figure turns, smiles wide, waves), then baby voice & Arya frozen
  { frame: 1230, pos: [-1.43, 0.89, 0.58], lookAt: [-1.45, 0.88, 0.15], fov: 29, roll: -0.02 },
  { frame: 1560, pos: [-1.44, 0.88, 0.51], lookAt: [-1.45, 0.88, 0.15], fov: 25, roll: -0.04 },
  { frame: 1835, pos: [-1.44, 0.88, 0.49], lookAt: [-1.45, 0.88, 0.15], fov: 24, roll: -0.045 },
  { frame: 1920, pos: [-0.55, 1.14, 1.12], lookAt: [-0.55, 1.10, 0.0],  fov: 37, roll: 0.02 },

  // 01:04 - 01:32: Slow creep into Arya's frozen face + dark whisper behind his ear -> empty warm bed
  { frame: 2180, pos: [-0.52, 1.14, 0.84], lookAt: [-0.55, 1.12, 0.0],  fov: 31, roll: 0.035 },
  { frame: 2575, pos: [-0.32, 1.15, 0.78], lookAt: [-0.52, 1.11, 0.0],  fov: 29, roll: 0.045 },
  { frame: 2585, pos: [0.22, 1.28, 1.16],  lookAt: [0.56, 0.78, -0.05], fov: 37, roll: -0.025 },
  { frame: 2755, pos: [0.40, 1.20, 0.94],  lookAt: [0.56, 0.75, -0.05], fov: 33, roll: -0.04 },

  // 01:32 - 01:47: Monitor shows EMPTY crib -> pull back to creaking bedroom door as smiling apparition looms closer!
  { frame: 2760, pos: [-1.43, 0.89, 0.58], lookAt: [-1.45, 0.88, 0.15], fov: 29, roll: 0 },
  { frame: 2915, pos: [-1.44, 0.88, 0.52], lookAt: [-1.45, 0.88, 0.15], fov: 26, roll: -0.02 },
  { frame: 2925, pos: [0.06, 1.14, 0.85],  lookAt: [0.1, 1.04, 3.25],   fov: 44, roll: 0 },
  { frame: 3210, pos: [0.08, 1.06, 1.72],  lookAt: [0.1, 1.02, 3.10],   fov: 32, roll: -0.04 }
];

export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smootherstep = (t: number) => {
  const x = clamp(t, 0, 1);
  return x * x * x * (x * (x * 6 - 15) + 10);
};

export function getAryaExpression(frame: number): AryaExpression {
  if (frame < 160) return "sleepy";
  if (frame < 750) return "suspicious";
  if (frame < 1920) return "panicked";
  return "frozen";
}

export function sampleCamera(frame: number): {
  pos: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
  roll: number;
} {
  if (frame <= CAMERA_KEYS[0].frame) {
    const k = CAMERA_KEYS[0];
    return { pos: k.pos, lookAt: k.lookAt, fov: k.fov, roll: k.roll ?? 0 };
  }
  const last = CAMERA_KEYS[CAMERA_KEYS.length - 1];
  if (frame >= last.frame) {
    return { pos: last.pos, lookAt: last.lookAt, fov: last.fov, roll: last.roll ?? 0 };
  }

  const hardCutFrames = new Set([750, 1090, 1230, 1920, 2585, 2760, 2925]);

  for (let i = 0; i < CAMERA_KEYS.length - 1; i++) {
    const a = CAMERA_KEYS[i];
    const b = CAMERA_KEYS[i + 1];
    if (frame >= a.frame && frame <= b.frame) {
      if (hardCutFrames.has(b.frame) && frame === b.frame) {
        return { pos: b.pos, lookAt: b.lookAt, fov: b.fov, roll: b.roll ?? 0 };
      }
      if (hardCutFrames.has(b.frame)) {
        const creep = ((frame - a.frame) / Math.max(1, b.frame - a.frame)) * 0.03;
        return {
          pos: [a.pos[0], a.pos[1], a.pos[2] - creep],
          lookAt: a.lookAt,
          fov: a.fov - creep * 6,
          roll: a.roll ?? 0
        };
      }
      const u = smootherstep((frame - a.frame) / Math.max(1, b.frame - a.frame));
      return {
        pos: [lerp(a.pos[0], b.pos[0], u), lerp(a.pos[1], b.pos[1], u), lerp(a.pos[2], b.pos[2], u)],
        lookAt: [lerp(a.lookAt[0], b.lookAt[0], u), lerp(a.lookAt[1], b.lookAt[1], u), lerp(a.lookAt[2], b.lookAt[2], u)],
        fov: lerp(a.fov, b.fov, u),
        roll: lerp(a.roll ?? 0, b.roll ?? 0, u)
      };
    }
  }
  return { pos: last.pos, lookAt: last.lookAt, fov: last.fov, roll: last.roll ?? 0 };
}
