import fs from "fs";
import path from "path";
import { spawn } from "child_process";
import { pathToFileURL } from "url";
import puppeteer from "puppeteer-core";
import ffmpegPath from "ffmpeg-static";

const DEFAULT_OUT_DIR = "D:\\vid gawean";
const inputHtml = process.argv[2] || "dimas-lantai-13.html";
const defaultName = path.basename(inputHtml).replace(/\.html$/i, ".mp4");
const outputMp4 = process.argv[3] || path.join(DEFAULT_OUT_DIR, defaultName);
const remuxAudioOnly = process.argv.includes("--remux-audio");
const fpsArg = process.argv.find((a, i) => i >= 4 && /^\d+$/.test(a));
const FPS = Number(fpsArg || 30);

const htmlPath = path.resolve(inputHtml);
const outPath = path.resolve(outputMp4);
const tempWav = path.resolve(".tmp-render-audio.wav");

if (!fs.existsSync(htmlPath)) {
  console.error("File HTML tidak ditemukan:", htmlPath);
  process.exit(1);
}

const browserCandidates = [
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"
];
const executablePath = browserCandidates.find((p) => fs.existsSync(p));
if (!executablePath) {
  console.error("Browser Edge/Chrome tidak ditemukan.");
  process.exit(1);
}

console.log(`Rendering ${path.basename(htmlPath)} -> ${path.basename(outPath)} (${FPS}fps, 1080x1920)...`);

const browser = await puppeteer.launch({
  executablePath,
  headless: "new",
  args: ["--no-sandbox", "--disable-gpu-sandbox", "--autoplay-policy=no-user-gesture-required"]
});

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 540, height: 960, deviceScaleFactor: 2 });
  await page.goto(pathToFileURL(htmlPath).href, { waitUntil: "load" });

  const duration = await page.evaluate(() => window.__duration || 108);
  const totalFrames = Math.ceil(duration * FPS);

  // 1. Render complete Voiceover + Horror SFX mix offline via OfflineAudioContext
  console.log("Merender audio voiceover + SFX horor...");
  const wavBase64 = await page.evaluate(async (dur) => {
    if (typeof window.__renderOfflineAudio === "function") {
      return await window.__renderOfflineAudio(dur);
    }
    const sr = 44100;
    const len = Math.ceil(dur * sr);
    const oac = new OfflineAudioContext(2, len, sr);

    const master = oac.createGain();
    master.gain.value = 0.95;
    master.connect(oac.destination);

    // Decode embedded voiceover MP3
    const voEl = document.getElementById("voAudio");
    if (voEl && voEl.src && voEl.src.includes(",")) {
      const bin = atob(voEl.src.split(",")[1]);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const voBuf = await oac.decodeAudioData(bytes.buffer.slice(0));
      const voSrc = oac.createBufferSource();
      voSrc.buffer = voBuf;
      voSrc.connect(master);
      voSrc.start(0);
    }

    // Shared noise buffer for elevator doors, flicker & whisper wind
    const nBuf = oac.createBuffer(1, sr * 4, sr);
    const nd = nBuf.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;

    // Deep beating sub-drone (42Hz + 44.3Hz)
    const lp = oac.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.value = 155;
    const humG = oac.createGain();
    humG.gain.setValueAtTime(0.032, 0);
    humG.gain.setValueAtTime(0.048, 12.5);
    humG.gain.linearRampToValueAtTime(0.075, 39.5);
    humG.gain.linearRampToValueAtTime(0.11, 53.0);
    humG.gain.linearRampToValueAtTime(0.135, 66.0);
    humG.gain.setValueAtTime(0.018, 96.6);
    humG.gain.linearRampToValueAtTime(0.145, 102.0);
    humG.gain.setValueAtTime(0.145, Math.min(106.0, dur));
    humG.gain.linearRampToValueAtTime(0.0001, dur);

    const o1 = oac.createOscillator(); o1.type = "sawtooth"; o1.frequency.value = 42;
    const o2 = oac.createOscillator(); o2.type = "sine"; o2.frequency.value = 44.3;
    o1.connect(lp); o2.connect(lp); lp.connect(humG); humG.connect(master);
    o1.start(0); o2.start(0); o1.stop(dur); o2.stop(dur);

    // Dissonant horror strings pad
    const bp = oac.createBiquadFilter();
    bp.type = "bandpass"; bp.frequency.value = 640; bp.Q.value = 3.8;
    const tG = oac.createGain();
    tG.gain.setValueAtTime(0.0001, 0);
    tG.gain.setValueAtTime(0.008, 12.5);
    tG.gain.linearRampToValueAtTime(0.022, 39.5);
    tG.gain.linearRampToValueAtTime(0.038, 53.0);
    tG.gain.linearRampToValueAtTime(0.055, 66.0);
    tG.gain.setValueAtTime(0.0001, 96.6);
    tG.gain.linearRampToValueAtTime(0.062, 102.0);
    tG.gain.setValueAtTime(0.062, Math.min(106.0, dur));
    tG.gain.linearRampToValueAtTime(0.0001, dur);

    const t1 = oac.createOscillator(); t1.type = "sawtooth"; t1.frequency.value = 554.37;
    const t2 = oac.createOscillator(); t2.type = "triangle"; t2.frequency.value = 587.33;
    const t3 = oac.createOscillator(); t3.type = "sine"; t3.frequency.value = 830.61;
    const lfo = oac.createOscillator(); const lfoG = oac.createGain();
    lfo.frequency.value = 0.42; lfoG.gain.value = 7.5;
    lfo.connect(lfoG); lfoG.connect(t2.frequency);
    t1.connect(bp); t2.connect(bp); t3.connect(bp); bp.connect(tG); tG.connect(master);
    t1.start(0); t2.start(0); t3.start(0); lfo.start(0);
    t1.stop(dur); t2.stop(dur); t3.stop(dur); lfo.stop(dur);

    const beep = (at, f, d, v) => {
      const o = oac.createOscillator(); const g = oac.createGain();
      o.type = "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(0.0001, at + d);
      o.connect(g); g.connect(master); o.start(at); o.stop(at + d + 0.02);
    };
    const thud = (at, f, v, d) => {
      const o = oac.createOscillator(); const g = oac.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(f, at); o.frequency.exponentialRampToValueAtTime(24, at + d);
      g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(0.0001, at + d + 0.05);
      o.connect(g); g.connect(master); o.start(at); o.stop(at + d + 0.08);
    };
    const door = (at, d, v) => {
      const s = oac.createBufferSource(); s.buffer = nBuf;
      const f = oac.createBiquadFilter(); f.type = "bandpass";
      f.frequency.setValueAtTime(260, at); f.frequency.linearRampToValueAtTime(510, at + d * 0.5); f.frequency.linearRampToValueAtTime(200, at + d); f.Q.value = 2.6;
      const g = oac.createGain(); g.gain.setValueAtTime(0.001, at); g.gain.linearRampToValueAtTime(v, at + 0.15); g.gain.exponentialRampToValueAtTime(0.0001, at + d);
      s.connect(f); f.connect(g); g.connect(master); s.start(at); s.stop(at + d + 0.05);
    };
    const flicker = (at, d) => {
      const s = oac.createBufferSource(); s.buffer = nBuf;
      const f = oac.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 2100; f.Q.value = 5.5;
      const g = oac.createGain();
      g.gain.setValueAtTime(0.001, at); g.gain.linearRampToValueAtTime(0.16, at + 0.04);
      g.gain.setValueAtTime(0.02, at + d * 0.4); g.gain.linearRampToValueAtTime(0.18, at + d * 0.6);
      g.gain.exponentialRampToValueAtTime(0.0001, at + d);
      s.connect(f); f.connect(g); g.connect(master); s.start(at); s.stop(at + d + 0.05);
    };
    const groan = (at, d, v) => {
      const o = oac.createOscillator(); const m = oac.createOscillator(); const mg = oac.createGain();
      const f = oac.createBiquadFilter(); const g = oac.createGain();
      o.type = "sawtooth"; o.frequency.setValueAtTime(132, at); o.frequency.exponentialRampToValueAtTime(64, at + d);
      m.frequency.setValueAtTime(22, at); m.frequency.linearRampToValueAtTime(8, at + d); mg.gain.value = 26;
      m.connect(mg); mg.connect(o.frequency);
      f.type = "bandpass"; f.frequency.value = 340; f.Q.value = 5.5;
      g.gain.setValueAtTime(0.001, at); g.gain.linearRampToValueAtTime(v, at + 0.25); g.gain.exponentialRampToValueAtTime(0.0001, at + d);
      o.connect(f); f.connect(g); g.connect(master); o.start(at); m.start(at); o.stop(at + d + 0.05); m.stop(at + d + 0.05);
    };
    const wind = (at, d, v) => {
      const s = oac.createBufferSource(); s.buffer = nBuf;
      const f = oac.createBiquadFilter(); f.type = "bandpass";
      f.frequency.setValueAtTime(460, at); f.frequency.exponentialRampToValueAtTime(1650, at + d * 0.45); f.frequency.exponentialRampToValueAtTime(340, at + d); f.Q.value = 5.2;
      const g = oac.createGain(); g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(v, at + d * 0.35); g.gain.exponentialRampToValueAtTime(0.0001, at + d);
      s.connect(f); f.connect(g); g.connect(master); s.start(at); s.stop(at + d + 0.05);
    };
    const sting = (at, v) => {
      thud(at, 86, v, 1.65);
      wind(at, 2.2, 0.14);
      [698.46, 739.99, 1396.91, 1479.98].forEach((freq, idx) => {
        const o = oac.createOscillator(); const g = oac.createGain();
        o.type = idx >= 2 ? "sine" : "sawtooth";
        o.frequency.setValueAtTime(freq, at); o.frequency.exponentialRampToValueAtTime(freq * 0.82, at + 2.4);
        g.gain.setValueAtTime(0.001, at); g.gain.linearRampToValueAtTime(idx >= 2 ? 0.048 : 0.036, at + 0.06);
        g.gain.exponentialRampToValueAtTime(0.0001, at + 2.5);
        o.connect(g); g.connect(master); o.start(at); o.stop(at + 2.6);
      });
    };

    // Schedule all Lantai 13 SFX cues (tightly synced to exact voiceover timestamps)
    if (dur >= 100) {
      beep(8.3, 1040, 0.14, 0.14);
      door(9.6, 1.1, 0.11);
      thud(11.3, 125, 0.42, 0.28); door(11.3, 1.2, 0.12);
      wind(13.8, 2.2, 0.11);
      door(15.0, 1.6, 0.11);
      sting(43.3, 0.4);
      wind(50.5, 2.4, 0.12);
      thud(53.0, 96, 0.52, 1.0); groan(53.0, 2.0, 0.18); flicker(53.0, 1.2);
      flicker(54.8, 1.1);
      beep(58.0, 622, 0.65, 0.16); flicker(58.0, 0.6);
      sting(64.5, 0.45); groan(64.5, 1.6, 0.14);
      beep(66.0, 1174.66, 0.75, 0.16); beep(66.19, 830.61, 1.1, 0.14); door(66.0, 2.3, 0.15); groan(66.0, 2.2, 0.15);
      sting(72.0, 0.48);
      wind(78.0, 2.8, 0.13);
      sting(84.8, 0.48); flicker(84.8, 0.9);
      door(90.0, 1.0, 0.16); groan(90.0, 1.5, 0.16); thud(90.74, 88, 0.5, 0.5);
      beep(93.2, 520, 0.4, 0.15); thud(93.2, 58, 0.25, 0.35);
      beep(94.5, 485, 0.4, 0.15); thud(94.5, 54, 0.28, 0.35);
      beep(95.8, 445, 0.55, 0.16); thud(95.8, 50, 0.32, 0.5);
      sting(103.8, 0.52); groan(103.8, 2.5, 0.16);

      // Heartbeats
      for (let ht = 38.5; ht <= 44.5; ht += 0.96) { thud(ht, 64, 0.24, 0.17); thud(ht + 0.22, 48, 0.19, 0.17); }
      for (let ht = 59.5; ht <= 64.2; ht += 0.96) { thud(ht, 64, 0.26, 0.17); thud(ht + 0.22, 48, 0.2, 0.17); }
      for (let ht = 80.6; ht <= 89.4; ht += 0.78) { thud(ht, 64, 0.34, 0.17); thud(ht + 0.22, 48, 0.26, 0.17); }
    }

    const rendered = await oac.startRendering();
    // Encode 16-bit stereo WAV
    const numCh = rendered.numberOfChannels;
    const samples = rendered.length;
    const wavBuf = new ArrayBuffer(44 + samples * numCh * 2);
    const view = new DataView(wavBuf);
    const writeStr = (off, s) => { for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); };
    writeStr(0, "RIFF");
    view.setUint32(4, 36 + samples * numCh * 2, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, numCh, true);
    view.setUint32(24, sr, true);
    view.setUint32(28, sr * numCh * 2, true);
    view.setUint16(32, numCh * 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, "data");
    view.setUint32(40, samples * numCh * 2, true);

    const ch0 = rendered.getChannelData(0);
    const ch1 = rendered.getChannelData(1);
    let p = 44;
    for (let i = 0; i < samples; i++) {
      const s0 = Math.max(-1, Math.min(1, ch0[i]));
      const s1 = Math.max(-1, Math.min(1, ch1[i]));
      view.setInt16(p, s0 < 0 ? s0 * 0x8000 : s0 * 0x7fff, true); p += 2;
      view.setInt16(p, s1 < 0 ? s1 * 0x8000 : s1 * 0x7fff, true); p += 2;
    }

    // Convert to base64 in chunks
    const u8 = new Uint8Array(wavBuf);
    let binary = "";
    const chunk = 0x8000;
    for (let i = 0; i < u8.length; i += chunk) {
      binary += String.fromCharCode.apply(null, u8.subarray(i, i + chunk));
    }
    return btoa(binary);
  }, duration);

  fs.writeFileSync(tempWav, Buffer.from(wavBase64, "base64"));

  if (remuxAudioOnly && fs.existsSync(outPath)) {
    console.log("Audio selesai dirender. Menggabungkan audio baru ke MP4 tanpa render ulang video...");
    const tempOut = path.resolve(".tmp-remux.mp4");
    const ffRemux = spawn(ffmpegPath, [
      "-y",
      "-i", outPath,
      "-i", tempWav,
      "-map", "0:v:0",
      "-map", "1:a:0",
      "-c:v", "copy",
      "-c:a", "aac",
      "-b:a", "192k",
      "-movflags", "+faststart",
      "-shortest",
      tempOut
    ], { stdio: ["ignore", "inherit", "pipe"] });
    let err = "";
    ffRemux.stderr.on("data", (d) => { err += d.toString(); });
    const rc = await new Promise((r) => ffRemux.on("close", r));
    if (rc !== 0) {
      console.error("FFmpeg remux error:\n", err.slice(-1200));
      process.exit(rc);
    }
    fs.renameSync(tempOut, outPath);
    const sizeMB = (fs.statSync(outPath).size / (1024 * 1024)).toFixed(2);
    console.log(`\nSELESAI REMUX AUDIO! File: ${outPath} (${sizeMB} MB).`);
    process.exit(0);
  }

  console.log("Audio selesai dirender. Memulai render video frame-by-frame...");

  // 2. Pipe 1080x1920 JPEG frames directly into FFmpeg + mux with rendered WAV
  const ff = spawn(ffmpegPath, [
    "-y",
    "-f", "image2pipe",
    "-vcodec", "mjpeg",
    "-framerate", String(FPS),
    "-i", "pipe:0",
    "-i", tempWav,
    "-c:v", "libx264",
    "-preset", "fast",
    "-crf", "18",
    "-pix_fmt", "yuv420p",
    "-c:a", "aac",
    "-b:a", "192k",
    "-movflags", "+faststart",
    "-shortest",
    outPath
  ], { stdio: ["pipe", "inherit", "pipe"] });

  let ffErr = "";
  ff.stderr.on("data", (d) => { ffErr += d.toString(); });

  const t0 = Date.now();
  for (let f = 0; f < totalFrames; f++) {
    const sec = f / FPS;
    const dataUrl = await page.evaluate((s) => {
      window.__renderAt(s);
      return document.getElementById("stage").toDataURL("image/jpeg", 0.94);
    }, sec);
    const buf = Buffer.from(dataUrl.slice(dataUrl.indexOf(",") + 1), "base64");
    if (!ff.stdin.write(buf)) {
      await new Promise((r) => ff.stdin.once("drain", r));
    }
    if ((f + 1) % (FPS * 10) === 0 || f === totalFrames - 1) {
      const pct = Math.round(((f + 1) / totalFrames) * 100);
      const elapsedSec = ((Date.now() - t0) / 1000).toFixed(1);
      console.log(`Progress: ${pct}% (${f + 1}/${totalFrames} frame, ${elapsedSec}s)`);
    }
  }
  ff.stdin.end();

  const code = await new Promise((resolve) => ff.on("close", resolve));
  if (code !== 0) {
    console.error("FFmpeg error:\n", ffErr.slice(-1200));
    process.exit(code);
  }

  const sizeMB = (fs.statSync(outPath).size / (1024 * 1024)).toFixed(2);
  const totalSec = ((Date.now() - t0) / 1000).toFixed(1);
  console.log(`\nSELESAI! File: ${outPath} (${sizeMB} MB) dalam ${totalSec} detik.`);
} finally {
  await browser.close();
  if (fs.existsSync(tempWav)) fs.unlinkSync(tempWav);
}
