// "In This Town, the GIANT Only Moves When the BELL Stops" - @ronsquarter
// VO = 68.05s. Timings are anchored on silence detection of the user's VO (pauses at 0.92, 2.94, 5.24 ...),
// phrases inside a block are spread by character count.
export const FPS = 30;
export const DURATION_SECONDS = 68.05;
export const TOTAL_FRAMES = Math.round(DURATION_SECONDS * FPS);

export type V3 = [number, number, number];
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeIO = (t: number) => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

// ---------------------------------------------------------------- captions
// *word* = yellow keyword, ^word = red danger word. Phrases in a block are spread by character count.
type Block = { s: number; e: number; p: string[] };
const BLOCKS: Block[] = [
  { s: 0.1, e: 0.92, p: ["Di kota *gue*,"] },
  { s: 1.24, e: 2.94, p: ["ada ^raksasa yang cuma bergerak..."] },
  { s: 3.28, e: 5.24, p: ["kalau *lonceng* menara berhenti berbunyi."] },
  { s: 5.88, e: 7.66, p: ["Setiap jam, *lonceng* itu berdentang."] },
  { s: 8.08, e: 9.04, p: ["Itu *aturan* kota kami."] },
  { s: 9.35, e: 11.47, p: ["Selama lonceng bunyi, raksasa itu *diam*."] },
  { s: 11.76, e: 16.84, p: ["Siang hari dia *membeku*,", "jadi bukit besar di ujung desa.", "Anak-anak main perosotan di punggungnya."] },
  { s: 17.2, e: 18.08, p: ["Tapi *malam* ini..."] },
  { s: 18.37, e: 19.7, p: ["lonceng tiba-tiba ^berhenti."] },
  { s: 20.03, e: 21.89, p: ["Gue keluar rumah, dan bukitnya..."] },
  { s: 22.17, e: 22.62, p: ["^hilang."] },
  { s: 22.94, e: 28.81, p: ["Yang ada cuma *jejak kaki* raksasa,", "sedalam kolam, menuju desa.", "Dan jejaknya... masih ^basah."] },
  {
    s: 29.12,
    e: 43.3,
    p: [
      "Gue *lari* ke menara.",
      "Tanah bergetar.",
      "Satu langkah... dua langkah.",
      "Gue manjat tangga, napas hampir habis.",
      "Di atas, tali lonceng ^putus!",
      "Tinggal *sepuluh detik* sebelum dia sampai!",
      "Gue pegang lonceng itu pakai dua tangan,",
      "dan gue *pukul* sekeras-kerasnya!",
    ],
  },
  { s: 43.61, e: 44.5, p: ["*DENTANG!*"] },
  {
    s: 44.6,
    e: 51.87,
    p: [
      "Langkahnya ^berhenti...",
      "tepat di depan menara.",
      "Wajahnya sebesar rumah, menatap gue lewat jendela.",
      "Lalu pelan-pelan...",
      "dia kembali *membeku*.",
    ],
  },
  { s: 52.23, e: 57.32, p: ["Gue turun, lega.", "Tapi kakek penjaga menara bilang...", "dia udah ^meninggal sepuluh tahun lalu."] },
  { s: 57.62, e: 59.3, p: ["Lalu *siapa*..."] },
  { s: 59.5, e: 62.0, p: ["yang bunyiin lonceng itu setiap jam?"] },
  { s: 62.29, e: 64.08, p: ["Coba *putar ulang* dari awal..."] },
  { s: 64.57, e: 66.4, p: ["bukit itu... ada yang ^berkedip."] },
];

export interface Cue {
  start: number;
  end: number;
  words: { text: string; color: "white" | "yellow" | "red" }[];
}

function buildCues(): Cue[] {
  const cues: Cue[] = [];
  for (const b of BLOCKS) {
    const total = b.p.reduce((a, s) => a + s.length, 0);
    let cursor = b.s;
    for (const phrase of b.p) {
      const dur = ((b.e - b.s) * phrase.length) / total;
      let inY = false;
      const marked = phrase.split(/\s+/).map((w) => {
        let col: "white" | "yellow" | "red" = "white";
        if (w.startsWith("^")) col = "red";
        if (w.startsWith("*")) inY = true;
        if (inY && col === "white") col = "yellow";
        if (w.lastIndexOf("*") > 0) inY = false;
        return { text: w.replace(/[\^*]/g, "").toUpperCase(), color: col };
      });      // chunk into 1-3 words, <= 17 chars
      const chunks: typeof marked[] = [];
      let cur: typeof marked = [];
      let len = 0;
      for (const w of marked) {
        if (cur.length && (cur.length >= 3 || len + w.text.length + 1 > 17)) {
          chunks.push(cur);
          cur = [];
          len = 0;
        }
        cur.push(w);
        len += w.text.length + 1;
      }
      if (cur.length) chunks.push(cur);
      const chars = chunks.map((c) => c.reduce((a, w) => a + w.text.length + 1, 0));
      const csum = chars.reduce((a, b2) => a + b2, 0);
      let t0 = cursor;
      chunks.forEach((c, i) => {
        const d = (dur * chars[i]) / csum;
        cues.push({ start: t0, end: t0 + d, words: c });
        t0 += d;
      });
      cursor += dur;
    }
  }
  // close tiny gaps inside a block so captions never flicker
  for (let i = 0; i < cues.length - 1; i++) {
    if (cues[i + 1].start - cues[i].end < 0.32) cues[i].end = cues[i + 1].start;
  }
  return cues;
}
export const CUES: Cue[] = buildCues();

// ---------------------------------------------------------------- time of day / events
export type Phase = "night" | "day" | "dawn";
export const phaseAt = (t: number): Phase => {
  if ((t >= 7.66 && t < 16.9) || t >= 64.4) return "day";
  if (t >= 51.9) return "dawn";
  return "night";
};

/** bell strike times (s): the bell swings and rings here */
export const BELL_HITS = [0.0, 6.25, 7.25, 8.4, 9.9, 43.62, 58.4, 60.0, 61.5];
export const bellAngle = (t: number) => {
  let a = 0;
  for (const h of BELL_HITS) {
    const dt = t - h;
    if (dt >= 0 && dt < 3.2) a += Math.sin(dt * 7.0) * Math.exp(-dt * 1.15) * (h === 43.62 ? 0.7 : 0.45);
  }
  return a;
};

/** giant walking: x position along the street (faces -x). appears after 24s, arrives at tower x=9 by 44.5s */
export const GIANT_WALK_START = 24.0;
export const GIANT_ARRIVE = 44.4;
export const giantX = (t: number) => lerp(78, 9.2, easeIO(clamp((t - GIANT_WALK_START) / (GIANT_ARRIVE - GIANT_WALK_START))) * 0.35 + clamp((t - GIANT_WALK_START) / (GIANT_ARRIVE - GIANT_WALK_START)) * 0.65);
/** stone-freeze amount 0..1 (51.0-52.0) */
export const freezeK = (t: number) => easeIO(clamp((t - 50.7) / 1.3));

// ---------------------------------------------------------------- camera
export interface CamShot {
  id: string;
  start: number;
  end: number;
  pos: [V3, V3];
  look: [V3, V3];
  fov: number;
  roll?: number;
  punchAt?: number;
  punchDepth?: number;
  shake?: number;
}

const S = (id: string, start: number, end: number, p0: V3, p1: V3, l0: V3, l1: V3, fov = 50, extra: Partial<CamShot> = {}): CamShot => ({
  id,
  start,
  end,
  pos: [p0, p1],
  look: [l0, l1],
  fov,
  ...extra,
});

export const SHOTS: CamShot[] = [
  // HOOK: face of the giant, mouth open, hero tiny in front
  S("01_hook_face", 0, 2.94, [3.4, 3.2, 5.2], [6.4, 6.4, 2.4], [10.9, 10.8, 0], [10.9, 11.0, 0], 52, { shake: 0.9, roll: -0.03, punchAt: 0.05, punchDepth: 6 }),
  S("02_hook_wide", 2.94, 5.24, [-4.0, 0.9, 11.0], [-0.5, 1.5, 9.0], [10.5, 9.0, 0], [10.5, 12.5, 0], 58, { shake: 0.5, roll: 0.03 }),
  S("03_tower_lowangle", 5.24, 7.66, [8.5, 0.5, 6.5], [6.0, 1.0, 5.0], [0, 8.8, 0], [0, 11.2, 0], 56, { shake: 0.5, roll: 0.025, punchAt: 6.2, punchDepth: 4 }),
  // DAY
  S("04_day_tower", 7.66, 11.47, [9.0, 1.4, 7.5], [5.2, 2.2, 5.0], [0, 8.5, 0], [0, 11.0, 0], 54, { shake: 0.3, roll: -0.015, punchAt: 8.4, punchDepth: 4 }),
  S("05_day_street_hill", 11.47, 14.2, [-2.0, 1.8, 3.2], [8.0, 2.6, 2.6], [70, 7, 0], [70, 8, 0], 52, { shake: 0.25 }),
  S("06_day_hill_kids", 14.2, 16.9, [35.0, 5.5, 11.0], [42.0, 6.8, 7.5], [60, 7.5, 2], [60, 8.2, 1], 50, { shake: 0.3, roll: 0.02 }),
  // NIGHT: bell silent
  S("07_night_silent_bell", 16.9, 19.7, [2.4, 0.5, 6.8], [1.6, 0.9, 5.6], [0, 7.5, 0], [0, 11.0, 0], 54, { shake: 0.45, roll: -0.04, punchAt: 17.3, punchDepth: 5 }),
  S("08_night_hero_turns", 19.7, 22.94, [2.4, 1.55, 2.3], [3.6, 1.62, 1.85], [60, 3.5, 0], [65, 1.5, 0], 54, { shake: 0.4, roll: 0.02 }),
  S("09_footprint_low", 22.94, 26.98, [11.4, 0.55, 3.6], [13.2, 0.4, 2.2], [16.2, -0.1, -1.5], [16.4, -0.2, -1.6], 48, { shake: 0.45, roll: -0.05 }),
  S("10_hero_touches_wet", 26.98, 29.12, [13.5, 1.4, 3.6], [14.3, 1.1, 2.7], [14.9, 0.7, 0.5], [15.0, 0.5, 0.3], 46, { shake: 0.5, roll: 0.04, punchAt: 27.6, punchDepth: 5 }),
  // RUN / CHASE
  S("11_run_tracking", 29.12, 32.77, [5.5, 1.1, 3.4], [-1.2, 1.2, 3.2], [9.5, 0.9, 0.2], [2.6, 0.9, 0.2], 54, { shake: 0.9, roll: -0.06 }),
  S("12_giant_walks_low", 32.77, 36.0, [13.5, 0.7, 3.5], [14.5, 1.3, 3.5], [40.0, 12.0, 0], [42.0, 13.0, 0], 56, { shake: 1.25, roll: 0.05, punchAt: 33.2, punchDepth: 7 }),
  S("13_stairs_climb", 36.0, 39.0, [0.2, 0.6, 0.4], [-0.1, 6.0, 0.3], [1.0, 3.0, 0.2], [0.4, 9.2, -0.2], 60, { shake: 0.9, roll: 0.12 }),
  S("14_rope_snapped", 39.0, 41.5, [1.15, 10.65, 2.15], [0.95, 10.55, 1.65], [0.1, 10.65, 0.55], [0.1, 10.45, 0.55], 44, { shake: 0.8, roll: -0.05, punchAt: 39.2, punchDepth: 6 }),
  S("15_giant_foot_outside", 41.5, 43.61, [6.0, 0.5, 6.0], [7.5, 0.7, 5.0], [14.0, 5.0, 0], [13.0, 8.0, 0], 58, { shake: 1.6, roll: 0.07, punchAt: 41.6, punchDepth: 8 }),
  S("16_bell_strike", 43.61, 44.6, [0.0, 10.6, 3.2], [0.1, 10.9, 2.2], [0.0, 11.0, 0.0], [0.0, 11.2, 0.0], 48, { shake: 1.9, roll: 0.0, punchAt: 43.63, punchDepth: 10 }),
  S("17_giant_stops_tilt_up", 44.6, 47.0, [2.0, 0.4, 7.0], [3.0, 0.8, 7.5], [9.0, 0.6, 0.0], [9.0, 16.0, 0.0], 62, { shake: 1.1, roll: -0.03 }),
  S("18_giant_in_window", 47.0, 49.74, [-1.1, 10.95, 1.1], [0.2, 11.15, 0.75], [6.5, 11.4, 0.0], [6.5, 11.4, 0.0], 52, { shake: 0.9, roll: 0.025, punchAt: 47.2, punchDepth: 6 }),
  S("19_giant_eye_extreme", 49.74, 50.9, [1.4, 11.35, 0.55], [2.4, 11.42, 0.48], [6.2, 11.4, 0.45], [6.2, 11.42, 0.45], 36, { shake: 1.0, roll: -0.03 }),
  S("20_giant_freezes", 50.9, 52.23, [-6.0, 5.0, 11.0], [-3.0, 5.5, 9.0], [8.0, 11.0, 0], [8.0, 11.5, 0], 56, { shake: 0.4, roll: 0.02 }),
  S("21_hero_relieved", 52.23, 55.15, [5.6, 1.1, 5.4], [4.6, 1.3, 4.6], [2.4, 1.0, 2.5], [2.3, 1.15, 2.4], 46, { shake: 0.3, roll: -0.02 }),
  S("22_grandpa_photo", 55.15, 57.5, [3.4, 1.55, 3.9], [2.5, 1.55, 2.9], [1.0, 1.55, 1.6], [0.96, 1.55, 1.6], 38, { shake: 0.25 }),
  S("23_bell_hand_lowangle", 57.5, 60.0, [0.0, 3.4, 8.5], [0.0, 8.5, 4.7], [0.0, 11.0, 0.0], [0.0, 11.4, -0.1], 50, { shake: 0.35, roll: 0.02 }),
  S("24_hand_on_bell", 60.0, 62.29, [0.0, 10.4, 3.4], [0.0, 10.9, 2.1], [0.0, 11.3, -0.3], [0.0, 11.5, -0.4], 42, { shake: 0.5, roll: -0.03, punchAt: 61.4, punchDepth: 6 }),
  S("25_hero_face_rewind", 62.29, 64.57, [2.7, 1.45, 4.8], [2.55, 1.5, 4.1], [2.3, 1.45, 2.4], [2.3, 1.45, 2.4], 34, { shake: 0.6, roll: 0.03 }),
  S("26_day_hill_eyes", 64.57, 66.2, [31.0, 7.6, 5.8], [38.0, 8.2, 4.0], [48.3, 8.3, 0], [48.3, 8.3, 0], 42, { shake: 0.25 }),
  S("27_eye_opens", 66.2, 68.05, [40.8, 8.35, 3.6], [42.6, 8.38, 2.95], [48.3, 8.3, 2.65], [48.3, 8.3, 2.65], 32, { shake: 0.15, punchAt: 66.9, punchDepth: 3 }),
];

export function sampleCamera(t: number) {
  const shot = SHOTS.find((s) => t >= s.start && t < s.end) ?? SHOTS[SHOTS.length - 1];
  const u = easeIO(clamp((t - shot.start) / Math.max(0.001, shot.end - shot.start)));
  const pos = lerp3(shot.pos[0], shot.pos[1], u);
  const look = lerp3(shot.look[0], shot.look[1], u);
  let fov = shot.fov;
  if (shot.punchAt !== undefined) {
    const dt = t - shot.punchAt;
    if (dt >= 0 && dt < 0.5) fov -= Math.sin((dt / 0.5) * Math.PI) * (shot.punchDepth ?? 6);
  }
  const q = quakeAt(t);
  const sh = ((shot.shake ?? 0.3) + q * 1.4) * 0.03;
  const violent = (shot.shake ?? 0) >= 1.4 || q > 0.6;
  const fx = violent ? 31 : 7.4;
  const fy = violent ? 27 : 6.1;
  pos[0] += Math.sin(t * fx) * sh;
  pos[1] += Math.cos(t * fy) * sh * 0.8;
  return { pos, look, fov, roll: shot.roll ?? 0, id: shot.id };
}

/** ground quake from giant footsteps (29 - 51s), strongest on each step */
export const STEP_PERIOD = 1.55;
export function quakeAt(t: number) {
  if (t < 29 || t > 51) return 0;
  const near = clamp((t - 29) / 14);
  const ph = ((t - 29) % STEP_PERIOD) / STEP_PERIOD;
  const hit = Math.exp(-ph * 7);
  return (0.25 + near * 0.75) * hit;
}
export const stepTimes: number[] = (() => {
  const a: number[] = [];
  for (let t = 29; t < 44.4; t += STEP_PERIOD) a.push(+t.toFixed(2));
  return a;
})();


