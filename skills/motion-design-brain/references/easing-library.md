# Easing Library & 2nd-Order Spring Physics

All animations inside `html-to-video-engine` must be **pure functions of time `t`**. Never integrate springs with mutable frame-to-frame velocity during export—use the closed-form analytical damped harmonic oscillator below so `window.seekTo(t)` is 100% deterministic at any jump order.

## Cubic-Bezier Presets

| Token | CSS / Bezier | Duration | Overshoot | Personality |
| --- | --- | --- | --- | --- |
| `ease.snappyOut` | `cubic-bezier(0.22, 1, 0.36, 1)` | 240 ms | 0% | Snappy Tech |
| `ease.snappyInOut` | `cubic-bezier(0.65, 0, 0.35, 1)` | 300 ms | 0% | Snappy Tech |
| `ease.elasticPop` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | 380 ms | 14% | Elastic Cartoon |
| `ease.squashExit` | `cubic-bezier(0.6, -0.28, 0.74, 0.05)` | 220 ms | -8% windup | Elastic Cartoon |
| `ease.editorialSilk` | `cubic-bezier(0.16, 1, 0.3, 1)` | 650 ms | 0% | Luxury Editorial |
| `ease.docBreath` | `cubic-bezier(0.42, 0, 0.58, 1)` | 950 ms | 0% | Calm Documentary |

## Analytical 2nd-Order Spring Solver (Deterministic)

Given natural angular frequency `omega` (rad/s) and damping ratio `zeta` (`< 1` underdamped overshoot, `= 1` critical, `> 1` overdamped):

```js
export function springAt(tSec, { omega = 18, zeta = 0.58 } = {}) {
  if (tSec <= 0) return 0;
  if (zeta < 1) {
    const wd = omega * Math.sqrt(1 - zeta * zeta);
    const env = Math.exp(-zeta * omega * tSec);
    return 1 - env * (Math.cos(wd * tSec) + ((zeta * omega) / wd) * Math.sin(wd * tSec));
  }
  if (Math.abs(zeta - 1) < 1e-4) {
    return 1 - Math.exp(-omega * tSec) * (1 + omega * tSec);
  }
  const s = Math.sqrt(zeta * zeta - 1);
  const r1 = -omega * (zeta - s);
  const r2 = -omega * (zeta + s);
  return 1 - (r2 * Math.exp(r1 * tSec) - r1 * Math.exp(r2 * tSec)) / (r2 - r1);
}
```

## Personality Defaults for `springAt`

```js
export const MOTION_PRESETS = {
  snappyTech:      { omega: 24, zeta: 0.82, bezier: [0.22, 1.0, 0.36, 1.0], settleMs: 280 },
  elasticCartoon:  { omega: 18, zeta: 0.50, bezier: [0.34, 1.56, 0.64, 1.0], settleMs: 520 },
  luxuryEditorial: { omega: 12, zeta: 0.92, bezier: [0.16, 1.0, 0.30, 1.0], settleMs: 680 },
  calmDocumentary: { omega: 9,  zeta: 0.98, bezier: [0.42, 0.0, 0.58, 1.0], settleMs: 920 },
};
```

## GSAP Timeline Mapping

```js
// Deterministic GSAP master timeline
const master = gsap.timeline({ paused: true });
master.fromTo("#heroCard",
  { y: 72, opacity: 0, scale: 0.94 },
  { y: 0, opacity: 1, scale: 1, duration: 0.38, ease: "cubic-bezier(0.22, 1, 0.36, 1)" },
  0.15
);
// Use CustomEase or built-in equivalents:
// Snappy Tech -> "power3.out" | Elastic Cartoon -> "back.out(1.7)"
// Luxury Editorial -> "expo.out" | Calm Documentary -> "sine.inOut"
window.__timelines = [master];
```

## Rule of Thumb for Frame Readability

- At 30 fps, avoid moving primary text cards farther than **18% of screen height per frame**; motion blur isn't free in Canvas 2D—instead stretch subtly along velocity or add a 2-frame alpha smear.
- Hold key punchlines stationary for at least **0.65 s (20 frames)** after settling so viewers actually read them.
