export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const DURATION_SECONDS = 70.0;
export const TOTAL_FRAMES = Math.round(DURATION_SECONDS * FPS); // 2100 frames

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

// 100% synced to kotak-p3k-master.mp3 (70.0s) — max 2 short lines per cue!
export const SUBTITLES: SubtitleCue[] = [
  // A1 (0.05 - 46.60s)
  { start: 0.05, end: 1.55, text: "Kalau malem-malem,", kind: "rule" },
  { start: 1.60, end: 4.10, text: "lo nemu kotak P3K\ndi lorong kos", kind: "rule" },
  { start: 4.15, end: 6.75, text: "yang bunyinya kayak\ndetak jantung...", kind: "rule" },
  { start: 7.30, end: 8.75, text: "jangan pernah dibuka.", kind: "rule" },
  { start: 9.35, end: 10.90, text: "Apalagi ditaruh di kamar.", kind: "rule" },
  { start: 11.75, end: 14.20, text: "Gue kira cuma suara kulkas\natau pipa air.", kind: "narrator" },
  { start: 15.30, end: 17.00, text: "Pas balik jam\nsetengah dua malam,", kind: "narrator" },
  { start: 17.55, end: 19.65, text: "ada kotak putih\ndi depan pintu.", kind: "narrator" },
  { start: 20.35, end: 22.95, text: "Bunyinya pelan, teratur,", kind: "narrator" },
  { start: 23.55, end: 25.15, text: "kayak detak jantung.", kind: "narrator" },
  { start: 26.20, end: 28.50, text: "Padahal di kos ini nggak ada\nyang lagi sakit parah.", kind: "narrator" },
  { start: 29.45, end: 32.95, text: "Pas gue deketin, ritmenya\nmalah makin cepet.", kind: "narrator" },
  { start: 33.70, end: 37.30, text: "Tiba-tiba ada suara ketuk-ketuk\npelan dari dalam tutupnya.", kind: "narrator" },
  { start: 37.70, end: 39.65, text: "Kayak jari ngetuk\ndari ruang sempit.", kind: "narrator" },
  { start: 40.60, end: 42.15, text: "Lampu lorong kedip-kedip.", kind: "narrator" },
  { start: 42.55, end: 44.55, text: "Bayangan di lantai\nkelihatan aneh,", kind: "narrator" },
  { start: 44.60, end: 46.55, text: "nggak sesuai sama\nbentuk badan gue.", kind: "narrator" },

  // B — Bunty (46.65 - 51.81s)
  { start: 46.65, end: 49.10, text: "\"Psst... buka dikit aja.\"", kind: "bunty" },
  { start: 49.15, end: 51.80, text: "\"Sesak banget\ndi dalam sini.\"", kind: "bunty" },

  // A2 (51.95 - 57.80s)
  { start: 51.95, end: 54.60, text: "Kotaknya geser dikit\nke arah kaki gue...", kind: "narrator" },
  { start: 54.85, end: 57.80, text: "dan suaranya berhenti\npas di depan sepatu.", kind: "narrator" },

  // C — Zephlyn Twist (58.05 - 64.63s)
  { start: 58.05, end: 61.35, text: "\"Gue udah nahan napas\ndari tadi...\"", kind: "zephlyn" },
  { start: 61.40, end: 64.65, text: "\"lo kira ini isinya apa?\"", kind: "zephlyn" },

  // A3 — Rewatch Hook (64.85 - 68.85s)
  { start: 64.85, end: 66.40, text: "Coba lo cek lagi dari awal.", kind: "narrator" },
  { start: 66.80, end: 69.10, text: "Kotaknya udah gerak\ndari detik ke berapa?", kind: "rule" },
];

// Shared P3K box Z position (inches forward early for rewatch hook, then slides right up to Hero's shoes at 52-55.5s!)
export function getBoxZ(t: number): number {
  if (t < 4.5) return -2.40;
  if (t < 15.0) return lerp(-2.40, -2.18, easeIO((t - 4.5) / 10.5)); // subtle early creep!
  if (t < 46.6) return -2.18;
  if (t < 51.9) return lerp(-2.18, -1.78, easeIO((t - 46.6) / 5.3)); // creeps during Bunty call
  if (t < 55.6) return lerp(-1.78, -0.42, easeIO((t - 51.9) / 3.7)); // slides right to Hero's shoes!
  return -0.42;
}

// 24 varied RobMotion horror shots (1.3s - 4.2s each, zero static frames, comfortable 9:16 framing!)
export const SHOTS: CamShot[] = [
  // === SCENE 1 (00:00 - 00:25.4): Hook, Bercak Darah & Detak Jantung ===
  {
    id: "01_hook_corridor",
    start: 0.0, end: 3.2,
    pos: [[0.52, 1.44, 0.05], [0.28, 1.18, -0.75]],
    look: [[0.0, 0.28, -2.40], [0.0, 0.24, -2.40]],
    fov: 50, roll: -0.02, punchAt: 0.12, shake: 0.35,
  },
  {
    id: "02_hook_box_cu",
    start: 3.2, end: 6.7,
    pos: [[-0.64, 0.72, -1.12], [-0.46, 0.58, -1.38]],
    look: [[0.0, 0.18, -2.38], [0.0, 0.18, -2.34]],
    fov: 45, roll: 0.02, punchAt: 4.2, shake: 0.45,
  },
  {
    id: "03_hook_hero_wary",
    start: 6.7, end: 11.0,
    pos: [[-0.78, 1.56, -1.08], [-0.62, 1.52, -0.90]],
    look: [[0.0, 1.46, 0.35], [0.0, 1.46, 0.35]],
    fov: 46, roll: -0.02, punchAt: 7.35, shake: 0.5,
  },
  {
    id: "04_clock_0130",
    start: 11.0, end: 14.8,
    pos: [[0.18, 1.96, -1.15], [-0.22, 2.00, -1.48]],
    look: [[-1.62, 2.05, -2.20], [-1.62, 2.05, -2.20]],
    fov: 46, roll: 0.015, shake: 0.35,
  },
  {
    id: "05_hero_arrive_cu",
    start: 14.8, end: 17.5,
    pos: [[0.76, 1.58, -1.05], [0.58, 1.54, -0.86]],
    look: [[0.0, 1.48, 0.35], [0.0, 1.48, 0.35]],
    fov: 46, roll: -0.018, shake: 0.45,
  },
  {
    id: "06_box_front_door",
    start: 17.5, end: 20.3,
    pos: [[0.42, 1.38, -0.35], [0.28, 1.12, -0.95]],
    look: [[0.0, 0.18, -2.18], [0.0, 0.18, -2.18]],
    fov: 48, roll: 0.018, punchAt: 17.6, shake: 0.45,
  },
  {
    id: "07_box_smudge_beat",
    start: 20.3, end: 25.4,
    pos: [[0.78, 0.80, -0.78], [0.58, 0.66, -1.04]],
    look: [[0.02, 0.16, -2.18], [0.02, 0.16, -2.18]],
    fov: 46, roll: -0.022, punchAt: 23.55, shake: 0.5,
  },

  // === SCENE 2 (00:25.4 - 00:51.9): Eskalasi, Ketukan, Bayangan Aneh & Suara Bunty ===
  {
    id: "08_empty_corridor",
    start: 25.4, end: 28.8,
    pos: [[-0.45, 1.50, -0.35], [0.12, 1.46, -1.25]],
    look: [[0.0, 1.05, -4.60], [0.0, 1.00, -4.60]],
    fov: 52, roll: 0.015, shake: 0.4,
  },
  {
    id: "09_hero_lean_in",
    start: 28.8, end: 31.3,
    pos: [[-0.72, 1.54, -0.98], [-0.56, 1.50, -0.82]],
    look: [[0.0, 1.46, 0.35], [0.0, 1.46, 0.35]],
    fov: 45, roll: -0.025, punchAt: 29.5, shake: 0.65,
  },
  {
    id: "10_box_fast_pulse",
    start: 31.3, end: 33.7,
    pos: [[-0.52, 0.60, -1.12], [-0.36, 0.50, -1.36]],
    look: [[0.0, 0.18, -2.18], [0.0, 0.18, -2.18]],
    fov: 43, roll: 0.03, shake: 0.8,
  },
  {
    id: "11_lid_knock_macro",
    start: 33.7, end: 37.3,
    pos: [[0.46, 0.62, -1.18], [0.30, 0.52, -1.42]],
    look: [[0.0, 0.20, -2.18], [0.0, 0.20, -2.18]],
    fov: 42, roll: -0.03, punchAt: 33.9, shake: 0.95,
  },
  {
    id: "12_hero_shock_knock",
    start: 37.3, end: 40.0,
    pos: [[0.72, 1.56, -0.96], [0.56, 1.52, -0.80]],
    look: [[0.0, 1.48, 0.35], [0.0, 1.48, 0.35]],
    fov: 45, roll: 0.035, punchAt: 37.8, shake: 0.85,
  },
  {
    id: "13_neon_flicker_up",
    start: 40.0, end: 42.5,
    pos: [[0.45, 1.38, -0.35], [0.22, 1.58, -1.05]],
    look: [[0.0, 3.05, -2.20], [0.0, 3.12, -2.20]],
    fov: 52, roll: -0.04, punchAt: 40.65, shake: 0.85,
  },
  {
    id: "14_weird_shadow_floor",
    start: 42.5, end: 46.6,
    pos: [[-0.62, 1.58, -0.65], [-0.42, 1.38, -1.35]],
    look: [[0.08, 0.04, -2.95], [0.12, 0.04, -3.20]],
    fov: 50, roll: 0.03, punchAt: 44.6, shake: 0.85,
  },
  {
    id: "15_bunty_box_1",
    start: 46.6, end: 49.1,
    pos: [[0.56, 0.66, -0.88], [0.40, 0.56, -1.10]],
    look: [[0.0, 0.18, -2.05], [0.0, 0.18, -1.92]],
    fov: 44, roll: -0.035, punchAt: 46.7, shake: 0.9,
  },
  {
    id: "16_hero_react_bunty",
    start: 49.1, end: 50.5,
    pos: [[-0.70, 1.54, -0.92], [-0.56, 1.52, -0.78]],
    look: [[0.0, 1.48, 0.35], [0.0, 1.48, 0.35]],
    fov: 44, roll: 0.04, shake: 1.0,
  },
  {
    id: "17_bunty_box_2",
    start: 50.5, end: 51.9,
    pos: [[-0.48, 0.60, -0.80], [-0.34, 0.52, -1.02]],
    look: [[0.0, 0.18, -1.85], [0.0, 0.18, -1.78]],
    fov: 43, roll: -0.04, punchAt: 50.6, shake: 1.05,
  },

  // === SCENE 3 (00:51.9 - 01:10.0): Geser ke Sepatu, Twist SCP, Rewatch & CTA ===
  {
    id: "18_box_slide_floor",
    start: 51.9, end: 55.0,
    pos: [[0.96, 0.64, -0.60], [0.88, 0.54, 0.05]],
    look: [[0.0, 0.16, -1.55], [0.0, 0.16, -0.45]],
    fov: 46, roll: 0.025, punchAt: 52.0, shake: 0.95,
  },
  {
    id: "19_box_stop_shoes",
    start: 55.0, end: 58.0,
    pos: [[-0.86, 0.70, -0.92], [-0.70, 0.58, -0.72]],
    look: [[0.0, 0.18, -0.18], [0.0, 0.18, -0.18]],
    fov: 45, roll: -0.03, punchAt: 56.2, shake: 0.6,
  },
  {
    id: "20_twist_zephlyn_1",
    start: 58.0, end: 61.2,
    pos: [[0.28, 0.90, 0.06], [0.16, 0.82, -0.06]],
    look: [[0.0, 0.66, -1.12], [0.0, 0.70, -1.12]],
    fov: 54, roll: -0.04, punchAt: 58.05, shake: 1.25,
  },
  {
    id: "21_twist_hero_flash",
    start: 61.2, end: 62.6,
    pos: [[0.74, 1.56, -0.96], [0.60, 1.54, -0.82]],
    look: [[0.0, 1.48, 0.35], [0.0, 1.48, 0.35]],
    fov: 46, roll: 0.045, shake: 1.25,
  },
  {
    id: "22_twist_zephlyn_2",
    start: 62.6, end: 64.8,
    pos: [[-0.22, 0.86, 0.04], [-0.12, 0.80, -0.08]],
    look: [[0.0, 0.70, -1.12], [0.0, 0.70, -1.12]],
    fov: 52, roll: -0.045, punchAt: 62.65, shake: 1.3,
  },
  {
    id: "23_rewatch_pull",
    start: 64.8, end: 67.1,
    pos: [[0.62, 0.86, 0.22], [0.82, 1.02, 0.46]],
    look: [[0.0, 0.34, -0.62], [0.0, 0.30, -0.62]],
    fov: 48, roll: 0.025, shake: 0.75,
  },
  {
    id: "24_rewatch_cta",
    start: 67.1, end: 70.1,
    pos: [[0.76, 0.96, 0.38], [0.60, 0.86, 0.14]],
    look: [[0.0, 0.32, -0.62], [0.0, 0.32, -0.62]],
    fov: 48, roll: -0.02, punchAt: 68.75, shake: 0.6,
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
  const sh = shot.shake ?? 0.3;
  const sx = (Math.sin(t * 7.4) * 0.6 + Math.sin(t * 17.9) * 0.4) * 0.011 * sh;
  const sy = (Math.cos(t * 6.3) * 0.6 + Math.sin(t * 14.1) * 0.4) * 0.008 * sh;

  let punch = 1;
  if (shot.punchAt !== undefined && t >= shot.punchAt) {
    const dt = t - shot.punchAt;
    const k = clamp(dt / 0.14);
    const hold = clamp(1 - Math.max(0, dt - 0.85) / 0.45);
    punch = 1 - 0.07 * easeIO(k) * hold;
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
