# Vector, Minimal & Data Visual Presets

Lightweight, ultra-crisp Canvas 2D / SVG engines that fly smoothly on **Intel Iris Xe** at full 1080×1920 @ 30–60 fps with zero WebGL overhead.

## 1. `kurzgesagt-space` (Lush Flat-Shaded Science)
- **Shapes:** Generous pill caps (`r = h / 2`), rounded planetary rings tilted `18°`, concentric atmospheric glow bands (`alpha: 0.28 → 0.12 → 0.04`), tiny twinkling diamond stars (max 45 foreground stars).
- **Palette Seed:** Deep Space `#0F0B2E` (60%), Nebula Violet `#4C1D95` (30%), Solar Amber `#F59E0B` / Aqua Rim `#22D3EE` / Coral Pop `#FB7185` (10% rotating accents).
- **Motion:** Orbital parallax across 3 depth planes (`0.2×`, `0.5×`, `1.0×`), bouncy elastic pop-ins (`omega = 18, zeta = 0.58`).
- **Lighting:** One warm sun disc in corner casting soft crescent highlight across every planet sphere.

## 2. `stick-figure` (High-Energy Storytime)
- **Linework:** Thick round-capped strokes (`10–12 px` at 1080w), tilted expressive head capsule, **kinetic smear arcs** (`opacity: 0.35`, tapered crescent stroke) on fast arm whips.
- **Palette Seed:** Warm Paper `#F8F4EC`, Ink `#18181B`, Problem Accent `#EF4444`, Insight Accent `#2563EB`.
- **Staging Rule:** Max 2 props per shot. Use anticipation lean (`-14°`) for 3 frames before every sprint, jump, or point.

## 3. `dan-koe-minimal` (Architectural Monochrome)
- **Contrast:** Pure high-contrast ink-on-void (`#0A0A0A` canvas, `#F4F4F5` hairline geometry `2–3 px`, `#71717A` secondary dashed guides, single `#EAB308` focus dot).
- **Visual Language:** Concentric circles, balance beams, staircases, branching forks—continuous shape morphing between beats keeps viewers anchored without harsh jump cuts.
- **Pacing:** Calm Documentary easing (`cubic-bezier(0.42, 0, 0.58, 1)`), 600–1100 ms transitions, generous 35%+ negative space.

## 4. `animated-line-graph` (Verified Data Proof)
- **Data Integrity Rule:** **Never fabricate data.** Every point must map to a cited source or display a visible `Illustrative Concept` badge above the X-axis.
- **Draw Order:** Faint horizontal gridlines (0–150 ms) → axis ticks & units (120–240 ms) → spline stroke reveal via `setLineDash([len, len])` / `lineDashOffset` (240–950 ms, `ease.snappyOut`) → milestone callout pill pop (`1.08×` peak).
- **Palette Seed:** Ground `#0B0F19`, Grid `#1E293B`, Series A `#38BDF8`, Highlight Marker `#FACC15`, Negative Delta `#F43F5E`.

```js
// Deterministic SVG/Canvas line-graph reveal helper
export function drawAnimatedLine(ctx, pts, progress, stroke = "#38BDF8") {
  if (pts.length < 2 || progress <= 0) return;
  const maxIdx = Math.max(1, Math.floor((pts.length - 1) * Math.min(1, progress)));
  ctx.save();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i <= maxIdx; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.stroke();
  ctx.restore();
}
```

## 5. `blueprint-wireframe` (Systems & Architecture)
- **Grid:** Two-tier drafting grid (major `120 px`, minor `30 px`) in `rgba(56, 189, 248, 0.08)` over `#071324`.
- **Strokes:** Crisp `2 px` schematic boxes, corner registration ticks (`12 px`), monospaced node tags (`18–22 px`), dashed connector arrows.
- **Motion:** Packets advance strictly via deterministic phase `(t * speed + seedOffset) % 1`—never stateful counters.

## Preset Compatibility Matrix

| Preset | Iris Xe Cost | Max Foreground Particles | Best Caption Style |
| --- | --- | --- | --- |
| `kurzgesagt-space` | Low | 45 diamond stars | Bold white + `#F59E0B` active word |
| `stick-figure` | Very Low | 12 sweat/impact ticks | Ink pill on warm paper |
| `dan-koe-minimal` | Very Low | 0 (pure geometry) | Clean centered geometric sans |
| `animated-line-graph` | Very Low | 6 peak pulse rings | Crisp sans + mandatory source line |
| `blueprint-wireframe` | Low | 30 data packets | Monospace cyan/white badge |
