import fs from "node:fs";
import path from "node:path";

const SAMPLE_RATE = 44100;
const DURATION_SEC = 20.0;
const NUM_SAMPLES = Math.floor(SAMPLE_RATE * DURATION_SEC);

const left = new Float32Array(NUM_SAMPLES);
const right = new Float32Array(NUM_SAMPLES);

function addSample(idx, l, r = l) {
  if (idx >= 0 && idx < NUM_SAMPLES) {
    left[idx] += l;
    right[idx] += r;
  }
}

// Helper: warm Rhodes-like electric piano note
function addRhodesNote(startSec, durSec, freq, amp, pan = 0) {
  const start = Math.floor(startSec * SAMPLE_RATE);
  const len = Math.floor(durSec * SAMPLE_RATE);
  const panL = Math.cos(((pan + 1) * Math.PI) / 4);
  const panR = Math.sin(((pan + 1) * Math.PI) / 4);
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const attack = Math.min(1, t / 0.012);
    const decay = Math.exp(-t * 2.4);
    const release = t > durSec - 0.08 ? Math.max(0, (durSec - t) / 0.08) : 1;
    const env = attack * decay * release;
    const tremolo = 1 - 0.06 * Math.sin(2 * Math.PI * 4.5 * t);
    // Fundamental + bell tine overtone
    const sig =
      (Math.sin(2 * Math.PI * freq * t) * 0.72 +
        Math.sin(2 * Math.PI * freq * 2 * t) * 0.18 * Math.exp(-t * 5.0) +
        Math.sin(2 * Math.PI * freq * 3 * t) * 0.08 * Math.exp(-t * 9.0)) *
      env *
      tremolo *
      amp;
    addSample(start + i, sig * panL, sig * panR);
  }
}

// Helper: warm sub bass
function addBass(startSec, durSec, freq, amp) {
  const start = Math.floor(startSec * SAMPLE_RATE);
  const len = Math.floor(durSec * SAMPLE_RATE);
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const attack = Math.min(1, t / 0.015);
    const decay = Math.exp(-t * 1.8);
    const release = t > durSec - 0.05 ? Math.max(0, (durSec - t) / 0.05) : 1;
    const sig =
      (Math.sin(2 * Math.PI * freq * t) * 0.8 +
        Math.sin(2 * Math.PI * freq * 2 * t) * 0.2) *
      attack *
      decay *
      release *
      amp;
    addSample(start + i, sig, sig);
  }
}

// Helper: punchy soft kick
function addKick(startSec, amp = 0.28) {
  const start = Math.floor(startSec * SAMPLE_RATE);
  const len = Math.floor(0.22 * SAMPLE_RATE);
  let phase = 0;
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const freq = 48 + 110 * Math.exp(-t * 36);
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const env = Math.exp(-t * 16) * Math.min(1, t / 0.003);
    const sig = Math.sin(phase) * env * amp;
    addSample(start + i, sig, sig);
  }
}

// Helper: crisp snare / clap / rimshot
function addRimshot(startSec, amp = 0.14) {
  const start = Math.floor(startSec * SAMPLE_RATE);
  const len = Math.floor(0.11 * SAMPLE_RATE);
  let seed = (start * 1664525 + 1013904223) >>> 0;
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const noise = (seed / 0xffffffff) * 2 - 1;
    const body = Math.sin(2 * Math.PI * 390 * t) * Math.exp(-t * 48);
    const env = Math.exp(-t * 28);
    const sig = (noise * 0.55 + body * 0.45) * env * amp;
    addSample(start + i, sig * 0.95, sig * 1.05);
  }
}

// Helper: soft hi-hat
function addHat(startSec, amp = 0.045) {
  const start = Math.floor(startSec * SAMPLE_RATE);
  const len = Math.floor(0.055 * SAMPLE_RATE);
  let seed = (start * 22695477 + 1) >>> 0;
  let prev = 0;
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    seed = (seed * 22695477 + 1) >>> 0;
    const white = (seed / 0xffffffff) * 2 - 1;
    // Simple high-pass
    const hp = white - prev;
    prev = white;
    const env = Math.exp(-t * 65);
    const sig = hp * env * amp;
    addSample(start + i, sig * 0.85, sig * 1.15);
  }
}

// Helper: motion graphics whoosh transition
function addWhoosh(centerSec, durSec = 0.42, amp = 0.13) {
  const start = Math.floor((centerSec - durSec * 0.5) * SAMPLE_RATE);
  const len = Math.floor(durSec * SAMPLE_RATE);
  let seed = (Math.abs(start) * 48271 + 12345) >>> 0;
  let lp = 0;
  for (let i = 0; i < len; i++) {
    const u = i / len;
    const env = Math.sin(Math.PI * u) ** 1.6;
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const noise = (seed / 0xffffffff) * 2 - 1;
    // Sweeping low-pass cutoff
    const alpha = 0.04 + 0.28 * Math.sin(Math.PI * u);
    lp += alpha * (noise - lp);
    const sweepTone = Math.sin(2 * Math.PI * (140 + 260 * u) * (i / SAMPLE_RATE)) * 0.14;
    const sig = (lp * 0.85 + sweepTone) * env * amp;
    const pan = (u - 0.5) * 0.7;
    addSample(start + i, sig * (1 - pan * 0.4), sig * (1 + pan * 0.4));
  }
}

// Helper: crisp UI pop / click SFX
function addPop(startSec, baseFreq = 520, amp = 0.15) {
  const start = Math.floor(startSec * SAMPLE_RATE);
  const len = Math.floor(0.085 * SAMPLE_RATE);
  let phase = 0;
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const freq = baseFreq + 340 * Math.exp(-t * 45);
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const env = Math.exp(-t * 34) * Math.min(1, t / 0.002);
    const sig = Math.sin(phase) * env * amp;
    addSample(start + i, sig, sig);
  }
}

// 112 BPM groove
const BPM = 112;
const BEAT = 60 / BPM; // ~0.5357s
const BAR = BEAT * 4;

// Warm neo-soul chord progression: Fmaj7 -> Em7 -> Dm9 -> Cmaj9
const CHORDS = [
  { root: 87.31, notes: [174.61, 220.0, 261.63, 329.63, 392.0] }, // Fmaj9
  { root: 82.41, notes: [164.81, 196.0, 246.94, 293.66, 392.0] }, // Em7
  { root: 73.42, notes: [146.83, 174.61, 220.0, 261.63, 329.63] }, // Dm9
  { root: 65.41, notes: [130.81, 164.81, 196.0, 246.94, 293.66] }, // Cmaj9
];

const totalBars = Math.ceil(DURATION_SEC / BAR);
for (let bar = 0; bar < totalBars; bar++) {
  const barStart = bar * BAR;
  const chord = CHORDS[bar % CHORDS.length];

  // Rhodes chord hits (on beat 1 and syncopated 2.5)
  chord.notes.forEach((f, idx) => {
    const pan = (idx - 2) * 0.22;
    addRhodesNote(barStart + idx * 0.014, BAR * 0.62, f, 0.068, pan);
    if (barStart + BEAT * 2.5 < DURATION_SEC - 1.2) {
      addRhodesNote(barStart + BEAT * 2.5 + idx * 0.012, BEAT * 1.4, f, 0.048, -pan);
    }
  });

  // Bassline
  addBass(barStart, BEAT * 1.8, chord.root, 0.16);
  if (barStart + BEAT * 2.5 < DURATION_SEC - 1.2) {
    addBass(barStart + BEAT * 2.5, BEAT * 1.3, chord.root * 1.5, 0.12);
  }

  // Drums (kick, rimshot, soft eighth-note hats)
  if (barStart < DURATION_SEC - 1.5) {
    addKick(barStart, 0.25);
    addKick(barStart + BEAT * 2.5, 0.21);
    addRimshot(barStart + BEAT * 1.0, 0.12);
    addRimshot(barStart + BEAT * 3.0, 0.13);
    for (let eighth = 0; eighth < 8; eighth++) {
      const tHat = barStart + eighth * (BEAT * 0.5);
      if (tHat < DURATION_SEC - 1.5) {
        addHat(tHat, eighth % 2 === 0 ? 0.04 : 0.025);
      }
    }
  }
}

// Scene transition whooshes
[0.18, 3.0, 7.5, 11.5, 14.5, 17.5].forEach((t) => addWhoosh(t, 0.42, 0.14));

// Drink card pops (Scene 2)
[3.2, 4.3, 5.4, 6.5].forEach((t, i) => addPop(t, 480 + i * 55, 0.14));

// Cup customizer UI clicks (Scene 3)
[8.3, 9.1, 9.9, 10.65].forEach((t, i) => addPop(t, 600 + i * 65, 0.13));

// Craft pillars pop (Scene 4)
[12.0, 12.45, 12.9, 13.35].forEach((t, i) => addPop(t, 520 + i * 40, 0.11));

// Cafe Pass tickets pop (Scene 5)
addPop(15.0, 500, 0.14);
addPop(15.5, 620, 0.14);

// Final warm resolution chime (Scene 6)
[523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
  addRhodesNote(17.75 + idx * 0.055, 2.1, f, 0.08, (idx - 1.5) * 0.25);
});

// Master fade-in & fade-out + soft limiter
for (let i = 0; i < NUM_SAMPLES; i++) {
  const t = i / SAMPLE_RATE;
  const fadeIn = Math.min(1, t / 0.12);
  const fadeOut = t > DURATION_SEC - 0.8 ? Math.max(0, (DURATION_SEC - t) / 0.8) : 1;
  const env = fadeIn * fadeOut;
  left[i] = Math.tanh(left[i] * env * 1.15);
  right[i] = Math.tanh(right[i] * env * 1.15);
}

// Write 16-bit PCM stereo WAV
const dataBytes = NUM_SAMPLES * 4;
const buf = Buffer.alloc(44 + dataBytes);
buf.write("RIFF", 0);
buf.writeUInt32LE(36 + dataBytes, 4);
buf.write("WAVE", 8);
buf.write("fmt ", 12);
buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20); // PCM
buf.writeUInt16LE(2, 22); // Stereo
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
  "D:/gawean/claude-animated-shorts/public/starbuck/promo-audio.wav"
);
fs.writeFileSync(outPath, buf);
console.log("Generated audio:", outPath, `(${(buf.length / 1024 / 1024).toFixed(2)} MB)`);
