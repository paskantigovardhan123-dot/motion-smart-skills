---
name: html-to-video-engine
description: "Deterministic window.seekTo(t) HTML5, Canvas 2D, Three.js, GSAP, and HyperFrames MP4 pipeline with 9:16 safe zones. Trigger for web video templates, seekTo rendering, or starter-studio."
license: MIT
compatibility: Runs in Chromium/Playwright on Windows 11, macOS, Linux. Requires zero paid APIs; optimized for Intel Iris Xe with 2D Canvas fallback.
metadata:
  author: motion-smart-skills
  version: "1.0.0"
  category: rendering-engine
---

# HTML-to-Video Engine

Turns single-file HTML5/Canvas/SVG/Three.js/GSAP compositions into **frame-accurate, reproducible MP4 videos** without dropped frames, drift, or WebGL crashes.

## Deterministic Render Contract (Mandatory)

1. **Composition Root:** Every page must declare:
   ```html
   <div id="composition" data-width="1080" data-height="1920" data-fps="30" data-duration="12">
     <!-- All animated layers inside here at 1:1 native pixels -->
   </div>
   ```
2. **Outer Viewport Scaling Only:** Wrap `#composition` in `#viewport-fit` and apply CSS `transform: scale(...)` strictly on `#viewport-fit` for browser preview. Never scale `#composition` itself during export.
3. **Single Clock (`window.seekTo(t)`):**
   - Drive Canvas 2D, SVG, Three.js, and GSAP purely as a function of time `t` (seconds, clamped to `[0, duration]`).
   - Expose `window.seekTo = (t) => { ... }` and `window.__timelines = [master]`.
   - Zero free-running `setTimeout`, `setInterval`, `requestAnimationFrame` drift, or un-paused CSS transitions when `?render=1` is present.
4. **Font Readiness:** Capture starts *only after* `await document.fonts.ready` resolves so frame 0 never flashes fallback fonts.
5. **Headless Capture Flag:** When URL contains `?render=1`, hide all HUD controls, scrubbers, safe-zone guides, and preview watermarks automatically.

## 9:16 Reels / Shorts Safe Zones

| Margin | Share of Frame | At 1080×1920 | Reason |
| --- | --- | --- | --- |
| Top | **14%** | `269 px` | Search bar, status bar, back button |
| Bottom | **22%** | `422 px` | Handle, title, audio ticker, progress bar |
| Left | **8%** | `86 px` | Edge breathing room & swipe affordance |
| Right | **8%** | `86 px` | Like / comment / share rail buffer |

Keep primary captions and hero callouts strictly inside the inner **84% × 64%** safe box (`x: 86..994`, `y: 269..1498`).

## Integrated-GPU Performance Guardrails (Intel Iris Xe)

- **3-Layer Depth Cap:** Background atmosphere (gradient/stars) + Midground world/props + Foreground focal hero/captions.
- **Procedural Textures:** Generate subtle grain, wood, stone, or pixel tiles onto offscreen `<canvas>` once at boot—avoid multi-megabyte external images.
- **Particle Ceiling:** Cap foreground particles at **45–60** per scene; recycle deterministically via seeded hash (`hash(i)`).
- **WebGL Fallback:** Always catch Three.js WebGL context failure and degrade gracefully to the stylized 2D Canvas renderer so capture never emits black frames.

## Browser Preview vs Final Render

- **Interactive Studio (`assets/starter-studio.html`):** Full live scrubber, scene jumps, 720p/1080p toggle, safe-zone overlay, live caption editor, SRT export, procedural Web Audio SFX, VO MP3/WAV upload (`MediaStreamAudioDestinationNode`), 6×3 contact-sheet PNG download, and quick `MediaRecorder` export.
- **Audio Caveat:** Browser `SpeechSynthesis` is **preview-only** and cannot be piped reliably into headless MP4 capture. Use `edge-tts`, `kokoro-onnx`, or recorded narration for Gate 5.
- **Final Deterministic Export:** Run `scripts/render-html-mp4.mjs` (Playwright `?render=1` frame-by-frame PNG capture → FFmpeg H.264 `yuv420p`, CRF 18, `-14 LUFS`, `+faststart`).

## References & Assets

- `references/render-targets.md` — FFmpeg presets, HyperFrames adapter notes, and Iris Xe tuning.
- `assets/starter-studio.html` — Complete runnable 9:16 single-file HTML5 motion studio template.
