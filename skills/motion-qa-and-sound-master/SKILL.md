---
name: motion-qa-and-sound-master
description: 6-property timeline invariants, contact-sheet overlap audit, mutation QA, and -14 LUFS voice-first audio mastering. Trigger for QA checks, loudnorm, clipping fixes, or pre-export review.
license: MIT
compatibility: Uses Node.js, Playwright, and FFmpeg (free local stack) on Windows 11, macOS, and Linux.
metadata:
  author: motion-smart-skills
  version: "1.0.0"
  category: quality-audio
---

# Motion QA & Sound Master

No video leaves Gate 5 on guesswork. Combine **formal 6-property verification**, **mutation-tested checks**, **visual contact-sheet audits**, and **broadcast-clean audio mastering**.

## 1. Six-Property Formal Verification (Timelines & Scripts)

Apply these invariants across `window.seekTo(t)`, caption layout, audio mux, and export scripts:

| Property | What Must Hold | Concrete Failure Guard |
| --- | --- | --- |
| **State** | Canonical clock `t`, active scene, caption buffer, stems | Zero shadow state diverging from `window.seekTo(t)` |
| **Transitions** | Pure deterministic mapping `(t) → frame` | Seeking backward (`10s → 0s → 10s`) produces identical pixels |
| **Preconditions** | Non-empty duration, fonts loaded, audio decoded | Abort cleanly with actionable message if missing |
| **Postconditions** | Output MP4 exists, `yuv420p`, audio stream synced | Verify duration delta <= `100 ms` vs target |
| **Invariants** | Safe margins respected; no NaN coordinates; peak < `-1 dBTP` | Clamp negative `t` to `0`; wrap long captions safely |
| **Liveness** | Headless render loop always exits & cleans `tmp_frames/` | Timeout guard on Playwright screenshot & FFmpeg spawn |

## 2. Mutation-First QA Rule

Never trust a QA script that only prints `PASS` on happy paths. Intentionally inject **1 broken seam** (e.g., negative timestamp `seekTo(-1)`, caption overflowing bottom 22%, or clipped audio peaking `+0.5 dBTP`) during testing and prove your QA check *actually catches and fails it*.

## 3. Contact-Sheet Visual Audit (Gate 4)

Run `scripts/preview-sheet.mjs` or `scripts/render-reel.mjs --sheet <out.png>` (6×3 timestamped grid) *before* shipping and visually inspect every tile:
- Check frame `0.00 s` (zero fade-in delay, fonts loaded, hook immediately readable).
- Check every ~2.5 s beat seam (character/prop or graphic shifts; no stuck old caption overlapping new title).
- Check top 14% / bottom 22% / side 8% safe zones (captions large enough for mobile legibility).
- Check **Telugu / Indic shaping:** Render via Chromium or FFmpeg **`libass` (HarfBuzz)** with full `NotoSansTelugu.ttf` (never Latin-only subsets or `drawtext`). Avoid emoji inside ASS Telugu styles where they render as blank boxes.
- Check lighting consistency (shadow side away from motivating light; contact pools intact).

## 4. Audio Mastering Spec (Voice-First)

Full FFmpeg commands live in `references/audio-lufs-spec.md`; automated synthesis + mastering runs via `scripts/build-voice-edge.py` (`edge-tts` → silence trim → two-pass `loudnorm`). Hard targets:
- **Integrated Loudness:** **`-14.0 LUFS`** (±0.5 LU)
- **True Peak Ceiling:** **`< -1.0 dBTP`** (script targets `-1.2 dBTP`)
- **Loudness Range (LRA):** **`1.8–3.5 LU`** (consistent mobile Shorts clarity)
- **Music / SFX Separation:** **`15–19 LU` below voice** (duck music smoothly during speech)
- **Phrase Edge Hygiene:** Trim silence from **audio energy floor** (`-42 dB`), *not* raw TTS timestamps alone—add 40–60 ms pre-roll so initial consonants (`p`, `t`, `k`, `s`) never clip.
- **Stem Discipline:** Keep clean **voice stem** separate from **SFX** and **music** stems through mixing.

## 5. Adversarial Final Review & Shipping Report

Before marking Gate 5 complete, deliver the concise 4-section shipping report in `references/qa-scorecard.md`:
1. **The Moment** (best frame/hook payoff timestamp)
2. **Run & Try First** (exact preview/render command)
3. **Must Not Break** (verified invariants + edge checks)
4. **Review Findings** (honest remaining risks or polish notes)

## References

- `references/qa-scorecard.md` — 100-point release rubric + adversarial shipping report format.
- `references/audio-lufs-spec.md` — Two-pass FFmpeg `loudnorm`, stem ducking, and edge-trim commands.
