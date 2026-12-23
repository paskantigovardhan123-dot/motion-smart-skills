#!/usr/bin/env python3
"""
build-voice-edge.py — Free Edge-TTS voice synthesis + audio-driven scene/caption timing + -14 LUFS mastering.

Optimized for Windows 11 (16 GB RAM, Intel Iris Xe) using free tools only:
  - edge-tts (default Telugu: te-IN-MohanNeural; English: en-US-AndrewMultilingualNeural)
  - FFmpeg + ffprobe (two-pass loudnorm to -14.0 LUFS, -1.2 dBTP, LRA 3.0 LU)

Usage:
  python scripts/build-voice-edge.py --script examples/telugu-30s-fact/script.json --out-dir renders/telugu-demo
  python scripts/build-voice-edge.py --script examples/telugu-30s-fact/script.json --out-dir renders/telugu-demo --voice en-US-AndrewMultilingualNeural
  python scripts/build-voice-edge.py --script examples/telugu-30s-fact/script.json --out-dir renders/telugu-demo --preview-bed
"""

from __future__ import annotations

import argparse
import asyncio
import importlib.util
import json
import math
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple


DEFAULT_TELUGU_VOICE = "te-IN-MohanNeural"
DEFAULT_ENGLISH_VOICE = "en-US-AndrewMultilingualNeural"


def run_cmd(cmd: List[str], capture: bool = False) -> subprocess.CompletedProcess:
    return subprocess.run(
        cmd,
        check=True,
        text=True,
        stdout=subprocess.PIPE if capture else None,
        stderr=subprocess.PIPE if capture else None,
    )


def require_binary(name: str) -> str:
    found = shutil.which(name)
    if not found:
        sys.stderr.write(f"[ERROR] Required tool '{name}' not found on PATH.\n")
        if sys.platform == "win32":
            sys.stderr.write("Install on Windows 11: winget install Gyan.FFmpeg\n")
        sys.exit(2)
    return found


def has_edge_tts() -> bool:
    return importlib.util.find_spec("edge_tts") is not None or shutil.which("edge-tts") is not None


def ffprobe_duration(path: Path) -> float:
    proc = run_cmd(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        capture=True,
    )
    raw = (proc.stdout or "").strip()
    try:
        return max(0.0, float(raw))
    except ValueError:
        return 0.0


def parse_loudnorm_json(stderr_text: str) -> Optional[Dict[str, str]]:
    matches = re.findall(r"\{[^{}]*\"input_i\"[^{}]*\}", stderr_text, re.DOTALL)
    if not matches:
        return None
    try:
        return json.loads(matches[-1])
    except json.JSONDecodeError:
        return None


def measure_loudnorm(audio_path: Path, target_i: float = -14.0, target_tp: float = -1.2, target_lra: float = 3.0) -> Dict[str, Any]:
    cmd = [
        "ffmpeg",
        "-hide_banner",
        "-i",
        str(audio_path),
        "-af",
        f"loudnorm=I={target_i}:TP={target_tp}:LRA={target_lra}:print_format=json",
        "-f",
        "null",
        "-",
    ]
    proc = subprocess.run(cmd, text=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    stats = parse_loudnorm_json(proc.stderr or "")
    return {"raw": stats or {}, "returncode": proc.returncode}


def master_to_lufs(
    input_audio: Path,
    output_wav: Path,
    target_i: float = -14.0,
    target_tp: float = -1.2,
    target_lra: float = 3.0,
    trim_silence: bool = True,
) -> Dict[str, Any]:
    """Trim leading/trailing dead air safely (-42 dB floor) and run two-pass EBU R128 loudnorm."""
    with tempfile.TemporaryDirectory() as td:
        work = Path(td) / "trimmed.wav"
        if trim_silence:
            af_trim = (
                "silenceremove=start_periods=1:start_duration=0.04:start_threshold=-42dB:start_silence=0.05,"
                "areverse,"
                "silenceremove=start_periods=1:start_duration=0.05:start_threshold=-42dB:start_silence=0.06,"
                "areverse,"
                "aresample=48000"
            )
        else:
            af_trim = "aresample=48000"

        run_cmd(
            [
                "ffmpeg",
                "-y",
                "-hide_banner",
                "-loglevel",
                "error",
                "-i",
                str(input_audio),
                "-af",
                af_trim,
                "-ac",
                "1",
                "-c:a",
                "pcm_s16le",
                str(work),
            ]
        )

        # Fallback if aggressive trim emptied very quiet audio
        if ffprobe_duration(work) < 0.2:
            shutil.copy2(input_audio, work)

        pass1 = measure_loudnorm(work, target_i, target_tp, target_lra)["raw"]
        if pass1 and all(k in pass1 for k in ("input_i", "input_tp", "input_lra", "input_thresh", "target_offset")):
            try:
                is_finite = float(pass1["input_i"]) > -70.0
            except ValueError:
                is_finite = False
        else:
            is_finite = False

        if is_finite:
            af_norm = (
                f"loudnorm=I={target_i}:TP={target_tp}:LRA={target_lra}:"
                f"measured_I={pass1['input_i']}:measured_TP={pass1['input_tp']}:"
                f"measured_LRA={pass1['input_lra']}:measured_thresh={pass1['input_thresh']}:"
                f"offset={pass1['target_offset']}:linear=true:print_format=summary,"
                "aresample=48000"
            )
        else:
            af_norm = f"loudnorm=I={target_i}:TP={target_tp}:LRA={target_lra},aresample=48000"

        output_wav.parent.mkdir(parents=True, exist_ok=True)
        run_cmd(
            [
                "ffmpeg",
                "-y",
                "-hide_banner",
                "-loglevel",
                "error",
                "-i",
                str(work),
                "-af",
                af_norm,
                "-ac",
                "2",
                "-ar",
                "48000",
                "-c:a",
                "pcm_s16le",
                str(output_wav),
            ]
        )

        final_stats = measure_loudnorm(output_wav, target_i, target_tp, target_lra)["raw"]
        return {
            "duration_sec": round(ffprobe_duration(output_wav), 3),
            "target_lufs": target_i,
            "target_tp_db": target_tp,
            "target_lra_lu": target_lra,
            "measured_i": final_stats.get("input_i", "unknown"),
            "measured_tp": final_stats.get("input_tp", "unknown"),
            "measured_lra": final_stats.get("input_lra", "unknown"),
        }


async def synth_edge_tts_scene(text: str, voice: str, rate: str, pitch: str, out_mp3: Path, out_vtt: Optional[Path] = None) -> List[Dict[str, Any]]:
    import edge_tts  # type: ignore

    communicate = edge_tts.Communicate(text=text, voice=voice, rate=rate, pitch=pitch)
    word_marks: List[Dict[str, Any]] = []
    with open(out_mp3, "wb") as f:
        async for chunk in communicate.stream():
            ctype = chunk.get("type")
            if ctype == "audio":
                f.write(chunk["data"])
            elif ctype == "WordBoundary":
                offset_s = float(chunk.get("offset", 0)) / 10_000_000.0
                dur_s = float(chunk.get("duration", 0)) / 10_000_000.0
                word_marks.append(
                    {
                        "text": str(chunk.get("text", "")).strip(),
                        "start": round(offset_s, 3),
                        "end": round(offset_s + dur_s, 3),
                    }
                )
    if out_vtt is not None and word_marks:
        out_vtt.write_text(json.dumps(word_marks, ensure_ascii=False, indent=2), encoding="utf-8")
    return word_marks


def build_preview_tone_bed(out_wav: Path, scenes: List[Dict[str, Any]]) -> None:
    """
    Generate a clearly-labeled non-speech timing cue bed ONLY when --preview-bed is passed
    (e.g., inside headless CI/containers without edge-tts installed).
    This is NOT voice synthesis.
    """
    total_dur = max(1.0, sum(float(s.get("duration", 5.0)) for s in scenes))
    # Build subtle ambient harmonic chord + scene-change ticks so -14 LUFS mastering can be verified end-to-end
    expr_parts = []
    cursor = 0.0
    for idx, sc in enumerate(scenes):
        dur = float(sc.get("duration", 5.0))
        freq = 196.0 + (idx % 6) * 32.0
        # Gentle beat pulse at scene start + soft sustained pad tone
        expr_parts.append(
            f"between(t,{cursor:.3f},{cursor + 0.14:.3f})*0.55*sin(2*PI*{(freq * 2):.1f}*t)*exp(-14*(t-{cursor:.3f}))"
        )
        expr_parts.append(
            f"between(t,{cursor:.3f},{cursor + dur:.3f})*0.18*sin(2*PI*{freq:.1f}*t)"
        )
        cursor += dur
    expr = "+".join(expr_parts)
    run_cmd(
        [
            "ffmpeg",
            "-y",
            "-hide_banner",
            "-loglevel",
            "error",
            "-f",
            "lavfi",
            "-i",
            f"aevalsrc='{expr}':s=48000:d={total_dur:.3f}",
            "-ac",
            "1",
            "-c:a",
            "pcm_s16le",
            str(out_wav),
        ]
    )


def estimate_words_timing(text: str, start: float, end: float) -> List[Dict[str, Any]]:
    words = [w for w in text.split() if w.strip()]
    if not words:
        return []
    span = max(0.2, end - start)
    weights = [max(1, len(w)) for w in words]
    total_w = sum(weights)
    cursor = start
    out = []
    for w, wt in zip(words, weights):
        dur = span * (wt / total_w)
        out.append({"text": w, "start": round(cursor, 3), "end": round(cursor + dur, 3)})
        cursor += dur
    return out


def format_srt_time(seconds: float) -> str:
    ms = int(round((seconds % 1.0) * 1000))
    if ms == 1000:
        seconds += 1
        ms = 0
    s = int(seconds) % 60
    m = (int(seconds) // 60) % 60
    h = int(seconds) // 3600
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def write_srt(captions: List[Dict[str, Any]], srt_path: Path) -> None:
    blocks = []
    for i, c in enumerate(captions, start=1):
        blocks.append(f"{i}\n{format_srt_time(c['start'])} --> {format_srt_time(c['end'])}\n{c['text']}\n")
    srt_path.write_text("\n".join(blocks), encoding="utf-8")


def main() -> int:
    parser = argparse.ArgumentParser(description="Synthesize Edge-TTS voiceover, time scenes/captions, master to -14 LUFS.")
    parser.add_argument("--script", required=True, help="Path to script.json")
    parser.add_argument("--out-dir", required=True, help="Output directory for voice_master.wav, timings.json, captions.srt")
    parser.add_argument("--voice", default=None, help=f"Override voice (e.g. {DEFAULT_TELUGU_VOICE} or {DEFAULT_ENGLISH_VOICE})")
    parser.add_argument("--rate", default="+0%", help="Edge-TTS speaking rate (e.g. +5%%, -5%%)")
    parser.add_argument("--pitch", default="+0Hz", help="Edge-TTS pitch shift")
    parser.add_argument("--gap", type=float, default=0.18, help="Breath gap between scenes in seconds (default 0.18)")
    parser.add_argument("--target-lufs", type=float, default=-14.0, help="Target integrated loudness (default -14.0)")
    parser.add_argument("--preview-bed", action="store_true", help="Allow non-speech cue tone bed when edge-tts is unavailable")
    args = parser.parse_args()

    require_binary("ffmpeg")
    require_binary("ffprobe")

    script_path = Path(args.script).resolve()
    if not script_path.exists():
        sys.stderr.write(f"[ERROR] Script file not found: {script_path}\n")
        return 1

    script_data = json.loads(script_path.read_text(encoding="utf-8"))
    scenes = script_data.get("scenes", [])
    if not scenes:
        sys.stderr.write("[ERROR] script.json must contain a non-empty 'scenes' array.\n")
        return 1

    language = str(script_data.get("language", "te")).lower()
    default_voice = DEFAULT_TELUGU_VOICE if language.startswith("te") else DEFAULT_ENGLISH_VOICE
    voice = args.voice or script_data.get("voice") or default_voice
    rate = str(script_data.get("rate", args.rate))
    pitch = str(script_data.get("pitch", args.pitch))

    out_dir = Path(args.out_dir).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)
    master_wav = out_dir / "voice_master.wav"
    timings_path = out_dir / "timings.json"
    srt_path = out_dir / "captions.srt"

    edge_available = importlib.util.find_spec("edge_tts") is not None
    mode = "edge-tts"

    timed_scenes: List[Dict[str, Any]] = []
    timed_captions: List[Dict[str, Any]] = []

    with tempfile.TemporaryDirectory() as td:
        tmp = Path(td)
        raw_concat = tmp / "raw_concat.wav"

        if edge_available:
            segment_wavs: List[Path] = []
            cursor = 0.0
            for idx, sc in enumerate(scenes):
                narration = str(sc.get("narration") or sc.get("caption") or "").strip()
                caption_text = str(sc.get("caption") or narration).strip()
                mp3_seg = tmp / f"seg_{idx:02d}.mp3"
                wav_seg = tmp / f"seg_{idx:02d}.wav"

                word_marks = asyncio.run(synth_edge_tts_scene(narration, voice, rate, pitch, mp3_seg))
                # Trim internal dead air at segment edges (safe pre/post roll)
                af = (
                    "silenceremove=start_periods=1:start_duration=0.04:start_threshold=-42dB:start_silence=0.05,"
                    "areverse,"
                    "silenceremove=start_periods=1:start_duration=0.05:start_threshold=-42dB:start_silence=0.06,"
                    "areverse,"
                    "aresample=48000"
                )
                run_cmd(
                    [
                        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                        "-i", str(mp3_seg), "-af", af, "-ac", "1", "-c:a", "pcm_s16le", str(wav_seg)
                    ]
                )
                seg_dur = ffprobe_duration(wav_seg)
                if seg_dur < 0.25:
                    shutil.copy2(mp3_seg, wav_seg)
                    seg_dur = ffprobe_duration(wav_seg)

                # Pad scene tail slightly so voice breathes nicely
                padded_dur = seg_dur + args.gap
                pad_wav = tmp / f"pad_{idx:02d}.wav"
                run_cmd(
                    [
                        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                        "-i", str(wav_seg),
                        "-af", f"apad=pad_dur={args.gap:.3f}",
                        "-ac", "1", "-ar", "48000", "-c:a", "pcm_s16le", str(pad_wav),
                    ]
                )
                segment_wavs.append(pad_wav)

                scene_start = round(cursor, 3)
                scene_end = round(cursor + padded_dur, 3)
                timed_scene = dict(sc)
                timed_scene["id"] = idx
                timed_scene["start"] = scene_start
                timed_scene["end"] = scene_end
                timed_scene["audioDuration"] = round(seg_dur, 3)
                timed_scenes.append(timed_scene)

                shifted_words = [
                    {
                        "text": w["text"],
                        "start": round(scene_start + w["start"], 3),
                        "end": round(min(scene_end, scene_start + w["end"]), 3),
                    }
                    for w in word_marks
                ] or estimate_words_timing(caption_text, scene_start, scene_start + seg_dur)

                timed_captions.append(
                    {
                        "sceneId": idx,
                        "start": scene_start,
                        "end": scene_end,
                        "text": caption_text,
                        "accent": sc.get("accentWord", ""),
                        "words": shifted_words,
                    }
                )
                cursor += padded_dur

            concat_list = tmp / "concat.txt"
            concat_list.write_text("\n".join(f"file '{p.as_posix()}'" for p in segment_wavs), encoding="utf-8")
            run_cmd(
                [
                    "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                    "-f", "concat", "-safe", "0", "-i", str(concat_list),
                    "-ac", "1", "-ar", "48000", "-c:a", "pcm_s16le", str(raw_concat),
                ]
            )
            total_duration = round(cursor, 3)
        elif args.preview_bed:
            mode = "preview-cue-bed-no-speech"
            sys.stderr.write(
                "[WARN] Python package 'edge-tts' is not installed in this environment.\n"
                "       Generating a non-speech timing cue bed (--preview-bed) ONLY for pipeline verification.\n"
                "       To synthesize real Telugu/English speech on Windows 11, run: pip install edge-tts\n"
            )
            build_preview_tone_bed(raw_concat, scenes)
            cursor = 0.0
            for idx, sc in enumerate(scenes):
                dur = float(sc.get("duration", 5.0))
                scene_start = round(cursor, 3)
                scene_end = round(cursor + dur, 3)
                caption_text = str(sc.get("caption") or sc.get("narration") or "").strip()
                timed_scene = dict(sc)
                timed_scene["id"] = idx
                timed_scene["start"] = scene_start
                timed_scene["end"] = scene_end
                timed_scene["audioDuration"] = round(dur, 3)
                timed_scenes.append(timed_scene)
                timed_captions.append(
                    {
                        "sceneId": idx,
                        "start": scene_start,
                        "end": scene_end,
                        "text": caption_text,
                        "accent": sc.get("accentWord", ""),
                        "words": estimate_words_timing(caption_text, scene_start, scene_end),
                    }
                )
                cursor += dur
            total_duration = round(cursor, 3)
        else:
            sys.stderr.write(
                "[ERROR] 'edge-tts' Python package is missing.\n"
                "Install it for free (no API key required):\n"
                "  Windows 11 / Mac / Linux: pip install edge-tts\n"
                f"Recommended voices:\n  Telugu : {DEFAULT_TELUGU_VOICE}\n  English: {DEFAULT_ENGLISH_VOICE}\n"
                "Or pass --preview-bed to test the timing + -14 LUFS mastering pipeline without speech.\n"
            )
            return 3

        master_stats = master_to_lufs(
            raw_concat,
            master_wav,
            target_i=args.target_lufs,
            target_tp=-1.2,
            target_lra=3.0,
            trim_silence=edge_available,
        )

    write_srt(timed_captions, srt_path)

    payload = {
        "title": script_data.get("title", "Untitled Reel"),
        "language": language,
        "voice": voice,
        "mode": mode,
        "duration": round(max(total_duration, master_stats["duration_sec"]), 3),
        "audioFile": str(master_wav),
        "srtFile": str(srt_path),
        "loudness": master_stats,
        "source": script_data.get("source", {}),
        "scenes": timed_scenes,
        "captions": timed_captions,
    }
    timings_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")

    print(json.dumps(
        {
            "ok": True,
            "mode": mode,
            "voice": voice,
            "audio": str(master_wav),
            "timings": str(timings_path),
            "srt": str(srt_path),
            "duration_sec": payload["duration"],
            "measured_lufs": master_stats["measured_i"],
            "measured_tp_db": master_stats["measured_tp"],
        },
        ensure_ascii=False,
    ))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
