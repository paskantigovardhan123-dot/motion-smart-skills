#!/usr/bin/env node
/**
 * preflight.mjs
 * Checks local free/open-source media toolchain on Windows 11, macOS, and Linux.
 * Usage: node scripts/preflight.mjs
 */
import { execSync } from "node:child_process";
import os from "node:os";

const checks = [
  {
    name: "Node.js 20+",
    cmd: "node -v",
    hint: "Install Node.js LTS from https://nodejs.org (winget install OpenJS.NodeJS.LTS)"
  },
  {
    name: "Python 3.11+",
    cmd: os.platform() === "win32" ? "python --version" : "python3 --version",
    hint: "Install Python 3.11+ (winget install Python.Python.3.11)"
  },
  {
    name: "FFmpeg",
    cmd: "ffmpeg -version",
    hint: "Install FFmpeg (winget install Gyan.FFmpeg | brew install ffmpeg | apt install ffmpeg)"
  },
  {
    name: "Playwright",
    cmd: "npx --no-install playwright --version",
    hint: "Run: npm install -D playwright && npx playwright install chromium"
  },
  {
    name: "edge-tts",
    cmd: "edge-tts --version",
    hint: "Run: pip install edge-tts (free neural TTS fallback for EN/TE/TA)"
  },
  {
    name: "kokoro-onnx",
    cmd: os.platform() === "win32"
      ? 'python -c "import kokoro_onnx; print(kokoro_onnx.__name__)"'
      : 'python3 -c "import kokoro_onnx; print(kokoro_onnx.__name__)"',
    hint: "Optional offline TTS: pip install kokoro-onnx"
  },
  {
    name: "whisper-cli",
    cmd: "whisper-cli --help",
    hint: "Optional local word-timestamping: build whisper.cpp or pip install faster-whisper"
  }
];

console.log(`\n=== Preflight Toolchain Check (${os.platform()} · ${os.arch()} · ${(os.totalmem() / 1e9).toFixed(1)} GB RAM) ===\n`);

for (const c of checks) {
  try {
    const out = execSync(c.cmd, { stdio: ["ignore", "pipe", "pipe"], timeout: 5000 })
      .toString()
      .split(/\r?\n/)[0]
      .trim()
      .slice(0, 64);
    console.log(`[OK]   ${c.name.padEnd(16)} ${out}`);
  } catch {
    console.log(`[MISS] ${c.name.padEnd(16)} -> ${c.hint}`);
  }
}

console.log("\nNote: Zero paid API keys are required. All items above are free/open-source.\n");
