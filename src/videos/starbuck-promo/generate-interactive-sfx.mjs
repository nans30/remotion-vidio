import fs from "node:fs";
import path from "node:path";

const SAMPLE_RATE = 44100;
const DURATION_SEC = 28.0;
const NUM_SAMPLES = Math.floor(SAMPLE_RATE * DURATION_SEC);

const left = new Float32Array(NUM_SAMPLES);
const right = new Float32Array(NUM_SAMPLES);

function addSample(idx, l, r = l) {
  if (idx >= 0 && idx < NUM_SAMPLES) {
    left[idx] += l;
    right[idx] += r;
  }
}

// 1. Crisp mechanical slot-roll tick
function addTick(startSec, freq = 1100, amp = 0.22) {
  const start = Math.floor(startSec * SAMPLE_RATE);
  const len = Math.floor(0.032 * SAMPLE_RATE);
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.exp(-t * 110) * Math.min(1, t / 0.001);
    const sig =
      (Math.sin(2 * Math.PI * freq * t) * 0.7 +
        Math.sin(2 * Math.PI * freq * 2.3 * t) * 0.3) *
      env *
      amp;
    addSample(start + i, sig, sig);
  }
}

// 2. Smooth cinematic whoosh
function addWhoosh(centerSec, durSec = 0.42, amp = 0.26, panDir = 1) {
  const start = Math.floor((centerSec - durSec * 0.5) * SAMPLE_RATE);
  const len = Math.floor(durSec * SAMPLE_RATE);
  let seed = (Math.abs(start) * 48271 + 991) >>> 0;
  let lp = 0;
  for (let i = 0; i < len; i++) {
    const u = i / len;
    const env = Math.sin(Math.PI * u) ** 1.45;
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const noise = (seed / 0xffffffff) * 2 - 1;
    const alpha = 0.025 + 0.36 * Math.sin(Math.PI * u);
    lp += alpha * (noise - lp);
    const tone = Math.sin(2 * Math.PI * (120 + 280 * u) * (i / SAMPLE_RATE)) * 0.14;
    const sig = (lp * 0.88 + tone) * env * amp;
    const pan = (u - 0.5) * 0.85 * panDir;
    addSample(start + i, sig * (1 - pan * 0.5), sig * (1 + pan * 0.5));
  }
}

// 3. Bubbly UI toggle pop
function addBubblePop(startSec, baseFreq = 580, amp = 0.28) {
  const start = Math.floor(startSec * SAMPLE_RATE);
  const len = Math.floor(0.08 * SAMPLE_RATE);
  let phase = 0;
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const freq = baseFreq + 520 * (1 - Math.exp(-t * 48));
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const env = Math.exp(-t * 36) * Math.min(1, t / 0.002);
    const sig = Math.sin(phase) * env * amp;
    addSample(start + i, sig, sig);
  }
}

// 4. Punchy sub bass hit (for kinetic color-flips & "woww!")
function addImpact(startSec, amp = 0.36) {
  const start = Math.floor(startSec * SAMPLE_RATE);
  const len = Math.floor(0.32 * SAMPLE_RATE);
  let phase = 0;
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const freq = 42 + 115 * Math.exp(-t * 28);
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const env = Math.exp(-t * 9.5) * Math.min(1, t / 0.003);
    const sig = Math.sin(phase) * env * amp;
    addSample(start + i, sig, sig);
  }
}

// 5. Shimmering chime arpeggio ("woww!" & outro)
function addChime(startSec, freqs, amp = 0.18) {
  freqs.forEach((f, idx) => {
    const start = Math.floor((startSec + idx * 0.055) * SAMPLE_RATE);
    const len = Math.floor(0.95 * SAMPLE_RATE);
    const pan = (idx - (freqs.length - 1) / 2) * 0.28;
    const panL = Math.cos(((pan + 1) * Math.PI) / 4);
    const panR = Math.sin(((pan + 1) * Math.PI) / 4);
    for (let i = 0; i < len; i++) {
      const t = i / SAMPLE_RATE;
      const env = Math.exp(-t * 4.2) * Math.min(1, t / 0.006);
      const sig =
        (Math.sin(2 * Math.PI * f * t) * 0.72 +
          Math.sin(2 * Math.PI * f * 2 * t) * 0.22 * Math.exp(-t * 6) +
          Math.sin(2 * Math.PI * f * 3 * t) * 0.08 * Math.exp(-t * 10)) *
        env *
        amp;
      addSample(start + i, sig * panL, sig * panR);
    }
  });
}

// --- TIMELINE SYNCED TO BEATS (total 28.0s = 840 frames @ 30fps) ---
// Beat 1 (0.0 - 2.2s): Mechanical slot-roll ticks for "Produced by Reánss"
[0.18, 0.30, 0.42, 0.56, 0.72, 0.90, 1.10].forEach((t, i) =>
  addTick(t, 920 + i * 75, 0.22)
);
addBubblePop(1.22, 660, 0.22);

// Beat transitions whooshes
addWhoosh(2.2, 0.42, 0.26, 1);   // -> Beat 2
addWhoosh(3.3, 0.36, 0.22, -1);  // Beat 2 card flip
addWhoosh(4.4, 0.42, 0.28, 1);   // -> Beat 3 strips
addWhoosh(7.4, 0.48, 0.30, -1);  // -> Beat 4 3D bento
addWhoosh(11.4, 0.40, 0.26, 1);  // -> Beat 5 statement
addWhoosh(13.0, 0.40, 0.26, -1); // -> Beat 6 toggles
addWhoosh(16.0, 0.46, 0.28, 1);  // -> Beat 7 Phone & Laptop UI (expanded!)
addWhoosh(20.0, 0.42, 0.30, -1); // -> Beat 8 kinetic flips
addWhoosh(22.6, 0.44, 0.26, 1);  // -> Beat 9 orbital
addWhoosh(25.8, 0.42, 0.26, -1); // -> Beat 10 outro

// Beat 3 (4.4 - 7.4s): Rapid subtle strip ripple pops
[4.55, 4.7, 4.85, 5.0, 5.15].forEach((t, i) =>
  addTick(t, 760 + i * 80, 0.14)
);

// Beat 4 (7.4 - 11.4s): 3D bento callout pops
[7.6, 9.2, 10.0, 10.75].forEach((t, i) => addBubblePop(t, 520 + i * 70, 0.2));

// Beat 5 (11.4s): Statement impact
addImpact(11.42, 0.32);

// Beat 6 (13.0 - 16.0s): Interactive pill toggle pops + "woww!" sparkle
addBubblePop(13.15, 540, 0.28);
addBubblePop(13.68, 680, 0.28);
addBubblePop(14.22, 820, 0.28);
addImpact(15.08, 0.34);
addChime(15.10, [587.33, 739.99, 880.0, 1174.66], 0.18);

// Beat 7 (16.0 - 20.0s): Phone & Laptop interactive pops
addBubblePop(16.85, 620, 0.24);
addBubblePop(17.85, 740, 0.24);
addBubblePop(18.85, 880, 0.24);

// Beat 8 (20.0 - 22.6s): Kinetic color-flip punchy impacts
addImpact(20.02, 0.36);
addImpact(20.88, 0.36);
addImpact(21.74, 0.36);

// Beat 9 (22.6 - 25.8s): Orbital shimmer
addChime(24.08, [440.0, 554.37, 659.25, 880.0], 0.15);

// Beat 10 (25.8 - 28.0s): Final warm notification chime
addBubblePop(26.6, 700, 0.24);
addChime(26.62, [523.25, 659.25, 783.99, 1046.5], 0.20);

// Soft clip & write 16-bit PCM stereo WAV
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
  "D:/gawean/claude-animated-shorts/public/starbuck/interactive-sfx.wav"
);
fs.writeFileSync(outPath, buf);
console.log("Generated interactive SFX:", outPath, `(${(buf.length / 1024 / 1024).toFixed(2)} MB)`);
