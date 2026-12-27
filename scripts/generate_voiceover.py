"""
Generate broadcast-quality natural English narration (Microsoft Edge Neural TTS)
with exact sentence-aligned SRT subtitles and subtle warm acoustic underscore.
"""
from __future__ import annotations

import asyncio
import json
import math
import subprocess
import wave
from pathlib import Path
import edge_tts
import imageio_ffmpeg
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
SUB_DIR = ROOT / "submission"
TMP_DIR = ROOT / "scripts" / "_video_tmp"
SUB_DIR.mkdir(parents=True, exist_ok=True)
TMP_DIR.mkdir(parents=True, exist_ok=True)

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
VOICE = "en-US-AndrewNeural"
RATE = "+4%"

# 6 tightly structured segments broken into crisp, subtitle-friendly spoken cues
SEGMENTS = [
    {
        "id": "seg1_hook",
        "cues": [
            "Across Malaysia, puppies get adopted in days, while senior pets, injured rescues, and local Kampung dogs wait over a hundred days and drain seventy percent of shelter budgets.",
            "Meanwhile, thousands of animal lovers in pet-free condos want to help, yet cannot adopt.",
            "Meet Furward: a zero-GPU predictive fundraising operating system built for PetFinder.my.",
        ],
    },
    {
        "id": "seg2_cofoster_hub",
        "cues": [
            "Trained strictly on historical Kaggle PetFinder datasets with zero live scraping, Furward scores every rescue directly in the browser.",
            "Switching donor personas re-ranks overlooked animals in real time using Model A's long-stay risk and explainable feature attributions.",
            "Opening Taro's transparent care ledger reveals Model C's contextual bandit tier pick and a two-times community partner match.",
            "Completing a sandbox co-foster gift climbs our Malaysian Condo Squad leaderboard and generates a zero-API bilingual English and Bahasa Malaysia WhatsApp appeal.",
            "It renders a downloadable story impact card on HTML5 Canvas, and tracks every milestone inside the donor's persistent Impact Passport.",
        ],
    },
    {
        "id": "seg3_uplift_lab",
        "cues": [
            "Over in the Photo Uplift Lab, shelters can drop in any kennel photo for instant zero-GPU diagnostics.",
            "HTML5 Canvas extracts six computer-vision metrics and runs an adaptive dark-coat shadow enhancer right in the browser.",
            "Dragging the before-and-after slider reveals real sharpness and brightness gains that immediately lift Model B's Pawpularity score.",
            "Combining photo improvements with verified health badges lets shelters simulate kennel days saved and extra ringgit raised before republishing.",
        ],
    },
    {
        "id": "seg4_shelter_command",
        "cues": [
            "For shelter managers, Shelter Command aggregates survival-weighted care costs into a live ninety-day cash-flow forecast.",
            "Coordinators can score newly rescued intakes in under a millisecond and add them directly to the roster.",
            "Our prescriptive corporate grant allocator maximizes medical milestones unlocked per ringgit—saving over twice as many shelter days as equal splitting—and drops the deficit live.",
            "Shelters can also batch-score entire CSV rosters locally in under a millisecond and export a prioritized triage plan.",
        ],
    },
    {
        "id": "seg5_widget_api",
        "cues": [
            "PetFinder.my can deploy Furward across existing adoption pages using a single lightweight embed tag.",
            "Testing our live serverless scoring endpoint returns long-stay probabilities, risk attributions, and optimal ask tiers in about one millisecond.",
        ],
    },
    {
        "id": "seg6_observatory_outro",
        "cues": [
            "Finally, the ML Observatory verifies full Kaggle reproducibility: every checkout updates Model C's online Beta posterior live.",
            "Our forty-five-kilobyte edge GBDT runs at roughly twenty-four cents per thousand monthly users—ninety-nine percent cheaper than LLM API wrappers.",
            "Our five-fold cross-validation Pareto table and visibility-equity audit prove donor exposure shifts directly to senior, dark-coated, and Kampung rescues.",
            "Open-source under MIT: Furward moves every overlooked rescue forward.",
        ],
    },
]


def fmt_srt_time(seconds: float) -> str:
    ms_total = max(0, int(round(seconds * 1000)))
    h = ms_total // 3_600_000
    m = (ms_total % 3_600_000) // 60_000
    s = (ms_total % 60_000) // 1000
    ms = ms_total % 1000
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def wrap_subtitle(text: str, max_chars: int = 58) -> str:
    words = text.split()
    lines = []
    cur = []
    length = 0
    for w in words:
        if cur and length + 1 + len(w) > max_chars:
            lines.append(" ".join(cur))
            cur = [w]
            length = len(w)
        else:
            cur.append(w)
            length = length + (1 if cur[:-1] else 0) + len(w)
    if cur:
        lines.append(" ".join(cur))
    if len(lines) <= 2:
        return "\n".join(lines)
    # Balance neatly into 2 lines when slightly longer
    mid = len(words) // 2
    return " ".join(words[:mid]) + "\n" + " ".join(words[mid:])


def mp3_to_pcm_float(mp3_path: Path, sr: int = 48000) -> np.ndarray:
    wav_path = mp3_path.with_suffix(".wav")
    subprocess.run(
        [
            FFMPEG, "-y", "-i", str(mp3_path),
            "-ar", str(sr), "-ac", "1", "-c:a", "pcm_s16le",
            str(wav_path),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    with wave.open(str(wav_path), "rb") as wf:
        raw = wf.readframes(wf.getnframes())
    arr = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    # Trim leading/trailing near-silence gently
    nz = np.where(np.abs(arr) > 0.004)[0]
    if len(nz) > 0:
        start = max(0, int(nz[0]) - int(0.04 * sr))
        end = min(len(arr), int(nz[-1]) + int(0.08 * sr))
        arr = arr[start:end]
    return arr


def build_warm_ambient_bgm(duration_sec: float, sr: int = 48000) -> np.ndarray:
    """Synthesize a clean, copyright-free warm acoustic-pad underscore (-26 dB under voice)."""
    n = int(round(duration_sec * sr))
    t = np.arange(n, dtype=np.float32) / sr
    # Gentle warm major-9 chord progression (C maj9 -> Am9 -> F maj7 -> G6) every 4.5s
    chords = [
        [130.81, 196.00, 246.94, 293.66],  # Cmaj9
        [110.00, 164.81, 220.00, 261.63],  # Am7
        [174.61, 220.00, 261.63, 329.63],  # Fmaj7
        [196.00, 246.94, 293.66, 329.63],  # G6
    ]
    bar_len = 4.5
    bgm = np.zeros(n, dtype=np.float32)
    for i in range(int(math.ceil(duration_sec / bar_len))):
        start_s = i * bar_len
        end_s = min(duration_sec, (i + 1) * bar_len)
        i0 = int(start_s * sr)
        i1 = int(end_s * sr)
        if i1 <= i0:
            continue
        lt = t[i0:i1] - start_s
        env = np.sin(np.pi * np.clip(lt / max(end_s - start_s, 0.1), 0, 1)) ** 0.65
        chord = chords[i % len(chords)]
        pad = np.zeros(i1 - i0, dtype=np.float32)
        for freq in chord:
            pad += 0.22 * np.sin(2 * np.pi * freq * lt) + 0.05 * np.sin(2 * np.pi * freq * 2 * lt)
        # Soft gentle plucked pulse on beat 0 and beat 2.25
        for beat_t, note_f in [(0.0, chord[3] * 2), (2.25, chord[2] * 2)]:
            dt = lt - beat_t
            mask = dt >= 0
            pluck = np.zeros_like(lt)
            pluck[mask] = np.exp(-dt[mask] * 3.8) * np.sin(2 * np.pi * note_f * dt[mask])
            pad += 0.12 * pluck
        bgm[i0:i1] += pad * env

    # Fade in & out cleanly
    fade = min(int(2.0 * sr), n // 4)
    bgm[:fade] *= np.linspace(0, 1, fade, dtype=np.float32)
    bgm[-fade:] *= np.linspace(1, 0, fade, dtype=np.float32)
    # Keep very gentle so narration is 100% dominant (-26 dB)
    peak = np.max(np.abs(bgm)) + 1e-6
    return (bgm / peak) * 0.055


async def main() -> None:
    sr = 48000
    lead_in_sec = 0.65
    cue_gap_sec = 0.28
    seg_gap_sec = 0.60
    tail_sec = 1.4

    voice_chunks: list[np.ndarray] = [np.zeros(int(lead_in_sec * sr), dtype=np.float32)]
    cursor = lead_in_sec
    srt_entries: list[str] = []
    srt_idx = 1
    segment_timings: list[dict] = []

    for seg in SEGMENTS:
        seg_start = cursor
        cue_timings = []
        for c_idx, cue_text in enumerate(seg["cues"]):
            mp3_path = TMP_DIR / f"{seg['id']}_cue{c_idx}.mp3"
            comm = edge_tts.Communicate(cue_text, voice=VOICE, rate=RATE)
            await comm.save(str(mp3_path))
            pcm = mp3_to_pcm_float(mp3_path, sr=sr)
            dur = len(pcm) / sr
            c_start = cursor
            c_end = cursor + dur

            voice_chunks.append(pcm)
            voice_chunks.append(np.zeros(int(cue_gap_sec * sr), dtype=np.float32))
            cursor = c_end + cue_gap_sec

            # Split long cues cleanly into 2 subtitle cards if > 110 chars so bottom text stays airy
            if len(cue_text) > 108:
                words = cue_text.split()
                mid = len(words) // 2
                part1 = " ".join(words[:mid])
                part2 = " ".join(words[mid:])
                t_mid = c_start + dur * (len(part1) / max(len(cue_text), 1))
                srt_entries.append(
                    f"{srt_idx}\n{fmt_srt_time(c_start)} --> {fmt_srt_time(t_mid - 0.04)}\n{wrap_subtitle(part1)}\n"
                )
                srt_idx += 1
                srt_entries.append(
                    f"{srt_idx}\n{fmt_srt_time(t_mid)} --> {fmt_srt_time(c_end)}\n{wrap_subtitle(part2)}\n"
                )
                srt_idx += 1
            else:
                srt_entries.append(
                    f"{srt_idx}\n{fmt_srt_time(c_start)} --> {fmt_srt_time(c_end)}\n{wrap_subtitle(cue_text)}\n"
                )
                srt_idx += 1

            cue_timings.append({"text": cue_text, "start": round(c_start, 3), "end": round(c_end, 3)})

        voice_chunks.append(np.zeros(int(seg_gap_sec * sr), dtype=np.float32))
        cursor += seg_gap_sec
        segment_timings.append({
            "id": seg["id"],
            "start": round(seg_start, 3),
            "end": round(cursor, 3),
            "duration": round(cursor - seg_start, 3),
            "cues": cue_timings,
        })

    voice_chunks.append(np.zeros(int(tail_sec * sr), dtype=np.float32))
    voice = np.concatenate(voice_chunks)
    total_sec = len(voice) / sr

    # Normalize voice cleanly to -1.5 dBFS peak without clipping
    v_peak = np.max(np.abs(voice)) + 1e-6
    voice = (voice / v_peak) * 0.84

    bgm = build_warm_ambient_bgm(total_sec, sr=sr)
    if len(bgm) < len(voice):
        bgm = np.pad(bgm, (0, len(voice) - len(bgm)))
    else:
        bgm = bgm[:len(voice)]

    # Stereo mix (voice centered, gentle stereo shimmer on BGM)
    left = np.clip(voice + bgm, -0.96, 0.96)
    right = np.clip(voice + np.roll(bgm, 240), -0.96, 0.96)
    stereo = np.stack([left, right], axis=1)
    pcm_int16 = (stereo * 32767.0).astype(np.int16)

    master_wav = TMP_DIR / "master_audio.wav"
    with wave.open(str(master_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm_int16.tobytes())

    srt_path = SUB_DIR / "subtitles.srt"
    srt_path.write_text("\n".join(srt_entries), encoding="utf-8")

    timings_path = TMP_DIR / "segment_timings.json"
    timings_path.write_text(
        json.dumps({"total_duration_sec": round(total_sec, 3), "segments": segment_timings}, indent=2),
        encoding="utf-8",
    )

    print(f"Total audio duration: {total_sec:.2f}s (limit <= 180s)")
    for s in segment_timings:
        print(f"  {s['id']}: {s['start']:.2f}s -> {s['end']:.2f}s ({s['duration']:.2f}s)")
    print(f"Saved: {master_wav}")
    print(f"Saved: {srt_path} ({srt_idx - 1} subtitle entries)")


if __name__ == "__main__":
    asyncio.run(main())
