export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const DURATION_SECONDS = 77.3;
export const TOTAL_FRAMES = Math.round(DURATION_SECONDS * FPS); // 2319 frames (1m 17.3s)

export type SubColor = "white" | "yellow" | "red";

export interface SubtitleCue {
  start: number;
  end: number;
  line1: string;
  line2?: string;
  color: SubColor;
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
  punchDepth?: number;
  shake?: number;
}

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeIO = (t: number) => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};

// Exact synced 2-line captions (Track A1: 0-58.40s | Track B SCP: 58.60-64.91s | Track A2 tight CTA: 65.07-77.99s)
export const SUBTITLES: SubtitleCue[] = [
  // Hook (0.00 - 6.80s)
  { start: 0.05, end: 2.65, line1: "Kalau jam 3 pagi", line2: "bantal lo jatuh ke lantai...", color: "yellow" },
  { start: 2.70, end: 5.05, line1: "jangan pernah nengok", line2: "ke kolong kasur,", color: "yellow" },
  { start: 5.10, end: 6.95, line1: "apalagi langsung lo raba", line2: "pakai tangan.", color: "red" },

  // Setup (7.65 - 20.00s)
  { start: 7.65, end: 11.40, line1: "Malam itu jam 3 lewat 12,", line2: "kamar kos gue gelap total.", color: "white" },
  { start: 11.45, end: 14.55, line1: "Cuma ada sinar tipis", line2: "dari celah gorden.", color: "white" },
  { start: 14.95, end: 17.05, line1: "Tiba-tiba gue kebangun...", color: "white" },
  { start: 17.10, end: 19.75, line1: "bantal cadangan di sebelah", line2: "jatuh pelan ke lantai.", color: "yellow" },

  // Reaching under bed (20.20 - 38.00s)
  { start: 20.20, end: 23.10, line1: "Karena masih ngantuk dan", line2: "malas nyalain lampu,", color: "white" },
  { start: 23.15, end: 26.35, line1: "tangan gue refleks menjulur", line2: "buat meraba lantai.", color: "white" },
  { start: 26.75, end: 29.85, line1: "Awalnya kosong, tapi pas jari", line2: "masuk agak ke kolong...", color: "white" },
  { start: 29.90, end: 32.30, line1: "gue nyentuh ujung bantalnya.", color: "yellow" },
  { start: 32.65, end: 35.80, line1: "Anehnya, sarung bantal itu", line2: "dingin banget & sedikit basah,", color: "yellow" },
  { start: 35.85, end: 38.20, line1: "padahal kamar gue kering.", color: "white" },

  // Escalation: Nail scraping & cold hand pushing pillow up (38.50 - 58.40s)
  { start: 38.50, end: 42.10, line1: "Pas mau ditarik, terdengar", line2: "seretan pelan dari bawah...", color: "yellow" },
  { start: 42.15, end: 44.85, line1: "kayak kuku panjang", line2: "menggaruk lantai!", color: "red" },
  { start: 45.10, end: 48.05, line1: "Detik itu juga, bantalnya", line2: "bukan gue yang tarik,", color: "white" },
  { start: 48.10, end: 51.25, line1: "ada tangan dingin ikut dorong", line2: "bantalnya naik ke atas!", color: "red" },
  { start: 51.50, end: 54.45, line1: "Gue langsung narik tangan,", line2: "badan kaku nggak bisa gerak.", color: "white" },
  { start: 54.50, end: 58.35, line1: "Dari kegelapan kolong kasur,", line2: "muncul suara bisikan pelan...", color: "red" },

  // Track B — TERRIFYING DEMONIC SCP WHISPER (58.56 - 64.87s)
  { start: 58.56, end: 61.00, line1: "\"Bantal lo udah", line2: "gue ambilin...\"", color: "red" },
  { start: 61.10, end: 64.85, line1: "\"...tapi yang dari tadi tidur", line2: "di sebelah lo itu siapa?\"", color: "red" },

  // Track A2 — Fast Twist, Rewatch Hook & Snappy CTA (64.99 - 77.15s)
  { start: 64.99, end: 67.80, line1: "Kasur di sebelah kiri gue", line2: "kerasa makin berat...", color: "red" },
  { start: 67.85, end: 70.35, line1: "kayak ada yang barusan miring", line2: "menghadap ke muka gue!", color: "red" },
  { start: 70.45, end: 73.75, line1: "Coba putar ulang dari awal...", line2: "bayangannya ada dari detik berapa?", color: "yellow" },
  { start: 73.80, end: 77.15, line1: "SUBSCRIBE RONSQUARTER", line2: "sebelum tidur malam ini!", color: "yellow" },
];

// 17 Fast-Paced Hard-Cut Horror Shots (NO long static shots! Every 2.5 - 4s changes angle/distance!)
export const SHOTS: CamShot[] = [
  // 1. Hook (0 - 7.0s): Wide dark bedroom showing Hero LYING ASLEEP on bed + hidden shadow clue appearing at 00:03 on left!
  {
    id: "01_hook_sleeping_clue",
    start: 0.0,
    end: 7.0,
    pos: [[2.55, 1.55, 2.75], [2.15, 1.48, 2.25]],
    look: [[-0.12, 1.02, -0.35], [-0.22, 1.04, -0.40]],
    fov: 54,
    roll: -0.012,
    shake: 0.24,
  },
  // 2. Setup 03:12 clock + window curtain sliver + sleeping Hero (7.0 - 14.8s)
  {
    id: "02_clock_0312_window",
    start: 7.0,
    end: 14.8,
    pos: [[2.20, 1.38, 1.75], [1.65, 1.32, 1.05]],
    look: [[-0.18, 1.02, -0.82], [-0.35, 1.00, -0.78]],
    fov: 50,
    roll: 0.012,
    shake: 0.2,
  },
  // 3a. JOLT WAKE UP (14.8 - 17.6s): Hero sits up startled looking toward falling pillow!
  {
    id: "03a_jolt_wakeup",
    start: 14.8,
    end: 17.6,
    pos: [[2.42, 2.02, 2.05], [2.12, 1.92, 1.75]],
    look: [[0.25, 1.78, -0.18], [0.32, 1.65, -0.10]],
    fov: 52,
    roll: -0.022,
    punchAt: 15.2,
    punchDepth: 7.5,
    shake: 0.55,
  },
  // 3b. PILLOW LANDS ON DARK FLOOR (17.6 - 20.1s)
  {
    id: "03b_pillow_lands",
    start: 17.6,
    end: 20.1,
    pos: [[2.05, 0.92, 1.48], [1.85, 0.72, 1.25]],
    look: [[0.85, 0.24, 0.14], [0.85, 0.20, 0.14]],
    fov: 50,
    roll: 0.018,
    punchAt: 17.7,
    shake: 0.4,
  },

  // === 10 RAPID HARD-CUTS (00:20 - 00:45: EVERY 2.4 - 3.0 SECONDS, ZERO LONG STATIC SHOTS!) ===
  // 4a. Hero drowsily looks down over bed edge (20.1 - 23.0s)
  {
    id: "04a_hero_looks_edge",
    start: 20.1,
    end: 23.0,
    pos: [[2.08, 2.02, 1.55], [1.88, 1.94, 1.32]],
    look: [[0.28, 1.78, -0.18], [0.38, 1.62, -0.08]],
    fov: 50,
    roll: -0.014,
    shake: 0.25,
  },
  // 4b. Close-up arm reaching down off bed rim (23.0 - 25.6s)
  {
    id: "04b_arm_reaches_down",
    start: 23.0,
    end: 25.6,
    pos: [[2.15, 1.18, 1.32], [1.92, 0.92, 1.12]],
    look: [[0.65, 0.72, 0.02], [0.74, 0.45, 0.08]],
    fov: 48,
    roll: 0.02,
    shake: 0.3,
  },
  // 4c. Low-angle contrast: Hand entering dark under-bed shadow (25.6 - 28.2s)
  {
    id: "04c_hand_enters_dark",
    start: 25.6,
    end: 28.2,
    pos: [[1.95, 0.48, 1.38], [1.72, 0.42, 1.12]],
    look: [[0.68, 0.30, 0.08], [0.74, 0.24, 0.12]],
    fov: 48,
    roll: -0.022,
    shake: 0.38,
  },
  // 5a. Close-up: Fingers touch cold damp pillow edge (28.2 - 30.8s)
  {
    id: "05a_fingers_touch_pillow",
    start: 28.2,
    end: 30.8,
    pos: [[1.62, 0.36, 0.98], [1.46, 0.34, 0.80]],
    look: [[0.84, 0.18, 0.14], [0.84, 0.18, 0.14]],
    fov: 46,
    roll: 0.022,
    punchAt: 29.8,
    shake: 0.42,
  },
  // 5b. CUT-BACK TO HERO'S FACE: Suspicious/wary expression! (30.8 - 33.4s)
  {
    id: "05b_hero_suspicious_face",
    start: 30.8,
    end: 33.4,
    pos: [[2.15, 2.15, 1.35], [1.92, 2.08, 1.12]],
    look: [[0.48, 1.98, -0.16], [0.48, 1.96, -0.16]],
    fov: 48,
    roll: -0.022,
    punchAt: 32.6,
    shake: 0.48,
  },
  // 5c. Contrast shot: Damp pillow beside deep black under-bed void (33.4 - 35.8s)
  {
    id: "05c_damp_pillow_contrast",
    start: 33.4,
    end: 35.8,
    pos: [[1.75, 0.55, 1.15], [1.55, 0.45, 0.92]],
    look: [[0.72, 0.22, 0.05], [0.68, 0.24, -0.05]],
    fov: 48,
    roll: 0.024,
    shake: 0.45,
  },
  // 5d. HARD-CUT TO DARK UNDER-BED VOID: Faint eerie light + pair of white eyes glinting! (35.8 - 38.5s)
  {
    id: "05d_glint_under_bed_eyes",
    start: 35.8,
    end: 38.5,
    pos: [[1.85, 0.34, 0.85], [1.55, 0.32, 0.55]],
    look: [[0.62, 0.28, -0.18], [0.62, 0.28, -0.18]],
    fov: 48,
    roll: 0.028,
    punchAt: 36.2,
    shake: 0.65,
  },
  // 6a. Low-angle horror cut: Pale clawed SCP fingers scraping ceramic floor! (38.5 - 41.6s)
  {
    id: "06a_scp_claws_scrape",
    start: 38.5,
    end: 41.6,
    pos: [[1.82, 0.34, 1.18], [1.55, 0.30, 0.85]],
    look: [[0.48, 0.16, 0.08], [0.62, 0.18, 0.12]],
    fov: 48,
    roll: -0.035,
    punchAt: 39.2,
    shake: 0.95,
  },
  // 6b. HARD-CUT TO HERO PANIC FACE hearing the nails! (41.6 - 45.0s)
  {
    id: "06b_hero_panic_cut",
    start: 41.6,
    end: 45.0,
    pos: [[1.82, 2.04, 1.32], [1.58, 1.98, 1.08]],
    look: [[0.32, 1.88, -0.20], [0.32, 1.88, -0.20]],
    fov: 46,
    roll: 0.038,
    punchAt: 42.1,
    punchDepth: 8.5,
    shake: 1.05,
  },

  // 7. Pillow PUSHED UP by cold pale SCP hand from under bed! (45.0 - 51.4s)
  {
    id: "07_pillow_pushed_up",
    start: 45.0,
    end: 51.4,
    pos: [[2.10, 0.80, 1.48], [1.85, 1.04, 1.18]],
    look: [[0.68, 0.56, 0.10], [0.64, 0.80, 0.08]],
    fov: 50,
    roll: -0.032,
    punchAt: 48.2,
    punchDepth: 8.5,
    shake: 1.15,
  },
  // 8. Hero pulls hand back, frozen in absolute terror (51.4 - 58.55s)
  {
    id: "08_hero_frozen_terror",
    start: 51.4,
    end: 58.55,
    pos: [[1.95, 2.02, 1.55], [1.65, 1.96, 1.18]],
    look: [[0.22, 1.88, -0.24], [0.22, 1.86, -0.24]],
    fov: 48,
    roll: 0.025,
    shake: 0.72,
  },

  // === HIGH-IMPACT JUMPSCARE & TWIST (00:58.55 - 01:11.0: Violent micro-shake + rapid punch-in + stark contrast!) ===
  // 9. TRACK B JUMPSCARE (58.55 - 65.0s): SCP-096 head snaps out from under the dark bed rim!
  {
    id: "09_scp_under_bed_whisper",
    start: 58.55,
    end: 65.0,
    pos: [[1.95, 0.44, 1.28], [1.38, 0.38, 0.72]],
    look: [[0.62, 0.30, 0.06], [0.74, 0.32, 0.06]],
    fov: 50,
    roll: -0.05,
    punchAt: 58.7,
    punchDepth: 11.5,
    shake: 1.85,
  },
  // 10a. BED GETS HEAVY ON LEFT (64.95 - 67.8s): Medium shot watching dark SCP #2 rise beside frozen Hero!
  {
    id: "10a_bed_gets_heavy",
    start: 64.95,
    end: 67.8,
    pos: [[0.18, 1.72, 2.52], [-0.04, 1.68, 2.15]],
    look: [[-0.24, 1.52, -0.32], [-0.26, 1.56, -0.32]],
    fov: 54,
    roll: 0.025,
    punchAt: 65.1,
    punchDepth: 6.5,
    shake: 1.25,
  },
  // 10b. TWIST "MIRING MENGHADAP KE MUKA" (67.8 - 70.6s): Hard punch-in as SCP #2 leans IN at head-height right next to Hero's face!
  {
    id: "10b_twist_leans_to_face",
    start: 67.8,
    end: 70.6,
    pos: [[-0.08, 2.08, 1.95], [-0.14, 2.06, 1.55]],
    look: [[-0.14, 1.98, -0.16], [-0.14, 1.98, -0.16]],
    fov: 50,
    roll: -0.042,
    punchAt: 67.9,
    punchDepth: 10.5,
    shake: 1.85,
  },
  // 11. Snappy Rewatch Hook & Bold CTA Badge (70.6 - 77.4s)
  {
    id: "11_rewatch_cta_outro",
    start: 70.6,
    end: 77.4,
    pos: [[-0.12, 2.02, 1.95], [0.55, 2.06, 2.75]],
    look: [[-0.16, 1.92, -0.18], [-0.10, 1.72, -0.20]],
    fov: 54,
    roll: -0.018,
    punchAt: 73.8,
    punchDepth: 6.5,
    shake: 0.4,
  },
];

export function sampleCamera(t: number) {
  const shot = SHOTS.find((s) => t >= s.start && t < s.end) ?? SHOTS[SHOTS.length - 1];
  const u = easeIO(clamp((t - shot.start) / Math.max(0.001, shot.end - shot.start)));
  const pos: [number, number, number] = [
    lerp(shot.pos[0][0], shot.pos[1][0], u),
    lerp(shot.pos[0][1], shot.pos[1][1], u),
    lerp(shot.pos[0][2], shot.pos[1][2], u),
  ];
  const look: [number, number, number] = [
    lerp(shot.look[0][0], shot.look[1][0], u),
    lerp(shot.look[0][1], shot.look[1][1], u),
    lerp(shot.look[0][2], shot.look[1][2], u),
  ];

  let fov = shot.fov;
  if (shot.punchAt !== undefined) {
    const dt = t - shot.punchAt;
    if (dt >= 0 && dt < 0.48) {
      fov -= Math.sin((dt / 0.48) * Math.PI) * (shot.punchDepth ?? 7.0);
    }
  }

  // High-frequency violent micro-shake during jumpscares (shake >= 1.5) vs smooth handheld otherwise!
  const isViolent = (shot.shake ?? 0) >= 1.4;
  const sh = (shot.shake ?? 0.25) * 0.032;
  const freqX = isViolent ? 34.0 : 7.8;
  const freqY = isViolent ? 29.0 : 6.3;
  pos[0] += Math.sin(t * freqX) * sh;
  pos[1] += Math.cos(t * freqY) * sh * 0.8;

  return { pos, look, fov, roll: shot.roll ?? 0, shotId: shot.id };
}
