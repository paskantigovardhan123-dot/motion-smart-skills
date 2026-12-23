# VIDEO.md Deconstruction Template

Copy and populate this template for every reference breakdown. Extract **pacing & craft metrics only**—never reuse another creator's story, script, or frames.

## Global Telemetry
- **Reference Label:** `<anonymous-ref-slug>`
- **Duration / Aspect:** `00:54` · `9:16`
- **Total Cuts / Rate:** `32 cuts` (`5.9 cuts / 10 s` → Intensity `4 / 5`)
- **Estimated Music Pulse:** `120 BPM` (`0.50 s` beat interval)
- **Opening Hook Window:** `0.0–2.4 s` (`11 words`, starts with visual motion)
- **Dominant Medium Mix:** `60% 3d-render` · `25% code-gsap` · `15% still-pan-zoom`

## Shot-by-Shot Breakdown (Example Pattern)

| # | Window | Dur (s) | Production Type | Camera Move | Visual Function | Audio Layer | Caption Style |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 0.0–2.2 | 2.2 | `3d-render` | Fast push-in | Pattern-break hook prop | Sub hit + VO | 2-word bold gold |
| 2 | 2.2–5.0 | 2.8 | `code-gsap` | Whip-pan left | Name stakes / cost | UI pop + VO | White pill center |
| 3 | 5.0–9.5 | 4.5 | `2d-vector` | Slow zoom out | Cutaway mechanism | Soft bed (-17 dB) | Keyword highlight |
| 4 | 9.5–15.0 | 5.5 | `3d-render` | Orbit drift | Escalate physical force | Whoosh + VO | 1–3 word punch |
| 5 | 15.0–22.5 | 7.5 | `screen-capture` | Pan to cursor | Show real proof step | Soft click (-5 dB) | Minimal corner tag |
| 6 | 22.5–31.0 | 8.5 | `3d-render` | Slow-mo ripple | Core payoff moment | Riser → impact | Gold `#FACC15` peak |
| 7 | 31.0–44.0 | 13.0 | `2d-vector` | Macro dive | Dark Science Zoom layer | Low drone (-18 dB) | White + `#38BDF8` |
| 8 | 44.0–54.0 | 10.0 | `still-pan-zoom` | Gentle ease-in | Proof card + loop bridge | Tail swell → cut | Safe-box card + source |

## Cut-Rate & BPM Calibration Formula

- `cutsPer10s = (totalCuts / durationSec) * 10`
- `beatIntervalSec = 60 / estimatedBpm`
- `wordsPerSec = totalSpokenWords / durationSec` (healthy Shorts band: **`2.6–3.4 w/s`**)
- `intensityMatch`:
  - `1–2 cuts/10s` → Intensity `1` (Minimal Corporate)
  - `2–3 cuts/10s` → Intensity `2` (Clean Product/UI)
  - `3–5 cuts/10s` → Intensity `3` (Balanced Explainer)
  - `5–8 cuts/10s` → Intensity `4` (High-Retention Shorts)
  - `8–12 cuts/10s` → Intensity `5` (Maximum Kinetic Punch)

## Audio Layer Snapshot
- **VO Pace:** `<words/sec>` (target Shorts band: `2.6–3.4 w/s`)
- **Music Bed:** Presence/genre + ducking behavior under dialogue (`-15` to `-19 LU` below VO)
- **SFX Accents:** Risers, whooshes, impact thuds, subtle UI ticks

## Gap List vs Target Defaults (`brand.json`)

| Dimension | Reference Metric | Our Target Default | Actionable Upgrade |
| --- | --- | --- | --- |
| Safe-Zone Compliance | Bottom captions overlap UI bar | Clear 22% bottom / 14% top | Lift captions to `y = 70–72%` |
| Lighting Grounding | Flat shadowless cutouts | 1 key light + violet contact pool | Add directional shadow + rim |
| Render Cost (Iris Xe) | Heavy PBR shader | Procedural 2D/3D hybrid | Cap particles at 45–60 |
| Fact Verification | Unsourced stat card | Verified source footnote | Add citation line on Proof Card |
| Originality Firewall | Creator-specific mascot | Original `locked-3d` bean host | Extract pacing metrics only |
