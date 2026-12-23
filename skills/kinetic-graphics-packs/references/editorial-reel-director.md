# Editorial Reel Director & Telugu/Tanglish 7-Beat Spec

## Part A: `editorial-reel-director` (3-Font System)

Designed for crisp founder essays, tool breakdowns, and high-trust Reels where typography *is* the motion engine.

### The 3-Font Pairing
1. **Anchor Sans (Geometric Bold)** — e.g., `Space Grotesk` / `Inter ExtraBold`. Carries main claims, labels, and numbers (`tracking: -0.03em`).
2. **Contrast Serif (Italic Display)** — e.g., `Playfair Display Italic` / `Instrument Serif Italic`. Injects emotional emphasis on *1–2 contrast words* per line.
3. **Punch Display (Condensed All-Caps)** — e.g., `Bebas Neue` / `Oswald Bold`. Used sparingly for giant hero numbers, beat stamps, or 4-character trigger badges.

### Result-Before-Process Structure
1. **0–3 s (Show the Finished Result):** Open directly on the end-state output, metric, or visual reveal. Zero "Hey guys, today I'll show you…".
2. **3–12 s (Name the Friction):** Frame what breaks with the slow/default way.
3. **12–42 s (3 Compact Process Steps):** One clean UI card or visual proof per step, beat-mapped via `edit.json`.
4. **42–55 s (Proof + Short Trigger Badge):** Present a tiny rounded **4-char comment trigger badge** (e.g., `PACK`, `FLOW`, `SPEC`, `LOOP`) pinned cleanly above the bottom safe margin.

### `edit.json` Beat Map Skeleton
```json
{
  "style": "editorial-reel-director",
  "intensity": 4,
  "bpm": 124,
  "sfxGainDb": -5,
  "triggerBadge": "PACK",
  "beats": [
    { "id": "b1", "start": 0.0, "end": 2.8, "role": "result", "fontMix": "sans+serif", "camera": "punch_in" },
    { "id": "b2", "start": 2.8, "end": 8.5, "role": "friction", "fontMix": "sans", "camera": "pan_left" },
    { "id": "b3", "start": 8.5, "end": 20.0, "role": "step_1", "fontMix": "display+sans", "camera": "whip_cut" }
  ]
}
```
- **Audio Rule:** Subtle UI foley (soft pop, key tick, paper slide) mixed cleanly at **-5 dB relative to the SFX bus** (~15–19 LU below voiceover).

---

## Part B: `telugu-tanglish-7beat` (60s Regional Explainer)

Tailored for punchy Telugu / Tanglish / bilingual science, finance, and everyday-mystery Shorts where pacing and kinetic color accents hold completion past 85%.

| Beat | Window | Narrative Role | Visual Treatment | Caption Accent |
| --- | --- | --- | --- | --- |
| **1. Hook** | `0–8 s` | Pattern-break paradox in natural spoken Telugu/Tanglish | Immediate hero visual + bold prop action | Bold white + `#FACC15` gold active word |
| **2. Stakes** | `8–18 s` | Personal cost or everyday surprise ("Ee okka mistake…") | Split contrast or rising danger meter inside world | `#FACC15` on stake word |
| **3. Method** | `18–28 s` | Simple mental model or hidden mechanism | Cutaway prop / 3-step visual flow | Clean keyword pop |
| **4. Payoff** | `28–36 s` | Immediate reveal resolving curiosity loop #1 | Bright flash settle + slow-mo ripple | `#FACC15` burst scale `1.10×` |
| **5. Dark Science Zoom** | `36–48 s` | Drop lighting to `#090D16`, zoom micro/macro physics | Glowing cross-section, rim-lit x-ray visual | White + `#38BDF8` technical term, `#FACC15` key |
| **6. Verified Proof Card** | `48–56 s` | Cite real study/standard/spec (never invented stats) | Clean card anchored safely above 22% bottom margin | Crisp sans + source footnote |
| **7. Loop Bridge** | `56–60 s` | Incomplete sentence wrapping seamlessly into Beat 1 | Match camera frame & audio tail back to 0.0 s | Smooth fade to Beat 1 word |

### Bilingual Caption Ergonomics
- Prefer **Romanized Tanglish/Telugu (`te-Latn`) or clean Unicode Telugu** with loaded local font (`Noto Sans Telugu`)—always verify `document.fonts.ready` before frame 0 capture.
- Keep **2–4 words visible per burst** so mixed-script phrases stay effortless to read in motion.
