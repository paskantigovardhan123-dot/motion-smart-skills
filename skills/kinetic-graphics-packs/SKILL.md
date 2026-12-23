---
name: kinetic-graphics-packs
description: 11 code-driven visual style presets plus editorial 3-font reels and Telugu/Tanglish 7-beat specs. Trigger for locked-3d, zach-d-films, voxel, PS1, kurzgesagt, stick-figure, or map routes.
license: MIT
compatibility: Code-driven visual specifications for Canvas 2D, SVG, Three.js, and GSAP. Optimized for integrated GPU (Intel Iris Xe) with procedural textures.
metadata:
  author: motion-smart-skills
  version: "1.0.0"
  category: visual-styles
---

# Kinetic Graphics Packs

Modular visual engines for code-driven video production. Pick **one primary style pack** per episode (or pair one explainer style with `editorial-reel-director` typography) so frames look cohesive and hand-directed.

## Master Pack Index (11 Core Styles + 2 Directors)

| Preset ID | Medium | Signature Look | Best Story Archetype | Reference |
| --- | --- | --- | --- | --- |
| `locked-3d` | Canvas/3D | Flat-paint bean/egg/square head (35–46% height), zero floating UI boxes | Type B / D / E | `references/styles-3d-and-voxel.md` |
| `zach-d-films` | 3D/Hybrid | Bright studio sky, slow-mo impact ripples, whip-pans, 1–3 word bold captions | Type C / How-it-works | `references/styles-3d-and-voxel.md` |
| `minecraft-voxel` | 3D/Grid | Crisp block-aligned geometry, stepped sun shadows, pixel face textures | Build chains, tech | `references/styles-3d-and-voxel.md` |
| `low-poly-ps1` | WebGL/2D | Ordered 4×4 Bayer dithering, vertex snap wobble, fogged horizon | Retro mystery, lore | `references/styles-3d-and-voxel.md` |
| `3d-map-route` | 3D/SVG | Extruded terrain, glowing route spline, elevation pin callouts | Geography, trade, history | `references/styles-3d-and-voxel.md` |
| `3d-exploded-breakdown` | 3D/2D | Layered mechanical separation along normal vectors, part callout ticks | Engineering, teardown | `references/styles-3d-and-voxel.md` |
| `kurzgesagt-space` | Vector 2D | Rounded pill geometry, rich deep-indigo + coral glows, flat-shaded planets | Science, cosmology | `references/styles-vector-and-minimal.md` |
| `stick-figure` | Vector 2D | Expressive thick-stroke limbs, kinetic smear arcs, comedy anticipation | Storytime, quick lessons | `references/styles-vector-and-minimal.md` |
| `dan-koe-minimal` | Mono 2D | High-contrast ink-on-void (`#0A0A0A` / `#F5F5F0`), clean geometric metaphors | Philosophy, focus | `references/styles-vector-and-minimal.md` |
| `animated-line-graph` | SVG/Canvas | Smooth dashed-to-solid path draw, verified data markers only | Finance, proof cards | `references/styles-vector-and-minimal.md` |
| `blueprint-wireframe` | Canvas 2D | Technical cyan-on-navy grid (`#0B192C` / `#38BDF8`), dimension arrows | Systems, architecture | `references/styles-vector-and-minimal.md` |
| `editorial-reel-director` | Hybrid UI | 3-font pairing, result-before-process structure, `-5 dB` UI foley, 4-char badge | Creator reels, case studies | `references/editorial-reel-director.md` |
| `telugu-tanglish-7beat` | Hybrid 9:16 | 60s 7-beat flow, dark science zoom (36–48s), white + `#FACC15` active-word captions | Regional viral explainers | `references/editorial-reel-director.md` |

## Cross-Pack Non-Negotiables

1. **Zero Floating Infographic Boxes in `locked-3d`:** Explain mechanisms *inside* the world using translucent cutaways, x-ray slices, glowing pipes, or oversized physical props held by the character.
2. **Verified Data Only:** `animated-line-graph` and Proof Cards may never display invented statistics, fabricated CAGR curves, or made-up survey splits. If a curve illustrates a concept, label it explicitly as `Illustrative trend`.
3. **Integrated-GPU Budget:** Use procedural Canvas noise/gradients instead of 4K image textures. Cap foreground particles at 45–60. Maintain crisp frame clarity at 1080×1920 and 720×1280.

## Selection Flow

1. Choose story arc in `story-hook-and-retention`.
2. Open the matching reference below for exact hex palettes, camera rules, shader/dither hints, and caption specs.
3. Lock the chosen preset ID inside `brand.json` and `edit.json`.

## References

- `references/styles-3d-and-voxel.md` — `locked-3d`, `zach-d-films`, `minecraft-voxel`, `low-poly-ps1`, `3d-map-route`, `3d-exploded-breakdown`.
- `references/styles-vector-and-minimal.md` — `kurzgesagt-space`, `stick-figure`, `dan-koe-minimal`, `animated-line-graph`, `blueprint-wireframe`.
- `references/editorial-reel-director.md` — 3-font editorial reel system + Telugu/Tanglish 7-beat spec.
