# QA Scorecard & Adversarial Shipping Report

## Adversarial Pre-Ship Checklist (Score out of 100)

| Domain | Points | Pass Criteria |
| --- | --- | --- |
| **Determinism & Seams** | 25 | `seekTo(t)` matches forward/backward; frame 0 renders with loaded fonts; no blank seam frames |
| **Safe Zones & Readability** | 25 | All text inside 84%×64% safe box; WCAG >= 4.5:1; zero overlapping captions at cuts |
| **Audio Hygiene** | 25 | `-14 LUFS ±0.5`, true peak `< -1.0 dBTP`, LRA `1.8–3.5 LU`, no clipped first consonants |
| **Boundary Robustness** | 15 | Tested empty VO, negative `t`, long Telugu/English wrap, WebGL fallback |
| **Honesty & Policy** | 10 | Zero fabricated stats; sources cited; synthetic media status reviewed |

**Release Floor:** **>= 90/100** to proceed to Gate 6 (`youtube-auto-publisher`). Any single hard failure (clipping `> -1 dBTP`, bottom-zone UI collision, unverified data claim) blocks shipping until fixed.

## Mandatory 3 Mutation Probes (Run Before Trusting Any QA Suite)

| Probe ID | Injected Fault | Expected QA Result |
| --- | --- | --- |
| **M1: Negative Time** | Call `window.seekTo(-2.5)` | Must clamp cleanly to `0.00s` with valid non-NaN canvas pixels |
| **M2: Safe-Zone Breach** | Push caption to `y = 84%` or `48+ chars` | Simulator/audit MUST raise visible overflow warning |
| **M3: Skill Spec Break** | Set description > 190 chars or rename folder != `name` | `node scripts/validate-skills.mjs` MUST exit non-zero (`exit 1`) |

## 6-Property Automated Check Assertions

```text
STATE:        composition#data-duration > 0 && window.__timelines.length >= 1
TRANSITIONS:  hash(seekTo(4.0)) === hash(seekTo(9.0) -> seekTo(0.0) -> seekTo(4.0))
PRECONDITION: document.fonts.status === "loaded" && audioCtx.state !== "closed"
POSTCONDITION: abs(ffprobe_video_dur - ffprobe_audio_dur) <= 0.100s
INVARIANT:    true_peak_dbtp < -1.0 && safe_box_violations === 0
LIVENESS:     finally { browser.close(); rmSync(tmpDir); } executes on every error path
```

## Mandatory Shipping Report Format

```markdown
## QA Shipping Report — <episode-slug>

### 1. The Moment
Timestamp `00:03.4` — Cutaway reveals core mechanism synced with sub hit and `#FACC15` caption pop.

### 2. Run & Try First
`npm run render:mp4 -- --html scene.html --out renders/<slug>.mp4 --audio vo.wav`

### 3. Must Not Break (Verified Invariants)
- Frame 0 font readiness: PASS (`document.fonts.ready` awaited)
- Safe margins (14% top / 22% bottom / 8% sides): PASS on 6×3 contact sheet
- Loudness: `-14.1 LUFS` | True Peak: `-1.4 dBTP` | LRA: `2.4 LU`
- Mutation probes M1/M2/M3: PASS (faults caught cleanly)

### 4. Review Findings
- Low risk: slightly tight line wrap on Beat 5 Dark Science Zoom (`y = 69%`). Keep copy <= 28 chars.
```
