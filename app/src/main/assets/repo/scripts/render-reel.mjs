#!/usr/bin/env node
/**
 * render-reel.mjs — Strict Playwright + Edge-TTS one-command reel pipeline:
 *   script.json -> edge-tts voice (-14 LUFS, audio-timed scenes) -> Playwright starter-studio.html?render=1 -> MP4 + 6x3 contact sheet
 *
 * Enforces:
 *   - Real edge-tts voiceover (FAILS if mode === "preview-cue-bed-no-speech" or edge-tts missing)
 *   - Playwright Chromium renderer (NO silent FFmpeg fallback)
 *   - Strict English-only on-screen text check when script.onScreenLanguage === "en"
 *
 * Usage:
 *   node scripts/render-reel.mjs --script examples/telugu-30s-fact/script.json --out examples/telugu-30s-fact/telugu-demo.mp4 --sheet examples/telugu-30s-fact/telugu-demo-sheet.png
 */

import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const args = process.argv.slice(2);
function getArg(name, fallback = null) {
  const idx = args.indexOf(name);
  return idx >= 0 && idx + 1 < args.length ? args[idx + 1] : fallback;
}
const hasFlag = (name) => args.includes(name);

const scriptArg = getArg("--script");
const outArg = getArg("--out", "renders/reel.mp4");
const sheetArg = getArg("--sheet", null);
const voiceArg = getArg("--voice", null);
const rendererPref = getArg("--renderer", "playwright");
const reuseVoice = hasFlag("--reuse-voice");
const workers = Math.max(1, Math.min(4, Number(getArg("--workers", String(Math.min(4, Math.max(1, os.cpus().length))))) || 1));
const fps = Math.max(15, Math.min(60, Number(getArg("--fps", "30")) || 30));
const width = Number(getArg("--width", "1080")) || 1080;
const height = Number(getArg("--height", "1920")) || 1920;

if (!scriptArg) {
  console.error("Usage: node scripts/render-reel.mjs --script <script.json> --out <out.mp4> [--sheet <sheet.png>] [--voice <name>] [--fps 30] [--workers 1..4] [--reuse-voice]");
  process.exit(1);
}
if (hasFlag("--preview-bed")) {
  console.error("[ERROR] --preview-bed is disabled in render-reel.mjs. Real edge-tts speech synthesis is required.");
  process.exit(4);
}
if (rendererPref !== "playwright") {
  console.error(`[ERROR] Only --renderer playwright is allowed (requested: ${rendererPref}). FFmpeg fallback is disabled.`);
  process.exit(3);
}

const scriptPath = path.resolve(scriptArg);
const outMp4 = path.resolve(outArg);
const outDir = path.dirname(outMp4);
const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "mss-reel-"));
const voiceScript = path.resolve("scripts/build-voice-edge.py");
const starterHtml = path.resolve("skills/html-to-video-engine/assets/starter-studio.html");

if (!fs.existsSync(scriptPath)) {
  console.error(`[ERROR] script.json not found: ${scriptPath}`);
  process.exit(1);
}
if (!fs.existsSync(starterHtml)) {
  console.error(`[ERROR] starter-studio.html not found: ${starterHtml}`);
  process.exit(1);
}
fs.mkdirSync(outDir, { recursive: true });

function detectPython() {
  for (const bin of process.platform === "win32" ? ["python", "py", "python3"] : ["python3", "python"]) {
    const r = spawnSync(bin, ["--version"], { encoding: "utf8" });
    if (r.status === 0) return bin;
  }
  console.error("[ERROR] Python 3.11+ not found on PATH.");
  process.exit(2);
}

function requireCmd(bin, hint) {
  const r = spawnSync(bin, ["-version"], { encoding: "utf8" });
  if (r.status !== 0 && r.error) {
    console.error(`[ERROR] Required binary '${bin}' not found. ${hint}`);
    process.exit(2);
  }
}

function assertEnglishOnScreen(scriptData) {
  const onScreenLang = String(scriptData.onScreenLanguage || "en").toLowerCase();
  if (!onScreenLang.startsWith("en")) return;
  const teluguRe = /[\u0C00-\u0C7F]/;
  const violations = [];
  if (teluguRe.test(String(scriptData.title || ""))) violations.push(`title: "${scriptData.title}"`);
  for (const sc of scriptData.scenes || []) {
    for (const key of ["badge", "sourceLabel", "heroStat", "heroLabel", "heroStatAlt", "heroLabelAlt", "caption", "accentWord"]) {
      const val = String(sc[key] || "");
      if (teluguRe.test(val)) violations.push(`scene[${sc.id}].${key}: "${val}"`);
    }
  }
  if (violations.length) {
    console.error("[ERROR] Telugu characters found in English-only on-screen fields:\n  - " + violations.join("\n  - "));
    process.exit(5);
  }
}

function loadPlaywright() {
  try {
    return require("playwright");
  } catch {
    console.error(
      "[ERROR] 'playwright' is not installed.\n" +
      "Install it locally (Windows 11 / Mac / Linux):\n" +
      "  npm install\n" +
      "  npx playwright install chromium"
    );
    process.exit(3);
  }
}

async function renderChunk(pw, timings, startFrame, endFrame, segPath, chunkIdx) {
  const launchArgs = [
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--disable-dev-shm-usage",
  ];
  if (process.platform === "linux") launchArgs.push("--no-sandbox");

  const browser = await pw.chromium.launch({ args: launchArgs });
  try {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    const pageErrors = [];
    page.on("pageerror", (err) => pageErrors.push(String(err)));
    page.on("console", (msg) => {
      if (msg.type() === "error") pageErrors.push(msg.text());
    });

    const url = `${pathToFileURL(starterHtml).href}?render=1`;
    await page.goto(url, { waitUntil: "networkidle" });
    await page.waitForFunction(() => window.__studioReady === true, { timeout: 15000 });
    await page.evaluate(async (cfg) => {
      if (document.fonts) await document.fonts.ready;
      window.loadProject(cfg);
      if (document.fonts) await document.fonts.ready;
    }, timings);

    const ff = spawn(
      "ffmpeg",
      [
        "-y", "-hide_banner", "-loglevel", "error",
        "-f", "image2pipe", "-vcodec", "mjpeg", "-framerate", String(fps), "-i", "-",
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p",
        segPath,
      ],
      { stdio: ["pipe", "inherit", "inherit"] }
    );
    const ffDone = new Promise((resolve, reject) => {
      ff.on("error", reject);
      ff.on("close", (code) => code === 0 ? resolve() : reject(new Error(`FFmpeg chunk ${chunkIdx} exited ${code}`)));
    });

    for (let i = startFrame; i < endFrame; i++) {
      const t = i / fps;
      const dataUrl = await page.evaluate((timeSec) => {
        window.seekTo(timeSec);
        return document.getElementById("stage-canvas").toDataURL("image/jpeg", 0.90);
      }, t);
      const buf = Buffer.from(dataUrl.slice(dataUrl.indexOf(",") + 1), "base64");
      if (!ff.stdin.write(buf)) {
        await new Promise((res) => ff.stdin.once("drain", res));
      }
    }
    ff.stdin.end();
    await ffDone;
    if (pageErrors.length) {
      throw new Error(`Browser errors in chunk ${chunkIdx}:\n  - ${pageErrors.join("\n  - ")}`);
    }
    console.log(`      worker ${chunkIdx}: done frames ${startFrame}..${endFrame - 1}`);
  } finally {
    await browser.close();
  }
}

async function renderWithPlaywright(pw, timings, audioWav, targetMp4) {
  const totalFrames = Math.ceil(Number(timings.duration || 30) * fps);
  const effectiveWorkers = Math.min(workers, Math.max(1, Math.ceil(totalFrames / 60)));
  const chunkSize = Math.ceil(totalFrames / effectiveWorkers);
  console.log(`      using ${effectiveWorkers} parallel Playwright worker(s) for ${totalFrames} frames`);

  const jobs = [];
  const segPaths = [];
  for (let w = 0; w < effectiveWorkers; w++) {
    const startF = w * chunkSize;
    const endF = Math.min(totalFrames, (w + 1) * chunkSize);
    if (startF >= endF) continue;
    const segPath = path.join(workDir, `chunk_${String(w).padStart(2, "0")}.mp4`);
    segPaths.push(segPath);
    jobs.push(renderChunk(pw, timings, startF, endF, segPath, w));
  }
  await Promise.all(jobs);

  const listPath = path.join(workDir, "chunks.txt");
  fs.writeFileSync(listPath, segPaths.map((p) => `file '${p.replace(/\\/g, "/")}'`).join("\n"), "utf8");
  const muxRes = spawnSync(
    "ffmpeg",
    [
      "-y", "-hide_banner", "-loglevel", "error",
      "-f", "concat", "-safe", "0", "-i", listPath,
      "-i", audioWav,
      "-map", "0:v:0", "-map", "1:a:0",
      "-c:v", "copy",
      "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
      "-movflags", "+faststart",
      "-shortest",
      targetMp4,
    ],
    { stdio: "inherit" }
  );
  if (muxRes.status !== 0) throw new Error("FFmpeg final concat + audio mux failed");
}

function generateContactSheet(mp4Path, sheetOut, totalDur) {
  const cols = 6;
  const rows = 3;
  const total = cols * rows;
  const tw = 216;
  const th = 384;
  const tilesDir = path.join(workDir, "tiles");
  fs.mkdirSync(tilesDir, { recursive: true });

  for (let i = 0; i < total; i++) {
    const t = Math.min(Math.max(0, totalDur - 0.12), (i / (total - 1)) * totalDur);
    const tile = path.join(tilesDir, `tile_${String(i).padStart(2, "0")}.png`);
    const label = `${t.toFixed(2)}s`.replace(":", "\\:");
    const res = spawnSync(
      "ffmpeg",
      [
        "-y", "-hide_banner", "-loglevel", "error",
        "-ss", t.toFixed(3),
        "-i", mp4Path,
        "-frames:v", "1",
        "-vf", `scale=${tw}:${th},drawbox=x=6:y=6:w=96:h=30:color=0x000000@0.75:t=fill,drawtext=text='${label}':x=14:y=12:fontsize=20:fontcolor=0xFACC15`,
        tile,
      ],
      { stdio: "inherit" }
    );
    if (res.status !== 0) throw new Error(`Contact sheet tile ${i} failed`);
  }

  fs.mkdirSync(path.dirname(sheetOut), { recursive: true });
  const tileRes = spawnSync(
    "ffmpeg",
    [
      "-y", "-hide_banner", "-loglevel", "error",
      "-framerate", "1",
      "-i", path.join(tilesDir, "tile_%02d.png"),
      "-vf", `tile=${cols}x${rows}:padding=6:margin=8:color=0x05070D`,
      "-frames:v", "1",
      sheetOut,
    ],
    { stdio: "inherit" }
  );
  if (tileRes.status !== 0) throw new Error("Contact sheet grid stitch failed");
}

async function main() {
  requireCmd("ffmpeg", "Install FFmpeg (Windows 11: winget install Gyan.FFmpeg)");
  const pw = loadPlaywright();

  const rawScript = JSON.parse(fs.readFileSync(scriptPath, "utf8"));
  assertEnglishOnScreen(rawScript);

  const voiceOutDir = path.join(outDir, "voice");
  const timingsPath = path.join(voiceOutDir, "timings.json");
  let voiceInfo;

  if (reuseVoice && fs.existsSync(timingsPath)) {
    const existing = JSON.parse(fs.readFileSync(timingsPath, "utf8"));
    if (existing.mode !== "edge-tts" || !fs.existsSync(existing.audioFile)) {
      console.error(`[ERROR] Cannot --reuse-voice: invalid or non-speech timings (${existing.mode}).`);
      process.exit(4);
    }
    voiceInfo = {
      mode: existing.mode,
      voice: existing.voice,
      audio: existing.audioFile,
      timings: timingsPath,
      duration_sec: existing.duration,
      measured_lufs: existing.loudness?.measured_i || "unknown",
    };
    console.log(`[1/4] Reusing verified Edge-TTS audio (${timingsPath})...`);
  } else {
    const py = detectPython();
    const pyArgs = [voiceScript, "--script", scriptPath, "--out-dir", voiceOutDir];
    if (voiceArg) pyArgs.push("--voice", voiceArg);
    console.log(`[1/4] Synthesizing real Edge-TTS voice & audio-driven timings via ${py}...`);
    const vRes = spawnSync(py, pyArgs, { encoding: "utf8" });
    if (vRes.status !== 0) {
      process.stderr.write(vRes.stderr || "");
      process.stderr.write(vRes.stdout || "");
      process.exit(vRes.status || 1);
    }
    voiceInfo = JSON.parse(vRes.stdout.trim().split(/\r?\n/).pop());
  }

  if (voiceInfo.mode !== "edge-tts" || voiceInfo.mode === "preview-cue-bed-no-speech") {
    console.error(`[ERROR] Refusing to render non-speech audio mode: ${voiceInfo.mode}`);
    process.exit(4);
  }

  const timings = JSON.parse(fs.readFileSync(voiceInfo.timings, "utf8"));
  assertEnglishOnScreen(timings);
  console.log(`      mode=${voiceInfo.mode}, voice=${voiceInfo.voice}, duration=${voiceInfo.duration_sec}s, loudness=${voiceInfo.measured_lufs} LUFS`);
  for (const sc of timings.scenes) {
    console.log(`      scene ${sc.id}: ${sc.start.toFixed(2)}s -> ${sc.end.toFixed(2)}s (${sc.badge})`);
  }

  console.log(`[2/4] Rendering ${width}x${height} @ ${fps}fps via Playwright Chromium (image2pipe)...`);
  await renderWithPlaywright(pw, timings, voiceInfo.audio, outMp4);

  let sheetPath = null;
  if (sheetArg) {
    sheetPath = path.resolve(sheetArg);
    console.log(`[3/4] Generating 6x3 contact sheet -> ${sheetPath}`);
    generateContactSheet(outMp4, sheetPath, timings.duration);
  } else {
    console.log("[3/4] Skipping contact sheet (pass --sheet <path.png> to enable).");
  }

  const stat = fs.statSync(outMp4);
  console.log(`[4/4] Done: ${outMp4} (${(stat.size / (1024 * 1024)).toFixed(2)} MB) via playwright-html-canvas`);
  console.log(JSON.stringify({
    ok: true,
    outMp4,
    sizeBytes: stat.size,
    renderer: "playwright-html-canvas",
    voiceMode: voiceInfo.mode,
    voice: voiceInfo.voice,
    durationSec: timings.duration,
    measuredLufs: voiceInfo.measured_lufs,
    sheetPath,
  }));
}

main().catch((err) => {
  console.error("[ERROR]", err.message || err);
  process.exit(1);
}).finally(() => {
  try { fs.rmSync(workDir, { recursive: true, force: true }); } catch {}
});
