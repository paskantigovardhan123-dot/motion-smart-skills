# Disney's 12 Principles — Code-Ready Motion Rules

Adapted for **Canvas 2D**, **SVG**, **Three.js**, and **GSAP** pipelines where every frame derives from `t`.

| # | Principle | Code Translation | Common Mistake to Avoid |
| --- | --- | --- | --- |
| 1 | **Squash & Stretch** | `sx = 1 + k * vel; sy = 1 / sx` (area conserved). | Stretching X without compressing Y (feels bloated). |
| 2 | **Anticipation** | Prepend a 2–4 frame negative move (`-0.12 * delta`) before launch. | Teleporting straight from rest into peak speed. |
| 3 | **Staging** | Keep 1 dominant focal mass; blur/dim background layers 25–45%. | Three competing animations fighting at full contrast. |
| 4 | **Straight Ahead vs Pose-to-Pose** | Block key story poses at beat timestamps (`edit.json`), then interpolate. | Unbounded physics drift causing missed VO cues. |
| 5 | **Follow-Through & Overlapping** | Offset child props by `t - delay` (40–90 ms). | Entire character hierarchy stopping on the exact same frame. |
| 6 | **Slow In & Slow Out** | Use `springAt` or asymmetric ease-out (`cubic-bezier(0.22,1,0.36,1)`). | Raw linear interpolation on camera or card entrances. |
| 7 | **Arcs** | Quadratic Bezier position `(1-u)^2*P0 + 2(1-u)u*P1 + u^2*P2`. | Robotically sliding props along pure X/Y axes. |
| 8 | **Secondary Action** | Tiny idle breath, blinking cursor, micro shadow pulse tied to beat. | Secondary motion louder than primary focal point. |
| 9 | **Timing** | 120 ms micro pop, 280 ms card swap, 600 ms camera settle, 200 ms hold. | Every element animating at a lazy uniform 500 ms. |
| 10 | **Exaggeration** | Scale peak impact props to `1.12–1.18x` for 3 frames then settle. | Flat `1.0x` pops that feel indistinguishable from cuts. |
| 11 | **Solid Drawing** | Maintain consistent vanishing point, light angle, and foot contact pool. | Floating stickers with mismatched shadow directions. |
| 12 | **Appeal** | Clean non-circular silhouettes, intentional 60-30-10 color contrast. | Random rainbow accents and muddy `#000000` shadows. |

## Contact Pool & Colored Shadow Rule

```js
// Colored ambient shadow helper (never flat muddy black)
export function drawContactPool(ctx, x, y, rx, ry, tintRgba = "rgba(44, 28, 92, 0.42)") {
  const g = ctx.createRadialGradient(x, y, rx * 0.1, x, y, rx);
  g.addColorStop(0, tintRgba);
  g.addColorStop(1, "rgba(44, 28, 92, 0)");
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, ry / rx);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
```
