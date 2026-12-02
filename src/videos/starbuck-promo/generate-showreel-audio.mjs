import fs from "node:fs";
import path from "node:path";

const SAMPLE_RATE = 44100;
const DURATION_SEC = 26.5;
const NUM_SAMPLES = Math.floor(SAMPLE_RATE * DURATION_SEC);

const left = new Float32Array(NUM_SAMPLES);
const right = new Float32Array(NUM_SAMPLES);

function addSample(idx, l, r = l) {
  if (idx >= 0 && idx < NUM_SAMPLES) {
    left[idx] += l;
    right[idx] += r;
  }
}

function addPluck(startSec, durSec, freq, amp, pan = 0) {
  const start = Math.floor(startSec * SAMPLE_RATE);
  const len = Math.floor(durSec * SAMPLE_RATE);
  const panL = Math.cos(((pan + 1) * Math.PI) / 4);
  const panR = Math.sin(((pan + 1) * Math.PI) / 4);
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const attack = Math.min(1, t / 0.006);
    const decay = Math.exp(-t * 5.2);
    const bright = Math.exp(-t * 14);
    const sig =
      (Math.sin(2 * Math.PI * freq * t) * 0.72 +
        Math.sin(2 * Math.PI * freq * 2 * t) * 0.24 * bright +
        Math.sin(2 * Math.PI * freq * 3 * t) * 0.1 * bright) *
      attack *
      decay *
      amp;
    addSample(start + i, sig * panL, sig * panR);
  }
}

function addPad(startSec, durSec, freqs, amp) {
  const start = Math.floor(startSec * SAMPLE_RATE);
  const len = Math.floor(durSec * SAMPLE_RATE);
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const attack = Math.min(1, t / 0.35);
    const release = t > durSec - 0.5 ? Math.max(0, (durSec - t) / 0.5) : 1;
    const env = attack * release * amp;
    let sumL = 0;
    let sumR = 0;
    for (let k = 0; k < freqs.length; k++) {
      const f = freqs[k];
      sumL += Math.sin(2 * Math.PI * f * t);
      sumR += Math.sin(2 * Math.PI * (f * 1.003) * t);
    }
    addSample(start + i, (sumL / freqs.length) * env, (sumR / freqs.length) * env);
  }
}

function addSubKick(startSec, amp = 0.32) {
  const start = Math.floor(startSec * SAMPLE_RATE);
  const len = Math.floor(0.24 * SAMPLE_RATE);
  let phase = 0;
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const freq = 46 + 130 * Math.exp(-t * 38);
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const env = Math.exp(-t * 15) * Math.min(1, t / 0.002);
    const sig = Math.sin(phase) * env * amp;
    addSample(start + i, sig, sig);
  }
}

function addSnare(startSec, amp = 0.15) {
  const start = Math.floor(startSec * SAMPLE_RATE);
  const len = Math.floor(0.13 * SAMPLE_RATE);
  let seed = (start * 1664525 + 1013904223) >>> 0;
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const noise = (seed / 0xffffffff) * 2 - 1;
    const snap = Math.sin(2 * Math.PI * 240 * t) * Math.exp(-t * 35);
    const env = Math.exp(-t * 24);
    const sig = (noise * 0.62 + snap * 0.38) * env * amp;
    addSample(start + i, sig * 0.96, sig * 1.04);
  }
}

function addHat(startSec, amp = 0.045) {
  const start = Math.floor(startSec * SAMPLE_RATE);
  const len = Math.floor(0.05 * SAMPLE_RATE);
  let seed = (start * 22695477 + 1) >>> 0;
  let prev = 0;
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    seed = (seed * 22695477 + 1) >>> 0;
    const white = (seed / 0xffffffff) * 2 - 1;
    const hp = white - prev;
    prev = white;
    const sig = hp * Math.exp(-t * 72) * amp;
    addSample(start + i, sig * 0.85, sig * 1.15);
  }
}

function addWhoosh(centerSec, durSec = 0.38, amp = 0.16) {
  const start = Math.floor((centerSec - durSec * 0.5) * SAMPLE_RATE);
  const len = Math.floor(durSec * SAMPLE_RATE);
  let seed = (Math.abs(start) * 48271 + 991) >>> 0;
  let lp = 0;
  for (let i = 0; i < len; i++) {
    const u = i / len;
    const env = Math.sin(Math.PI * u) ** 1.5;
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const noise = (seed / 0xffffffff) * 2 - 1;
    const alpha = 0.03 + 0.32 * Math.sin(Math.PI * u);
    lp += alpha * (noise - lp);
    const sig = lp * env * amp;
    const pan = (u - 0.5) * 0.8;
    addSample(start + i, sig * (1 - pan * 0.45), sig * (1 + pan * 0.45));
  }
}

function addClick(startSec, freq = 740, amp = 0.16) {
  const start = Math.floor(startSec * SAMPLE_RATE);
  const len = Math.floor(0.065 * SAMPLE_RATE);
  let phase = 0;
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const f = freq + 420 * Math.exp(-t * 55);
    phase += (2 * Math.PI * f) / SAMPLE_RATE;
    const env = Math.exp(-t * 44) * Math.min(1, t / 0.0015);
    const sig = Math.sin(phase) * env * amp;
    addSample(start + i, sig, sig);
  }
}

// Upbeat modern agency electronic groove @ 122 BPM
const BPM = 122;
const BEAT = 60 / BPM;
const BAR = BEAT * 4;

const PROG = [
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [196.0, 246.94, 293.66, 392.0],  // G6
  [164.81, 196.0, 246.94, 329.63], // Em7
  [220.0, 261.63, 329.63, 392.0],  // Am7
];

// Intro ambient pad
addPad(0.0, 4.4, [130.81, 196.0, 246.94, 329.63], 0.12);

// Main rhythmic groove from 2.2s to 24.4s
const grooveStart = 2.2;
const grooveEnd = 24.4;
let barIdx = 0;
for (let tBar = grooveStart; tBar < grooveEnd; tBar += BAR) {
  const chord = PROG[barIdx % PROG.length];
  addPad(tBar, BAR, chord.map((f) => f * 0.5), 0.085);

  // Syncopated synth plucks
  const pattern = [0, 0.75, 1.5, 2.0, 2.75, 3.5];
  pattern.forEach((b, i) => {
    const tNote = tBar + b * BEAT;
    if (tNote < grooveEnd) {
      const freq = chord[(i + barIdx) % chord.length] * (i % 3 === 0 ? 2 : 1);
      addPluck(tNote, 0.36, freq, 0.085, (i % 2 === 0 ? -0.35 : 0.35));
    }
  });

  // 4-on-the-floor / future-garage drums
  for (let b = 0; b < 4; b++) {
    const tb = tBar + b * BEAT;
    if (tb < grooveEnd) {
      addSubKick(tb, 0.28);
      if (b === 1 || b === 3) addSnare(tb, 0.14);
      addHat(tb + BEAT * 0.5, 0.055);
      addHat(tb + BEAT * 0.25, 0.025);
    }
  }
  barIdx++;
}

// Outro resolution pad + sparkle chime
addPad(24.2, 2.3, [130.81, 196.0, 261.63, 329.63], 0.13);
[523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
  addPluck(24.45 + idx * 0.06, 1.5, f, 0.09, (idx - 1.5) * 0.3);
});

// Beat-synced whooshes
[0.2, 2.2, 4.4, 7.4, 11.4, 13.0, 16.0, 18.6, 21.2, 24.4].forEach((t) =>
  addWhoosh(t, 0.38, 0.16)
);

// Toggle clicks (Beat 6) & kinetic pops (Beat 8)
[13.35, 13.95, 14.55, 15.15, 18.7, 19.55, 20.4].forEach((t, i) =>
  addClick(t, 640 + i * 55, 0.16)
);

// Master fade & soft clip
for (let i = 0; i < NUM_SAMPLES; i++) {
  const t = i / SAMPLE_RATE;
  const fadeIn = Math.min(1, t / 0.1);
  const fadeOut = t > DURATION_SEC - 0.7 ? Math.max(0, (DURATION_SEC - t) / 0.7) : 1;
  const env = fadeIn * fadeOut;
  left[i] = Math.tanh(left[i] * env * 1.12);
  right[i] = Math.tanh(right[i] * env * 1.12);
}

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
  const l = Math.max(-1, Math.min(1, left[i]));
  const r = Math.max(-1, Math.min(1, right[i]));
  buf.writeInt16LE(Math.round(l * 32767), offset);
  buf.writeInt16LE(Math.round(r * 32767), offset + 2);
  offset += 4;
}

const outPath = path.resolve(
  "D:/gawean/claude-animated-shorts/public/starbuck/reanss-showreel-audio.wav"
);
fs.writeFileSync(outPath, buf);
console.log("Generated showreel audio:", outPath, `(${(buf.length / 1024 / 1024).toFixed(2)} MB)`);
