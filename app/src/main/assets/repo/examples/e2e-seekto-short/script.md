# Gate 2 — Script & Voiceover Cue Sheet (`e2e-seekto-short`)

**Language:** English (bilingual Tanglish hook alternative included)
**TTS Provider (local free):** `edge-tts` (`en-US-AndrewMultilingualNeural`)
**Target Pace:** `2.8 words/sec` · **Audio Trim:** Energy floor `-42 dB`, `50 ms` pre-roll

| Beat | Window | VO Line | Visual Prop / Action | Caption Accent (`#FACC15`) |
| --- | --- | --- | --- | --- |
| 1. Hook | `0–6 s` | "Every real-time timer silently ruins your MP4 before frame ten." | Dual clock split: jittery red timer vs locked gold dial | `MP4` |
| 2. Stakes | `6–14 s` | "On a 16 GB laptop, one background spike drops frames and pushes voice out of sync." | Bean-head host watches caption slide past beat marker | `sync` |
| 3. X-Ray Cutaway | `14–24 s` | "The fix is one pure function: `window.seekTo(t)`. Give it any second, it paints the exact same frame." | World cutaway reveals pure math gears driven by `t` | `seekTo(t)` |
| 4. Payoff | `24–32 s` | "Playwright jumps frame by frame with `?render=1`, hiding every HUD control after fonts finish loading." | Clean borderless 9:16 frame snaps into focus | `?render=1` |
| 5. Dark Science Zoom | `32–40 s` | "Closed-form spring math never drifts backwards—even when jumping from second ten straight to zero." | Canvas dims to `#090D16`; glowing cyan spring curve plots | `spring` |
| 6. Proof Card | `40–45 s` | "Then FFmpeg locks H.264 `yuv420p`, `-14 LUFS`, and `+faststart` with true peak under `-1 dBTP`." | Safe-zone card inside 84%×64% box (ITU-R BS.1770-4) | `-14 LUFS` |
| 7. Loop Bridge | `45–48 s` | "Because if your render trusts wall-clock time—" | Matches opening frame at `0.00 s` | `time` |

## Tanglish Hook Option (Gate 1 Alt)
> "Real-time timer vadithe mee Short tenth frame lone sync miss avuthundi—okka function mottham marchuthundi."

## Fact-Check Notes
- `ITU-R BS.1770-4` defines integrated loudness measurement (LUFS) and true-peak metering (dBTP).
- `yuv420p` + `-movflags +faststart` improves cross-platform mobile decoding and progressive playback.
