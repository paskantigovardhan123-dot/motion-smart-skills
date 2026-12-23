# 3D, Voxel, Retro & Spatial Visual Presets

All 3D presets support automatic **Canvas 2D stylized fallback** when WebGL fails or exceeds Iris Xe frame budgets.

## 1. `locked-3d` (Signature Story Explainer)
- **Character Anatomy:** Flat-paint matte character with a **non-circular bean, egg, or rounded-square head** spanning **35–46% of total body height**. Tapered capsule torso, minimal high-contrast eyes, zero noisy surface pores.
- **Lighting & Grounding:**
  - Key light direction strictly locks every shot.
  - Paint a **dynamic shadow side** across the head/torso *away* from the key light (cool indigo/violet multiply, never neutral grey).
  - Render **cutout shadow twins** (skewed flat silhouettes anchored at the heels) plus soft **foot contact pools** so feet plant firmly on the floor.
- **World-Native Explanation Rule:** **Zero floating infographic overlays.** To explain an engine, virus, or money flow, slice open the floor/wall via a cutaway, trigger an x-ray cross-section inside the prop, or scale a physical gauge into the room.
- **Palette Seed:** World `#1E293B` → `#334155`, Key Glow `#FDE68A`, Character Primary `#38BDF8`, Shadow Tint `#2E1A5B`, Accent `#FACC15`.
- **Captions:** Centered lower-middle safe band, bold white sans with thick dark outline or translucent pill; highlight active keyword in `#FACC15`.

## 2. `zach-d-films` (Bright Studio Action Explainer)
- **Stage:** Bright gradient studio sky (`#60A5FA` zenith → `#DBEAFE` horizon) over a clean glossy studio sweep.
- **Camera & Cuts:** Fast push-ins (220–320 ms), **whip-pan transitions** with directional streak lines, **slow-motion impact freeze/ripple** (`0.25×` time stretch with concentric white shockwave rings).
- **Captions:** Punchy **1–3 words max**, uppercase bold condensed sans, `#FFFFFF` with subtle `#0F172A` hard drop shadow (never blocks the impact point).

## 3. `minecraft-voxel` (Block-Aligned World)
- **Geometry:** Strict integer grid (`unit = 1`). Hard ambient occlusion along concave block corners. Procedural 16×16 pixel textures generated via offscreen Canvas (`imageSmoothingEnabled = false`).
- **Palette Seed:** Sky `#7DD3FC`, Grass `#4ADE80`, Dirt `#92400E`, Stone `#64748B`, Torch Emit `#FB923C`.
- **Camera:** Isometric 3/4 drift or low hero angle; crisp stepped shadows rotated 35° off camera axis.

## 4. `low-poly-ps1` (Retro Dithered Mystery)
- **Shaders / 2D FX:** Quantize projected vertices to a coarse pixel grid (`snap = 3–4 px`) for authentic **vertex wobble**, downscale render buffer to `360×640` with nearest-neighbor upscale, and apply a **4×4 ordered Bayer dithering matrix** to gradients and fog.
- **Palette Seed:** Fog `#1B1F3B`, CRT Cyan `#22D3EE`, Rust `#EA580C`, Bone `#E2E8F0`.
- **Lighting:** Heavy vertex-color falloff + exponential distance fog hiding draw distance cleanly.

## 5. `3d-map-route` (Spatial Journey & Geopolitics)
- **Layers:** Dark bathymetry base (`#0B1220`), raised extruded land contours (`#1E293B`), subtle lat/lon graticule (`rgba(148,163,184,0.12)`).
- **Route Line:** Glowing bezier spline drawn progressively via `strokeDashoffset` + moving tip beacon + ping rings at stops.
- **Camera:** Tilt-shift pitch (`42°`) following the beacon head smoothly with 450 ms ease-in-out settles at key cities.

## 6. `3d-exploded-breakdown` (Engineering Teardown)
- **Choreography:** Start assembled for 0.8 s → stagger parts outward along their local normal vectors (`45–70 ms` stagger per layer) → draw thin `#94A3B8` leader lines with crisp monospaced part tags → re-snap tightly on payoff.
- **Background:** Matte slate radial vignette (`#0F172A` → `#020617`) so metallic specular highlights read clearly.
