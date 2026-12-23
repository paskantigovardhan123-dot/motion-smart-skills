---
name: reference-video-deconstructor
description: Shot-by-shot VIDEO.md analyzer classifying production type, camera moves, BPM cut rate, audio layers, and gap lists. Trigger to dissect reference videos, Reels, or editing breakdowns.
license: MIT
compatibility: Works with frame grabs, contact sheets, transcripts, or URL metadata. Local FFmpeg/whisper-cli optional for timestamping.
metadata:
  author: motion-smart-skills
  version: "1.0.0"
  category: analysis
---

# Reference Video Deconstructor

Reverse-engineer **pacing, structure, and production mechanics** into a crisp `VIDEO.md` blueprint—*never* copy another creator's script, characters, or frames.

## Originality Firewall (Non-Negotiable)

- Extract **quantitative craft signals only**: cut rate (cuts/10 s), BPM pulse, shot durations, camera verbs, caption density, audio layer balance, lighting direction.
- **Strictly Forbidden:** Copying spoken lines verbatim, lifting proprietary characters, tracing specific shot compositions 1:1, or cloning another creator's thumbnail joke.

## 7 Production Type Classifications

Label every shot with one primary tag:
1. `filmed` — Live-action camera footage (note lens feel & natural vs studio light).
2. `ai-video` — Generated motion clip (note stability/consistency cues).
3. `3d-render` — Blender/Three.js/Unreal shaded geometry with true parallax.
4. `2d-vector` — Flat/gradient illustration or Canvas/SVG motion graphics.
5. `code-gsap` — Kinetic typography, UI cards, charts, or DOM timelines.
6. `screen-capture` — Software walkthrough or live app recording.
7. `still-pan-zoom` — Static image animated with Ken Burns scale/translate.

## Deconstruction Workflow

1. **Log Global Telemetry:** Total duration, aspect ratio, estimated BPM, total cuts, average cuts per 10 seconds, hook length, and dominant style pack match.
2. **Build the Shot-by-Shot Table:** Fill every row using `references/video-md-template.md` (`# | Start–End | Dur | Production Type | Camera Move | Visual Function | Audio Layer | Caption Style`).
3. **Audit Audio Layers:** Separate Voiceover pace (words/sec), Music energy/ducking floor, and SFX punctuation cues.
4. **Produce the Gap List:** Compare the reference's craft numbers against our target defaults (`brand.json` intensity, style pack, safe zones, Iris Xe render cost). Output 3–5 concrete upgrades we can build *faster and cleaner* natively.

## Local Helper Tip (Optional, Zero Paid APIs)

Generate a fast contact sheet from any local reference MP4 using FFmpeg:
```bash
ffmpeg -i ref.mp4 -vf "fps=1/2,scale=270:-1,tile=6x5" ref-sheet.png
```
Transcribe locally with `whisper-cli` before scoring spoken word density.

## References

- `references/video-md-template.md` — Drop-in `VIDEO.md` output schema and Gap List rubric.
