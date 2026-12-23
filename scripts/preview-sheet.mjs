#!/usr/bin/env node
/**
 * preview-sheet.mjs
 * Renders a fast low-res timestamped contact sheet (default 6x3) via Playwright + FFmpeg
 * to catch text overlaps and safe-zone clipping BEFORE full HD rendering.
 *
 * Usage:
 *   node scripts/preview-sheet.mjs --html path/to/scene.html --out renders/sheet.png [--cols 6] [--rows 3] [--duration 12]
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
const outPath = path.resolve(arg("out", "renders/contact-sheet.png"));
const cols = Number(arg("cols", 6));
const rows = Number(arg("rows", 3));
const overrideDur = arg("duration", null);
const totalTiles = cols * rows;

if (!fs.existsSync(htmlPath)) {
  console.error(`ERROR: HTML file not found: ${htmlPath}`);
  process.exit(1);
}

const tmpDir = path.join(path.dirname(outPath), `.tmp_sheet_${Date.now()}`);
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
  const targetUrl = `${pathToFileURL(htmlPath).href}?render=1`;
  await page.goto(targetUrl, { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.evaluate(async () => {
    if (document.fonts) await document.fonts.ready;
  });

  const meta = await page.evaluate(() => {
    const el = document.getElementById("composition");
    return {
      width: Number(el?.dataset.width || 1080),
      height: Number(el?.dataset.height || 1920),
      duration: Number(el?.dataset.duration || 12)
    };
  });
  const duration = overrideDur ? Number(overrideDur) : meta.duration;
  if (!(duration > 0)) throw new Error("Invalid composition duration <= 0");

  await page.setViewportSize({ width: meta.width, height: meta.height });

  for (let i = 0; i < totalTiles; i++) {
    const t = totalTiles > 1 ? (i / (totalTiles - 1)) * duration : 0;
    await page.evaluate((time) => {
      if (typeof window.seekTo === "function") window.seekTo(time);
    }, t);
    const rawTile = path.join(tmpDir, `raw_${String(i).padStart(3, "0")}.png`);
    const labeledTile = path.join(tmpDir, `tile_${String(i).padStart(3, "0")}.png`);
    const comp = page.locator("#composition");
    await comp.screenshot({ path: rawTile });
    execFileSync("ffmpeg", [
      "-y", "-i", rawTile,
      "-vf", `scale=270:-1,drawbox=x=0:y=0:w=96:h=26:color=black@0.75:t=fill,drawtext=text='${t.toFixed(2)}s':x=8:y=6:fontsize=16:fontcolor=yellow`,
      labeledTile
    ], { stdio: "ignore" });
  }

  execFileSync("ffmpeg", [
    "-y",
    "-framerate", "1",
    "-i", path.join(tmpDir, "tile_%03d.png"),
    "-vf", `tile=${cols}x${rows}`,
    "-frames:v", "1",
    outPath
  ], { stdio: "inherit" });

  console.log(`Contact sheet saved: ${outPath} (${cols}x${rows}, duration=${duration}s)`);
} finally {
  await browser.close();
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
