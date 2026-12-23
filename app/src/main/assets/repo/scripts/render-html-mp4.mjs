#!/usr/bin/env node
/**
 * render-html-mp4.mjs
 * Deterministic headless ?render=1 capture using window.seekTo(t) + FFmpeg H.264/AAC/-14 LUFS/faststart mux.
 *
 * Usage:
 *   node scripts/render-html-mp4.mjs --html scene.html --out renders/final.mp4 [--fps 30] [--duration 12] [--audio vo.wav] [--crf 18]
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";

function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const htmlPath = path.resolve(arg("html", "skills/html-to-video-engine/assets/starter-studio.html"));
const outPath = path.resolve(arg("out", "renders/output.mp4"));
const audioPath = arg("audio", null);
const fpsArg = arg("fps", null);
const durArg = arg("duration", null);
const crf = String(arg("crf", "18"));

if (!fs.existsSync(htmlPath)) {
  console.error(`ERROR: HTML composition not found: ${htmlPath}`);
  process.exit(1);
}
if (audioPath && !fs.existsSync(path.resolve(audioPath))) {
  console.error(`ERROR: Audio stem not found: ${audioPath}`);
  process.exit(1);
}

const tmpDir = path.join(path.dirname(outPath), `.tmp_frames_${Date.now()}`);
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.mkdirSync(tmpDir, { recursive: true });

let chromium;
try {
  ({ chromium } = await import("playwright"));
} catch {
  console.error("ERROR: Playwright not installed. Run: npm i -D playwright && npx playwright install chromium");
  fs.rmSync(tmpDir, { recursive: true, force: true });
  process.exit(1);
}

const browser = await chromium.launch({
  args: ["--use-gl=angle", "--disable-dev-shm-usage", "--font-render-hinting=none"]
});

try {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on("pageerror", (err) => console.error(`[PAGE ERROR] ${err.message}`));
  await page.goto(`${pathToFileURL(htmlPath).href}?render=1`, { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.evaluate(async () => {
    if (document.fonts) await document.fonts.ready;
    if (typeof window.seekTo !== "function") {
      throw new Error("Missing deterministic window.seekTo(t) contract");
    }
  });

  const meta = await page.evaluate(() => {
    const el = document.getElementById("composition");
    if (!el) throw new Error("Missing #composition root element");
    return {
      width: Number(el.dataset.width || 1080),
      height: Number(el.dataset.height || 1920),
      fps: Number(el.dataset.fps || 30),
      duration: Number(el.dataset.duration || 12)
    };
  });

  const fps = fpsArg ? Number(fpsArg) : meta.fps;
  const duration = durArg ? Number(durArg) : meta.duration;
  const totalFrames = Math.ceil(duration * fps);
  if (!(fps > 0 && duration > 0 && totalFrames > 0)) {
    throw new Error(`Invalid render params: fps=${fps}, duration=${duration}`);
  }

  await page.setViewportSize({ width: meta.width, height: meta.height });
  const comp = page.locator("#composition");

  console.log(`Rendering ${totalFrames} frames (${meta.width}x${meta.height} @ ${fps}fps, ${duration}s)...`);
  for (let i = 0; i < totalFrames; i++) {
    const t = Math.min(duration, i / fps);
    await page.evaluate((time) => window.seekTo(time), t);
    const frameFile = path.join(tmpDir, `frame_${String(i).padStart(5, "0")}.png`);
    await comp.screenshot({ path: frameFile, timeout: 15000 });
    if ((i + 1) % fps === 0 || i === totalFrames - 1) {
      process.stdout.write(`\rProgress: ${i + 1}/${totalFrames} frames`);
    }
  }
  console.log("\nMuxing MP4 with FFmpeg (H.264, yuv420p, -14 LUFS / -1.2 dBTP, faststart)...");

  const ffArgs = [
    "-y",
    "-framerate", String(fps),
    "-i", path.join(tmpDir, "frame_%05d.png")
  ];

  if (audioPath) {
    ffArgs.push("-i", path.resolve(audioPath));
  }

  ffArgs.push(
    "-c:v", "libx264",
    "-preset", "medium",
    "-crf", crf,
    "-pix_fmt", "yuv420p"
  );

  if (audioPath) {
    ffArgs.push(
      "-af", "loudnorm=I=-14:TP=-1.2:LRA=3.0",
      "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
      "-shortest"
    );
  } else {
    ffArgs.push("-an");
  }

  ffArgs.push("-movflags", "+faststart", outPath);

  execFileSync("ffmpeg", ffArgs, { stdio: "inherit" });
  console.log(`Render complete: ${outPath}`);
} finally {
  await browser.close();
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
