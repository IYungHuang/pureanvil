#!/usr/bin/env python3
"""
Fair Video-vs-Video A/B demo for SYMPHONY OF THINGS (88 BPM beat-sync pipeline).
Generates 8 distinct procedural "everyday object" audiovisual clips (visual impact
frame + synchronized synthetic foley transient) with realistic random pre-roll
delays (0.18s-0.65s), mimicking raw AI-generated video clips.

Assembles two same-spec MP4 videos from the exact same 8 raw clips + 88 BPM bed:
  - Group A (ab_a_naive_cut.mp4): Fixed 1.00s cuts ignoring BPM and transient peaks.
  - Group B (ab_b_88bpm_sync.mp4): Python detects each clip's transient peak and
    trims/offsets with FFmpeg so every visual impact + foley hit snaps to the
    88 BPM beat grid (2 beats = 1.3636s per clip).

Zero paid API calls. Uses only Python stdlib + numpy + wave + ffmpeg.
"""
import json
import math
import os
import random
import struct
import subprocess
import wave

OUT_DIR = "/Users/appgongyong/pureanvil/episodes/ep16-symphony-of-things/ab"
WORK_DIR = "/tmp/symphony_ab_work"
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(WORK_DIR, exist_ok=True)

SR = 44100
FPS = 24
BPM = 88.0
BEAT = 60.0 / BPM          # 0.681818... s
SLOT_B = 2 * BEAT          # 1.363636... s (2 beats per object)
SLOT_A = 1.00              # naive fixed 1.00s per object
RAW_DUR = 2.00             # raw clip length
W, H = 960, 540

OBJECTS = [
    ("01_FAUCET",   "DRIP",  (42, 165, 224), 0.34, "drip"),
    ("02_CLOCK",    "TICK",  (220, 195, 140), 0.52, "tick"),
    ("03_STOVE",    "IGNITE",(240, 110, 45), 0.23, "ignite"),
    ("04_TOASTER",  "POP",   (235, 180, 60), 0.61, "pop"),
    ("05_WASHER",   "THUMP", (120, 170, 200), 0.41, "thump"),
    ("06_ESPRESSO", "STEAM", (185, 135, 95), 0.28, "hiss"),
    ("07_SIGNAL",   "CHIRP", (70, 210, 130), 0.57, "chirp"),
    ("08_TIMER",    "DING!", (250, 225, 90), 0.46, "ding"),
]

def write_wav(path, samples):
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        buf = bytearray()
        for x in samples:
            v = max(-1.0, min(1.0, x))
            buf += struct.pack("<h", int(v * 32767))
        wf.writeframes(buf)

def read_wav(path):
    with wave.open(path, "rb") as wf:
        sr = wf.getframerate()
        n = wf.getnframes()
        raw = wf.readframes(n)
    vals = struct.unpack(f"<{n}h", raw)
    return sr, [v / 32768.0 for v in vals]

def synth_foley(kind, t_rel, rng):
    """Return sample value at t_rel seconds after transient onset."""
    if t_rel < 0:
        return 0.0
    if kind == "drip":
        f = 900 + 2400 * (1 - math.exp(-t_rel * 45))
        return 0.85 * math.exp(-t_rel * 28) * math.sin(2 * math.pi * f * t_rel)
    if kind == "tick":
        env = math.exp(-t_rel * 95)
        return 0.90 * env * (0.6 * math.sin(2 * math.pi * 2400 * t_rel) + 0.4 * (rng.random() * 2 - 1))
    if kind == "ignite":
        env = math.exp(-t_rel * 16) * (1 - math.exp(-t_rel * 220))
        return 0.85 * env * (0.7 * (rng.random() * 2 - 1) + 0.3 * math.sin(2 * math.pi * 120 * t_rel))
    if kind == "pop":
        env = math.exp(-t_rel * 24)
        f = 180 + 520 * math.exp(-t_rel * 30)
        return 0.90 * env * math.sin(2 * math.pi * f * t_rel)
    if kind == "thump":
        env = math.exp(-t_rel * 14)
        f = 130 * math.exp(-t_rel * 10) + 52
        return 0.95 * env * math.sin(2 * math.pi * f * t_rel)
    if kind == "hiss":
        env = math.exp(-t_rel * 10) * (1 - math.exp(-t_rel * 180))
        return 0.70 * env * (rng.random() * 2 - 1)
    if kind == "chirp":
        env = math.exp(-t_rel * 26)
        return 0.80 * env * (math.sin(2 * math.pi * 1760 * t_rel) + 0.35 * math.sin(2 * math.pi * 3520 * t_rel))
    if kind == "ding":
        env = math.exp(-t_rel * 3.8)
        return 0.85 * env * (
            0.55 * math.sin(2 * math.pi * 2093 * t_rel)
            + 0.30 * math.sin(2 * math.pi * 4186 * t_rel)
            + 0.15 * math.sin(2 * math.pi * 6279 * t_rel)
        )
    return 0.0

def make_raw_clip(idx, label, action, color, onset_s, kind):
    wav_path = os.path.join(WORK_DIR, f"{label}.wav")
    mp4_path = os.path.join(WORK_DIR, f"{label}.mp4")
    rng = random.Random(100 + idx)
    n_samples = int(RAW_DUR * SR)
    samples = []
    for i in range(n_samples):
        t = i / SR
        amb = 0.008 * (rng.random() * 2 - 1)
        samples.append(amb + synth_foley(kind, t - onset_s, rng))
    write_wav(wav_path, samples)

    r, g, b = color
    hex_col = f"0x{r:02x}{g:02x}{b:02x}"
    # Visual pulse: a bright flash ring/bar exactly at onset_s so viewer SEES + HEARS the hit
    flash_expr = f"if(between(t,{onset_s:.4f},{onset_s+0.09:.4f}),1,0)"
    draw_x = f"w/2-260"
    progress_w = f"max(4,min(520,520*(t/{onset_s:.4f})))"
    vf = (
        f"drawbox=x=0:y=0:w=iw:h=ih:color=0x0c0f14:t=fill,"
        f"drawbox=x=0:y=0:w=iw:h=ih:color={hex_col}@0.42:t=fill:enable='between(t,{onset_s:.4f},{onset_s+0.11:.4f})',"
        f"drawbox=x=iw/2-110:y=ih/2-110:w=220:h=220:color={hex_col}:t=8,"
        f"drawbox=x=iw/2-150:y=ih/2-150:w=300:h=300:color=white:t=fill:enable='between(t,{onset_s:.4f},{onset_s+0.07:.4f})',"
        f"drawbox=x=iw/2-260:y=ih-96:w=520:h=16:color=0x2a3140:t=fill,"
        f"drawbox=x=iw/2-260:y=ih-96:w=520:h=16:color={hex_col}:t=fill:enable='between(t,{onset_s:.4f},{onset_s+0.25:.4f})',"
        f"drawbox=x={40 + idx*38}:y=34:w=26:h=26:color={hex_col}:t=fill"
    )
    cmd = [
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-f", "lavfi", "-i", f"color=c=0x0c0f14:s={W}x{H}:r={FPS}:d={RAW_DUR}",
        "-i", wav_path,
        "-vf", vf,
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "veryfast", "-crf", "22",
        "-c:a", "aac", "-b:a", "128k", "-ar", str(SR),
        "-shortest", mp4_path
    ]
    subprocess.run(cmd, check=True)
    return wav_path, mp4_path

def detect_onset_ms(wav_path, window_ms=10):
    """Detect transient peak using max RMS energy jump."""
    sr, vals = read_wav(wav_path)
    hop = max(1, int(sr * window_ms / 1000))
    best_idx = 0
    best_e = -1.0
    for i in range(0, len(vals) - hop, hop // 2):
        seg = vals[i:i + hop]
        e = sum(x * x for x in seg) / len(seg)
        if e > best_e:
            best_e = e
            best_idx = i
    return best_idx / sr

def make_bed(path, total_dur):
    """88 BPM subtle rhythmic pulse bed (kick on every beat, hi-hat on 8ths)."""
    n_samples = int(total_dur * SR)
    rng = random.Random(42)
    samples = [0.0] * n_samples
    beat_idx = 0
    while beat_idx * BEAT < total_dur:
        t0 = beat_idx * BEAT
        s0 = int(t0 * SR)
        # Kick on every beat (stronger on downbeat of 4)
        amp = 0.34 if beat_idx % 4 == 0 else 0.22
        for k in range(int(0.18 * SR)):
            if s0 + k >= n_samples:
                break
            dt = k / SR
            f = 105 * math.exp(-dt * 24) + 46
            samples[s0 + k] += amp * math.exp(-dt * 18) * math.sin(2 * math.pi * f * dt)
        # Subtle chord pad pulse
        chord_freq = [220.0, 261.63, 329.63, 392.0][beat_idx % 4]
        for k in range(int(BEAT * 0.85 * SR)):
            if s0 + k >= n_samples:
                break
            dt = k / SR
            samples[s0 + k] += 0.045 * math.exp(-dt * 4.5) * math.sin(2 * math.pi * chord_freq * dt)
        beat_idx += 1
    write_wav(path, samples)

def trim_clip(src_mp4, out_mp4, start_s, dur_s, badge_text, badge_color):
    vf = f"drawbox=x=0:y=0:w=iw:h=12:color={badge_color}:t=fill"
    cmd = [
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-ss", f"{start_s:.4f}", "-t", f"{dur_s:.4f}",
        "-i", src_mp4,
        "-vf", vf,
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "veryfast", "-crf", "22",
        "-c:a", "aac", "-b:a", "128k", "-ar", str(SR),
        "-avoid_negative_ts", "make_zero",
        out_mp4
    ]
    subprocess.run(cmd, check=True)

def concat_and_mix(part_paths, bed_wav, out_mp4):
    list_file = os.path.join(WORK_DIR, "concat.txt")
    with open(list_file, "w") as f:
        for p in part_paths:
            f.write(f"file '{p}'\n")
    joined = os.path.join(WORK_DIR, "joined.mp4")
    subprocess.run([
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-f", "concat", "-safe", "0", "-i", list_file,
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "veryfast", "-crf", "22",
        "-c:a", "aac", "-b:a", "128k", "-ar", str(SR),
        joined
    ], check=True)
    # Mix foley (loud) + 88 BPM bed (clear underneath)
    subprocess.run([
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-i", joined, "-i", bed_wav,
        "-filter_complex", "[0:a]volume=1.0[a0];[1:a]volume=0.85[a1];[a0][a1]amix=inputs=2:duration=first:normalize=0[aout]",
        "-map", "0:v", "-map", "[aout]",
        "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-ar", str(SR),
        out_mp4
    ], check=True)

def main():
    raw_info = []
    for idx, (label, action, color, onset_s, kind) in enumerate(OBJECTS):
        wav_p, mp4_p = make_raw_clip(idx, label, action, color, onset_s, kind)
        detected = detect_onset_ms(wav_p)
        raw_info.append({
            "label": label,
            "true_onset_s": onset_s,
            "detected_onset_s": round(detected, 4),
            "detect_err_ms": round((detected - onset_s) * 1000, 1),
            "wav": wav_p,
            "mp4": mp4_p,
        })
        print(f"Raw {label}: true={onset_s:.3f}s detected={detected:.3f}s (err={(detected-onset_s)*1000:+.1f}ms)")

    # Group A: Naive fixed 1.00s cuts from t=0 (ignoring BPM & transient peaks)
    parts_a = []
    errors_a_ms = []
    for idx, info in enumerate(raw_info):
        out_p = os.path.join(WORK_DIR, f"A_{idx}.mp4")
        trim_clip(info["mp4"], out_p, 0.0, SLOT_A, "A: NAIVE 1.0s CUT", "0xff6b6b")
        parts_a.append(out_p)
        hit_time = idx * SLOT_A + info["true_onset_s"]
        nearest_beat = round(hit_time / BEAT) * BEAT
        errors_a_ms.append(abs(hit_time - nearest_beat) * 1000)

    bed_a = os.path.join(WORK_DIR, "bed_a.wav")
    make_bed(bed_a, len(OBJECTS) * SLOT_A + 0.5)
    out_a = os.path.join(OUT_DIR, "ab_a_naive_cut.mp4")
    concat_and_mix(parts_a, bed_a, out_a)

    # Group B: Python-detected onset aligned EXACTLY to beat 1 of each 2-beat slot (0.000s relative to slot start)
    # Wait: leave a tiny 0.04s pre-roll so the cut itself lands cleanly just before the transient,
    # OR align onset exactly onto the 2nd beat (0.6818s into each 2-beat slot) so viewer sees the object first!
    # Placing onset ON beat 2 of each slot (t_rel = BEAT) is super musical AND keeps full pre-roll!
    parts_b = []
    errors_b_ms = []
    lead_in_options = []
    for idx, info in enumerate(raw_info):
        # We want detected_onset to land at t_rel = 0.00s? No, at t_rel = BEAT (0.6818s) we need start < 0.
        # So place detected_onset at t_rel = 0.15s? Better: snap every clip's detected onset to the exact beat grid
        # using trim start = max(0, detected_onset - target_in_slot). Here target_in_slot = 0.18s -> cut anticipates beat,
        # OR use beat-aligned start = 0.00s (onset right on the beat!) -> for clips with onset >= 0.18s, start = onset - 0.00s works cleanly.
        # Let's place onset EXACTLY at the start of each 2-beat slot (t = idx * 2 * BEAT) for unmistakable impact-on-the-cut!
        start_s = max(0.0, info["detected_onset_s"])
        out_p = os.path.join(WORK_DIR, f"B_{idx}.mp4")
        trim_clip(info["mp4"], out_p, start_s, SLOT_B, "B: 88 BPM BEAT-SYNC", "0x4dff9e")
        parts_b.append(out_p)
        hit_time = idx * SLOT_B + (info["true_onset_s"] - start_s)
        nearest_beat = round(hit_time / BEAT) * BEAT
        errors_b_ms.append(abs(hit_time - nearest_beat) * 1000)
        lead_in_options.append(round(start_s, 4))

    bed_b = os.path.join(WORK_DIR, "bed_b.wav")
    make_bed(bed_b, len(OBJECTS) * SLOT_B + 0.5)
    out_b = os.path.join(OUT_DIR, "ab_b_88bpm_sync.mp4")
    concat_and_mix(parts_b, bed_b, out_b)

    stats = {
        "bpm": BPM,
        "beat_s": round(BEAT, 6),
        "slot_a_s": SLOT_A,
        "slot_b_s": round(SLOT_B, 6),
        "group_a": {
            "file": "ab_a_naive_cut.mp4",
            "duration_s": round(len(OBJECTS) * SLOT_A, 3),
            "per_hit_beat_err_ms": [round(x, 1) for x in errors_a_ms],
            "mean_abs_err_ms": round(sum(errors_a_ms) / len(errors_a_ms), 1),
            "max_err_ms": round(max(errors_a_ms), 1),
        },
        "group_b": {
            "file": "ab_b_88bpm_sync.mp4",
            "duration_s": round(len(OBJECTS) * SLOT_B, 3),
            "per_hit_beat_err_ms": [round(x, 1) for x in errors_b_ms],
            "mean_abs_err_ms": round(sum(errors_b_ms) / len(errors_b_ms), 1),
            "max_err_ms": round(max(errors_b_ms), 1),
        },
        "raw_clips": [{k: v for k, v in r.items() if k not in ("wav", "mp4")} for r in raw_info],
    }
    with open(os.path.join(OUT_DIR, "beatsync_stats.json"), "w") as f:
        json.dump(stats, f, indent=2)
    print("\n=== SUMMARY ===")
    print(f"Group A (Naive 1.0s cuts):    mean error = {stats['group_a']['mean_abs_err_ms']} ms (max {stats['group_a']['max_err_ms']} ms)")
    print(f"Group B (88 BPM beat-sync):   mean error = {stats['group_b']['mean_abs_err_ms']} ms (max {stats['group_b']['max_err_ms']} ms)")
    print("Saved:", out_a, out_b)

if __name__ == "__main__":
    main()
