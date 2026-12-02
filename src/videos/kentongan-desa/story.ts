export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const DURATION_SECONDS = 168.0;
export const TOTAL_FRAMES = Math.round(DURATION_SECONDS * FPS); // 5040 frames

export type KeyColor = "yellow" | "orange" | "red" | "cyan" | "purple" | "green";

export interface SubtitleCue {
  start: number;
  end: number;
  top: string;
  keyWord: string;
  color: KeyColor;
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

// Monster world position over the 168s story:
// - Act 1-2 (10 - 68s): stalks along misty rice fields (z = -17 -> -10)
// - Act 2 Silence (82 - 100s): crosses wooden bridge into village road right up to Ibu's house [-3.2, 0, 8.2]!
// - Act 3 Climax (132 - 142s): covers ears & flees back into the misty rice fields (z = +8.2 -> -24)!
export function getMonsterPos(t: number): { x: number; z: number; yaw: number; visible: boolean; fleeing: boolean } {
  if (t < 10.0) return { x: -1.5, z: -20, yaw: 0, visible: false, fleeing: false };
  if (t < 58.0) {
    const k = clamp((t - 10.0) / 48.0);
    return { x: lerp(-3.5, 1.5, Math.sin(k * Math.PI)), z: lerp(-18.5, -13.5, k), yaw: 0, visible: true, fleeing: false };
  }
  if (t < 74.0) {
    const k = clamp((t - 58.0) / 16.0);
    return { x: lerp(1.5, 0.2, k), z: lerp(-13.5, -9.2, k), yaw: 0, visible: true, fleeing: false };
  }
  if (t < 82.0) return { x: 0.2, z: -9.5, yaw: 0, visible: false, fleeing: false }; // daytime Pak RT confrontation
  if (t < 99.5) {
    const k = easeIO(clamp((t - 82.0) / 16.5));
    return { x: lerp(0.0, -1.95, k), z: lerp(-8.5, 8.2, k), yaw: -0.45, visible: true, fleeing: false };
  }
  if (t < 133.5) {
    // Stands cleanly in front of Ibu's porch (no roof clipping!) and turns SCP face toward camera during 100-105s
    const faceCam = t >= 100.0 && t <= 105.0 ? Math.PI / 2.2 : -Math.PI / 2;
    return { x: -1.95, z: 8.2, yaw: faceCam, visible: true, fleeing: false };
  }
  if (t < 143.0) {
    const k = easeIO(clamp((t - 133.5) / 8.5));
    return { x: lerp(-1.95, 0.5, k), z: lerp(8.2, -23.0, k), yaw: Math.PI, visible: true, fleeing: true };
  }
  // RETURNS IN FINALE ("Tapi hati-hati, sosok itu MASIH KELILING...") stalking forward out of the misty rice fields!
  if (t >= 156.0) {
    const k = easeIO(clamp((t - 156.0) / 11.5));
    return { x: lerp(0.8, 0.0, k), z: lerp(-15.5, -8.5, k), yaw: 0, visible: true, fleeing: false };
  }
  return { x: 0.5, z: -24, yaw: Math.PI, visible: false, fleeing: false };
}

// 100% synced 2-line KnowZone-style dynamic colored-keyword subtitles (max 2 lines, safe zone top: 71%)
export const SUBTITLES: SubtitleCue[] = [
  // A1 (0.05 - 74.25s)
  { start: 0.05, end: 2.75, top: "Di desa ini, setiap", keyWord: "JAM 12 MALAM", color: "yellow" },
  { start: 2.85, end: 6.40, top: "kentongan gardu sawah", keyWord: "NGGAK BOLEH BERHENTI", color: "orange" },
  { start: 7.10, end: 9.95, top: "Dan akulah anak yang", keyWord: "KEBAGIAN JAGA", color: "cyan" },
  { start: 10.65, end: 13.80, top: "Begitu kabut turun,", keyWord: "SOSOK PUCAT", color: "red" },
  { start: 13.85, end: 17.10, top: "berkaki panjang keluar", keyWord: "DARI SAWAH", color: "red" },
  { start: 17.75, end: 20.60, top: "Dari jalan desa", keyWord: "NGGAK KELIATAN", color: "yellow" },
  { start: 20.65, end: 23.75, top: "tapi dari atas gardu", keyWord: "TERLIHAT JELAS", color: "cyan" },
  { start: 24.30, end: 27.50, top: "Kalau berhenti semenit,", keyWord: "MEREKA MASUK", color: "red" },
  { start: 27.55, end: 30.65, top: "ke rumah warga dan", keyWord: "NGETUK JENDELA", color: "orange" },
  { start: 31.35, end: 34.45, top: "Tiga puluh tahun nggak ada", keyWord: "YANG HILANG", color: "green" },
  { start: 35.00, end: 39.95, top: "Warga nggak percaya, dikira", keyWord: "CUMA BISING", color: "yellow" },
  { start: 40.65, end: 44.30, top: "Di gardu cuma ada kentongan,", keyWord: "TERMOS TEH", color: "yellow" },
  { start: 44.35, end: 48.05, top: "dan mikrofon tua ke", keyWord: "TOA MASJID", color: "cyan" },
  { start: 48.65, end: 52.00, top: "Setiap jam 12, lampu teras", keyWord: "IBUKU KEDIP 2X", color: "green" },
  { start: 52.05, end: 54.65, top: "tanda beliau", keyWord: "BAIK-BAIK AJA", color: "green" },
  { start: 55.20, end: 57.85, top: "Aku membalasnya dengan", keyWord: "DUA KETUKAN", color: "yellow" },
  { start: 58.60, end: 63.00, top: "Tapi minggu ini mereka", keyWord: "MAKIN DEKAT", color: "red" },
  { start: 63.05, end: 68.50, top: "Aku pukul makin keras sampai", keyWord: "GELAS BERGETAR", color: "orange" },
  { start: 69.05, end: 74.20, top: "Besoknya Pak RT datang", keyWord: "SITA PEMUKULKU", color: "red" },

  // B — Pak RT / Spuds (74.40 - 79.31s)
  { start: 74.40, end: 76.50, top: "\"Cukup, Nak!", keyWord: "WARGA BUTUH TIDUR\"", color: "orange" },
  { start: 76.55, end: 79.30, top: "\"Nggak ada apa-apa", keyWord: "DI SAWAH ITU!\"", color: "orange" },

  // A2 (79.45 - 100.25s)
  { start: 79.45, end: 85.80, top: "Pertama kali dalam 30 tahun,", keyWord: "DESA SUNYI", color: "cyan" },
  { start: 86.20, end: 92.60, top: "Dari jembatan sawah,", keyWord: "SOSOK TERTINGGI", color: "red" },
  { start: 92.65, end: 97.60, top: "mengarah ke satu rumah", keyWord: "YANG BELUM KEDIP", color: "purple" },
  { start: 97.65, end: 100.25, top: "Rumah...", keyWord: "IBUKU", color: "red" },

  // C — Sosok / Hope (100.40 - 104.45s)
  { start: 100.40, end: 104.45, top: "\"Akhirnya... desa ini", keyWord: "SUNYI JUGA.\"", color: "red" },

  // A3 (104.60 - 167.71s)
  { start: 104.60, end: 109.20, top: "Pintu gardu dikunci,", keyWord: "NGGAK TERBUKA!", color: "red" },
  { start: 109.25, end: 112.40, top: "Tanganku kosong,", keyWord: "KENTONGAN PATAH", color: "orange" },
  { start: 112.45, end: 116.80, top: "Lalu mataku tertuju ke", keyWord: "MIKROFON TOA", color: "cyan" },
  { start: 116.85, end: 121.00, top: "Kunyalakan saklarnya dan", keyWord: "BERTERIAK!", color: "yellow" },
  { start: 121.05, end: 126.20, top: "\"BANGUN SEMUA! PUKUL", keyWord: "PANCI & PINTU!\"", color: "yellow" },
  { start: 126.25, end: 133.20, top: "Ratusan hantaman panci", keyWord: "MENGGEMA SEDESA!", color: "cyan" },
  { start: 133.25, end: 138.20, top: "Sosok raksasa itu langsung", keyWord: "TUTUP TELINGA", color: "orange" },
  { start: 138.25, end: 142.40, top: "terhuyung lalu lari ke", keyWord: "KABUT SAWAH!", color: "green" },
  { start: 142.80, end: 148.00, top: "Paginya Pak RT mengantar", keyWord: "KENTONGAN BARU", color: "green" },
  { start: 148.05, end: 155.50, top: "Malamnya, seluruh lampu desa", keyWord: "KEDIP BERSAMAAN", color: "yellow" },
  { start: 156.10, end: 162.50, top: "Tapi hati-hati, sosok itu", keyWord: "MASIH KELILING", color: "red" },
  { start: 162.55, end: 167.80, top: "mencari rumah yang belum", keyWord: "SUBSCRIBE RONSQUARTER", color: "yellow" },
];

// 32 wide/player-camera & drone shots (KnowZone / roblox-in-this-town grammar — NO over-zooming!)
export const SHOTS: CamShot[] = [
  // === ACT 1: HOOK & WORLDBUILDING (0 - 58s) ===
  {
    id: "01_hook_gardu_drone",
    start: 0.0, end: 6.5,
    pos: [[2.2, 5.2, -5.8], [0.8, 4.3, -3.2]],
    look: [[0.0, 3.8, 0.0], [0.0, 3.8, 0.0]],
    fov: 56, roll: -0.015, shake: 0.25,
  },
  {
    id: "02_hook_hero_gardu",
    start: 6.5, end: 10.6,
    pos: [[2.2, 4.4, -3.4], [1.6, 4.2, -2.6]],
    look: [[0.0, 3.7, 0.0], [0.0, 3.7, 0.0]],
    fov: 54, roll: 0.015, punchAt: 7.2, shake: 0.35,
  },
  {
    id: "03_misty_ricefield_monster",
    start: 10.6, end: 17.5,
    pos: [[-2.5, 4.6, -4.5], [-0.5, 4.2, -7.8]],
    look: [[-1.2, 2.6, -17.5], [-0.5, 2.8, -16.5]],
    fov: 58, roll: -0.02, shake: 0.4,
  },
  {
    id: "04_street_vs_gardu",
    start: 17.5, end: 24.0,
    pos: [[3.2, 2.4, 5.5], [1.6, 4.2, 2.2]],
    look: [[0.0, 2.5, -2.0], [0.0, 3.6, -0.5]],
    fov: 56, roll: 0.015, shake: 0.3,
  },
  {
    id: "05_monster_window_threat",
    start: 24.0, end: 31.0,
    pos: [[2.5, 3.6, 5.2], [0.5, 2.8, 7.2]],
    look: [[-4.8, 2.0, 8.5], [-4.8, 2.0, 8.5]],
    fov: 54, roll: -0.025, shake: 0.45,
  },
  {
    id: "06_village_peaceful_drone",
    start: 31.0, end: 40.3,
    pos: [[0.0, 8.8, 20.5], [0.0, 6.2, 11.5]],
    look: [[0.0, 1.8, 4.0], [0.0, 2.2, 0.0]],
    fov: 60, roll: 0.01, shake: 0.2,
  },
  {
    id: "07_gardu_props_mic",
    start: 40.3, end: 48.3,
    pos: [[-1.1, 4.1, -1.7], [0.4, 3.9, -1.2]],
    look: [[0.2, 3.4, 0.3], [0.85, 3.3, 0.45]],
    fov: 52, roll: -0.015, punchAt: 44.5, shake: 0.25,
  },
  {
    id: "08_ibu_porch_blink",
    start: 48.3, end: 54.9,
    pos: [[2.4, 3.4, 6.2], [1.4, 3.0, 7.8]],
    look: [[-4.8, 2.0, 8.5], [-4.8, 2.0, 8.5]],
    fov: 54, roll: 0.015, shake: 0.2,
  },
  {
    id: "09_hero_gentle_reply",
    start: 54.9, end: 58.3,
    pos: [[-2.0, 4.3, -3.0], [-1.5, 4.2, -2.4]],
    look: [[-0.2, 3.8, -0.2], [-0.2, 3.8, -0.2]],
    fov: 52, roll: -0.015, shake: 0.25,
  },

  // === ACT 2: ESCALATION, PAK RT CONFISCATES & SILENCE (58.3 - 104.5s) ===
  {
    id: "10_monster_closer",
    start: 58.3, end: 63.5,
    pos: [[1.8, 3.8, -4.5], [0.8, 3.4, -6.5]],
    look: [[0.5, 2.6, -12.0], [0.3, 2.6, -10.8]],
    fov: 54, roll: 0.025, punchAt: 59.0, shake: 0.65,
  },
  {
    id: "11_hero_hard_strike",
    start: 63.5, end: 68.8,
    pos: [[1.5, 4.4, -2.6], [0.8, 4.0, -1.9]],
    look: [[0.0, 3.8, -0.3], [0.0, 3.8, -0.3]],
    fov: 50, roll: -0.03, shake: 0.95,
  },
  {
    id: "12_pakrt_crowd_protest",
    start: 68.8, end: 74.3,
    pos: [[-2.6, 3.2, -0.6], [-1.4, 2.5, 0.2]],
    look: [[0.0, 1.5, 2.4], [0.0, 1.5, 2.4]],
    fov: 56, roll: 0.02, shake: 0.45,
  },
  {
    id: "13_pakrt_speaks",
    start: 74.3, end: 79.4,
    pos: [[1.1, 2.1, 0.1], [0.7, 1.9, 0.45]],
    look: [[0.0, 1.55, 1.8], [0.0, 1.55, 1.8]],
    fov: 48, roll: -0.025, punchAt: 74.5, shake: 0.55,
  },
  {
    id: "14_silent_village_wide",
    start: 79.4, end: 85.8,
    pos: [[0.0, 9.2, 19.5], [0.0, 7.2, 12.5]],
    look: [[0.0, 1.5, 2.0], [0.0, 1.5, -4.0]],
    fov: 60, roll: 0.015, shake: 0.25,
  },
  {
    id: "15_monster_crosses_bridge",
    start: 85.8, end: 92.8,
    pos: [[3.6, 3.2, -1.5], [2.4, 2.8, 3.2]],
    look: [[-0.8, 2.4, -5.5], [-2.2, 2.4, 2.8]],
    fov: 56, roll: -0.03, punchAt: 86.2, shake: 0.85,
  },
  {
    id: "16_ibu_dark_porch",
    start: 92.8, end: 100.3,
    pos: [[2.2, 3.4, 5.0], [0.2, 2.6, 7.2]],
    look: [[-3.5, 2.4, 8.2], [-3.2, 2.6, 8.2]],
    fov: 52, roll: 0.035, punchAt: 97.7, shake: 1.0,
  },
  {
    id: "17_sosok_whisper_twist",
    start: 100.3, end: 104.5,
    pos: [[2.4, 4.4, 5.2], [1.4, 4.4, 6.0]],
    look: [[-1.95, 4.2, 8.2], [-1.95, 4.2, 8.2]],
    fov: 50, roll: -0.04, punchAt: 100.45, shake: 1.25,
  },

  // === ACT 3: CLIMAX FLIP SWITCH, SHOUT INTO TOA, REDEMPTION & SCP FINALE (104.5 - 168.0s) ===
  {
    id: "18_hero_trapped_gardu",
    start: 104.5, end: 112.4,
    pos: [[2.3, 4.3, -2.9], [1.6, 4.1, -2.2]],
    look: [[0.0, 3.6, 0.2], [0.0, 3.6, 0.2]],
    fov: 52, roll: 0.035, punchAt: 109.3, shake: 1.15,
  },
  {
    id: "19_mic_toa_realization",
    start: 112.4, end: 116.8,
    pos: [[1.35, 3.92, 2.45], [1.10, 3.72, 1.98]],
    look: [[0.65, 3.38, 0.45], [0.72, 3.32, 0.48]],
    fov: 48, roll: -0.025, punchAt: 112.6, shake: 0.75,
  },
  {
    id: "20a_flip_switch",
    start: 116.8, end: 120.8,
    pos: [[1.48, 4.12, 2.55], [1.18, 3.98, 2.08]],
    look: [[0.48, 3.68, 0.35], [0.56, 3.55, 0.42]],
    fov: 50, roll: 0.03, punchAt: 118.2, shake: 0.95,
  },
  {
    id: "20b_hero_shouts_toa",
    start: 120.8, end: 126.2,
    pos: [[1.15, 4.12, 2.25], [0.88, 4.16, 1.88]],
    look: [[0.35, 3.82, 0.25], [0.42, 3.78, 0.32]],
    fov: 48, roll: -0.035, punchAt: 121.1, shake: 1.35,
  },
  {
    id: "21_village_pans_bang",
    start: 126.2, end: 133.2,
    pos: [[0.0, 5.8, 17.5], [0.0, 4.4, 11.2]],
    look: [[0.0, 1.8, 8.0], [-2.5, 2.2, 8.2]],
    fov: 58, roll: -0.025, punchAt: 126.4, shake: 1.2,
  },
  {
    id: "22_monster_flees_mist",
    start: 133.2, end: 142.6,
    pos: [[3.2, 4.2, 8.5], [1.5, 4.8, -2.5]],
    look: [[-2.5, 2.8, 4.5], [0.2, 2.6, -16.0]],
    fov: 58, roll: 0.03, punchAt: 133.4, shake: 1.15,
  },
  {
    id: "23_morning_pakrt_gift",
    start: 142.6, end: 148.0,
    pos: [[2.8, 3.2, 4.6], [1.6, 2.8, 3.2]],
    look: [[0.0, 2.0, 1.2], [0.0, 2.2, 1.0]],
    fov: 52, roll: -0.01, shake: 0.25,
  },
  {
    id: "24_all_lights_blink_drone",
    start: 148.0, end: 156.0,
    pos: [[0.0, 8.5, 20.5], [0.0, 6.2, 11.5]],
    look: [[0.0, 2.0, 5.5], [0.0, 2.4, 2.0]],
    fov: 60, roll: 0.01, shake: 0.2,
  },
  {
    id: "25_cta_mist_finale",
    start: 156.0, end: 168.1,
    pos: [[2.4, 4.6, -3.2], [1.2, 4.2, -4.6]],
    look: [[0.2, 3.6, -12.5], [0.0, 3.8, -9.2]],
    fov: 52, roll: -0.025, punchAt: 162.6, shake: 0.6,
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
  const sx = (Math.sin(t * 7.1) * 0.6 + Math.sin(t * 16.7) * 0.4) * 0.015 * sh;
  const sy = (Math.cos(t * 5.9) * 0.6 + Math.sin(t * 13.1) * 0.4) * 0.011 * sh;

  let punch = 1;
  if (shot.punchAt !== undefined && t >= shot.punchAt) {
    const dt = t - shot.punchAt;
    const k = clamp(dt / 0.14);
    const hold = clamp(1 - Math.max(0, dt - 0.85) / 0.45);
    punch = 1 - 0.12 * easeIO(k) * hold;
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
