#!/usr/bin/env node
/**
 * render-reel.mjs — One-command reel pipeline:
 *   script.json -> voice (edge-tts + -14 LUFS) -> animation (Playwright OR FFmpeg+libass Telugu fallback) -> MP4 + 6x3 contact sheet
 *
 * Free tools only. Optimized for Windows 11 (16 GB RAM, Intel Iris Xe).
 *
 * Usage:
 *   node scripts/render-reel.mjs --script examples/telugu-30s-fact/script.json --out renders/telugu-demo.mp4 --sheet renders/telugu-demo-sheet.png
 *   node scripts/render-reel.mjs --script examples/telugu-30s-fact/script.json --out renders/telugu-demo.mp4 --renderer ffmpeg --preview-bed
 */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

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
const rendererPref = getArg("--renderer", "auto");
const fps = Math.max(15, Math.min(60, Number(getArg("--fps", "30")) || 30));
const width = Number(getArg("--width", "1080")) || 1080;
const height = Number(getArg("--height", "1920")) || 1920;
const allowPreviewBed = hasFlag("--preview-bed");

if (!scriptArg) {
  console.error("Usage: node scripts/render-reel.mjs --script <script.json> --out <out.mp4> [--sheet <sheet.png>] [--voice <name>] [--renderer auto|playwright|ffmpeg] [--preview-bed]");
  process.exit(1);
}

const scriptPath = path.resolve(scriptArg);
const outMp4 = path.resolve(outArg);
const outDir = path.dirname(outMp4);
const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "mss-reel-"));
const voiceScript = path.resolve("scripts/build-voice-edge.py");
const starterHtml = path.resolve("skills/html-to-video-engine/assets/starter-studio.html");
const fontsDir = path.resolve("skills/html-to-video-engine/assets/fonts");

if (!fs.existsSync(scriptPath)) {
  console.error(`[ERROR] script.json not found: ${scriptPath}`);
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

function escapeAssText(s) {
  return String(s || "")
    .replace(/\\/g, "\\\\")
    .replace(/\{/g, "(")
    .replace(/\}/g, ")")
    .replace(/\r?\n/g, "\\N");
}

function toAssColor(hex, alphaHex = "00") {
  const clean = String(hex || "#FFFFFF").replace("#", "").padEnd(6, "F").slice(0, 6);
  const r = clean.slice(0, 2);
  const g = clean.slice(2, 4);
  const b = clean.slice(4, 6);
  return `&H${alphaHex}${b}${g}${r}`.toUpperCase();
}

function formatAssTime(sec) {
  const totalCs = Math.max(0, Math.round(sec * 100));
  const cs = totalCs % 100;
  const s = Math.floor(totalCs / 100) % 60;
  const m = Math.floor(totalCs / 6000) % 60;
  const h = Math.floor(totalCs / 360000);
  return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;
}

function wrapLines(text, maxChars = 24) {
  const words = String(text || "").trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = "";
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (test.length > maxChars && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 3);
}

function escapeFilterPath(p) {
  // FFmpeg filtergraph escaping for Windows/Linux paths
  return p.replace(/\\/g, "/").replace(/:/g, "\\:").replace(/'/g, "\\'");
}

function buildAssSubtitles(timings, assPath, w, h) {
  const scenes = timings.scenes || [];
  const captions = timings.captions || [];
  const totalDur = Number(timings.duration || 30);

  // Generous mobile-first Noto Sans Telugu sizes (libass uses PlayResY=1920).
  // Safe zones: top 14% (~269px), bottom 22% (~422px -> max y = 1498px), sides 8% (~86px)
  const badgeFont = Math.round(w * 0.048);   // ~52px
  const srcFont = Math.round(w * 0.032);     // ~35px
  const beatFont = Math.round(w * 0.038);    // ~41px
  const numFont = Math.round(w * 0.132);     // ~143px
  const labelFont = Math.round(w * 0.050);   // ~54px
  const capFont = Math.round(w * 0.068);     // ~73px
  const marginSide = Math.round(w * 0.088);

  const header = `[Script Info]
ScriptType: v4.00+
PlayResX: ${w}
PlayResY: ${h}
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Badge,Noto Sans Telugu,${badgeFont},&H0015CCFA,&H0015CCFA,&H00190F0B,&HCC190F0B,-1,0,0,0,100,100,0,0,3,16,0,8,${marginSide},${marginSide},${Math.round(h * 0.148)},1
Style: Source,Noto Sans Telugu,${srcFont},&H00F2ECE6,&H00F2ECE6,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,3,1,8,${marginSide},${marginSide},${Math.round(h * 0.205)},1
Style: BeatTag,Noto Sans Telugu,${beatFont},&H00F8BD38,&H00F8BD38,&H00000000,&H00000000,-1,0,0,0,100,100,0,0,1,3,1,8,${marginSide},${marginSide},${Math.round(h * 0.236)},1
Style: HeroStat,Noto Sans Telugu,${numFont},&H0015CCFA,&H0015CCFA,&H00080A12,&H90000000,-1,0,0,0,100,100,0,0,1,6,3,5,${marginSide},${marginSide},0,1
Style: HeroSub,Noto Sans Telugu,${labelFont},&H00FFFFFF,&H00FFFFFF,&H00080A12,&H90000000,-1,0,0,0,100,100,0,0,1,4,2,5,${marginSide},${marginSide},0,1
Style: Caption,Noto Sans Telugu,${capFont},&H00FFFFFF,&H0015CCFA,&H000B0F19,&HD80B0F19,-1,0,0,0,100,100,0,0,3,18,0,2,${marginSide},${marginSide},${Math.round(h * 0.244)},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;

  const events = [];
  for (let idx = 0; idx < scenes.length; idx++) {
    const sc = scenes[idx];
    const s = Number(sc.start || 0);
    const e = Number(sc.end || s + 5);
    const mid = Math.min(e - 0.1, s + Math.min(2.5, (e - s) * 0.5));
    const accent = toAssColor(sc.accent || "#FACC15", "00");
    const badge = escapeAssText(sc.badge || `SCENE ${(sc.id || 0) + 1}`);
    const fadA = idx === 0 ? "" : "\\fad(120,80)";

    events.push(`Dialogue: 3,${formatAssTime(s)},${formatAssTime(e)},Badge,,0,0,0,,{\\c${accent}\\3c&H0020140B&\\bord16}${badge}`);

    if (sc.sourceLabel) {
      events.push(`Dialogue: 2,${formatAssTime(s)},${formatAssTime(e)},Source,,0,0,0,,${escapeAssText(sc.sourceLabel)}`);
    }

    // Two crisp visual sub-beats every ~2.5s; frame 0 renders immediately with no fade!
    if (sc.heroStat) {
      const x1 = Math.round(w * 0.50);
      const y1 = Math.round(h * 0.345);
      events.push(`Dialogue: 2,${formatAssTime(s)},${formatAssTime(mid)},HeroStat,,0,0,0,,{\\pos(${x1},${y1})\\c${accent}${fadA}}${escapeAssText(sc.heroStat)}`);
      if (sc.heroLabel) {
        events.push(`Dialogue: 2,${formatAssTime(s)},${formatAssTime(mid)},HeroSub,,0,0,0,,{\\pos(${x1},${Math.round(h * 0.422)})${fadA}}${escapeAssText(sc.heroLabel)}`);
      }
    }
    const statB = sc.heroStatAlt || sc.heroStat || "";
    const labelB = sc.heroLabelAlt || sc.heroLabel || "";
    if (statB) {
      const x2 = Math.round(w * 0.50);
      const y2 = Math.round(h * 0.345);
      events.push(`Dialogue: 2,${formatAssTime(mid)},${formatAssTime(e)},HeroStat,,0,0,0,,{\\pos(${x2},${y2})\\c&H00F8BD38&\\fad(110,80)}${escapeAssText(statB)}`);
      if (labelB) {
        events.push(`Dialogue: 2,${formatAssTime(mid)},${formatAssTime(e)},HeroSub,,0,0,0,,{\\pos(${x2},${Math.round(h * 0.422)})\\fad(130,80)}${escapeAssText(labelB)}`);
      }
    }

    if (sc.beatTagA) {
      events.push(`Dialogue: 2,${formatAssTime(s)},${formatAssTime(mid)},BeatTag,,0,0,0,,${escapeAssText(sc.beatTagA)}`);
    }
    if (sc.beatTagB) {
      events.push(`Dialogue: 2,${formatAssTime(mid)},${formatAssTime(e)},BeatTag,,0,0,0,,{\\c&H0099D334&}${escapeAssText(sc.beatTagB)}`);
    }
  }

  for (let idx = 0; idx < captions.length; idx++) {
    const cap = captions[idx];
    const s = Number(cap.start || 0);
    const e = Number(cap.end || totalDur);
    const accentWord = String(cap.accent || "").trim();
    const lines = wrapLines(cap.text || "", 22);
    const rendered = lines
      .map((line) => {
        const words = line.split(/\s+/).map((word) => {
          const esc = escapeAssText(word);
          if (accentWord && word.toLowerCase().includes(accentWord.toLowerCase())) {
            return `{\\c&H0015CCFA&}${esc}{\\c&H00FFFFFF&}`;
          }
          return esc;
        });
        return words.join(" ");
      })
      .join("\\N");
    // Frame 0 caption is instant (no blank hook frame on auto-play!)
    const fadTag = idx === 0 ? "" : "{\\fad(100,80)}";
    events.push(`Dialogue: 4,${formatAssTime(s)},${formatAssTime(e)},Caption,,0,0,0,,${fadTag}${rendered}`);
  }

  fs.writeFileSync(assPath, header + events.join("\n") + "\n", "utf8");
}

function drawCharAndPropBoxes(cx, px, enableExpr, sc, w, h) {
  const accent = (sc.accent || "#FACC15").replace("#", "0x");
  const en = `:enable='${enableExpr}'`;
  const charY = Math.round(h * 0.562);
  const propY = Math.round(h * 0.535);
  const propW = sc.prop === "chart" ? 236 : 200;
  const propH = 148;

  const list = [
    // Grounded violet contact shadow beneath character
    `drawbox=x=${cx - 88}:y=${charY + 86}:w=176:h=22:color=0x2E1A5B@0.78:t=fill${en}`,
    // Bigger articulated host character (legs, shoes, torso, jacket stripe, arms, hands, head, eyes, brows, mouth)
    `drawbox=x=${cx - 42}:y=${charY + 26}:w=30:h=62:color=0x1E293B:t=fill${en}`,
    `drawbox=x=${cx + 12}:y=${charY + 26}:w=30:h=62:color=0x1E293B:t=fill${en}`,
    `drawbox=x=${cx - 58}:y=${charY + 72}:w=48:h=20:color=${accent}:t=fill${en}`,
    `drawbox=x=${cx + 10}:y=${charY + 72}:w=48:h=20:color=${accent}:t=fill${en}`,
    `drawbox=x=${cx - 64}:y=${charY - 56}:w=128:h=86:color=0x1E293B:t=fill${en}`,
    `drawbox=x=${cx - 12}:y=${charY - 46}:w=24:h=68:color=${accent}:t=fill${en}`,
    // Expressive arms
    `drawbox=x=${cx - 102}:y=${charY - 44}:w=38:h=26:color=0x38BDF8:t=fill${en}`,
    `drawbox=x=${cx + 64}:y=${charY - 44}:w=38:h=26:color=0x38BDF8:t=fill${en}`,
    `drawbox=x=${cx - 118}:y=${charY - 48}:w=22:h=30:color=0xFDE68A:t=fill${en}`,
    `drawbox=x=${cx + 96}:y=${charY - 48}:w=22:h=30:color=0xFDE68A:t=fill${en}`,
    // Head + eyes + pupils + mouth
    `drawbox=x=${cx - 68}:y=${charY - 150}:w=136:h=100:color=0x38BDF8:t=fill${en}`,
    `drawbox=x=${cx - 38}:y=${charY - 120}:w=24:h=24:color=0xFFFFFF:t=fill${en}`,
    `drawbox=x=${cx + 14}:y=${charY - 120}:w=24:h=24:color=0xFFFFFF:t=fill${en}`,
    `drawbox=x=${cx - 28}:y=${charY - 113}:w=12:h=12:color=0x0B0F19:t=fill${en}`,
    `drawbox=x=${cx + 22}:y=${charY - 113}:w=12:h=12:color=0x0B0F19:t=fill${en}`,
    // Scene-aware mouth expression
    sc.expr === "shocked"
      ? `drawbox=x=${cx - 14}:y=${charY - 80}:w=28:h=20:color=0x0B0F19:t=fill${en}`
      : `drawbox=x=${cx - 22}:y=${charY - 76}:w=44:h=11:color=0x0B0F19:t=fill${en}`,
    // Prop pedestal on opposite side of stage
    `drawbox=x=${px - Math.round(propW / 2)}:y=${propY - Math.round(propH / 2)}:w=${propW}:h=${propH}:color=0x0F172A@0.90:t=fill${en}`,
    `drawbox=x=${px - Math.round(propW / 2)}:y=${propY - Math.round(propH / 2)}:w=${propW}:h=8:color=${accent}:t=fill${en}`,
  ];

  if (sc.prop === "chart") {
    list.push(`drawbox=x=${px - 74}:y=${propY + 12}:w=56:h=46:color=0xFB923C:t=fill${en}`);
    list.push(`drawbox=x=${px + 18}:y=${propY - 52}:w=56:h=110:color=0xFACC15:t=fill${en}`);
  } else if (sc.prop === "sun") {
    list.push(`drawbox=x=${px - 54}:y=${propY - 54}:w=108:h=108:color=0xF97316:t=fill${en}`);
    list.push(`drawbox=x=${px - 32}:y=${propY - 32}:w=64:h=64:color=0xFEF08A:t=fill${en}`);
  } else if (sc.prop === "lightning") {
    list.push(`drawbox=x=${px - 22}:y=${propY - 56}:w=38:h=54:color=0xFACC15:t=fill${en}`);
    list.push(`drawbox=x=${px - 4}:y=${propY - 14}:w=38:h=62:color=0xFFFFFF:t=fill${en}`);
  } else if (sc.prop === "gears") {
    list.push(`drawbox=x=${px - 56}:y=${propY - 38}:w=54:h=54:color=0x38BDF8:t=fill${en}`);
    list.push(`drawbox=x=${px + 6}:y=${propY - 10}:w=50:h=50:color=0xA78BFA:t=fill${en}`);
  } else if (sc.prop === "gauge") {
    list.push(`drawbox=x=${px - 72}:y=${propY - 16}:w=144:h=34:color=0x334155:t=fill${en}`);
    list.push(`drawbox=x=${px - 72}:y=${propY - 16}:w=112:h=34:color=0xFB7185:t=fill${en}`);
  } else {
    list.push(`drawbox=x=${px - 54}:y=${propY - 40}:w=108:h=80:color=${accent}:t=fill${en}`);
    list.push(`drawbox=x=${px - 24}:y=${propY - 16}:w=48:h=32:color=0x064E3B:t=fill${en}`);
  }
  return list;
}

function makeSceneVectorDraw(sc, s, e, mid, w, h) {
  const accent = (sc.accent || "#FACC15").replace("#", "0x");
  const bg = (sc.bgTop || "#131C31").replace("#", "0x");
  const bgAlt = (sc.bgBot || "#0B0F19").replace("#", "0x");
  const leftX = Math.round(w * 0.28);
  const rightX = Math.round(w * 0.72);

  return [
    // Background color base per scene
    `drawbox=x=0:y=0:w=${w}:h=${h}:color=${bg}:t=fill`,
    // Distinct accent band flip on 2.5s sub-beat so every 2.5s visibly shifts the frame!
    `drawbox=x=0:y=0:w=${Math.round(w * 0.10)}:h=${Math.round(h * 0.62)}:color=${accent}@0.22:t=fill:enable='lt(t,${mid.toFixed(3)})'`,
    `drawbox=x=${Math.round(w * 0.90)}:y=0:w=${Math.round(w * 0.10)}:h=${Math.round(h * 0.62)}:color=${accent}@0.22:t=fill:enable='gte(t,${mid.toFixed(3)})'`,
    // Stage floor deck
    `drawbox=x=0:y=${Math.round(h * 0.60)}:w=${w}:h=${Math.round(h * 0.40)}:color=${bgAlt}@0.96:t=fill`,
    `drawbox=x=0:y=${Math.round(h * 0.60)}:w=${w}:h=6:color=${accent}@0.80:t=fill`,
    // Hero stat card framing (upper middle, clears 23% BeatTag and sits cleanly above character)
    `drawbox=x=${Math.round(w * 0.085)}:y=${Math.round(h * 0.275)}:w=${Math.round(w * 0.83)}:h=${Math.round(h * 0.18)}:color=0x0B0F19@0.72:t=fill`,
    `drawbox=x=${Math.round(w * 0.085)}:y=${Math.round(h * 0.275)}:w=${Math.round(w * 0.83)}:h=8:color=${accent}:t=fill`,
    // Sub-beat A (0..2.5s): Character LEFT, Prop RIGHT
    ...drawCharAndPropBoxes(leftX, rightX, `lt(t,${mid.toFixed(3)})`, sc, w, h),
    // Sub-beat B (2.5..5.0s): Character RIGHT, Prop LEFT — guaranteed real visual swap!
    ...drawCharAndPropBoxes(rightX, leftX, `gte(t,${mid.toFixed(3)})`, sc, w, h),
  ];
}

function renderWithFfmpegFallback(timings, audioWav, targetMp4) {
  const scenes = timings.scenes || [];
  const totalDur = Number(timings.duration || 30);
  const segPaths = [];

  for (let i = 0; i < scenes.length; i++) {
    const sc = scenes[i];
    const s = Number(sc.start || 0);
    const e = Number(sc.end || s + 5);
    const dur = Math.max(0.5, e - s);
    const mid = dur * 0.5;
    const segMp4 = path.join(workDir, `seg_${String(i).padStart(2, "0")}.mp4`);
    const filters = makeSceneVectorDraw(sc, 0, dur, mid, width, height);
    const vf = filters.join(",") + `,format=yuv420p`;

    const res = spawnSync(
      "ffmpeg",
      [
        "-y", "-hide_banner", "-loglevel", "error",
        "-f", "lavfi",
        "-i", `color=c=0x0B0F19:s=${width}x${height}:r=${fps}:d=${dur.toFixed(3)}`,
        "-vf", vf,
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "22", "-pix_fmt", "yuv420p",
        segMp4,
      ],
      { stdio: "inherit" }
    );
    if (res.status !== 0) {
      throw new Error(`FFmpeg failed while rendering scene ${i + 1}`);
    }
    segPaths.push(segMp4);
  }

  const listPath = path.join(workDir, "scenes.txt");
  fs.writeFileSync(listPath, segPaths.map((p) => `file '${p.replace(/\\/g, "/")}'`).join("\n"), "utf8");
  const joinedMp4 = path.join(workDir, "joined.mp4");
  const catRes = spawnSync(
    "ffmpeg",
    ["-y", "-hide_banner", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", listPath, "-c", "copy", joinedMp4],
    { stdio: "inherit" }
  );
  if (catRes.status !== 0) throw new Error("FFmpeg concat failed");

  const assPath = path.join(workDir, "captions.ass");
  buildAssSubtitles(timings, assPath, width, height);

  // Overlay safe-zone-compliant progress bar + HarfBuzz-shaped Telugu captions via libass
  const progY = Math.round(height * 0.768);
  const progW = Math.round(width * 0.80);
  const progX = Math.round(width * 0.10);
  const assFilter = `ass='${escapeFilterPath(assPath)}':fontsdir='${escapeFilterPath(fontsDir)}'`;
  const vfFinal = [
    assFilter,
    `drawbox=x=${progX}:y=${progY}:w=${progW}:h=8:color=0xFFFFFF@0.22:t=fill`,
    `drawbox=x=${progX}:y=${progY}:w='max(8\\,round(${progW}*min(1\\,t/${totalDur.toFixed(3)})))':h=8:color=0xFACC15:t=fill`,
    "format=yuv420p",
  ].join(",");

  const muxRes = spawnSync(
    "ffmpeg",
    [
      "-y", "-hide_banner", "-loglevel", "error",
      "-i", joinedMp4,
      "-i", audioWav,
      "-vf", vfFinal,
      "-map", "0:v:0", "-map", "1:a:0",
      "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
      "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
      "-movflags", "+faststart",
      "-shortest",
      targetMp4,
    ],
    { stdio: "inherit" }
  );
  if (muxRes.status !== 0) throw new Error("FFmpeg final mux + libass burn failed");
}

async function tryLoadPlaywright() {
  try {
    return await import("playwright");
  } catch {
    return null;
  }
}

async function renderWithPlaywright(pw, timings, audioWav, targetMp4) {
  const browser = await pw.chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader"] });
  try {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    const url = `${pathToFileURL(starterHtml).href}?render=1`;
    await page.goto(url, { waitUntil: "networkidle" });
    await page.evaluate(async (cfg) => {
      if (document.fonts) await document.fonts.ready;
      if (typeof window.loadProject === "function") window.loadProject(cfg);
      if (document.fonts) await document.fonts.ready;
    }, timings);

    const totalFrames = Math.ceil(Number(timings.duration || 30) * fps);
    const frameDir = path.join(workDir, "frames");
    fs.mkdirSync(frameDir, { recursive: true });
    for (let i = 0; i < totalFrames; i++) {
      const t = i / fps;
      await page.evaluate((timeSec) => window.seekTo(timeSec), t);
      await page.screenshot({ path: path.join(frameDir, `frame_${String(i).padStart(5, "0")}.png`) });
    }

    const res = spawnSync(
      "ffmpeg",
      [
        "-y", "-hide_banner", "-loglevel", "error",
        "-framerate", String(fps),
        "-i", path.join(frameDir, "frame_%05d.png"),
        "-i", audioWav,
        "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
        "-movflags", "+faststart",
        "-shortest",
        targetMp4,
      ],
      { stdio: "inherit" }
    );
    if (res.status !== 0) throw new Error("FFmpeg Playwright mux failed");
  } finally {
    await browser.close();
  }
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
    const t = Math.min(Math.max(0, totalDur - 0.1), (i / (total - 1)) * totalDur);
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
  const py = detectPython();

  const voiceOutDir = path.join(outDir, "voice");
  const pyArgs = [voiceScript, "--script", scriptPath, "--out-dir", voiceOutDir];
  if (voiceArg) pyArgs.push("--voice", voiceArg);
  if (allowPreviewBed) pyArgs.push("--preview-bed");

  console.log(`[1/4] Building voice & audio-driven timings via ${py}...`);
  const vRes = spawnSync(py, pyArgs, { encoding: "utf8" });
  if (vRes.status !== 0) {
    process.stderr.write(vRes.stderr || "");
    process.stderr.write(vRes.stdout || "");
    process.exit(vRes.status || 1);
  }
  const voiceInfo = JSON.parse(vRes.stdout.trim().split(/\r?\n/).pop());
  const timings = JSON.parse(fs.readFileSync(voiceInfo.timings, "utf8"));
  console.log(`      mode=${voiceInfo.mode}, duration=${voiceInfo.duration_sec}s, loudness=${voiceInfo.measured_lufs} LUFS`);

  let usedRenderer = "ffmpeg-libass";
  const pw = rendererPref === "ffmpeg" ? null : await tryLoadPlaywright();
  if (rendererPref === "playwright" && !pw) {
    console.error("[ERROR] --renderer playwright requested, but 'playwright' is not installed.");
    process.exit(3);
  }

  console.log(`[2/4] Rendering ${width}x${height} @ ${fps}fps video...`);
  if (pw) {
    usedRenderer = "playwright-html-canvas";
    await renderWithPlaywright(pw, timings, voiceInfo.audio, outMp4);
  } else {
    console.log("      Playwright not installed; using deterministic FFmpeg + libass (NotoSansTelugu.ttf) fallback.");
    renderWithFfmpegFallback(timings, voiceInfo.audio, outMp4);
  }

  let sheetPath = null;
  if (sheetArg) {
    sheetPath = path.resolve(sheetArg);
    console.log(`[3/4] Generating 6x3 contact sheet -> ${sheetPath}`);
    generateContactSheet(outMp4, sheetPath, timings.duration);
  } else {
    console.log("[3/4] Skipping contact sheet (pass --sheet <path.png> to enable).");
  }

  const stat = fs.statSync(outMp4);
  console.log(`[4/4] Done: ${outMp4} (${(stat.size / (1024 * 1024)).toFixed(2)} MB) via ${usedRenderer}`);
  console.log(JSON.stringify({ ok: true, outMp4, sizeBytes: stat.size, renderer: usedRenderer, voiceMode: voiceInfo.mode, durationSec: timings.duration, measuredLufs: voiceInfo.measured_lufs, sheetPath }));
}

main().catch((err) => {
  console.error("[ERROR]", err.message || err);
  process.exit(1);
}).finally(() => {
  try { fs.rmSync(workDir, { recursive: true, force: true }); } catch {}
});
