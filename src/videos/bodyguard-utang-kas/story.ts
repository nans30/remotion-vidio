export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const DURATION_SECONDS = 54;
export const TOTAL_FRAMES = DURATION_SECONDS * FPS; // 1620 frames

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeIO = (t: number) => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};

export interface SubWord {
  text: string;
  accent?: boolean;
}

export interface SubCue {
  start: number;
  end: number;
  words: SubWord[];
}

export interface ShotSpec {
  id: string;
  start: number;
  end: number;
  pos: [[number, number, number], [number, number, number]];
  look: [[number, number, number], [number, number, number]];
  fov: number;
  shake: number;
  roll?: number;
  punchAt?: number;
}

// 100% synced to 54s bodyguard-kas-master.mp3 (including 4 comedic deep-voice slowmo moments!)
export const SUBTITLES: SubCue[] = [
  // A1a (0.15 - 11.40s)
  { start: 0.15, end: 1.00, words: [{ text: "Ini" }, { text: "ANJIR", accent: true }] },
  { start: 1.00, end: 2.10, words: [{ text: "temen gue" }, { text: "kenapa sih?" }] },
  { start: 2.35, end: 3.35, words: [{ text: "Dari pagi" }, { text: "pake" }] },
  { start: 3.35, end: 4.65, words: [{ text: "KACAMATA ITEM", accent: true }, { text: "di kelas," }] },
  { start: 4.85, end: 5.55, words: [{ text: "nempel mulu" }] },
  { start: 5.55, end: 6.30, words: [{ text: "kayak" }, { text: "LALAT.", accent: true }] },
  { start: 6.60, end: 8.20, words: [{ text: "Gue cuma mau" }, { text: "buang sampah," }] },
  { start: 8.20, end: 9.50, words: [{ text: "eh tangan gue" }, { text: "DITAHAN", accent: true }] },
  { start: 9.50, end: 11.20, words: [{ text: "sambil bisik-bisik" }, { text: "TAI BANGET.", accent: true }] },

  // A1b — SLOWMO DEEP VOICE (11.45 - 17.33s)
  { start: 11.45, end: 12.30, words: [{ text: "BRO,", accent: true }] },
  { start: 12.30, end: 14.35, words: [{ text: "ini baru jam 8 pagi" }, { text: "BANGSAT,", accent: true }] },
  { start: 14.50, end: 15.95, words: [{ text: "gelap-gelapan pake" }] },
  { start: 15.95, end: 17.30, words: [{ text: "KACAMATA ITEM", accent: true }, { text: "di kelas." }] },

  // B1 (17.50 - 20.25s)
  { start: 17.50, end: 18.80, words: [{ text: "Area" }, { text: "BELUM AMAN.", accent: true }] },
  { start: 19.00, end: 20.30, words: [{ text: "Tunggu kode dari" }, { text: "PUSAT.", accent: true }] },

  // A2a (20.55 - 27.35s)
  { start: 20.55, end: 21.85, words: [{ text: "Pas di kantin" }, { text: "mau beli" }] },
  { start: 21.85, end: 22.65, words: [{ text: "GORENGAN,", accent: true }] },
  { start: 22.65, end: 23.95, words: [{ text: "ni" }, { text: "BANGKE", accent: true }, { text: "malah berdiri" }] },
  { start: 23.95, end: 25.25, words: [{ text: "ngebelakangin meja" }] },
  { start: 25.25, end: 26.35, words: [{ text: "sambil melototin" }, { text: "ibu kantin" }] },
  { start: 26.35, end: 27.30, words: [{ text: "kayak mau" }, { text: "NGEBUNUH.", accent: true }] },

  // A2b — SLOWMO DEEP VOICE (27.40 - 31.40s)
  { start: 27.40, end: 28.60, words: [{ text: "Bro, lo bisa" }, { text: "nggak sih" }] },
  { start: 28.60, end: 30.00, words: [{ text: "sehari aja nggak" }] },
  { start: 30.00, end: 31.40, words: [{ text: "bertingkah" }, { text: "GOBLOK?", accent: true }] },

  // B2 (31.60 - 33.02s)
  { start: 31.60, end: 33.10, words: [{ text: "Gue lagi" }, { text: "NGAMANKAN POSISI.", accent: true }] },

  // A3 — SLOWMO DEEP VOICE (33.35 - 37.90s)
  { start: 33.35, end: 35.25, words: [{ text: "Udah muak banget" }, { text: "gue" }, { text: "ANJIR.", accent: true }] },
  { start: 35.35, end: 37.95, words: [{ text: "Kita lagi syuting" }, { text: "FILM LAGA?!", accent: true }] },

  // B3 (38.20 - 42.62s)
  { start: 38.20, end: 39.55, words: [{ text: "Kemarin lo bilang" }] },
  { start: 39.55, end: 41.15, words: [{ text: "utang kas lo nunggak" }, { text: "TIGA BULAN.", accent: true }] },
  { start: 41.30, end: 42.65, words: [{ text: "Bendahara lagi" }, { text: "PATROLI.", accent: true }] },

  // A4a — SLOWMO DEEP VOICE (42.90 - 47.40s)
  { start: 42.90, end: 44.05, words: [{ text: "KAS KELAS?!", accent: true }] },
  { start: 44.15, end: 45.20, words: [{ text: "ANJING,", accent: true }] },
  { start: 45.20, end: 47.40, words: [{ text: "gue lupa nunggak" }, { text: "TIGA BULAN!", accent: true }] },

  // A4b (47.55 - 52.40s)
  { start: 47.55, end: 49.15, words: [{ text: "Terus ni" }, { text: "BANGKE", accent: true }, { text: "masang" }] },
  { start: 49.15, end: 50.45, words: [{ text: "KACAMATA ITEMNYA", accent: true }, { text: "lagi..." }] },
  { start: 50.50, end: 52.80, words: [{ text: "sambil melirik ke" }, { text: "PINTU KANTIN.", accent: true }] },
];

// Clean wide spacing in classroom: Utama at (-2.2, 0, 0), Bodyguard at (+2.6, 0, 0.3) -> ZERO arm clipping!
// Canteen: Utama at (38.2, 0, 0.8), Bodyguard at (41.8, 0, 0.4), Ibu Kantin at (40.2, 0, -4.3)
export const SHOTS: ShotSpec[] = [
  // 01: Classroom Wide Two-Shot (0.0 - 4.7s)
  {
    id: "01_class_two",
    start: 0.0, end: 4.7,
    pos: [[0.2, 4.5, 10.2], [0.5, 4.35, 9.2]],
    look: [[0.2, 3.65, 0.0], [0.2, 3.65, 0.0]],
    fov: 50, shake: 0.8, roll: -0.02, punchAt: 3.35,
  },
  // 02: Classroom Close-up on Utama ("nempel mulu kayak lalat... tangan gue ditahan") (4.7 - 11.4s)
  {
    id: "02_class_utama_cu",
    start: 4.7, end: 11.4,
    pos: [[-1.9, 4.25, 5.9], [-2.05, 4.15, 5.1]],
    look: [[-2.2, 3.7, 0.0], [-2.2, 3.7, 0.0]],
    fov: 42, shake: 1.0, roll: 0.025, punchAt: 8.2,
  },
  // 03: Classroom SLOWMO DEEP-VOICE YELL ("BRO, ini baru jam 8 pagi BANGSAT!") (11.4 - 17.45s)
  {
    id: "03_class_yell",
    start: 11.4, end: 17.45,
    pos: [[-2.0, 4.35, 6.2], [-2.15, 4.25, 4.9]],
    look: [[-2.2, 3.75, 0.0], [-2.2, 3.75, 0.0]],
    fov: 42, shake: 1.55, roll: -0.045, punchAt: 12.35,
  },
  // 04: Classroom Bodyguard Deadpan Close-up ("Area belum aman. Tunggu kode dari pusat.") (17.45 - 20.45s)
  {
    id: "04_class_bg_cu",
    start: 17.45, end: 20.45,
    pos: [[2.75, 4.8, 5.8], [2.65, 4.75, 5.1]],
    look: [[2.6, 4.45, 0.3], [2.6, 4.45, 0.3]],
    fov: 40, shake: 0.85, roll: 0.03, punchAt: 17.55,
  },
  // 05: HARD-CUT TO CANTEEN! Wide Two-shot with gorengan counter & Ibu Kantin (20.45 - 25.0s)
  {
    id: "05_canteen_wide",
    start: 20.45, end: 25.0,
    pos: [[39.8, 4.85, 9.6], [40.1, 4.7, 8.5]],
    look: [[40.0, 3.75, -0.8], [40.0, 3.75, -0.8]],
    fov: 52, shake: 0.9, roll: -0.02, punchAt: 21.85,
  },
  // 06: Canteen Over-Shoulder — Bodyguard glaring at shocked Ibu Kantin! (25.0 - 27.35s)
  {
    id: "06_canteen_stare",
    start: 25.0, end: 27.35,
    pos: [[44.2, 4.8, 2.2], [43.7, 4.65, 1.5]],
    look: [[40.2, 3.9, -4.2], [40.2, 3.9, -4.2]],
    fov: 46, shake: 1.15, roll: 0.03, punchAt: 26.35,
  },
  // 07: Canteen SLOWMO DEEP-VOICE Utama ("Bro, lo bisa nggak sih sehari aja nggak bertingkah GOBLOK?") (27.35 - 31.5s)
  {
    id: "07_canteen_utama_cu",
    start: 27.35, end: 31.5,
    pos: [[38.0, 4.4, 6.2], [38.15, 4.35, 5.1]],
    look: [[38.2, 4.05, 0.8], [38.2, 4.05, 0.8]],
    fov: 42, shake: 1.45, roll: -0.04, punchAt: 30.0,
  },
  // 08: Canteen Bodyguard Ultra-Serious ("Gue lagi ngamankan posisi.") (31.5 - 33.25s)
  {
    id: "08_canteen_bg_cu",
    start: 31.5, end: 33.25,
    pos: [[41.9, 4.65, 5.8], [41.8, 4.6, 5.1]],
    look: [[41.8, 4.35, 0.4], [41.8, 4.35, 0.4]],
    fov: 40, shake: 0.9, roll: 0.03, punchAt: 31.6,
  },
  // 09: SLOWMO DEEP-VOICE Utama EXPLODES ("Udah muak banget gue ANJIR. Kita lagi syuting FILM LAGA?!") (33.25 - 38.05s)
  {
    id: "09_canteen_explode",
    start: 33.25, end: 38.05,
    pos: [[38.0, 4.45, 5.8], [38.2, 4.4, 4.7]],
    look: [[38.2, 4.1, 0.8], [38.2, 4.1, 0.8]],
    fov: 42, shake: 1.7, roll: -0.05, punchAt: 35.4,
  },
  // 10: Bodyguard TAKES OFF SUNGLASSES! Cold reveal ("Utang kas lo nunggak tiga bulan...") (38.05 - 42.75s)
  {
    id: "10_bg_reveal",
    start: 38.05, end: 42.75,
    pos: [[42.0, 4.7, 5.7], [41.85, 4.65, 4.9]],
    look: [[41.8, 4.4, 0.4], [41.8, 4.4, 0.4]],
    fov: 40, shake: 0.9, roll: 0.03, punchAt: 39.6,
  },
  // 11: SLOWMO DEEP-VOICE Utama SHOCKED ("KAS KELAS?! ANJING, gue lupa nunggak TIGA BULAN!") (42.75 - 47.45s)
  {
    id: "11_utama_shock",
    start: 42.75, end: 47.45,
    pos: [[38.1, 4.45, 5.6], [38.2, 4.4, 4.6]],
    look: [[38.2, 4.1, 0.8], [38.2, 4.1, 0.8]],
    fov: 40, shake: 1.75, roll: -0.055, punchAt: 42.95,
  },
  // 12: PUNCHLINE — Bodyguard snaps sunglasses BACK ON & glances toward canteen door! (47.45 - 54.5s)
  {
    id: "12_punchline_end",
    start: 47.45, end: 54.5,
    pos: [[40.4, 4.75, 7.8], [41.2, 4.65, 6.2]],
    look: [[41.0, 4.15, 0.4], [41.7, 4.35, 0.4]],
    fov: 44, shake: 1.0, roll: 0.035, punchAt: 49.55,
  },
];

export function sampleShot(t: number): {
  pos: [number, number, number];
  look: [number, number, number];
  fov: number;
  roll: number;
} {
  const shot = SHOTS.find((s) => t >= s.start && t < s.end) ?? SHOTS[SHOTS.length - 1];
  const u = easeIO((t - shot.start) / Math.max(0.01, shot.end - shot.start));

  const sx = (Math.sin(t * 8.2) * 0.6 + Math.sin(t * 19.4) * 0.4) * 0.03 * shot.shake;
  const sy = (Math.cos(t * 6.8) * 0.6 + Math.sin(t * 14.5) * 0.4) * 0.024 * shot.shake;

  let punch = 1;
  if (shot.punchAt !== undefined && t >= shot.punchAt) {
    const dt = t - shot.punchAt;
    const k = clamp(dt / 0.12);
    const hold = clamp(1 - Math.max(0, dt - 0.7) / 0.35);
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
    roll: (shot.roll ?? 0) * (0.65 + 0.35 * u),
  };
}
