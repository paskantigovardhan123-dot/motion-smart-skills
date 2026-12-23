# Audio Mastering Specification (`-14 LUFS` Voice-First)

## Target Numbers (YouTube Shorts / Reels / TikTok)

| Metric | Target | Hard Limit |
| --- | --- | --- |
| Integrated Loudness | **-14.0 LUFS** | -14.5 to -13.5 LUFS |
| True Peak | **-1.2 dBTP** | Strictly `< -1.0 dBTP` |
| Loudness Range (LRA) | **1.8 – 3.5 LU** | Max `4.5 LU` on mobile |
| Music Bed Below Voice | **-17 LU** | 15 – 19 LU below voice |
| SFX Peaks (UI / Hits) | **-5 dB** on SFX bus | Never mask spoken consonants |

## Keep Stems Separate

Always render and adjust 3 discrete files before final mux:
1. `stem_voice.wav` (48 kHz mono/stereo, trimmed from energy floor with 50 ms pre-roll)
2. `stem_sfx.wav` (subtle UI ticks, pops, whooshes)
3. `stem_music.wav` (low-energy instrumental loop, sidechain-ducked under voice)

## Energy-Floor Trim (Prevents Clipped Consonants)

Raw TTS timestamps often start mid-plosive (`p`, `t`, `k`). Trim using FFmpeg `silenceremove` with a gentle floor + safety pad:

```bash
ffmpeg -y -i raw_vo.wav \
  -af "silenceremove=start_periods=1:start_silence=0.05:start_threshold=-42dB,areverse,silenceremove=start_periods=1:start_silence=0.08:start_threshold=-42dB,areverse" \
  stem_voice.wav
```

## Two-Pass Loudness Measure & Normalize

### Pass 1: Measure Only
```bash
ffmpeg -i stem_voice.wav -af "loudnorm=I=-14:TP=-1.2:LRA=3.0:print_format=json" -f null -
```

### Pass 2: Mix Stems + Apply Measured Normalization
```bash
ffmpeg -y -i stem_voice.wav -i stem_sfx.wav -i stem_music.wav \
  -filter_complex "\
    [2:a]volume=-17dB[bg]; \
    [1:a]volume=-5dB[fx]; \
    [0:a][bg][fx]amix=inputs=3:duration=first:normalize=0[mix]; \
    [mix]loudnorm=I=-14:TP=-1.2:LRA=3.0[out]" \
  -map "[out]" -ar 48000 -c:a pcm_s24le master_mix.wav
```
