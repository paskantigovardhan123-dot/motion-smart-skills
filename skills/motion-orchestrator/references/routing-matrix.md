# Routing Matrix — Progressive Disclosure Lookup

Use this table to load the **smallest possible skill set** for any incoming prompt. Never load all 8 skills for a focused request.

## Single-Skill Fast Paths

| Intent Signals | Load ONLY | Skip |
| --- | --- | --- |
| "spring curve", "cubic-bezier", "WCAG contrast", "Disney anticipation", "MOTION.md" | `motion-design-brain` | All others |
| "locked-3d", "zach-d-films", "voxel", "PS1 dither", "editorial reel", "7-beat colors" | `kinetic-graphics-packs` | Publisher, Deconstructor |
| "window.seekTo", "HyperFrames", "starter-studio", "safe zone margins", "Canvas to MP4" | `html-to-video-engine` | Story, Publisher |
| "viral hooks", "Type A-E arc", "Telugu hook", "Tanglish script", "thumbnail words" | `story-hook-and-retention` | Engine, QA, Publisher |
| "analyze this video", "VIDEO.md", "cut rate BPM", "reverse engineer pacing" | `reference-video-deconstructor` | Engine, Publisher |
| "LUFS", "clipping", "contact sheet overlap", "mutation QA", "true peak" | `motion-qa-and-sound-master` | Story, Style Packs |
| "metadata.json", "YouTube chapters", "publishAt", "synthetic media flag", "upload queue" | `youtube-auto-publisher` | Motion, Engine |

## Multi-Skill Pipelines

| Pipeline Goal | Gate Sequence | Max Simultaneous Skills |
| --- | --- | --- |
| Full original Short (English / Telugu / Tanglish) | G1 → G2 → G3 → G4 → G5 → G6 | 2 per gate |
| Recreate pacing of a reference Reel (original story) | Deconstructor → Story → Design → Packs → Engine → QA | 2 per gate |
| Re-render existing HTML animation with mastered audio | Engine → QA → Publisher | 2 per gate |
| Audit & ship an existing MP4 + script folder | QA → Publisher | 2 per gate |

## Gate Handoff Artifacts (Compact Context Passing)

To keep context lean on long productions, serialize approved gate outputs before unloading earlier skills:

| Completed Gate | Output File | Key Fields Passed Forward |
| --- | --- | --- |
| G1 Brief & Packaging | `brief.md` | Title, 3–4 word thumbnail text, winning hook (>=82/100), arc ID, intensity (1–5) |
| G2 Script & VO | `script.md` + `stem_voice.wav` | Timed lines, pronunciation guide, duration (s), fact-check citations |
| G3 Storyboard & Style | `edit.json` + `MOTION.md` | Preset ID, personality, 60-30-10 hexes, light direction, beat windows |
| G4 Contact Audit | `renders/sheet.png` | 6×3 timestamped grid status, overlap fixes applied |
| G5 HD Master & QA | `renders/<slug>.mp4` + `qa-report.md` | LUFS, true peak dBTP, LRA, 4-section shipping report |
| G6 Queue Sidecar | `queue/<slug>.json` | `title`, `description`, `chapters`, `containsSyntheticMedia`, `publishAt` |

## Recovery Matrix (When Something Fails)

| Failure Symptom | Immediate Fallback | Skill to Load |
| --- | --- | --- |
| WebGL context creation fails on Iris Xe | Switch to deterministic Canvas 2D fallback path | `html-to-video-engine` |
| `edge-tts` clips first consonant | Trim with `-42 dB` energy floor + 50 ms pre-roll | `motion-qa-and-sound-master` |
| Hook scores below 82/100 at G1 | Rewrite with contrasting formula (#1–#21); ban greetings | `story-hook-and-retention` |
| `validate-skills.mjs` fails YAML/length | Quote colons, tighten description to 140–190c | `motion-orchestrator` |
| OAuth refresh token expires every 7 days | Move Google OAuth consent screen to Production mode | `youtube-auto-publisher` |

## Token Budget Targets

- Each `SKILL.md`: <= 450 lines (~4,500 tokens max; typical ~1,200–2,000 tokens).
- Each active gate: load <= 2 `SKILL.md` files + only the 1–2 relevant `references/` files.
