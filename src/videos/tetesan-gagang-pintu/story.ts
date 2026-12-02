export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const DURATION_SECONDS = 74.5;
export const TOTAL_FRAMES = Math.round(DURATION_SECONDS * FPS); // 2235 frames

export type SubKind = "narrator" | "bunty" | "zephlyn" | "rule";

export interface SubtitleCue {
  start: number;
  end: number;
  text: string;
  kind: SubKind;
}

export interface CamShot {
  id: string;
  start: number;
  end: number;
  pos: [[number, number, number], [number, number, number]];
  look: [[number, number, number], [number, number, number]];
  fov: number;
  roll?: number;
  punchAt?: number;
  shake?: number;
}

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeIO = (t: number) => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};

// 100% synced to tetesan-gagang-pintu-master.mp3 (74.5s) — max 2 short lines per cue!
export const SUBTITLES: SubtitleCue[] = [
  // A1 (0.05 - 46.33s)
  { start: 0.05, end: 1.80, text: "Kalau jam 3 pagi lo nemu", kind: "rule" },
  { start: 1.83, end: 3.45, text: "tetesan merah\ndi gagang pintu kamar,", kind: "rule" },
  { start: 3.68, end: 6.67, text: "jangan pernah lo lap\npakai tisu atau kain apapun.", kind: "rule" },
  { start: 7.47, end: 11.19, text: "Jam 3 lewat 10 gue kebangun\ngara-gara haus.", kind: "narrator" },
  { start: 11.67, end: 14.90, text: "Pas mau buka pintu, gagangnya\nbasah warna merah pekat,", kind: "narrator" },
  { start: 15.16, end: 16.85, text: "dan ada dua tetes di lantai.", kind: "narrator" },
  { start: 17.48, end: 19.65, text: "Gue kira ada yang keiris\npisau di dapur,", kind: "narrator" },
  { start: 19.68, end: 21.30, text: "terus buru-buru ke kamar mandi.", kind: "narrator" },
  { start: 21.78, end: 24.83, text: "Tapi anehnya, nggak ada\nsuara air nyala sama sekali.", kind: "narrator" },
  { start: 25.40, end: 29.35, text: "Pas gue perhatiin dekat,\nbekas merah itu masih basah.", kind: "narrator" },
  { start: 29.59, end: 31.90, text: "Kayak baru aja nempel\nbeberapa detik lalu.", kind: "narrator" },
  { start: 32.45, end: 35.50, text: "Tiba-tiba dari balik pintu\nada suara seretan pelan.", kind: "narrator" },
  { start: 35.53, end: 38.84, text: "Kayak ada yang nahan berat\nbadan sambil nafas berat.", kind: "narrator" },
  { start: 39.42, end: 40.68, text: "Lampu kamar kedip-kedip.", kind: "narrator" },
  { start: 41.23, end: 43.80, text: "Di balik celah bawah pintu,\nbayangannya aneh banget,", kind: "narrator" },
  { start: 43.83, end: 46.28, text: "nggak kayak kaki\norang biasa.", kind: "narrator" },

  // B — Bunty (46.50 - 51.83s)
  { start: 46.50, end: 49.20, text: "\"Jangan dilap...\nnanti bekasnya hilang.\"", kind: "bunty" },
  { start: 49.25, end: 51.83, text: "\"Licin banget di sini.\"", kind: "bunty" },

  // A2 (52.00 - 58.63s)
  { start: 52.00, end: 53.45, text: "Gue mundur pelan,", kind: "narrator" },
  { start: 53.55, end: 56.10, text: "dan baru sadar ada usapan\nmerah tipis di sisi kusen,", kind: "narrator" },
  { start: 56.13, end: 58.63, text: "yang nggak ada pas gue\nmasuk tadi malam.", kind: "narrator" },

  // C — Zephlyn Twist (58.85 - 65.69s)
  { start: 58.85, end: 61.95, text: "\"Tangan gue belum\nsempat dibilas...\"", kind: "zephlyn" },
  { start: 62.05, end: 65.69, text: "\"dan yang nempel di gagang\nitu bukan dari luar.\"", kind: "zephlyn" },

  // A3 — Rewatch Hook + Spoken CTA (65.90 - 74.13s)
  { start: 65.90, end: 67.45, text: "Coba lo cek lagi dari awal.", kind: "narrator" },
  { start: 67.95, end: 71.40, text: "Noda merah di dekat pintu itu\nudah ada sejak detik ke berapa?", kind: "rule" },
  { start: 71.95, end: 74.20, text: "Jangan lupa subscribe\nronsquarter!", kind: "rule" },
];

// Hero Z position: stands at z = -1.20 facing door (-2.95), then backs up slowly at 52.0-58.5s to z = -0.35
export function getHeroZ(t: number): number {
  if (t < 52.0) return -1.20;
  return lerp(-1.20, -0.35, easeIO(clamp((t - 52.0) / 5.5)));
}

// 24 balanced medium/creepy thriller shots — NO over-zooming, clear room context & eerie atmosphere!
export const SHOTS: CamShot[] = [
  // === SCENE 1 (00:00 - 00:25): Hook Aturan, Pintu + Tisu/Kain Lap, Gagang Basah & 2 Tetes ===
  {
    id: "01_hook_door_wide",
    start: 0.0, end: 3.5,
    pos: [[-0.22, 1.28, -1.62], [0.04, 1.22, -2.02]],
    look: [[0.32, 1.12, -2.90], [0.36, 1.12, -2.90]],
    fov: 48, roll: -0.02, punchAt: 0.15, shake: 0.45,
  },
  {
    id: "02_hook_tissue_cloth",
    start: 3.5, end: 6.9,
    pos: [[0.18, 1.28, -1.25], [0.42, 1.18, -1.55]],
    look: [[0.78, 0.88, -2.72], [0.85, 0.84, -2.70]],
    fov: 46, roll: 0.02, punchAt: 3.7, shake: 0.45,
  },
  {
    id: "03_clock_0310",
    start: 6.9, end: 9.8,
    pos: [[-0.45, 1.16, -1.15], [-0.75, 1.08, -1.38]],
    look: [[-1.68, 0.86, -1.65], [-1.68, 0.86, -1.65]],
    fov: 44, roll: -0.02, shake: 0.35,
  },
  {
    id: "04_hero_wake_medium",
    start: 9.8, end: 11.7,
    pos: [[-0.78, 1.48, -2.55], [-0.62, 1.44, -2.32]],
    look: [[0.0, 1.22, -1.20], [0.0, 1.22, -1.20]],
    fov: 48, roll: 0.02, shake: 0.5,
  },
  {
    id: "05_handle_red_wet",
    start: 11.7, end: 15.0,
    pos: [[-0.08, 1.22, -1.65], [0.12, 1.16, -2.02]],
    look: [[0.34, 1.12, -2.86], [0.34, 1.12, -2.86]],
    fov: 42, roll: -0.03, punchAt: 11.8, shake: 0.65,
  },
  {
    id: "06_floor_drops_medium",
    start: 15.0, end: 17.4,
    pos: [[0.72, 0.58, -1.78], [0.56, 0.44, -2.08]],
    look: [[0.32, 0.04, -2.74], [0.32, 0.04, -2.74]],
    fov: 42, roll: 0.025, shake: 0.5,
  },
  {
    id: "07_hero_thinking_medium",
    start: 17.4, end: 21.4,
    pos: [[0.82, 1.46, -2.52], [0.64, 1.42, -2.28]],
    look: [[0.0, 1.24, -1.20], [0.0, 1.24, -1.20]],
    fov: 46, roll: -0.02, shake: 0.5,
  },
  {
    id: "08_door_silence_wide",
    start: 21.4, end: 25.3,
    pos: [[-0.55, 1.38, -1.25], [-0.22, 1.32, -1.75]],
    look: [[0.08, 1.15, -2.92], [0.18, 1.12, -2.92]],
    fov: 48, roll: 0.02, shake: 0.45,
  },

  // === SCENE 2 (00:25.3 - 00:52.0): Eskalasi Gagang Basah, Gagang Gerak, Lampu Kedip, Bayangan Cakar & Bunty ===
  {
    id: "09_handle_wet_drip",
    start: 25.3, end: 29.4,
    pos: [[0.04, 1.18, -1.85], [0.18, 1.14, -2.18]],
    look: [[0.34, 1.08, -2.86], [0.34, 1.04, -2.86]],
    fov: 38, roll: -0.035, punchAt: 25.5, shake: 0.75,
  },
  {
    id: "10_hero_uneasy_medium",
    start: 29.4, end: 32.4,
    pos: [[-0.72, 1.46, -2.42], [-0.56, 1.42, -2.18]],
    look: [[0.0, 1.24, -1.20], [0.0, 1.24, -1.20]],
    fov: 46, roll: 0.03, punchAt: 29.6, shake: 0.85,
  },
  {
    id: "11_door_handle_twitch",
    start: 32.4, end: 35.6,
    pos: [[-0.35, 1.24, -1.42], [0.02, 1.18, -1.92]],
    look: [[0.22, 1.12, -2.90], [0.30, 1.12, -2.90]],
    fov: 44, roll: -0.04, punchAt: 32.6, shake: 1.15,
  },
  {
    id: "12_hero_fear_medium",
    start: 35.6, end: 39.2,
    pos: [[0.72, 1.46, -2.40], [0.55, 1.42, -2.16]],
    look: [[0.0, 1.24, -1.20], [0.0, 1.24, -1.20]],
    fov: 45, roll: 0.04, shake: 1.05,
  },
  {
    id: "13_ceiling_bulb_flicker",
    start: 39.2, end: 41.2,
    pos: [[0.38, 1.58, -1.85], [0.18, 1.78, -1.65]],
    look: [[0.0, 3.05, -0.80], [0.0, 3.05, -0.80]],
    fov: 52, roll: -0.05, punchAt: 39.4, shake: 1.0,
  },
  {
    id: "14_under_door_claws",
    start: 41.2, end: 46.4,
    pos: [[0.14, 0.62, -1.42], [0.04, 0.48, -1.72]],
    look: [[0.0, 0.04, -2.65], [0.0, 0.04, -2.65]],
    fov: 48, roll: 0.025, punchAt: 43.8, shake: 0.9,
  },
  {
    id: "15_bunty_door_1",
    start: 46.4, end: 49.0,
    pos: [[-0.18, 0.56, -1.55], [-0.06, 0.44, -1.82]],
    look: [[0.0, 0.06, -2.68], [0.0, 0.06, -2.68]],
    fov: 46, roll: -0.035, punchAt: 46.55, shake: 1.05,
  },
  {
    id: "16_hero_react_bunty",
    start: 49.0, end: 50.4,
    pos: [[-0.65, 1.46, -2.32], [-0.52, 1.44, -2.14]],
    look: [[0.0, 1.26, -1.20], [0.0, 1.26, -1.20]],
    fov: 44, roll: 0.05, shake: 1.2,
  },
  {
    id: "17_bunty_door_2",
    start: 50.4, end: 51.9,
    pos: [[0.10, 1.18, -1.78], [0.20, 1.14, -2.08]],
    look: [[0.34, 1.12, -2.86], [0.34, 1.12, -2.86]],
    fov: 40, roll: -0.045, punchAt: 50.5, shake: 1.15,
  },

  // === SCENE 3 (00:51.9 - 01:14.5): Mundur, Usapan Kusen, TWIST SCP + PISAU MAINAN, Rewatch & CTA ===
  {
    id: "18_hero_back_up",
    start: 51.9, end: 54.4,
    pos: [[0.82, 1.42, -2.35], [0.72, 1.40, -1.75]],
    look: [[0.0, 1.22, -1.05], [0.0, 1.22, -0.58]],
    fov: 46, roll: 0.035, shake: 1.0,
  },
  {
    id: "19_kusen_smear_reveal",
    start: 54.4, end: 58.75,
    pos: [[0.18, 1.28, -1.55], [0.36, 1.26, -2.02]],
    look: [[0.54, 1.26, -2.85], [0.56, 1.26, -2.85]],
    fov: 40, roll: -0.04, punchAt: 54.6, shake: 1.1,
  },
  {
    id: "20_twist_scp_knife_1",
    start: 58.75, end: 61.95,
    pos: [[0.44, 1.38, -0.25], [0.30, 1.35, 0.15]],
    look: [[0.14, 1.26, 1.95], [0.14, 1.26, 1.95]],
    fov: 50, roll: -0.045, punchAt: 58.85, shake: 1.45,
  },
  {
    id: "21_twist_hero_shock",
    start: 61.95, end: 63.35,
    pos: [[-0.65, 1.44, -1.48], [-0.52, 1.42, -1.32]],
    look: [[0.0, 1.26, -0.35], [0.0, 1.26, -0.35]],
    fov: 44, roll: 0.055, shake: 1.55,
  },
  {
    id: "22_twist_scp_knife_2",
    start: 63.35, end: 65.8,
    pos: [[0.22, 1.36, 0.12], [0.16, 1.35, 0.38]],
    look: [[0.12, 1.28, 1.95], [0.12, 1.28, 1.95]],
    fov: 46, roll: -0.05, punchAt: 63.4, shake: 1.55,
  },
  {
    id: "23_rewatch_kusen_pull",
    start: 65.8, end: 68.8,
    pos: [[0.24, 1.26, -1.85], [0.02, 1.26, -1.25]],
    look: [[0.42, 1.18, -2.85], [0.30, 1.18, -2.85]],
    fov: 48, roll: 0.025, shake: 0.75,
  },
  {
    id: "24_rewatch_door_cta",
    start: 68.8, end: 74.6,
    pos: [[0.02, 1.26, -1.22], [0.16, 1.22, -1.65]],
    look: [[0.35, 1.16, -2.85], [0.40, 1.16, -2.85]],
    fov: 48, roll: -0.02, punchAt: 71.95, shake: 0.65,
  },
];

export function sampleCamera(t: number): {
  pos: [number, number, number];
  look: [number, number, number];
  fov: number;
  roll: number;
} {
  const shot = SHOTS.find((s) => t >= s.start && t < s.end) ?? SHOTS[SHOTS.length - 1];
  const u = easeIO((t - shot.start) / Math.max(0.01, shot.end - shot.start));
  const sh = shot.shake ?? 0.35;
  const sx = (Math.sin(t * 7.3) * 0.6 + Math.sin(t * 17.5) * 0.4) * 0.011 * sh;
  const sy = (Math.cos(t * 6.2) * 0.6 + Math.sin(t * 13.9) * 0.4) * 0.008 * sh;

  let punch = 1;
  if (shot.punchAt !== undefined && t >= shot.punchAt) {
    const dt = t - shot.punchAt;
    const k = clamp(dt / 0.14);
    const hold = clamp(1 - Math.max(0, dt - 0.85) / 0.45);
    punch = 1 - 0.14 * easeIO(k) * hold;
  }

  return {
    pos: [
      lerp(shot.pos[0][0], shot.pos[1][0], u) + sx,
      lerp(shot.pos[0][1], shot.pos[1][1], u) + sy,
      lerp(shot.pos[0][2], shot.pos[1][2], u),
    ],
    look: [
      lerp(shot.look[0][0], shot.look[1][0], u),
      lerp(shot.look[0][1], shot.look[1][1], u),
      lerp(shot.look[0][2], shot.look[1][2], u),
    ],
    fov: shot.fov * punch,
    roll: (shot.roll ?? 0) * (0.6 + 0.4 * u),
  };
}
