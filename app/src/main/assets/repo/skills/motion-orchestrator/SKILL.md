---
name: motion-orchestrator
description: Meta-router managing 6 approval gates, 5 intensity levels, and brand.json defaults. Trigger for end-to-end Shorts, Reels, explainers, pipeline planning, or multi-skill orchestration.
license: MIT
compatibility: Works with Claude, Claude Code, Gemini CLI, Antigravity, Codex, Cursor, ChatGPT. Windows 11/macOS/Linux; Node 20+, Python 3.11+, FFmpeg optional for local renders.
metadata:
  author: motion-smart-skills
  version: "1.0.0"
  category: orchestration
  hardware_target: win11-16gb-iris-xe
---

# Motion Orchestrator

Master director and progressive-disclosure router for video production workflows. Read intent, load **only the minimum required sub-skills**, and advance strictly through approval gates. Never dump all 8 skills into context simultaneously.

## Core Routing Protocol

1. **Classify the request** using `references/routing-matrix.md`.
2. **Load `brand.json`** (copied from `references/brand.example.json`) if present; never store API keys or OAuth secrets inside `brand.json`.
3. **Select an Intensity Level (1–5)** before briefing sub-skills.
4. **Execute strictly Gate by Gate.** Pause at each gate boundary for creator sign-off unless the user explicitly approves autonomous batch execution.

## Six Mandatory Approval Gates

| Gate | Name | Loaded Skills | Exit Deliverable | Approval Check |
| --- | --- | --- | --- | --- |
| **G1** | Brief & Packaging | `story-hook-and-retention` (+ `reference-video-deconstructor` if ref given) | Title, 3–4 word thumbnail text, 5 scored hooks, target intensity | Hook >= 82/100; zero fluff opening |
| **G2** | Script & VO Check | `story-hook-and-retention` | Beat-timed script, pronunciation notes, voiceover WAV/MP3 duration check | Fact-check >= 4/6 criteria; clean edges |
| **G3** | Storyboard & `edit.json` | `motion-design-brain` + `kinetic-graphics-packs` | Selected personality, palette 60-30-10, camera moves, `edit.json` beat map | One motivating light per shot |
| **G4** | Contact-Sheet Audit | `html-to-video-engine` + `motion-qa-and-sound-master` | Low-res 6x3 timestamped contact sheet (`scripts/preview-sheet.mjs`) | Zero safe-zone clipping or text overlap |
| **G5** | HD Render & Sound Mix | `html-to-video-engine` + `motion-qa-and-sound-master` | 1080x1920 H.264/AAC MP4, `-14 LUFS`, QA shipping report | True peak < -1 dBTP; seam pass |
| **G6** | Metadata & Upload Queue | `youtube-auto-publisher` | `<slug>.json` sidecar, thumbnail <2 MB, human synthetic-media check | `containsSyntheticMedia` reviewed |

## Five Editing Intensity Levels

| Level | Profile | Cuts / 10s | Camera Energy | SFX Density | Typical Format |
| --- | --- | --- | --- | --- | --- |
| **1** | Minimal Corporate | 1–2 | Static / slow drift | Sparse clicks | Brand announcements, investor updates |
| **2** | Clean Product / UI | 2–3 | Smooth eased push-in | Soft UI pops (-8 dB) | SaaS walkthroughs, changelog clips |
| **3** | Balanced Explainer | 3–5 | Guided pans & reveals | Contextual foley (-6 dB) | YouTube essays, educational mid-form |
| **4** | High-Retention Shorts | 5–8 | Whip-pans, punch zooms | Beat-synced hits (-5 dB) | Reels, TikTok, Shorts explainers |
| **5** | Maximum Kinetic Punch | 8–12 | Multi-axis spring cuts | Layered risers & impacts | Hype hooks, editorial kinetic reels |

## Hardware & Local-First Guardrails

Target baseline: **Windows 11 · 16 GB RAM · Intel Iris Xe**.
- Prefer free local tools first: Node.js 20+, Python 3.11+, FFmpeg, Playwright/Chromium, `edge-tts` or `kokoro-onnx`, `whisper-cli` (Ollama optional).
- Run `npm run preflight` before Gate 4 to verify toolchain readiness.
- Cap Three.js foreground particles at 45–60 and provide a Canvas 2D fallback if WebGL initialization fails.
- Browser `SpeechSynthesis` is **preview-only**; always swap in `edge-tts`, `kokoro-onnx`, or recorded narration before Gate 5.

## Error & Scope Handling

- If a request asks for a single isolated task (e.g., "give me easing curves" or "write `metadata.json`"), bypass the full 6-gate loop and load only that single specialist skill.
- Never fabricate metrics, retention numbers, or scientific claims to inflate a hook score. Flag hypotheticals explicitly.
- Keep separate voice, SFX, and music stems so loudness normalization never pumps dialogue.

## References

- `references/routing-matrix.md` — Exact intent-to-skill lookup table and token budgets.
- `references/brand.example.json` — Clean, secret-free channel intake schema.
