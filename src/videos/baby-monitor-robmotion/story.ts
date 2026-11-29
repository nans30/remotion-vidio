import type { Expr } from "../../robmotion-engine/face";

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeIO = (t: number) => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const DURATION_SECONDS = 107;
export const TOTAL_FRAMES = DURATION_SECONDS * FPS; // 3210 frames

export type SubtitleKind = "narrator" | "arya" | "laras" | "baby" | "ghost";

export interface SubtitleCue {
  id: string;
  startFrame: number;
  endFrame: number;
  text: string;
  kind: SubtitleKind;
  speaker?: string;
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
  monitorMode?: boolean;
}

// 100% synced to vo-clean.mp3 (spoken speaker labels removed, exact original timestamps kept!)
export const SUBTITLES: SubtitleCue[] = [
  { id: "s1a", startFrame: 6,    endFrame: 65,   text: "Jam 03.12...", kind: "narrator" },
  { id: "s1b", startFrame: 68,   endFrame: 185,  text: "Arya kebangun gara-gara suara dari baby monitor.", kind: "narrator" },
  { id: "s1c", startFrame: 190,  endFrame: 355,  text: "Ada yang nyanyi lagu nina bobo... suara perempuan.", kind: "narrator" },

  { id: "s2a", startFrame: 365,  endFrame: 525,  text: "Laras tidur di sebelahnya. Napasnya teratur.", kind: "narrator" },
  { id: "s2b", startFrame: 548,  endFrame: 632,  text: "\"Yang... kamu tadi ke kamar Bima?\"", kind: "arya", speaker: "ARYA" },
  { id: "s2c", startFrame: 654,  endFrame: 750,  text: "\"Enggak, Mas... tidur aja.\"", kind: "laras", speaker: "LARAS" },

  { id: "s3a", startFrame: 756,  endFrame: 950,  text: "Di kamar bayi yang remang, ada sosok perempuan di samping boks Bima.", kind: "narrator" },
  { id: "s3b", startFrame: 955,  endFrame: 1085, text: "Membungkuk... rambutnya panjang menjuntai ke wajah bayi.", kind: "ghost" },
  { id: "s3c", startFrame: 1102, endFrame: 1205, text: "\"Anjir! Yang, bangun! Ada orang di kamar Bima!\"", kind: "arya", speaker: "ARYA" },

  { id: "s4a", startFrame: 1215, endFrame: 1370, text: "Laras nggak gerak. Di layar, sosok itu pelan-pelan nengok ke kamera...", kind: "narrator" },
  { id: "s4b", startFrame: 1375, endFrame: 1475, text: "Cuma senyum yang kelewat lebar.", kind: "ghost" },
  { id: "s4c", startFrame: 1480, endFrame: 1585, text: "Dia ngangkat tangan... terus melambai ke arah Arya.", kind: "ghost" },
  { id: "s4d", startFrame: 1590, endFrame: 1840, text: "Nyanyian berhenti. Dari speaker terdengar suara bayi...", kind: "narrator" },
  { id: "s4e", startFrame: 1862, endFrame: 1938, text: "\"Ibu udah pulang.\"", kind: "baby", speaker: "BIMA" },

  { id: "s5a", startFrame: 1945, endFrame: 2180, text: "Arya kaku. Napas di sebelahnya udah berhenti dari tadi...", kind: "narrator" },
  { id: "s5b", startFrame: 2185, endFrame: 2410, text: "Suara Laras berbisik tepat di telinganya, dingin dan datar.", kind: "narrator" },
  { id: "s5c", startFrame: 2438, endFrame: 2582, text: "\"Mas... kamu tau nggak, aku daritadi nggak pernah tidur di sini.\"", kind: "ghost", speaker: "LARAS" },
  { id: "s5d", startFrame: 2588, endFrame: 2755, text: "Selimut di sebelahnya kosong... cekungannya masih hangat.", kind: "narrator" },

  { id: "s6a", startFrame: 2765, endFrame: 2920, text: "Di layar monitor, kamar bayi kosong. Boksnya kosong.", kind: "ghost" },
  { id: "s6b", startFrame: 2925, endFrame: 3165, text: "Dari balik pintu, nyanyian itu terdengar lagi... makin deket.", kind: "ghost" },
];

// Hard-cut RobMotion camera plan:
// Bedroom set centered at x = 0 (Arya sits at x = -2.2, z = 0; Laras lies at x = +2.4, z = 0; Nightstand at x = -5.6, z = 0.6; Door at x = 0, z = +11)
// Nursery set centered at x = 40 (Crib at x = 40, z = 0; Apparition behind crib at x = 40, z = -2.2)
export const SHOTS: ShotSpec[] = [
  // 01: Hook — Nightstand clock 03:12 & glowing green baby monitor (0.0 - 5.2s)
  {
    id: "01_clock_monitor",
    start: 0.0, end: 5.2,
    pos: [[-6.8, 3.6, 5.2], [-5.8, 3.3, 3.4]],
    look: [[-5.6, 2.75, 0.5], [-5.6, 2.75, 0.5]],
    fov: 42, shake: 0.65,
  },
  // 02: Arya waking up groggy on left side of bed, looking toward monitor (5.2 - 12.1s)
  {
    id: "02_arya_wake",
    start: 5.2, end: 12.1,
    pos: [[-3.4, 4.3, 4.5], [-2.5, 4.2, 3.8]],
    look: [[-2.2, 4.05, 0.0], [-2.2, 4.05, 0.0]],
    fov: 42, shake: 0.75, roll: -0.02,
  },
  // 03: Two-shot — Laras sleeping peacefully beside Arya (12.1 - 17.5s)
  {
    id: "03_laras_sleep",
    start: 12.1, end: 17.5,
    pos: [[0.4, 5.8, 5.2], [1.2, 5.5, 4.2]],
    look: [[1.4, 3.1, -1.6], [2.2, 3.0, -1.7]],
    fov: 46, shake: 0.65,
  },
  // 04: Arya asking Laras ("Yang... kamu tadi ke kamar Bima?") (17.5 - 21.4s)
  {
    id: "04_arya_ask",
    start: 17.5, end: 21.4,
    pos: [[-1.0, 4.2, 4.1], [-1.3, 4.15, 3.6]],
    look: [[-2.2, 4.05, 0.0], [-2.2, 4.05, 0.0]],
    fov: 40, shake: 0.75,
  },
  // 05: Laras half-asleep reply ("Enggak, Mas... tidur aja.") (21.4 - 25.1s)
  {
    id: "05_laras_reply",
    start: 21.4, end: 25.1,
    pos: [[1.6, 5.4, 3.6], [2.0, 5.1, 3.0]],
    look: [[2.4, 3.0, -1.7], [2.4, 3.0, -1.7]],
    fov: 42, shake: 0.65,
  },
  // 06: HARD-CUT TO NURSERY MONITOR FEED! Dark figure hunched over Bima's crib (25.1 - 36.2s)
  {
    id: "06_monitor_hunched",
    start: 25.1, end: 36.2,
    pos: [[40.0, 5.4, 6.8], [40.0, 4.8, 5.1]],
    look: [[40.0, 2.9, -1.6], [40.0, 3.1, -1.8]],
    fov: 50, shake: 1.15, roll: -0.03, punchAt: 31.8, monitorMode: true,
  },
  // 07: Arya PANICS shaking motionless Laras — CLEAR shot of Arya's terrified face + hands shaking Laras! (36.2 - 40.5s)
  {
    id: "07_arya_panic",
    start: 36.2, end: 40.5,
    pos: [[-2.0, 5.15, 6.2], [-1.5, 4.95, 5.2]],
    look: [[-1.1, 4.3, -0.4], [-0.8, 4.2, -0.4]],
    fov: 52, shake: 1.75, roll: 0.05, punchAt: 36.8,
  },
  // 08: NURSERY MONITOR FEED — Figure slowly turns head 180° toward camera with WIDE HORROR SMILE! (40.5 - 49.0s)
  {
    id: "08_monitor_turn",
    start: 40.5, end: 49.0,
    pos: [[40.0, 4.6, 5.4], [40.0, 4.45, 3.6]],
    look: [[40.0, 3.95, -2.1], [40.0, 4.05, -2.1]],
    fov: 46, shake: 1.4, roll: -0.04, punchAt: 45.8, monitorMode: true,
  },
  // 09: NURSERY MONITOR FEED — Figure raises hand & WAVES at Arya! (49.0 - 55.0s)
  {
    id: "09_monitor_wave",
    start: 49.0, end: 55.0,
    pos: [[40.0, 4.5, 5.2], [40.0, 4.4, 4.4]],
    look: [[40.0, 3.85, -2.1], [40.0, 3.85, -2.1]],
    fov: 48, shake: 1.5, roll: 0.04, punchAt: 49.4, monitorMode: true,
  },
  // 10: NURSERY MONITOR FEED — Slow dread zoom onto Bima's crib ("Ibu udah pulang.") (55.0 - 64.6s)
  {
    id: "10_monitor_bima",
    start: 55.0, end: 64.6,
    pos: [[40.0, 4.7, 5.0], [40.0, 4.2, 3.1]],
    look: [[40.0, 2.35, -0.3], [40.0, 2.25, -0.3]],
    fov: 46, shake: 1.35, roll: -0.045, punchAt: 62.1, monitorMode: true,
  },
  // 11: Arya FROZEN in cold dread ("Arya kaku... napas di sebelahnya udah berhenti...") (64.6 - 72.5s)
  {
    id: "11_arya_frozen",
    start: 64.6, end: 72.5,
    pos: [[-2.0, 4.25, 4.3], [-2.1, 4.2, 3.3]],
    look: [[-2.2, 4.05, 0.0], [-2.2, 4.05, 0.0]],
    fov: 40, shake: 1.3, roll: 0.035,
  },
  // 12: NIGHTMARE WHISPER — Pale hollow-eyed Laras apparition leans right behind Arya's ear! (72.5 - 86.0s)
  {
    id: "12_whisper_ear",
    start: 72.5, end: 86.0,
    pos: [[-1.1, 4.2, 4.2], [-1.3, 4.18, 3.25]],
    look: [[-1.55, 4.1, -0.3], [-1.55, 4.1, -0.3]],
    fov: 42, shake: 1.65, roll: 0.055, punchAt: 81.3,
  },
  // 13: EMPTY BED — Arya turns to right side of bed: COMPLETELY EMPTY with warm hollow dent! (86.0 - 92.0s)
  {
    id: "13_empty_bed",
    start: 86.0, end: 92.0,
    pos: [[0.4, 4.9, 5.2], [1.4, 4.5, 4.0]],
    look: [[2.4, 2.35, 0.0], [2.4, 2.2, 0.0]],
    fov: 46, shake: 1.35, roll: -0.035, punchAt: 86.3,
  },
  // 14: NURSERY MONITOR FEED — COMPLETELY EMPTY CRIB! (92.0 - 97.5s)
  {
    id: "14_empty_crib",
    start: 92.0, end: 97.5,
    pos: [[40.0, 5.2, 6.2], [40.0, 4.6, 4.5]],
    look: [[40.0, 2.4, -0.4], [40.0, 2.3, -0.4]],
    fov: 48, shake: 1.25, roll: -0.025, punchAt: 92.3, monitorMode: true,
  },
  // 15: CLIMAX — Bedroom door slowly creaks open; pale wide-smiling apparition steps closer in the dark! (97.5 - 107.5s)
  {
    id: "15_door_climax",
    start: 97.5, end: 107.5,
    pos: [[0.0, 3.8, 1.8], [0.0, 3.7, 4.8]],
    look: [[0.0, 3.6, 11.2], [0.0, 3.65, 10.6]],
    fov: 48, shake: 1.75, roll: -0.05, punchAt: 101.2,
  },
];

export function sampleShot(t: number): {
  pos: [number, number, number];
  look: [number, number, number];
  fov: number;
  roll: number;
  monitorMode: boolean;
} {
  const shot = SHOTS.find((s) => t >= s.start && t < s.end) ?? SHOTS[SHOTS.length - 1];
  const u = easeIO((t - shot.start) / Math.max(0.01, shot.end - shot.start));

  const sx = (Math.sin(t * 7.6) * 0.6 + Math.sin(t * 18.2) * 0.4) * 0.028 * shot.shake;
  const sy = (Math.cos(t * 6.4) * 0.6 + Math.sin(t * 13.8) * 0.4) * 0.022 * shot.shake;

  let punch = 1;
  if (shot.punchAt !== undefined && t >= shot.punchAt) {
    const dt = t - shot.punchAt;
    const k = clamp(dt / 0.14);
    const hold = clamp(1 - Math.max(0, dt - 0.9) / 0.4);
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
    monitorMode: Boolean(shot.monitorMode),
  };
}

export function getAryaExpr(t: number): Expr {
  if (t < 12.0) return "bored";
  if (t < 25.0) return "squint";
  if (t < 36.2) return "uneasy";
  return "terrified";
}
