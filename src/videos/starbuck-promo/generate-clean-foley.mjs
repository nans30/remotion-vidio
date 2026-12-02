import fs from "node:fs";
import path from "node:path";

const SAMPLE_RATE = 44100;
const DURATION_SEC = 31.0; // 930 frames @ 30fps
const NUM_SAMPLES = Math.floor(SAMPLE_RATE * DURATION_SEC);

const left = new Float32Array(NUM_SAMPLES);
const right = new Float32Array(NUM_SAMPLES);

function addSample(idx, l, r = l) {
  if (idx >= 0 && idx < NUM_SAMPLES) {
    left[idx] += l;
    right[idx] += r;
  }
}

// Clean, subtle After-Effects-style band-passed air whoosh (NO synth tones!)
function addAirWhoosh(centerSec, durSec = 0.34, amp = 0.24, panDir = 1) {
  const start = Math.floor((centerSec - durSec * 0.5) * SAMPLE_RATE);
  const len = Math.floor(durSec * SAMPLE_RATE);
  let seed = (Math.abs(start) * 48271 + 7919) >>> 0;
  let lp1 = 0;
  let lp2 = 0;
  let hpPrev = 0;
  let prevIn = 0;
  for (let i = 0; i < len; i++) {
    const u = i / len;
    const env = Math.sin(Math.PI * u) ** 1.8;
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const white = (seed / 0xffffffff) * 2 - 1;
    // High-pass at ~180Hz to keep air clean
    const hp = 0.96 * (hpPrev + white - prevIn);
    hpPrev = hp;
    prevIn = white;
    // Smooth two-pole sweeping low-pass filter
    const cutoff = 0.03 + 0.22 * Math.sin(Math.PI * u);
    lp1 += cutoff * (hp - lp1);
    lp2 += cutoff * (lp1 - lp2);
    const sig = lp2 * env * amp;
    const pan = (u - 0.5) * 0.75 * panDir;
    addSample(start + i, sig * (1 - pan * 0.45), sig * (1 + pan * 0.45));
  }
}

// Tight, clean analog low-end sub-thud for kinetic cuts (NO tonal beep!)
function addSubThud(startSec, amp = 0.30) {
  const start = Math.floor(startSec * SAMPLE_RATE);
  const len = Math.floor(0.22 * SAMPLE_RATE);
  let phase = 0;
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const freq = 38 + 75 * Math.exp(-t * 34);
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const env = Math.exp(-t * 14) * Math.min(1, t / 0.004);
    const sig = Math.sin(phase) * env * amp;
    addSample(start + i, sig, sig);
  }
}

// --- TIMELINE (31.0s = 930 frames @ 30fps) ---
// Clean air whooshes on major transitions
addAirWhoosh(2.2, 0.34, 0.22, 1);   // -> Beat 2
addAirWhoosh(3.3, 0.30, 0.18, -1);  // Beat 2 card flip
addAirWhoosh(4.4, 0.36, 0.24, 1);   // -> Beat 3 strips
addAirWhoosh(7.4, 0.40, 0.26, -1);  // -> Beat 4 3D bento
addAirWhoosh(11.4, 0.34, 0.22, 1);  // -> Beat 5 statement
addAirWhoosh(13.0, 0.34, 0.22, -1); // -> Beat 6 toggles
addAirWhoosh(16.0, 0.38, 0.24, 1);  // -> Beat 7A Laptop + Phone
addAirWhoosh(20.0, 0.36, 0.24, -1); // -> Beat 7B Customize Your Drink
addAirWhoosh(23.0, 0.36, 0.26, 1);  // -> Beat 8 kinetic flips
addAirWhoosh(25.6, 0.36, 0.22, -1); // -> Beat 9 orbital
addAirWhoosh(28.8, 0.34, 0.22, 1);  // -> Beat 10 outro

// Subtle low-end sub-thuds on bold visual punches
addSubThud(11.42, 0.28); // Statement
addSubThud(15.08, 0.30); // "woww!"
addSubThud(23.02, 0.32); // Kinetic slide 1
addSubThud(23.88, 0.32); // Kinetic slide 2
addSubThud(24.74, 0.32); // Kinetic slide 3

const dataBytes = NUM_SAMPLES * 4;
const buf = Buffer.alloc(44 + dataBytes);
buf.write("RIFF", 0);
buf.writeUInt32LE(36 + dataBytes, 4);
buf.write("WAVE", 8);
buf.write("fmt ", 12);
buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20);
buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SAMPLE_RATE, 24);
buf.writeUInt32LE(SAMPLE_RATE * 4, 28);
buf.writeUInt16LE(4, 32);
buf.writeUInt16LE(16, 34);
buf.write("data", 36);
buf.writeUInt32LE(dataBytes, 40);

let offset = 44;
for (let i = 0; i < NUM_SAMPLES; i++) {
  const l = Math.tanh(left[i]);
  const r = Math.tanh(right[i]);
  buf.writeInt16LE(Math.round(l * 32767), offset);
  buf.writeInt16LE(Math.round(r * 32767), offset + 2);
  offset += 4;
}

const outPath = path.resolve(
  "D:/gawean/claude-animated-shorts/public/starbuck/clean-foley-sfx.wav"
);
fs.writeFileSync(outPath, buf);
console.log("Generated clean foley SFX:", outPath, `(${(buf.length / 1024 / 1024).toFixed(2)} MB)`);
