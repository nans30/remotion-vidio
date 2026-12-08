// Synthesize cinematic horror BGM + bronze bell tolls + giant footsteps + stingers,
// then mix with the user's VO into public/audio/giant-bell/giant-bell-master.mp3
import fs from "fs";
import path from "path";
import { execFileSync } from "child_process";
import ffmpegPath from "ffmpeg-static";

const SR = 44100;
const DUR = 68.5;
const N = Math.ceil(SR * DUR);
const L = new Float32Array(N);
const R = new Float32Array(N);

// Deterministic PRNG for wind/noise
let seed = 1337;
const rand = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 4294967296) * 2 - 1;
};

// 1. Dark atmospheric horror drone + wind bed (fades softer during daytime 7.7..16.9s)
let lpL = 0, lpR = 0;
for (let i = 0; i < N; i++) {
  const t = i / SR;
  const isDay = (t >= 7.7 && t < 16.9) || t >= 64.4;
  const chase = t >= 29.0 && t < 44.5 ? 1.0 : 0.0;
  const twist = t >= 55.0 ? 1.0 : 0.0;

  // Sub drone (42Hz + 63Hz detuned minor fifth + eerie 125Hz shimmer)
  const dAmp = isDay ? 0.05 : (0.14 + chase * 0.09 + twist * 0.06);
  const sub =
    Math.sin(2 * Math.PI * 41.2 * t) * 0.55 +
    Math.sin(2 * Math.PI * 41.6 * t + 0.7) * 0.35 +
    Math.sin(2 * Math.PI * 61.7 * t) * 0.28 +
    Math.sin(2 * Math.PI * 123.5 * t + Math.sin(t * 0.6) * 1.2) * (0.1 + twist * 0.14);

  // Filtered night wind
  const wL = rand(), wR = rand();
  lpL += (wL - lpL) * (isDay ? 0.025 : 0.014);
  lpR += (wR - lpR) * (isDay ? 0.025 : 0.014);
  const windAmp = (isDay ? 0.04 : 0.09 + chase * 0.05) * (0.7 + 0.3 * Math.sin(t * 0.45));

  // Heartbeat / tension pulse during chase (29..43.6s)
  let pulse = 0;
  if (chase > 0) {
    const rate = 1.6 + ((t - 29) / 15.5) * 1.4;
    const ph = (t * rate) % 1;
    pulse = Math.exp(-ph * 22) * Math.sin(2 * Math.PI * 52 * t) * 0.22;
  }

  L[i] += sub * dAmp + lpL * windAmp + pulse;
  R[i] += sub * dAmp * 0.96 + lpR * windAmp + pulse;
}

// 2. Bronze Church/Tower Bell helper (inharmonic metallic partials)
function addBell(t0, amp = 0.45, dur = 4.2, baseFreq = 165) {
  const start = Math.floor(t0 * SR);
  const len = Math.floor(dur * SR);
  const partials = [
    [0.5, 0.55, 0.75],
    [1.0, 1.0, 1.0],
    [1.19, 0.65, 1.35],
    [1.5, 0.45, 1.7],
    [2.0, 0.38, 2.2],
    [2.76, 0.22, 3.0],
    [3.88, 0.12, 4.2],
  ];
  for (let k = 0; k < len; k++) {
    const idx = start + k;
    if (idx < 0 || idx >= N) continue;
    const dt = k / SR;
    const atk = Math.min(1, dt / 0.012);
    let sL = 0, sR = 0;
    for (const [ratio, gain, decay] of partials) {
      const env = Math.exp(-dt * decay) * gain;
      const f = baseFreq * ratio;
      sL += Math.sin(2 * Math.PI * f * dt) * env;
      sR += Math.sin(2 * Math.PI * (f * 1.0025) * dt + 0.2) * env;
    }
    L[idx] += sL * atk * amp * 0.45;
    R[idx] += sR * atk * amp * 0.45;
  }
}

// Synced with BELL_HITS in story.ts
for (const h of [0.0, 6.25, 7.25, 8.4, 9.9]) addBell(h, 0.34, 3.2, 175);
// MASSIVE HERO BELL STRIKE at 43.62s ("DENTANG!")
addBell(43.62, 0.92, 6.0, 148);
addBell(43.64, 0.55, 5.2, 296);
// Eerie distant bells during twist
for (const h of [58.4, 60.0, 61.5]) addBell(h, 0.32, 3.0, 156);

// 3. Giant Footstep Thuds (29.0 .. 44.4s, every 1.55s)
function addThud(t0, amp = 0.55) {
  const start = Math.floor(t0 * SR);
  const len = Math.floor(0.85 * SR);
  for (let k = 0; k < len; k++) {
    const idx = start + k;
    if (idx < 0 || idx >= N) continue;
    const dt = k / SR;
    const f = 68 * Math.exp(-dt * 6.5) + 28;
    const env = Math.exp(-dt * 5.5) * Math.min(1, dt / 0.006);
    const rumble = Math.sin(2 * Math.PI * f * dt) * env + rand() * Math.exp(-dt * 18) * 0.28;
    L[idx] += rumble * amp;
    R[idx] += rumble * amp * 0.97;
  }
}
for (let t = 29.0; t < 44.4; t += 1.55) {
  const near = Math.min(1, (t - 29) / 14);
  addThud(t, 0.28 + near * 0.45);
}

// 4. Horror Stingers (dissonant bowed metal / shriek)
function addStinger(t0, amp = 0.35, dur = 1.6, freq = 520) {
  const start = Math.floor(t0 * SR);
  const len = Math.floor(dur * SR);
  for (let k = 0; k < len; k++) {
    const idx = start + k;
    if (idx < 0 || idx >= N) continue;
    const dt = k / SR;
    const env = Math.min(1, dt / 0.03) * Math.exp(-dt * 2.1);
    const s =
      Math.sin(2 * Math.PI * freq * dt) * 0.5 +
      Math.sin(2 * Math.PI * (freq * 1.06) * dt) * 0.45 +
      Math.sin(2 * Math.PI * (freq * 0.49) * dt) * 0.35;
    L[idx] += s * env * amp;
    R[idx] += s * env * amp * 0.92;
  }
}
addStinger(0.05, 0.36, 1.5, 440); // Hook monster reveal
addStinger(39.05, 0.32, 0.9, 680); // Rope snaps
addStinger(47.05, 0.44, 2.0, 390); // Giant face fills tower window
addStinger(57.62, 0.38, 2.2, 495); // Twist "siapa yang bunyiin lonceng?"
addStinger(65.55, 0.46, 2.0, 620); // Hill eye blinks!

// Write 16-bit stereo WAV bed
const outDir = path.resolve("public/audio/giant-bell");
fs.mkdirSync(outDir, { recursive: true });
const bedWav = path.join(outDir, "bed.wav");
const buf = Buffer.alloc(44 + N * 4);
buf.write("RIFF", 0);
buf.writeUInt32LE(36 + N * 4, 4);
buf.write("WAVEfmt ", 8);
buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20);
buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24);
buf.writeUInt32LE(SR * 4, 28);
buf.writeUInt16LE(4, 32);
buf.writeUInt16LE(16, 34);
buf.write("data", 36);
buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) {
  const sL = Math.max(-0.98, Math.min(0.98, Math.tanh(L[i])));
  const sR = Math.max(-0.98, Math.min(0.98, Math.tanh(R[i])));
  buf.writeInt16LE(Math.round(sL * 32767), 44 + i * 4);
  buf.writeInt16LE(Math.round(sR * 32767), 44 + i * 4 + 2);
}
fs.writeFileSync(bedWav, buf);

// Find latest VO mp3 passed via argv[2]
const voPath = process.argv[2];
if (!voPath || !fs.existsSync(voPath)) throw new Error("VO file missing: " + voPath);
const masterMp3 = path.join(outDir, "giant-bell-master.mp3");

execFileSync(
  ffmpegPath,
  [
    "-y",
    "-i", voPath,
    "-i", bedWav,
    "-filter_complex",
    "[0:a]volume=1.18,highpass=f=75,acompressor=threshold=-16dB:ratio=2.5:attack=8:release=120[vo];[1:a]volume=0.52[bed];[vo][bed]amix=inputs=2:duration=first:dropout_transition=1,alimiter=limit=0.95[out]",
    "-map", "[out]",
    "-c:a", "libmp3lame",
    "-b:a", "192k",
    masterMp3,
  ],
  { stdio: "inherit" },
);
console.log("MASTER AUDIO READY:", masterMp3, fs.statSync(masterMp3).size);
