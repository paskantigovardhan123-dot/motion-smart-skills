---
name: motion-design-brain
description: "Philosophy-first motion rules: 12 Disney principles, 4 personalities, easing springs, 60-30-10 color, WCAG, lighting. Trigger for animation feel, timing, MOTION.md, or UI choreography."
license: MIT
compatibility: Framework-agnostic motion design guide for Canvas 2D, SVG, Three.js, GSAP, CSS, and Jetpack Compose. No runtime keys required.
metadata:
  author: motion-smart-skills
  version: "1.0.0"
  category: motion-theory
---

# Motion Design Brain

Never write animation code first. Always execute this exact decision sequence:

`Motion Intent → Personality → Timing & Easing → Choreography → Code`

If a movement does not clarify hierarchy, guide attention, confirm state, or carry emotion, cut it.

## Step 1: Declare Motion Intent

Assign one primary job to every animated element:
- **Anchor** — Establishes spatial orientation (camera push, stage frame).
- **Direct** — Pulls eyes toward the active idea (spotlight sweep, caption pop).
- **Explain** — Reveals cause and effect (cutaway slide, vector force arrow).
- **Punctuate** — Marks beat changes or comedic payoffs (overshoot, squash impact).

## Step 2: Pick One Motion Personality

Stick to **one dominant personality** per video so motion feels directed rather than random.

| Personality | Physical Feel | Duration Range | Primary Easing / Spring | Overshoot | Best For |
| --- | --- | --- | --- | --- | --- |
| **Snappy Tech** | Crisp precision detent | 160–320 ms | `cubic-bezier(0.22, 1, 0.36, 1)` / ω=24, ζ=0.82 | 2–5% | Dev explainers, UI, SaaS |
| **Elastic Cartoon** | Playful rubber squash | 220–480 ms | `cubic-bezier(0.34, 1.56, 0.64, 1)` / ω=18, ζ=0.50 | 12–20% | `zach-d-films`, `locked-3d` comedy |
| **Luxury Editorial** | Heavy silk glide | 450–900 ms | `cubic-bezier(0.16, 1, 0.3, 1)` / ω=12, ζ=0.92 | 0% | Case studies, architectural reels |
| **Calm Documentary** | Steady breathing lens | 600–1400 ms | `cubic-bezier(0.42, 0, 0.58, 1)` / ω=9, ζ=0.98 | 0% | History, science deep dives |

Full curves and 2nd-order damped spring solver live in `references/easing-library.md`.

## Step 3: Adapt Disney's 12 Principles

See `references/disney-motion-rules.md` for Canvas 2D / SVG / Three.js / GSAP formulas. Mandatory minimums on every kinetic shot:
- **Anticipation:** 2–4 frame counter-move before major launches or exits.
- **Squash & Stretch:** Preserve area/volume (`scaleX * scaleY ≈ 1.0`).
- **Follow-Through & Secondary Action:** Delay hair, badges, shadows, and sub-labels by 40–90 ms after the parent body settles.
- **Staging:** One focal subject per beat; dim or soften competing layers by 25–45%.
- **Arcs:** Curved Bezier paths for organic moves; reserve straight linear motion strictly for progress bars and mechanical pistons.

## Step 4: Color Balance (60-30-10) & WCAG Contrast

- **60% Dominant Canvas:** Low-saturation ground (midnight `#0B0F19`, studio sky, or warm paper `#F7F3EA`).
- **30% Structural Support:** Mid-value cards, props, walls, horizon layers.
- **10% High-Energy Accent:** One hero signal hue (e.g., gold `#FACC15`, cyan `#38BDF8`, vermilion `#EF4444`) strictly reserved for active words, focal props, and CTAs.
- **WCAG Floor:** Body/caption text >= **4.5:1** contrast; large bold display >= **3.0:1**. Always back captions over busy footage with a soft edge pill or dark tinted scrim (never pure unreadable white on sky).

## Step 5: Lighting Hierarchy (One Motivating Source)

Every lit shot must name **one visible motivating light source** (window, lamp, screen, sun, glowing portal) and render five cues consistently:
1. **Source Glow** — Radial falloff around the emitter.
2. **Card Light / Key Face** — Brightest side facing the emitter.
3. **Rim Crescent** — 2–4 px crisp backlit edge opposite shadow side.
4. **Cast Shadow** — Angled away from emitter; tint with **cool violet / deep indigo / warm umber**, never muddy flat `#000000` or neutral grey.
5. **Floor Reflection / Contact Pool** — Tight soft occlusion directly under feet and resting props so objects never float.

## Brand Motion Spec

Copy `references/MOTION.md` into any project root to lock easing tokens, palette roles, lighting rules, and caption rhythm across episodes.

## References

- `references/easing-library.md` — Bezier tokens, 2nd-order spring math, JS/GSAP snippets.
- `references/disney-motion-rules.md` — Code-ready formulas for all 12 principles.
- `references/MOTION.md` — Reusable brand motion spec template.
