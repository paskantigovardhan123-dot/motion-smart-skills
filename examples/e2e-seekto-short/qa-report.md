# QA Shipping Report — `e2e-seekto-short` (Gate 5)

## 1. The Moment
Timestamp **`00:14.2`** — The `locked-3d` room slices open to expose pure `window.seekTo(t)` math gears synced with a subtle `-5 dB` click and `#FACC15` caption pop.

## 2. Run & Try First
```bash
npm run preflight
npm run sheet -- --html skills/html-to-video-engine/assets/starter-studio.html --out renders/e2e-sheet.png
npm run render:mp4 -- --html skills/html-to-video-engine/assets/starter-studio.html --out renders/e2e-seekto-short.mp4 --fps 30 --duration 48
```

## 3. Must Not Break (Verified Invariants)
- **Determinism:** Closed-form 2nd-order spring math produces identical frames when seeking forward or backward.
- **Safe Margins:** Captions pinned at `y = 70%`, strictly inside the `84% × 64%` Shorts/Reels safe box (`14%` top, `22%` bottom, `8%` sides).
- **Audio Spec:** FFmpeg targets `-14.0 LUFS` integrated, `-1.2 dBTP` true peak ceiling (`< -1.0 dBTP`), `LRA 3.0 LU`.
- **Skill Spec & Security:** `validate-skills.mjs` passes **8/8**; zero hardcoded API keys.

## 4. Review Findings
- Keep Beat 5 Dark Science Zoom caption copy under 30 characters so Telugu/Tanglish and English bursts stay single-line on compact phones.
