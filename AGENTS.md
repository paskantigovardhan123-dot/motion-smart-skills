# AGENTS.md — Cross-Agent Routing & Workspace Conventions

This repository follows the open **Agent Skills specification** (`agentskills.io`). Every skill lives at `skills/<skill-name>/SKILL.md` with strict YAML frontmatter, progressive disclosure into `references/` (1 level deep), deterministic tooling in `scripts/`, and runnable templates in `assets/`.

## Progressive Disclosure Rule

1. **Always start at `motion-orchestrator`** when a request spans multiple phases (concept → script → visuals → render → QA → upload).
2. **Load only the minimum required sub-skills.** Never inject all 8 `SKILL.md` files into one context window unless explicitly auditing the entire repo.
3. **Read `references/` on demand** — only open the exact lookup table, arc rubric, or style pack required for the active gate.

## Routing Quick-Map

| User Intent | Primary Skill | Support Skill(s) |
| --- | --- | --- |
| End-to-end Short, Reel, or Explainer | `motion-orchestrator` | Load per gate |
| Animation feel, easing, spring physics, color/lighting | `motion-design-brain` | — |
| Visual style presets (`locked-3d`, voxel, PS1, editorial, 7-beat) | `kinetic-graphics-packs` | `motion-design-brain` |
| HTML/Canvas/Three.js/GSAP → MP4, `seekTo(t)`, safe zones | `html-to-video-engine` | `kinetic-graphics-packs` |
| Hooks, packaging, story arcs A–E, Telugu/Tanglish 7-beat | `story-hook-and-retention` | — |
| Analyze reference video into `VIDEO.md` shot breakdown | `reference-video-deconstructor` | `story-hook-and-retention` |
| Frame audits, overlap checks, `-14 LUFS` audio master, QA | `motion-qa-and-sound-master` | `html-to-video-engine` |
| YouTube metadata, chapters, synthetic media flag, upload queue | `youtube-auto-publisher` | `motion-qa-and-sound-master` |

## Hardware & Cost Guardrails

- Target workstation: **Windows 11, 16 GB RAM, integrated GPU (Intel Iris Xe)**.
- Free/open-source local toolchain first: Node.js 20+, Python 3.11+, FFmpeg, Playwright/Chromium, `edge-tts` or `kokoro-onnx`, `whisper-cli` (Ollama optional).
- Zero hardcoded API keys. Secrets live in `.env` (gitignored) or `client_secret.json` (gitignored).
- Never delete or skip human approval gates before publishing (`containsSyntheticMedia` review + inauthentic-content check).

## Validation & One-Command Reel

Run before committing any skill edit:

```bash
npm run validate
npm run reel -- --script examples/telugu-30s-fact/script.json --out renders/telugu-demo.mp4 --sheet renders/telugu-demo-sheet.png
```

Triggers are verified against `tests/evals.json` (3 positive + 3 negative prompts per skill).
Voice synthesis uses `scripts/build-voice-edge.py` (`edge-tts` — `te-IN-MohanNeural` / `en-US-AndrewMultilingualNeural`, mastered to `-14 LUFS`).
