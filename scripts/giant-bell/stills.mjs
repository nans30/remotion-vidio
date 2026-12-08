// usage: node scripts/giant-bell/stills.mjs <outDir> <comp> t1,t2,t3 ...
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "path";
import fs from "fs";

const [outDir, comp, times] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const browserExecutable = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const inputProps = { hasAudio: false };
const c = await selectComposition({ serveUrl, id: comp, inputProps, browserExecutable, chromiumOptions: { gl: "angle" } });
for (const tt of times.split(",")) {
  const frame = Math.min(c.durationInFrames - 1, Math.round(parseFloat(tt) * c.fps));
  const out = path.join(outDir, `t${tt.padStart(5, "0")}.jpeg`);
  await renderStill({ composition: c, serveUrl, output: out, frame, inputProps, imageFormat: "jpeg", jpegQuality: 85, browserExecutable, chromiumOptions: { gl: "angle" } });
  console.log("ok", tt);
}
