import type { Expr } from "../../robmotion-engine/face.ts";

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const DURATION_SECONDS = 65;
export const TOTAL_FRAMES = DURATION_SECONDS * FPS; // 1950 frames

export type SpeakerKind = "bayu" | "dimitri" | "ghost";

export interface SubtitleCue {
  id: string;
  startFrame: number;
  endFrame: number;
  speaker: SpeakerKind;
  speakerLabel: string;
  text: string;
}

export interface RobShot {
  id: string;
  start: number;
  end: number;
  pos: [[number, number, number], [number, number, number]];
  look: [[number, number, number], [number, number, number]];
  fov: number;
  shake: number;
  roll?: number;
  punchAt?: number;
  dashcamMode?: "rear" | "cabin";
}

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeIO = (t: number) => {
  const x = clamp(t);
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
};

// 100% synced to public/audio/dashcam-parkiran/dashcam-master.mp3
export const SUBTITLES: SubtitleCue[] = [
  { id: "b1", startFrame: 18,   endFrame: 131,  speaker: "bayu",    speakerLabel: "BAYU",        text: "\"Ini basement sepi amat ya. Lampunya aja ada yang mati separuh.\"" },
  { id: "d1", startFrame: 138,  endFrame: 257,  speaker: "dimitri", speakerLabel: "DIMITRI",     text: "\"Namanya juga udah jam sebelas. Yuklah, keburu gerbang dikunci.\"" },
  { id: "b2", startFrame: 276,  endFrame: 363,  speaker: "bayu",    speakerLabel: "BAYU",        text: "\"Kok sensor belakang bunyi terus? Ada orang lewat?\"" },
  { id: "d2", startFrame: 371,  endFrame: 491,  speaker: "dimitri", speakerLabel: "DIMITRI",     text: "\"Nggak ada siapa-siapa. Paling daun ketiup atau sensornya error.\"" },
  { id: "b3", startFrame: 500,  endFrame: 558,  speaker: "bayu",    speakerLabel: "BAYU",        text: "\"Mit... coba liat layar dashcam.\"" },
  { id: "d3", startFrame: 566,  endFrame: 612,  speaker: "dimitri", speakerLabel: "DIMITRI",     text: "\"Kenapa emang? Ada kucing?\"" },
  { id: "b4", startFrame: 620,  endFrame: 741,  speaker: "bayu",    speakerLabel: "BAYU",        text: "\"Bukan kucing. Itu di belakang bagasi... ada orang jongkok.\"" },
  { id: "d4", startFrame: 749,  endFrame: 854,  speaker: "dimitri", speakerLabel: "DIMITRI",     text: "\"Masa sih? Tadi pas kita masuk nggak ada siapa-siapa di belakang.\"" },
  { id: "b5", startFrame: 861,  endFrame: 962,  speaker: "bayu",    speakerLabel: "BAYU",        text: "\"Dia berdiri, Mit. Pakai baju gelap... nggak gerak dari tadi.\"" },
  { id: "d5", startFrame: 969,  endFrame: 1085, speaker: "dimitri", speakerLabel: "DIMITRI",     text: "\"Yaudah, gue cek keluar sebentar. Jangan dikunci pintunya.\"" },
  { id: "b6", startFrame: 1190, endFrame: 1274, speaker: "bayu",    speakerLabel: "BAYU",        text: "\"Mit... masuk, Mit! Kamera depannya nyala sendiri!\"" },
  { id: "d6", startFrame: 1281, endFrame: 1361, speaker: "dimitri", speakerLabel: "DIMITRI",     text: "\"Kosong, Bay. Nggak ada siapa-siapa di belakang.\"" },
  { id: "d7", startFrame: 1368, endFrame: 1439, speaker: "dimitri", speakerLabel: "DIMITRI",     text: "\"Hah? Emang dashcam lo ada kamera kabin?\"" },
  { id: "b7", startFrame: 1446, endFrame: 1553, speaker: "bayu",    speakerLabel: "BAYU",        text: "\"Nggak ada! Tapi liat sudut pandangnya... itu dari jok belakang!\"" },
  { id: "d8", startFrame: 1563, endFrame: 1684, speaker: "dimitri", speakerLabel: "DIMITRI",     text: "\"Bay... lo tadi bilang dia berdiri di belakang mobil, kan?\"" },
  { id: "b8", startFrame: 1692, endFrame: 1716, speaker: "bayu",    speakerLabel: "BAYU",        text: "\"Iya...\"" },
  { id: "g1", startFrame: 1746, endFrame: 1865, speaker: "ghost",   speakerLabel: "JOK BELAKANG", text: "\"Bagasinya sempit, Mas. Saya pindah ke dalam aja ya.\"" },
];

// Coordinate layout:
// - Bayu (passenger, olive hoodie, curly fringe): [-2.4, 0, 0] facing -Z (front windshield)
// - Dimitri (driver, dark windbreaker, side-part hair): [+2.4, 0, 0] facing -Z
// - Rear trunk exterior figure (Scene 1): [0, 0, +8.8]
// - Backseat pale glowing eyes (Scene 3 & 4): [0, 3.85, +3.4]
export const SHOTS: RobShot[] = [
  // 01: Opening Thumbnail + Bayu commenting on dark empty basement (0 - 4.5s)
  {
    id: "01_bayu_open",
    start: 0.0, end: 4.5,
    pos: [[-3.3, 4.05, -4.6], [-2.8, 3.9, -3.8]],
    look: [[-2.4, 3.72, 0.0], [-2.4, 3.72, 0.0]],
    fov: 44, shake: 0.6,
  },
  // 02: Dimitri starting engine ("Namanya juga udah jam sebelas...") (4.5 - 8.9s)
  {
    id: "02_dimitri_start",
    start: 4.5, end: 8.9,
    pos: [[3.2, 3.95, -4.4], [2.8, 3.88, -3.7]],
    look: [[2.4, 3.72, 0.0], [2.4, 3.72, 0.0]],
    fov: 42, shake: 0.65,
  },
  // 03: Parking sensor beeps -> Bayu frowning ("Kok sensor belakang bunyi terus?") (8.9 - 12.25s)
  {
    id: "03_bayu_sensor",
    start: 8.9, end: 12.25,
    pos: [[-1.5, 3.9, -4.1], [-1.8, 3.85, -3.5]],
    look: [[-2.4, 3.72, 0.0], [-2.4, 3.72, 0.0]],
    fov: 40, shake: 0.85, punchAt: 9.2,
  },
  // 04: Dimitri dismissive ("Nggak ada siapa-siapa. Paling daun ketiup...") (12.25 - 16.5s)
  {
    id: "04_dimitri_dismiss",
    start: 12.25, end: 16.5,
    pos: [[1.6, 3.9, -4.2], [1.9, 3.85, -3.6]],
    look: [[2.4, 3.72, 0.0], [2.4, 3.72, 0.0]],
    fov: 41, shake: 0.65,
  },
  // 05: Bayu spotting something on dashcam ("Mit... coba liat layar dashcam.") (16.5 - 18.75s)
  {
    id: "05_bayu_dashcam",
    start: 16.5, end: 18.75,
    pos: [[-3.1, 3.85, -4.0], [-2.7, 3.8, -3.4]],
    look: [[-2.4, 3.72, 0.0], [-2.4, 3.72, 0.0]],
    fov: 39, shake: 0.95, roll: -0.03, punchAt: 16.8,
  },
  // 06: Dimitri amused ("Kenapa emang? Ada kucing?") (18.75 - 20.55s)
  {
    id: "06_dimitri_kucing",
    start: 18.75, end: 20.55,
    pos: [[3.1, 3.9, -4.1], [2.7, 3.85, -3.6]],
    look: [[2.4, 3.72, 0.0], [2.4, 3.72, 0.0]],
    fov: 40, shake: 0.7,
  },
  // 07: REAR DASHCAM FEED (OUTSIDE bumper at z=6.2 looking at full crouched figure at z=15.0!)
  {
    id: "07_dashcam_crouch",
    start: 20.55, end: 24.85,
    pos: [[0.0, 3.1, 6.2], [0.0, 2.9, 7.0]],
    look: [[0.0, 1.8, 15.0], [0.0, 1.8, 15.0]],
    fov: 54, shake: 1.15, punchAt: 21.8, dashcamMode: "rear",
  },
  // 08: Dimitri serious ("Masa sih? Tadi pas kita masuk nggak ada siapa-siapa...") (24.85 - 28.6s)
  {
    id: "08_dimitri_doubt",
    start: 24.85, end: 28.6,
    pos: [[1.6, 3.85, -4.1], [1.9, 3.8, -3.5]],
    look: [[2.4, 3.72, 0.0], [2.4, 3.72, 0.0]],
    fov: 40, shake: 0.9, roll: 0.03,
  },
  // 09: REAR DASHCAM FEED! Full dark figure SLOWLY STANDS UP TALL (head-to-toe) at z=15.0!
  {
    id: "09_dashcam_stand",
    start: 28.6, end: 32.2,
    pos: [[0.0, 2.9, 6.2], [0.0, 3.1, 7.2]],
    look: [[0.0, 2.6, 15.0], [0.0, 2.9, 15.0]],
    fov: 54, shake: 1.35, roll: 0.04, punchAt: 29.0, dashcamMode: "rear",
  },
  // 10: Dimitri steps out to check ("Yaudah, gue cek keluar sebentar...") (32.2 - 36.4s)
  {
    id: "10_dimitri_exit",
    start: 32.2, end: 36.4,
    pos: [[1.5, 3.9, -4.3], [3.6, 4.0, -3.2]],
    look: [[2.6, 3.75, 0.0], [4.6, 3.8, 1.2]],
    fov: 44, shake: 0.95,
  },
  // 11: Exterior Rear Trunk — COMPLETELY EMPTY! Dimitri looking around (36.4 - 39.55s)
  {
    id: "11_trunk_empty",
    start: 36.4, end: 39.55,
    pos: [[4.4, 4.0, 12.2], [2.8, 3.8, 11.4]],
    look: [[0.0, 2.8, 7.6], [0.0, 2.8, 7.6]],
    fov: 48, shake: 1.0,
  },
  // 12: Bayu panicking as front dashcam turns on by itself! ("Mit... masuk, Mit!") (39.55 - 42.6s)
  {
    id: "12_bayu_panic",
    start: 39.55, end: 42.6,
    pos: [[-1.5, 3.85, -4.0], [-1.9, 3.8, -3.35]],
    look: [[-2.4, 3.72, 0.0], [-2.4, 3.72, 0.0]],
    fov: 38, shake: 1.5, roll: -0.045, punchAt: 39.8,
  },
  // 13: Dimitri back inside ("Kosong, Bay... Hah? Emang dashcam lo ada kamera kabin?") (42.6 - 48.1s)
  {
    id: "13_dimitri_back",
    start: 42.6, end: 48.1,
    pos: [[1.6, 3.85, -4.1], [2.0, 3.8, -3.45]],
    look: [[2.4, 3.72, 0.0], [2.4, 3.72, 0.0]],
    fov: 39, shake: 1.1, roll: 0.035, punchAt: 45.7,
  },
  // 14: CABIN DASHCAM POV FROM BACKSEAT! Looking at backs of Bayu & Dimitri + TWO PALE EYES! (48.1 - 52.0s)
  {
    id: "14_backseat_pov",
    start: 48.1, end: 52.0,
    pos: [[0.0, 3.9, 4.2], [0.0, 3.85, 3.5]],
    look: [[0.0, 3.4, -1.5], [0.0, 3.4, -1.5]],
    fov: 56, shake: 1.45, roll: -0.04, punchAt: 48.3, dashcamMode: "cabin",
  },
  // 15: Dimitri slowly glancing up at rearview mirror ("Bay... lo tadi bilang dia berdiri di belakang mobil, kan?") (52.0 - 56.25s)
  {
    id: "15_dimitri_mirror",
    start: 52.0, end: 56.25,
    pos: [[1.8, 3.8, -3.9], [2.0, 3.82, -3.3]],
    look: [[2.4, 3.75, 0.0], [2.4, 3.78, 0.0]],
    fov: 38, shake: 1.35, roll: 0.045, punchAt: 54.0,
  },
  // 16: Bayu frozen pale ("Iya...") (56.25 - 57.6s)
  {
    id: "16_bayu_frozen",
    start: 56.25, end: 57.6,
    pos: [[-1.8, 3.85, -3.8], [-2.0, 3.82, -3.3]],
    look: [[-2.4, 3.72, 0.0], [-2.4, 3.72, 0.0]],
    fov: 38, shake: 1.6, roll: -0.05, punchAt: 56.4,
  },
  // 17: NIGHTMARE CLIMAX — Looking from front dashcam straight between Bayu & Dimitri into the pitch-black backseat as the pale hollow-eyed apparition leans forward right between their necks!
  {
    id: "17_backseat_nightmare",
    start: 57.6, end: 65.5,
    pos: [[0.0, 3.95, -2.1], [0.0, 3.88, -1.35]],
    look: [[0.0, 3.75, 2.8], [0.0, 3.75, 1.4]],
    fov: 48, shake: 1.65, roll: 0.055, punchAt: 58.3, dashcamMode: "cabin",
  },
];

export function sampleShot(t: number): {
  pos: [number, number, number];
  look: [number, number, number];
  fov: number;
  roll: number;
  dashcamMode?: "rear" | "cabin";
} {
  const shot = SHOTS.find((s) => t >= s.start && t < s.end) ?? SHOTS[SHOTS.length - 1];
  const u = easeIO((t - shot.start) / Math.max(0.01, shot.end - shot.start));

  const sx = (Math.sin(t * 7.8) * 0.6 + Math.sin(t * 18.7) * 0.4) * 0.03 * shot.shake;
  const sy = (Math.cos(t * 6.5) * 0.6 + Math.sin(t * 14.1) * 0.4) * 0.024 * shot.shake;

  let punch = 1;
  if (shot.punchAt !== undefined && t >= shot.punchAt) {
    const dt = t - shot.punchAt;
    const k = clamp(dt / 0.12);
    const hold = clamp(1 - Math.max(0, dt - 0.85) / 0.35);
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
    dashcamMode: shot.dashcamMode,
  };
}

export function getBayuExpr(t: number): Expr {
  if (t < 8.9) return "bored";
  if (t < 16.5) return "squint";
  if (t < 28.6) return "uneasy";
  return "terrified";
}

export function getDimitriExpr(t: number): Expr {
  if (t < 16.5) return "neutral";
  if (t < 24.85) return "smile";
  if (t < 45.5) return "squint";
  if (t < 52.0) return "uneasy";
  return "terrified";
}

export function isCabinLightOn(frame: number): boolean {
  const t = frame / FPS;
  if (t < 57.4) return true;
  if (t < 57.9) return frame % 3 === 0; // single eerie flicker
  return false; // pitch dark cabin!
}

export function isGlitchBeat(t: number): boolean {
  const beats = [20.55, 28.65, 39.6, 48.15, 57.55];
  return beats.some((b) => t >= b && t < b + 0.14);
}
