export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const DURATION_SECONDS = 58.5;
export const TOTAL_FRAMES = Math.round(DURATION_SECONDS * FPS); // 1755 frames

export type HeroExpr = "focused" | "uneasy" | "panicked" | "frozen";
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

// 100% synced to tightened lampu-kamar-mandi-master.mp3 (58.5s) — max 2 short lines per cue!
export const SUBTITLES: SubtitleCue[] = [
  // A1 (0.05 - 28.60s)
  { start: 0.05, end: 1.55, text: "Kalau jam 2 malam", kind: "rule" },
  { start: 1.58, end: 3.25, text: "pintu kamar mandi kebuka sendiri,", kind: "rule" },
  { start: 3.70, end: 5.70, text: "jangan pernah nyalain lampunya.", kind: "rule" },
  { start: 6.10, end: 8.25, text: "Apapun yang manggil\nnama lo dari dalam.", kind: "rule" },
  { start: 8.95, end: 10.75, text: "Gue kira itu cuma angin.", kind: "narrator" },
  { start: 10.95, end: 12.90, text: "Pas lagi nugas\nsendirian di kos,", kind: "narrator" },
  { start: 13.05, end: 14.60, text: "tiba-tiba bunyi engsel pintu", kind: "narrator" },
  { start: 14.63, end: 16.05, text: "kedengeran pelan.", kind: "narrator" },
  { start: 16.35, end: 17.40, text: "Kebuka sendiri.", kind: "narrator" },
  { start: 17.85, end: 19.65, text: "Padahal nggak ada yang masuk.", kind: "narrator" },
  { start: 19.95, end: 22.35, text: "Di dalem kedengeran\nair keran netes,", kind: "narrator" },
  { start: 22.65, end: 24.75, text: "padahal udah gue tutup\nrapat dari sore.", kind: "narrator" },
  { start: 25.15, end: 26.75, text: "Lampu lorong mulai kedip-kedip.", kind: "narrator" },
  { start: 27.05, end: 28.60, text: "Jantung gue udah nggak enak.", kind: "narrator" },

  // B — Bunty (28.80 - 33.87s)
  { start: 28.80, end: 31.35, text: "\"Bro... gelap banget di sini.\"", kind: "bunty" },
  { start: 31.40, end: 33.90, text: "\"Tolong nyalain\nlampunya dong.\"", kind: "bunty" },

  // A2 (34.05 - 46.29s)
  { start: 34.05, end: 36.55, text: "Gue reflek nengok\nke kasur di sudut kamar,", kind: "narrator" },
  { start: 36.75, end: 39.00, text: "dan temen gue lagi\ntidur pulas di situ.", kind: "narrator" },
  { start: 39.25, end: 40.85, text: "Napasnya aja teratur.", kind: "narrator" },
  { start: 41.05, end: 43.05, text: "Bulu kuduk gue langsung berdiri.", kind: "narrator" },
  { start: 43.25, end: 44.75, text: "Dari balik pintu kamar mandi,", kind: "narrator" },
  { start: 44.78, end: 46.29, text: "suaranya makin dekat.", kind: "narrator" },

  // C — Zephlyn Twist (46.55 - 52.43s)
  { start: 46.55, end: 49.35, text: "\"Kalau yang di kasur\nitu temen lo...\"", kind: "zephlyn" },
  { start: 49.40, end: 50.85, text: "\"terus siapa yang tadi", kind: "zephlyn" },
  { start: 50.88, end: 52.43, text: "gedor pintu dari dalem?\"", kind: "zephlyn" },

  // A3 — Rewatch hook (52.68 - 56.48s)
  { start: 52.68, end: 54.35, text: "Coba lo cek lagi dari awal.", kind: "narrator" },
  { start: 54.45, end: 56.60, text: "Ada yang gerak\ndi balik pintu itu nggak?", kind: "rule" },
];

// 23 dynamic shots (1.3s - 3.6s each) — zero static frames, tight pacing & reaction cuts!
export const SHOTS: CamShot[] = [
  // === SCENE 1 (00:00 - 00:22): Hook Aturan & Kejanggalan ===
  {
    id: "01_hook_door",
    start: 0.0, end: 3.2,
    pos: [[0.85, 1.54, 1.5], [1.35, 1.48, 0.0]],
    look: [[1.75, 1.38, -4.2], [1.82, 1.40, -4.2]],
    fov: 46, roll: -0.015, punchAt: 0.15, shake: 0.3,
  },
  {
    id: "02_hook_switch",
    start: 3.2, end: 5.7,
    pos: [[0.82, 1.38, -2.35], [0.95, 1.35, -3.05]],
    look: [[1.12, 1.32, -4.10], [1.02, 1.32, -4.10]],
    fov: 42, roll: 0.02, shake: 0.35,
  },
  {
    id: "03_hook_peek",
    start: 5.7, end: 8.8,
    pos: [[2.06, 1.58, -1.65], [2.18, 1.58, -2.55]],
    look: [[2.18, 1.56, -4.34], [2.20, 1.56, -4.34]],
    fov: 38, roll: -0.025, shake: 0.4,
  },
  {
    id: "04_hero_desk_wide",
    start: 8.8, end: 11.1,
    pos: [[-0.05, 1.56, 2.05], [-0.35, 1.52, 1.65]],
    look: [[-1.35, 1.34, 0.25], [-1.35, 1.36, 0.25]],
    fov: 42, roll: 0.015, shake: 0.45,
  },
  {
    id: "05_hero_desk_cu",
    start: 11.1, end: 13.3,
    pos: [[-0.45, 1.46, 1.42], [-0.62, 1.44, 1.22]],
    look: [[-1.35, 1.40, 0.25], [-1.35, 1.40, 0.25]],
    fov: 36, roll: -0.02, shake: 0.55,
  },
  {
    id: "06_door_creak_open",
    start: 13.3, end: 16.3,
    pos: [[0.65, 1.32, 0.25], [1.15, 1.38, -1.0]],
    look: [[1.72, 1.38, -4.2], [1.75, 1.38, -4.2]],
    fov: 40, roll: -0.025, punchAt: 13.5, shake: 0.45,
  },
  {
    id: "07_hero_glance_right",
    start: 16.3, end: 19.2,
    pos: [[-0.28, 1.48, 1.58], [-0.55, 1.45, 1.25]],
    look: [[-1.35, 1.39, 0.25], [-1.35, 1.39, 0.25]],
    fov: 37, roll: 0.03, punchAt: 16.4, shake: 0.65,
  },
  {
    id: "08_faucet_drip_cu",
    start: 19.2, end: 22.3,
    pos: [[1.42, 1.30, -1.50], [1.62, 1.25, -2.55]],
    look: [[2.05, 1.05, -5.65], [2.05, 1.02, -5.65]],
    fov: 36, roll: 0.025, shake: 0.45,
  },

  // === SCENE 2 (00:22 - 00:44): Lampu Berkedip, Panggilan Bunty & Teman Tidur ===
  {
    id: "09_hallway_neon",
    start: 22.3, end: 25.4,
    pos: [[0.65, 1.42, 0.2], [1.10, 1.65, -0.8]],
    look: [[1.48, 2.75, -2.8], [1.48, 2.85, -2.8]],
    fov: 48, roll: -0.04, punchAt: 25.05, shake: 0.75,
  },
  {
    id: "10_hero_uneasy",
    start: 25.4, end: 28.7,
    pos: [[-0.35, 1.48, 1.55], [-0.66, 1.45, 1.18]],
    look: [[-1.35, 1.39, 0.25], [-1.35, 1.39, 0.25]],
    fov: 36, roll: 0.035, punchAt: 27.1, shake: 1.0,
  },
  {
    id: "11_bunty_crack_1",
    start: 28.7, end: 31.3,
    pos: [[1.18, 1.52, -0.85], [1.52, 1.50, -1.80]],
    look: [[2.00, 1.48, -4.3], [2.05, 1.48, -4.3]],
    fov: 36, roll: -0.035, shake: 0.9,
  },
  {
    id: "12_hero_react_bunty",
    start: 31.3, end: 32.7,
    pos: [[-0.50, 1.46, 1.35], [-0.68, 1.45, 1.15]],
    look: [[-1.35, 1.40, 0.25], [-1.35, 1.40, 0.25]],
    fov: 35, roll: 0.04, shake: 1.1,
  },
  {
    id: "13_bunty_crack_2",
    start: 32.7, end: 34.0,
    pos: [[0.78, 1.38, -2.35], [0.94, 1.34, -3.05]],
    look: [[1.08, 1.32, -4.10], [0.96, 1.32, -4.10]],
    fov: 42, roll: -0.04, punchAt: 32.75, shake: 1.05,
  },
  {
    id: "14_bed_wide_turn",
    start: 34.0, end: 36.7,
    pos: [[-0.45, 1.85, -1.15], [-1.00, 1.72, -1.85]],
    look: [[-2.1, 0.88, -3.55], [-2.1, 0.90, -3.62]],
    fov: 42, roll: -0.02, shake: 0.55,
  },
  {
    id: "15_friend_sleep_cu",
    start: 36.7, end: 39.2,
    pos: [[-1.32, 1.52, -2.35], [-1.52, 1.44, -2.62]],
    look: [[-2.1, 0.94, -3.72], [-2.1, 0.94, -3.72]],
    fov: 34, roll: 0.025, punchAt: 36.8, shake: 0.4,
  },
  {
    id: "16_friend_breath",
    start: 39.2, end: 41.3,
    pos: [[-1.05, 1.12, -2.85], [-1.25, 1.16, -3.05]],
    look: [[-2.1, 0.78, -3.45], [-2.1, 0.78, -3.45]],
    fov: 38, roll: -0.02, shake: 0.35,
  },
  {
    id: "17_hero_frozen",
    start: 41.3, end: 44.2,
    pos: [[-0.45, 1.48, 1.48], [-0.74, 1.45, 1.12]],
    look: [[-1.35, 1.40, 0.25], [-1.35, 1.40, 0.25]],
    fov: 35, roll: 0.045, shake: 1.25,
  },

  // === SCENE 3 (00:44 - 00:58.5): Gedor Pintu, Twist Zephlyn & Penutup Rewatch ===
  {
    id: "18_door_knock_shake",
    start: 44.2, end: 46.45,
    pos: [[1.25, 1.50, -1.1], [1.75, 1.55, -2.05]],
    look: [[1.95, 1.52, -4.28], [2.05, 1.55, -4.32]],
    fov: 38, roll: -0.04, punchAt: 45.45, shake: 1.45,
  },
  {
    id: "19_twist_zephlyn_1",
    start: 46.45, end: 49.45,
    pos: [[1.98, 1.62, -2.05], [2.08, 1.60, -2.92]],
    look: [[2.12, 1.58, -4.34], [2.12, 1.58, -4.34]],
    fov: 35, roll: -0.055, punchAt: 46.52, shake: 1.55,
  },
  {
    id: "20_twist_hero_flash",
    start: 49.45, end: 50.85,
    pos: [[-0.58, 1.46, 1.22], [-0.72, 1.44, 1.06]],
    look: [[-1.35, 1.40, 0.25], [-1.35, 1.40, 0.25]],
    fov: 33, roll: 0.06, shake: 1.6,
  },
  {
    id: "21_twist_zephlyn_2",
    start: 50.85, end: 52.65,
    pos: [[2.04, 1.60, -2.65], [2.10, 1.59, -3.15]],
    look: [[2.12, 1.58, -4.34], [2.12, 1.58, -4.34]],
    fov: 32, roll: -0.06, punchAt: 50.90, shake: 1.65,
  },
  {
    id: "22_rewatch_pull",
    start: 52.65, end: 55.0,
    pos: [[1.96, 1.58, -2.35], [1.55, 1.55, -1.15]],
    look: [[2.08, 1.55, -4.34], [2.02, 1.52, -4.34]],
    fov: 40, roll: 0.03, shake: 0.85,
  },
  {
    id: "23_rewatch_final",
    start: 55.0, end: 58.6,
    pos: [[1.15, 1.54, 0.55], [1.35, 1.52, -0.35]],
    look: [[1.95, 1.50, -4.34], [2.00, 1.50, -4.34]],
    fov: 44, roll: -0.03, punchAt: 56.50, shake: 0.9,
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
  const sh = shot.shake ?? 0.25;
  const sx = (Math.sin(t * 7.2) * 0.6 + Math.sin(t * 17.3) * 0.4) * 0.012 * sh;
  const sy = (Math.cos(t * 6.1) * 0.6 + Math.sin(t * 13.7) * 0.4) * 0.009 * sh;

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

export function getHeroExpr(t: number): HeroExpr {
  if (t < 13.3) return "focused";
  if (t < 25.4) return "uneasy";
  if (t < 41.3) return "panicked";
  return "frozen";
}
