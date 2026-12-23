# Render Targets, HyperFrames Compatibility & FFmpeg Specs

## 1. Playwright Frame Capture Mode (`?render=1`)
- Launch Chromium with `--use-gl=angle`, `--disable-dev-shm-usage`, and `--font-render-hinting=none`.
- Navigate to `file:///.../scene.html?render=1` (or local static HTTP server).
- Wait for `document.fonts.ready` and `window.__studioReady === true`.
- Loop `frame = 0 .. totalFrames - 1`, call `await page.evaluate((t) => window.seekTo(t), frame / fps)`, capture screenshot of `#composition` at exact native dimensions (`1080×1920` or `720×1280`).

## 2. HyperFrames Adapter Contract
To run inside HyperFrames-compatible orchestrators without modifying scene code:
- Keep `#composition[data-width][data-height][data-fps][data-duration]`.
- Store GSAP master timeline on `window.__timelines = [master]`.
- Ensure `window.seekTo(t)` updates both DOM/GSAP (`master.seek(t, false)`) *and* custom Canvas/Three.js draw passes synchronously.

## 3. Recommended FFmpeg Encoding Profiles

### Final Upload Master (1080×1920 Shorts / Reels)
```bash
ffmpeg -y -framerate 30 -i tmp_frames/frame_%05d.png -i voiceover.wav \
  -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p \
  -af "loudnorm=I=-14:TP=-1.0:LRA=3.0" \
  -c:a aac -b:a 192k -ar 48000 \
  -movflags +faststart -shortest renders/final.mp4
```

### Fast Draft Check (720×1280, Iris Xe Friendly)
```bash
ffmpeg -y -framerate 30 -i tmp_frames/frame_%05d.png \
  -c:v libx264 -preset veryfast -crf 23 -pix_fmt yuv420p \
  -movflags +faststart renders/draft.mp4
```

## 4. Seeded Deterministic Noise Helper
Avoid `Math.random()` inside render loops—use a deterministic hash so re-renders are pixel-identical:
```js
export function seeded(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}
```

## 5. Audio Preview Routing (`MediaStreamAudioDestinationNode`)
When exporting directly from the browser via `MediaRecorder`, route both procedural SFX oscillators and uploaded `<audio>`/decoded `AudioBuffer` narration into a single `audioCtx.createMediaStreamDestination()`, then combine `[canvas.captureStream(fps).getVideoTracks()[0], dest.stream.getAudioTracks()[0]]` into one `MediaStream`.
