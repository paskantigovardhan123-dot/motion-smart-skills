# MOTION.md — Brand Motion Specification Template

Copy this file into your project root and lock values before Gate 3 (`edit.json`).

## Identity
- **Series / Channel:** `<Channel Name>`
- **Primary Personality:** `snappy-tech` | `elastic-cartoon` | `luxury-editorial` | `calm-documentary`
- **Target Aspect & FPS:** `9:16` · `1080x1920` · `30 fps`
- **Editing Intensity:** `4 / 5` (High-Retention Shorts)

## Timing Tokens
- **Micro Interaction / Word Pop:** `140 ms`
- **Card Entrance / Reveal:** `280 ms` (`ease.snappyOut`)
- **Camera Move / Whip-Pan:** `360 ms` (`ease.snappyInOut`)
- **Post-Settle Hold:** `>= 650 ms`
- **Spring Overshoot:** `omega: 24, zeta: 0.82`

## Color Allocation (60-30-10)
- **60% Canvas Ground:** `#0B0F19` (Deep Midnight Slate)
- **30% Structural Surface:** `#161E31` (Cool Indigo Panel)
- **10% Active Accent:** `#FACC15` (Highlight Gold) / Secondary `#38BDF8` (Signal Cyan)
- **Caption Text:** `#FFFFFF` on subtle dark scrim (`>= 10:1` contrast)
- **Ambient Shadow Tint:** `rgba(38, 24, 78, 0.45)` (Cool Violet, never muddy `#000000`)

## Lighting Contract
- **Motivating Source:** Upper-left studio key or in-world practical emitter
- **Required Cues:** Source glow, key-side highlight, 2 px rim crescent, angled cast shadow, ground contact pool

## Caption Discipline
- Max `1–3` words per burst (Shorts) or `5–7` words max on 2 lines
- Active word highlighted in `#FACC15` at `1.08x` peak scale
- Strictly anchored inside safe margins (`14%` top, `22%` bottom, `8%` left/right)

## Prohibited Patterns
- Free-running `setTimeout` animations during capture
- Floating infographic boxes disconnected from `locked-3d` scenes
- Pure linear easing on camera pushes or hero entrances
- Unverified numbers in chart or proof cards
