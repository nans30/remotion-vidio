export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const DURATION_SECONDS = 99.5;
export const TOTAL_FRAMES = Math.round(DURATION_SECONDS * FPS); // 2985 frames (1m 39.5s)

export type KeyColor = "white" | "yellow" | "red" | "cyan" | "orange" | "green";

export interface WordCue {
  start: number;
  end: number;
  text: string;
  color?: KeyColor;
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

export interface BiomeState {
  sky: string;
  fog: string;
  sunColor: string;
  sunInt: number;
  ambColor: string;
  ambInt: number;
  isDesert: boolean;
  isSnow: boolean;
  isLake: boolean;
  isStopped: boolean;
}

export function getBiome(t: number): BiomeState {
  const isStopped = t >= 35.3 && t < 70.8;
  // Desert sky when Nofal hangs clothes (5.9 - 10.2s)
  if (t >= 5.9 && t < 10.2) {
    return {
      sky: "#f7c479",
      fog: "#f5cfa0",
      sunColor: "#fff1d0",
      sunInt: 1.8,
      ambColor: "#ffe4b5",
      ambInt: 0.95,
      isDesert: true,
      isSnow: false,
      isLake: false,
      isStopped,
    };
  }
  // Blizzard ice storm when Nofal's clothes freeze solid (10.2 - 13.0s)
  if (t >= 10.2 && t < 13.0) {
    return {
      sky: "#a8cde8",
      fog: "#c8e1f5",
      sunColor: "#e0f2fe",
      sunInt: 1.35,
      ambColor: "#bae6fd",
      ambInt: 0.9,
      isDesert: false,
      isSnow: true,
      isLake: false,
      isStopped,
    };
  }
  // Dark abyss cloud sea (13.0 - 25.2s)
  if (t >= 13.0 && t < 25.2) {
    return {
      sky: "#47607d",
      fog: "#3f5773",
      sunColor: "#cbd5e1",
      sunInt: 1.0,
      ambColor: "#94a3b8",
      ambInt: 0.72,
      isDesert: false,
      isSnow: false,
      isLake: false,
      isStopped,
    };
  }
  // Bright blue cloud lake for Satria fishing (25.2 - 35.3s)
  if (t >= 25.2 && t < 35.3) {
    return {
      sky: "#62b5f0",
      fog: "#8ecbf5",
      sunColor: "#fffbeb",
      sunInt: 1.75,
      ambColor: "#dbeafe",
      ambInt: 0.95,
      isDesert: false,
      isSnow: false,
      isLake: true,
      isStopped,
    };
  }
  // Dramatic stormy crisis when turtle stops & monsters invade (35.3 - 70.8s)
  if (t >= 35.3 && t < 70.8) {
    return {
      sky: "#6e7d91",
      fog: "#7a8899",
      sunColor: "#fed7aa",
      sunInt: 1.15,
      ambColor: "#cbd5e1",
      ambInt: 0.78,
      isDesert: false,
      isSnow: false,
      isLake: false,
      isStopped: true,
    };
  }
  // Golden-blue colossal sunset awe for Mother Turtle Scale Twist (77.0 - 99.5s)
  if (t >= 77.0) {
    return {
      sky: "#7aa7d9",
      fog: "#b5cbe3",
      sunColor: "#fde68a",
      sunInt: 1.65,
      ambColor: "#e2e8f0",
      ambInt: 0.92,
      isDesert: false,
      isSnow: false,
      isLake: false,
      isStopped: false,
    };
  }
  // Bright cheerful blue sky (Hook 0-5.9s & Victory Roar 70.8-77.0s)
  return {
    sky: "#73bdf2",
    fog: "#a8d8fa",
    sunColor: "#fffbeb",
    sunInt: 1.7,
    ambColor: "#e0f2fe",
    ambInt: 0.95,
    isDesert: false,
    isSnow: false,
    isLake: false,
    isStopped: false,
  };
}

interface PhraseSpec {
  start: number;
  end: number;
  chunks: Array<string | [string, KeyColor]>;
}

const PHRASES: PhraseSpec[] = [
  // s01_hook (0.00 - 5.80)
  {
    start: 0.05,
    end: 5.75,
    chunks: [
      "DI DUNIA INI,",
      "SELURUH",
      "MANUSIA",
      "TINGGAL DI ATAS",
      ["KURA-KURA", "yellow"],
      ["RAKSASA", "yellow"],
      "YANG LEBARNYA",
      ["RATUSAN KM!", "cyan"],
    ],
  },
  // s02_nofal (5.90 - 12.87)
  {
    start: 5.92,
    end: 9.65,
    chunks: [
      "BAHKAN",
      ["NOFAL", "yellow"],
      "PERNAH",
      "JEMUR BAJU",
      "DI LANGIT",
      ["GURUN PANAS,", "orange"],
    ],
  },
  {
    start: 9.68,
    end: 12.85,
    chunks: [
      "PAS MAU DIANGKAT",
      "MASUK",
      ["BADAI ES", "cyan"],
      "BAJUNYA",
      ["KERAS KAYAK PAPAN!", "cyan"],
    ],
  },
  // s03_rule_monster (13.03 - 25.08)
  {
    start: 13.05,
    end: 18.85,
    chunks: [
      "TAPI ADA",
      ["1 ATURAN", "red"],
      "MUTLAK",
      "SEJAK KECIL:",
      ["JANGAN PERNAH", "red"],
      ["MELOMPAT", "red"],
      "DARI TEMPURUNG!",
    ],
  },
  {
    start: 18.90,
    end: 25.05,
    chunks: [
      "KARENA DI DASAR",
      "AWAN SANA,",
      "HIDUP",
      ["RIBUAN MONSTER", "red"],
      ["BERMATA PUTIH", "yellow"],
      "PENGINCAR",
      "MANUSIA!",
    ],
  },
  // s04_satria (25.22 - 35.12)
  {
    start: 25.25,
    end: 29.85,
    chunks: [
      ["SATRIA", "yellow"],
      "BAHKAN HAMPIR",
      "DAPAT",
      ["IKAN AWAN", "cyan"],
      "LEBIH BESAR",
      "DARI RUMAHNYA!",
    ],
  },
  {
    start: 29.90,
    end: 35.10,
    chunks: [
      "SAYANGNYA,",
      ["SATRIA", "orange"],
      "MALAH",
      ["TERSERET JATUH", "red"],
      "MENEMBUS AWAN...",
      "NGGAK PERNAH",
      ["TERLIHAT LAGI.", "red"],
    ],
  },
  // s05_morning_strange (35.34 - 38.81)
  {
    start: 35.36,
    end: 38.78,
    chunks: [
      "SAMPAI SUATU PAGI,",
      "AKU TERBANGUN",
      "ADA SESUATU",
      ["YANG ANEH...", "yellow"],
    ],
  },
  // s06_turtle_stops (38.93 - 42.50)
  {
    start: 38.95,
    end: 42.48,
    chunks: [
      "PERTAMA KALI",
      "DALAM RIBUAN TAHUN,",
      ["KURA-KURA KAMI", "yellow"],
      ["BERHENTI!", "red"],
    ],
  },
  // s07_monsters_rise (42.68 - 48.07)
  {
    start: 42.70,
    end: 48.05,
    chunks: [
      ["MONSTER-MONSTER", "red"],
      "MULAI",
      ["BERMUNCULAN", "red"],
      "DARI BAWAH AWAN,",
      "PELINDUNG KAMI",
      ["TAK BERDAYA!", "orange"],
    ],
  },
  // s08_find_anchor (48.19 - 56.90)
  {
    start: 48.22,
    end: 51.80,
    chunks: [
      "AKU LARI",
      "KE UJUNG DEPAN",
      "MENCARI TAHU",
      "APA YANG TERJADI.",
    ],
  },
  {
    start: 51.85,
    end: 56.88,
    chunks: [
      "ADA",
      ["JANGKAR KAPAL", "orange"],
      ["RAKSASA", "orange"],
      "MELILIT ERAT",
      "DI KAKI DEPAN",
      "KURA-KURA KAMI!",
    ],
  },
  // s09_climax_trucks_roar (57.04 - 76.93)
  {
    start: 57.06,
    end: 61.75,
    chunks: [
      "KAMI KERAHKAN",
      ["PULUHAN TRUK", "yellow"],
      "DAN DEREK",
      "MENARIK RANTAI",
      "BERSAMA-SAMA!",
    ],
  },
  {
    start: 61.80,
    end: 66.05,
    chunks: [
      "DI BELAKANG,",
      ["MONSTER MEMANJAT", "red"],
      "DAN MENYERBU",
      ["RUMAH WARGA!", "red"],
    ],
  },
  {
    start: 66.10,
    end: 70.65,
    chunks: [
      "TEPAT SAAT",
      "HAMPIR KALAH,",
      ["RANTAI JANGKAR", "yellow"],
      ["PUTUS TERLEPAS!", "green"],
    ],
  },
  {
    start: 70.70,
    end: 76.90,
    chunks: [
      "KURA-KURA KAMI",
      ["MENGAUM", "cyan"],
      ["MENGGELEGAR!", "cyan"],
      "SEMUA MONSTER",
      ["JATUH KE AWAN!", "green"],
    ],
  },
  // s10_giant_island (77.19 - 82.51)
  {
    start: 77.22,
    end: 82.48,
    chunks: [
      "BEBERAPA HARI",
      "KEMUDIAN,",
      "KAMI MENUJU",
      ["PULAU KOLOSAL", "yellow"],
      "YANG BELUM",
      "PERNAH DILIHAT...",
    ],
  },
  // s11_mother_twist_cta (82.63 - 99.40)
  {
    start: 82.66,
    end: 88.20,
    chunks: [
      "TERNYATA ITU",
      ["BUKAN PULAU!", "red"],
      "MELAINKAN",
      ["KURA-KURA LAIN", "yellow"],
      ["RIBUAN KALI", "cyan"],
      ["LEBIH BESAR!", "cyan"],
    ],
  },
  {
    start: 88.25,
    end: 94.45,
    chunks: [
      "KAMI KIRA",
      "KURA-KURA DEWASA,",
      "PADAHAL CUMA",
      ["ANAK KURA-KURA", "yellow"],
      "YANG MENCARI",
      ["IBUNYA!", "green"],
    ],
  },
  {
    start: 94.55,
    end: 99.38,
    chunks: [
      "PENASARAN DUNIA",
      "GILA BERIKUTNYA?",
      "PASTIKAN SUDAH",
      ["SUBSCRIBE RONSQUARTER!", "yellow"],
    ],
  },
];

export const SUBTITLES: WordCue[] = PHRASES.flatMap((p) => {
  const step = (p.end - p.start) / p.chunks.length;
  return p.chunks.map((c, idx) => {
    const text = Array.isArray(c) ? c[0] : c;
    const color = Array.isArray(c) ? c[1] : "white";
    return {
      start: p.start + idx * step,
      end: p.start + (idx + 1) * step,
      text,
      color,
    };
  });
});

// 18 Wide / Drone / Medium Cinematic Shots aligned 100% with +Z = Turtle Head / Front!
export const SHOTS: CamShot[] = [
  // 1. Epic establishing drone shot: Giant Sky Turtle smiling head + full colorful town on shell!
  {
    id: "01_turtle_drone_hook",
    start: 0.0,
    end: 3.3,
    pos: [[24.5, 12.8, 43.0], [18.5, 10.2, 36.5]],
    look: [[0.0, 2.8, 17.5], [0.0, 3.0, 15.0]],
    fov: 54,
    roll: -0.015,
    shake: 0.16,
  },
  // 2. High-altitude street flyover showing pastel houses stretched along the shell toward turtle's head
  {
    id: "02_shell_town_flyover",
    start: 3.3,
    end: 5.9,
    pos: [[0.0, 9.8, -11.5], [0.0, 7.2, -1.5]],
    look: [[0.0, 4.0, 16.0], [0.0, 3.8, 19.0]],
    fov: 58,
    roll: 0.012,
    shake: 0.2,
  },
  // 3. Nofal hanging laundry under golden desert sky (clean 3/4 view showing Nofal's face + clothesline!)
  {
    id: "03_nofal_desert_laundry",
    start: 5.9,
    end: 9.7,
    pos: [[0.0, 5.2, 6.2], [0.5, 5.0, 5.4]],
    look: [[2.4, 4.5, 2.0], [2.4, 4.5, 2.0]],
    fov: 50,
    roll: -0.01,
    shake: 0.22,
  },
  // 4. Sudden ice storm! Nofal shocked face + clothes frozen solid like boards!
  {
    id: "04_nofal_blizzard_freeze",
    start: 9.7,
    end: 13.0,
    pos: [[0.5, 5.0, 5.4], [0.1, 5.2, 6.0]],
    look: [[2.4, 4.5, 2.0], [2.4, 4.6, 2.0]],
    fov: 50,
    roll: 0.025,
    punchAt: 10.3,
    shake: 0.55,
  },
  // 5. Rule warning: looking over right cliff edge down into the cloud abyss
  {
    id: "05_cliff_edge_rule",
    start: 13.0,
    end: 18.9,
    pos: [[8.8, 7.8, 3.5], [12.5, 6.2, -1.5]],
    look: [[10.5, -2.2, -2.5], [11.5, -4.0, -4.0]],
    fov: 56,
    roll: -0.02,
    shake: 0.28,
  },
  // 6. Below the clouds: horde of pale skinny white-eyed monsters stalking underneath!
  {
    id: "06_abyss_monster_horde",
    start: 18.9,
    end: 25.2,
    pos: [[19.5, -1.5, 6.0], [16.5, -1.8, -3.5]],
    look: [[11.2, -2.8, -3.5], [11.0, -2.8, -5.5]],
    fov: 54,
    roll: 0.028,
    punchAt: 20.5,
    shake: 0.5,
  },
  // 7. Satria fishing at left shell rim over bright blue cloud lake — shows FULL Satria + fishing rod + giant sky fish!
  {
    id: "07_satria_fishing_lake",
    start: 25.2,
    end: 29.9,
    pos: [[-13.5, 6.8, 3.2], [-14.8, 6.4, 1.2]],
    look: [[-8.0, 3.4, -5.2], [-8.8, 3.0, -5.6]],
    fov: 54,
    roll: -0.015,
    shake: 0.26,
  },
  // 8. Satria yanked off the edge by the giant sky fish into the clouds!
  {
    id: "08_satria_pulled_down",
    start: 29.9,
    end: 35.3,
    pos: [[-14.8, 6.4, 1.2], [-16.8, 5.4, -0.8]],
    look: [[-10.2, 1.0, -5.5], [-12.0, -4.2, -5.8]],
    fov: 56,
    roll: 0.032,
    punchAt: 30.8,
    shake: 0.8,
  },
  // 9. Morning stillness: Clean unobstructed inside-corner view of open bedroom (past house wall at z=-12.9!)
  {
    id: "09_morning_sudden_stop",
    start: 35.3,
    end: 39.0,
    pos: [[-2.6, 5.15, -13.15], [-3.05, 4.95, -13.55]],
    look: [[-4.7, 4.42, -15.05], [-4.75, 4.38, -15.05]],
    fov: 54,
    roll: 0.0,
    shake: 0.04,
  },
  // 10. Wide pullback: Giant Turtle completely frozen in mid-air!
  {
    id: "10_turtle_frozen_wide",
    start: 39.0,
    end: 42.6,
    pos: [[20.0, 11.5, 34.0], [26.5, 13.8, 39.5]],
    look: [[0.0, 3.0, 8.0], [0.0, 2.8, 6.0]],
    fov: 54,
    roll: -0.02,
    punchAt: 39.2,
    shake: 0.3,
  },
  // 11. Horde of pale monsters rising from clouds toward the shell!
  {
    id: "11_monsters_climbing",
    start: 42.6,
    end: 48.2,
    pos: [[17.8, 6.2, 5.0], [14.8, 6.5, -1.0]],
    look: [[10.2, 1.2, -3.0], [9.8, 2.4, -3.5]],
    fov: 56,
    roll: 0.028,
    punchAt: 43.0,
    shake: 0.7,
  },
  // 12. Hero runs to front rim & sees GIANT RUSTED SHIP ANCHOR wrapped on front flipper!
  {
    id: "12_discover_giant_anchor",
    start: 48.2,
    end: 57.0,
    pos: [[14.5, 6.2, 22.8], [13.6, 4.4, 19.8]],
    look: [[6.4, 2.0, 14.5], [7.2, 0.8, 13.8]],
    fov: 54,
    roll: -0.025,
    punchAt: 52.0,
    shake: 0.55,
  },
  // 13. Fleet of colorful trucks & cranes lined up pulling the massive chain!
  {
    id: "13_trucks_pulling_chain",
    start: 57.0,
    end: 61.8,
    pos: [[-6.8, 10.2, 18.2], [-2.8, 8.8, 16.5]],
    look: [[2.5, 3.6, 11.8], [4.5, 2.8, 12.6]],
    fov: 56,
    roll: 0.02,
    punchAt: 57.4,
    shake: 0.65,
  },
  // 14. Tension cut: Horde of white-eyed monsters invading town street behind trucks!
  {
    id: "14_monsters_invade_town",
    start: 61.8,
    end: 66.1,
    pos: [[0.2, 6.2, 7.6], [0.4, 5.4, 4.2]],
    look: [[0.2, 4.3, -4.5], [0.2, 4.3, -2.5]],
    fov: 54,
    roll: -0.032,
    punchAt: 62.2,
    shake: 0.9,
  },
  // 15. CLIMAX: Anchor chain snaps with golden spark burst!
  {
    id: "15_anchor_chain_snaps",
    start: 66.1,
    end: 70.7,
    pos: [[13.8, 5.0, 19.6], [12.2, 5.2, 18.0]],
    look: [[6.6, 2.4, 13.6], [6.6, 2.6, 13.6]],
    fov: 52,
    roll: 0.038,
    punchAt: 68.5,
    shake: 1.15,
  },
  // 16. GIANT TURTLE RAISES HEAD & ROARS! Full head + sound shockwaves + cheering town!
  {
    id: "16_turtle_colossal_roar",
    start: 70.7,
    end: 77.2,
    pos: [[22.0, 9.8, 39.5], [26.5, 12.2, 30.0]],
    look: [[0.0, 4.4, 21.5], [0.0, 4.2, 13.5]],
    fov: 58,
    roll: -0.025,
    punchAt: 72.2,
    shake: 1.15,
  },
  // 17. Days later: Turtle swims toward a colossal mysterious "island" on the horizon...
  {
    id: "17_approach_colossal_island",
    start: 77.2,
    end: 82.6,
    pos: [[14.0, 12.0, -12.0], [22.0, 15.5, -18.0]],
    look: [[-4.0, 10.0, 118.0], [-4.0, 12.0, 112.0]],
    fov: 54,
    roll: 0.01,
    shake: 0.16,
  },
  // 18. MIND-BLOWING SCALE TWIST: Pull way back to show TINY BABY TURTLE TOWN facing COLOSSAL MOTHER TURTLE!
  {
    id: "18_mother_turtle_twist_cta",
    start: 82.6,
    end: 99.6,
    pos: [[34.0, 20.0, -20.0], [54.0, 30.0, -32.0]],
    look: [[-4.0, 9.0, 82.0], [-6.0, 10.0, 74.0]],
    fov: 58,
    roll: -0.012,
    punchAt: 83.2,
    shake: 0.18,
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
    if (dt >= 0 && dt < 0.6) {
      fov -= Math.sin((dt / 0.6) * Math.PI) * 7.5;
    }
  }

  const sh = (shot.shake ?? 0.2) * 0.05;
  pos[0] += Math.sin(t * 7.3) * sh;
  pos[1] += Math.cos(t * 6.1) * sh * 0.8;

  return { pos, look, fov, roll: shot.roll ?? 0, shotId: shot.id };
}
