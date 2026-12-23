# motion-smart-skills

Original, MIT-licensed multi-skill repository conforming to the open **Agent Skills specification** (`agentskills.io`). Built for creators, motion directors, and coding agents producing high-retention 9:16 Shorts, Reels, and explainers on modest local hardware (**Windows 11 · 16 GB RAM · Intel Iris Xe**).

## How It Works — Walkthrough Video

Play the 27.5-second overview rendered locally with FFmpeg (`1280×720`, H.264 `yuv420p`, AAC, `+faststart`):

[▶️ Watch `assets/showcase/how-it-works.mp4`](assets/showcase/how-it-works.mp4)

## Visual Showcase — What Each Skill Does

| 1. Orchestrator (`motion-orchestrator`) | 2. Hooks & Retention (`story-hook-and-retention`) |
| :---: | :---: |
| ![motion-orchestrator 6-gate pipeline](assets/showcase/img_skill_orchestrator.jpg) | ![story-hook-and-retention 7-beat retention arc](assets/showcase/img_skill_story_retention.jpg) |
| Progressive-disclosure router across 6 approval gates & 5 intensity levels | 21 hook formulas, 100-pt rubric, Type A–E & Telugu/Tanglish 7-beat pacing |

| 3. Motion Design (`motion-design-brain`) | 4. Style Packs (`kinetic-graphics-packs`) |
| :---: | :---: |
| ![motion-design-brain easing and spring physics](assets/showcase/img_skill_motion_brain.jpg) | ![kinetic-graphics-packs 4 visual worlds](assets/showcase/img_skill_graphics_packs.jpg) |
| Disney 12 principles, 4 personalities, closed-form spring math, 60-30-10 color | 11 presets: `locked-3d`, `low-poly-ps1`, `kurzgesagt-space`, `blueprint-wireframe` |

| 5. Render Engine (`html-to-video-engine`) | 6. QA & Publishing (`qa-sound-master` + `youtube-auto-publisher`) |
| :---: | :---: |
| ![html-to-video-engine 9:16 safe zones](assets/showcase/img_skill_html_engine.jpg) | ![QA contact sheet and -14 LUFS publishing](assets/showcase/img_skill_qa_publisher.jpg) |
| Deterministic `window.seekTo(t)`, `?render=1`, 9:16 safe margins & 2D fallback | 6×3 timestamped contact sheets, `-14 LUFS` master & safe upload queue |

## End-to-End Demo #1: `examples/telugu-30s-fact/` (30s Telugu Fact Reel)

One true, sourced scientific fact: **Lightning heats surrounding air to ~50,000 °F (~27,760 °C) — ~5× hotter than the Sun's surface (~10,000 °F / ~5,500 °C)** (source: [NOAA / National Weather Service](https://www.weather.gov/safety/lightning-temperature)).

- [`examples/telugu-30s-fact/hooks.md`](examples/telugu-30s-fact/hooks.md) — 5 Telugu hooks scored on the 100-pt rubric (winner: **`92/100`**)
- [`examples/telugu-30s-fact/script.json`](examples/telugu-30s-fact/script.json) — 6 scenes with **100% English on-screen text**, **Telugu `te-IN-MohanNeural` narration**, distinct animated worlds/poses (lightning strike, Sun, 5× thermal bars, plasma tunnel, running indoors, verified dawn shield), zero timing tags, and all fonts `>= 36 px`
- [`examples/telugu-30s-fact/telugu-demo-sheet.png`](examples/telugu-30s-fact/telugu-demo-sheet.png) — Verified 6×3 timestamped QA contact sheet extracted from the Playwright Chromium render (`1080×1920 @ 30fps`)

![30s Telugu Fact Reel 6x3 Contact Sheet](examples/telugu-30s-fact/telugu-demo-sheet.png)

> **Verified Render:** `telugu-demo.mp4` (`1080×1920 @ 30fps`, H.264 `yuv420p`, AAC `48 kHz` stereo, `33.83s`, `6.18 MB`) rendered via **Playwright Chromium** (`playwright-html-canvas`, 4 parallel workers) with real **`edge-tts`** Telugu speech (`te-IN-MohanNeural`, **`-14.03 LUFS`**, `-4.21 dBTP`, `2.10 LU`). `scripts/render-reel.mjs` now strictly rejects `--preview-bed`, non-speech audio, FFmpeg fallback, and Telugu characters in English on-screen fields.

## End-to-End Example Project #2: `examples/e2e-seekto-short/`

Complete sample walkthrough demonstrating all 8 skills working together on the original episode **"Why Your Video Drops Frames (1 Clock Fix)"**:

- [`examples/e2e-seekto-short/brief.md`](examples/e2e-seekto-short/brief.md) — Gate 1 packaging, thumbnail words & 5 scored hooks (winner: `93/100`)
- [`examples/e2e-seekto-short/script.md`](examples/e2e-seekto-short/script.md) — Gate 2 7-beat English script + Tanglish hook alt + fact-check citations
- [`examples/e2e-seekto-short/edit.json`](examples/e2e-seekto-short/edit.json) — Gate 3 beat map, spring parameters & `locked-3d` palette
- [`examples/e2e-seekto-short/qa-report.md`](examples/e2e-seekto-short/qa-report.md) — Gate 5 shipping report & `-14 LUFS / -1.2 dBTP` verification targets
- [`examples/e2e-seekto-short/metadata.json`](examples/e2e-seekto-short/metadata.json) — Gate 6 YouTube sidecar with `00:00` chapters & `containsSyntheticMedia: false`

## Included Skills — Full Capabilities (8 Modular Packs)

| # | Skill | Role | What It Does | Key Triggers | Output / Artifact |
| --- | --- | --- | --- | --- | --- |
| 1 | `motion-orchestrator` | Meta-Skill | Progressive-disclosure router managing 6 approval gates (G1→G6), 5 editing intensity levels, and `brand.json` defaults | end-to-end Shorts, Reels, explainers, pipeline planning | Gate plan & `brand.json` |
| 2 | `motion-design-brain` | Motion | Philosophy-first motion rules: Disney's 12 principles, 4 motion personalities, closed-form 2nd-order spring easing, 60-30-10 color, WCAG, and 5-cue lighting | animation feel, spring curves, easing, `MOTION.md` | `MOTION.md` & spring math |
| 3 | `kinetic-graphics-packs` | Motion | 11 code-driven visual style presets (`locked-3d`, `zach-d-films`, `minecraft-voxel`, `low-poly-ps1`, `3d-map-route`, `3d-exploded-breakdown`, `kurzgesagt-space`, `stick-figure`, `dan-koe-minimal`, `animated-line-graph`, `blueprint-wireframe`) + `editorial-reel-director` & `telugu-tanglish-7beat` | locked-3d, voxel, PS1 dither, editorial reel, 7-beat | Palette, camera & caption specs |
| 4 | `html-to-video-engine` | Motion | Deterministic `window.seekTo(t)` + `window.loadProject(cfg)` engine, articulated character & 6 scenes with 2.5s shifts, `?render=1`, 9:16 safe margins, bundled `NotoSansTelugu.ttf`, and FFmpeg `libass` fallback | seekTo rendering, HyperFrames, safe zones, starter-studio | Runnable HTML5 scene & MP4 |
| 5 | `story-hook-and-retention` | Smart | Packaging-first click promise (Title + 3–4 word thumbnail + opening hook), 21 hook formulas, 100-pt rubric, Type A–E story arcs, Telugu/Tanglish 7-beat explainer, fact-check rules | viral hooks, script beats, titles, retention rewrite | `brief.md` & `script.md` |
| 6 | `reference-video-deconstructor` | Smart | Shot-by-shot `VIDEO.md` analyzer classifying 7 production types, camera moves, BPM cut rate, audio layers, and non-plagiarizing Gap List | dissect reference video, `VIDEO.md`, cut rate BPM | `VIDEO.md` & Gap List |
| 7 | `motion-qa-and-sound-master` | Smart | 6-property formal timeline invariants, mutation QA probes, 6×3 contact-sheet audit (incl. frame-0 & Telugu HarfBuzz shaping), `-14 LUFS` voice-first audio mastering (`< -1.0 dBTP`), and shipping report | QA audit, loudnorm, clipping fix, pre-export review | `qa-report.md` & master WAV |
| 8 | `youtube-auto-publisher` | Smart | Shorts SEO, `00:00` chapters, `metadata.json` sidecar schema, `containsSyntheticMedia` flag, `<2 MB` thumbnail check, and safe Data API v3 upload queue | metadata.json, YouTube chapters, `publishAt`, batch upload | `<slug>.json` & upload log |

## Quick Install Across Agents

### Universal (`npx skills`)
```bash
npx skills add ./motion-smart-skills
# Or from your GitHub fork:
npx skills add https://github.com/<your-username>/motion-smart-skills
```

### Claude Code / Cursor / Codex
```bash
# Claude Code (global or project)
cp -r skills/* ~/.claude/skills/
# Cursor / Codex project rules
cp AGENTS.md <your-project>/AGENTS.md
cp -r skills/* <your-project>/.cursor/skills/
```

### Claude Web (ZIP Upload Limit Checklist)
- Every skill `description` stays strictly within **140–190 characters** (under both 1,024-char open standard and strict web ZIP upload limits).
- Every `SKILL.md` stays strictly under **450 lines**.
- Zip a single skill folder (`zip -r motion-orchestrator.zip skills/motion-orchestrator/`) and upload under Capabilities → Skills.

### Gemini CLI
```bash
gemini skills install https://github.com/<your-username>/motion-smart-skills
# Or install a single skill folder locally:
gemini skills install ./skills/motion-orchestrator
```

### Antigravity
```bash
mkdir -p .agents/skills
cp -r skills/* .agents/skills/
```

### ChatGPT / Custom GPTs
Upload `AGENTS.md` + the specific `SKILL.md` (and `references/` files you need) into Project Knowledge or Custom GPT Files.

## Local Toolchain & One-Command Reel Pipeline (Windows 11)

Default stack uses 100% free, open-source tools (no paid API keys required):

```powershell
# One-time setup on Windows 11 (16 GB RAM, Intel Iris Xe)
winget install Gyan.FFmpeg
pip install edge-tts
npm install
npx playwright install chromium

# One command: script.json -> edge-tts voice (-14 LUFS) -> animation -> MP4 + 6x3 contact sheet
npm run reel -- --script examples/telugu-30s-fact/script.json --out renders/telugu-demo.mp4 --sheet renders/telugu-demo-sheet.png

# Other individual commands
npm run voice -- --script examples/telugu-30s-fact/script.json --out-dir renders/voice --voice te-IN-MohanNeural
npm run validate                                # Validate frontmatter, lengths, links across all 8 skills
npm run preflight                               # Check Node 20+, Python 3.11+, FFmpeg, Playwright, edge-tts, kokoro-onnx, whisper-cli
npm run sheet -- --html skills/html-to-video-engine/assets/starter-studio.html --out renders/sheet.png
npm run render:mp4 -- --html skills/html-to-video-engine/assets/starter-studio.html --out renders/demo.mp4 --fps 30 --duration 12
python scripts/youtube-queue-upload.py --queue ./queue --dry-run
```

> **Telugu Font Tip:** `skills/html-to-video-engine/assets/fonts/NotoSansTelugu.ttf` (888 KB full variable TTF covering 50/53 Telugu base codepoints) is bundled locally. Always render Telugu text through Chromium or FFmpeg **`libass`** (HarfBuzz) rather than FFmpeg `drawtext` so ottulu/gunintam ligatures shape accurately.

## Repository Structure

```text
motion-smart-skills/
├── README.md
├── LICENSE
├── .gitignore
├── .env.example
├── AGENTS.md
├── package.json
├── assets/
│   └── showcase/                               # 6 skill visuals + how-it-works.mp4 (27.5s, 720p)
├── examples/
│   ├── telugu-30s-fact/                        # 30s sourced Telugu reel (hooks.md, script.json, contact sheet)
│   └── e2e-seekto-short/                       # Full Gate 1–6 sample episode
├── skills/
│   ├── motion-orchestrator/
│   ├── motion-design-brain/
│   ├── kinetic-graphics-packs/
│   ├── html-to-video-engine/                   # Includes starter-studio.html + NotoSansTelugu.ttf
│   ├── story-hook-and-retention/
│   ├── reference-video-deconstructor/
│   ├── motion-qa-and-sound-master/
│   └── youtube-auto-publisher/
├── scripts/
│   ├── validate-skills.mjs
│   ├── sync-android-assets.mjs
│   ├── preflight.mjs
│   ├── build-voice-edge.py                     # edge-tts (Telugu/English) + -14 LUFS mastering + timings.json
│   ├── render-reel.mjs                         # One-command pipeline (Playwright or FFmpeg+libass fallback)
│   ├── preview-sheet.mjs
│   ├── render-html-mp4.mjs
│   └── youtube-queue-upload.py
├── tests/
│   └── evals.json
├── src/                                        # Lightweight React + Tailwind Skill Studio preview
└── app/                                        # Native Android Jetpack Compose Skill Studio preview
```

## Single Source of Truth (Android Assets Sync)

Root **`skills/`**, **`scripts/`**, and **`tests/evals.json`** are the **single source of truth**. Because Android builds package assets strictly from `app/src/main/assets/`, the Android preview app reads a mirrored bundle at `app/src/main/assets/repo/`. Never edit files inside `app/src/main/assets/repo/` directly—after modifying any skill or script, run:

```bash
npm run sync:android
```

That script refreshes `app/src/main/assets/repo/` and regenerates `validation.json` automatically via `scripts/validate-skills.mjs --json`.

## Security & Hygiene

- Zero API keys hardcoded anywhere. Optional overrides live strictly in `.env` (gitignored).
- Never commit `client_secret.json`, `token.json`, or `uploaded_log.json`.
- Always run a human review pass before scheduling YouTube uploads (`containsSyntheticMedia` flag + inauthentic-content compliance).

## License

MIT — see [LICENSE](LICENSE).
