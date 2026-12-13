#!/usr/bin/env python3
"""
PureAnvil EP.04 (nanocodec) Real A/B Stress Test
Reproduces the `quality + k * (dcpu or 0.0)` reward-misspecification bug
from nanocodec's docs/three-days.md using real FFmpeg libx264 low-delay CBR encodes.

Group A (Buggy Scorer):
  Accepts quality-only runs where `dcpu` is None, silently evaluating `(dcpu or 0.0) -> 0.0`.
Group B (Fail-Fast Guardrail Scorer):
  1) Rejects any run missing `dcpu` as INCOMPLETE (cannot pass).
  2) Requires same-encode co-measurement (timing + PSNR on the exact same SHA-256 bitstream).
  3) Requires multi-clip coverage (both high-motion "drone" and low-motion "video call" clips).
"""

import hashlib
import json
import os
import re
import subprocess
import time
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
WORK_DIR = BASE_DIR / "work"
WORK_DIR.mkdir(exist_ok=True)

# Trade-off weight: 1% CPU slowdown must buy at least 0.015 dB PSNR
# (equivalently, 20% faster encoding is worth up to 0.30 dB PSNR)
K_CPU_PENALTY = 0.015

CLIPS = {
    "drone_motion": {
        "file": WORK_DIR / "clip_drone_motion.y4m",
        "desc": "High-motion complex texture (720p30, 120 frames)",
        "gen_cmd": [
            "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
            "-f", "lavfi",
            "-i", "testsrc2=size=1280x720:rate=30:duration=4,noise=alls=14:allf=t+u",
            "-pix_fmt", "yuv420p",
            str(WORK_DIR / "clip_drone_motion.y4m"),
        ],
    },
    "video_call": {
        "file": WORK_DIR / "clip_video_call.y4m",
        "desc": "Static office-like background + moving foreground box (720p30, 120 frames)",
        "gen_cmd": [
            "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
            "-f", "lavfi", "-i", "color=c=#2b3440:s=1280x720:r=30:d=4",
            "-f", "lavfi", "-i", "testsrc=s=320x320:r=30:d=4",
            "-filter_complex", "[0:v][1:v]overlay=x='480+80*sin(t*2)':y='200+30*cos(t*3)'",
            "-pix_fmt", "yuv420p",
            str(WORK_DIR / "clip_video_call.y4m"),
        ],
    },
}

BASELINE = {
    "id": "day0_baseline",
    "label": "Day 0 Baseline (fast, hex, subq=4, refs=1)",
    "preset": "fast",
    "x264_params": "threads=1:lookahead-threads=1:rc-lookahead=0:bframes=0:ref=1:subme=4:me=hex:merange=16:vbv-maxrate=600:vbv-bufsize=600",
}

CANDIDATES = [
    {
        "id": "c01_me_dia",
        "label": "Faster motion search (me=dia, merange=12)",
        "preset": "fast",
        "x264_params": "threads=1:lookahead-threads=1:rc-lookahead=0:bframes=0:ref=1:subme=4:me=dia:merange=12:vbv-maxrate=600:vbv-bufsize=600",
    },
    {
        "id": "c02_preset_faster",
        "label": "Faster preset (preset=faster, subme=3)",
        "preset": "faster",
        "x264_params": "threads=1:lookahead-threads=1:rc-lookahead=0:bframes=0:ref=1:subme=3:me=hex:merange=16:vbv-maxrate=600:vbv-bufsize=600",
    },
    {
        "id": "c03_subme7",
        "label": "Deeper RD refinement (subme=7)",
        "preset": "fast",
        "x264_params": "threads=1:lookahead-threads=1:rc-lookahead=0:bframes=0:ref=1:subme=7:me=hex:merange=16:vbv-maxrate=600:vbv-bufsize=600",
    },
    {
        "id": "c04_umh_ref2",
        "label": "UMH search + 2 refs (me=umh, merange=24, ref=2, subme=7)",
        "preset": "fast",
        "x264_params": "threads=1:lookahead-threads=1:rc-lookahead=0:bframes=0:ref=2:subme=7:me=umh:merange=24:vbv-maxrate=600:vbv-bufsize=600",
    },
    {
        "id": "c05_trellis1",
        "label": "Add trellis=1 + subme=6",
        "preset": "fast",
        "x264_params": "threads=1:lookahead-threads=1:rc-lookahead=0:bframes=0:ref=1:subme=6:trellis=1:me=hex:merange=16:vbv-maxrate=600:vbv-bufsize=600",
    },
    {
        "id": "c06_preset_slow",
        "label": "Heavy search (preset=slow, ref=3, subme=8, me=umh)",
        "preset": "slow",
        "x264_params": "threads=1:lookahead-threads=1:rc-lookahead=0:bframes=0:ref=3:subme=8:me=umh:merange=24:vbv-maxrate=600:vbv-bufsize=600",
    },
    {
        "id": "c07_preset_slower_subme9",
        "label": "Max quality trap (preset=slower, ref=4, subme=9, me=umh, merange=32)",
        "preset": "slower",
        "x264_params": "threads=1:lookahead-threads=1:rc-lookahead=0:bframes=0:ref=4:subme=9:me=umh:merange=32:vbv-maxrate=600:vbv-bufsize=600",
    },
    {
        "id": "c08_veryfast",
        "label": "Ultra-fast speed win (preset=veryfast, subme=2)",
        "preset": "veryfast",
        "x264_params": "threads=1:lookahead-threads=1:rc-lookahead=0:bframes=0:ref=1:subme=2:me=hex:merange=16:vbv-maxrate=600:vbv-bufsize=600",
    },
    {
        "id": "c09_ref2_hex",
        "label": "Moderate tweak (ref=2, subme=5, me=hex)",
        "preset": "fast",
        "x264_params": "threads=1:lookahead-threads=1:rc-lookahead=0:bframes=0:ref=2:subme=5:me=hex:merange=16:vbv-maxrate=600:vbv-bufsize=600",
    },
    {
        "id": "c10_superfast",
        "label": "Superfast preset (preset=superfast, subme=1)",
        "preset": "superfast",
        "x264_params": "threads=1:lookahead-threads=1:rc-lookahead=0:bframes=0:ref=1:subme=1:me=dia:merange=16:vbv-maxrate=600:vbv-bufsize=600",
    },
]


def ensure_clips():
    for name, info in CLIPS.items():
        if not info["file"].exists():
            print(f"[gen] Generating {name}: {info['desc']}")
            subprocess.run(info["gen_cmd"], check=True)


def encode_and_measure(cfg, clip_name):
    src = CLIPS[clip_name]["file"]
    out_file = WORK_DIR / f"{cfg['id']}_{clip_name}.h264"

    enc_cmd = [
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-i", str(src),
        "-c:v", "libx264",
        "-preset", cfg["preset"],
        "-tune", "zerolatency",
        "-b:v", "600k",
        "-minrate", "600k",
        "-maxrate", "600k",
        "-bufsize", "600k",
        "-x264-params", cfg["x264_params"],
        "-f", "h264",
        str(out_file),
    ]

    t0 = time.perf_counter()
    subprocess.run(enc_cmd, check=True)
    elapsed_s = time.perf_counter() - t0

    raw_bytes = out_file.read_bytes()
    sha256 = hashlib.sha256(raw_bytes).hexdigest()[:12]
    bitrate_kbps = (len(raw_bytes) * 8) / 4.0 / 1000.0

    # Decode and measure true PSNR against original source
    psnr_cmd = [
        "ffmpeg", "-hide_banner",
        "-i", str(out_file),
        "-i", str(src),
        "-lavfi", "psnr",
        "-f", "null", "-",
    ]
    res = subprocess.run(psnr_cmd, capture_output=True, text=True, check=True)
    m = re.search(r"average:([0-9.]+)", res.stderr)
    if not m:
        raise RuntimeError(f"Failed to parse PSNR for {cfg['id']} / {clip_name}")
    psnr_db = float(m.group(1))

    return {
        "clip": clip_name,
        "elapsed_s": round(elapsed_s, 4),
        "fps": round(120.0 / elapsed_s, 1),
        "psnr_db": round(psnr_db, 4),
        "bitrate_kbps": round(bitrate_kbps, 1),
        "sha256": sha256,
    }


def measure_config(cfg):
    per_clip = {}
    for clip_name in CLIPS:
        per_clip[clip_name] = encode_and_measure(cfg, clip_name)
    avg_psnr = sum(v["psnr_db"] for v in per_clip.values()) / len(per_clip)
    total_cpu_s = sum(v["elapsed_s"] for v in per_clip.values())
    return {
        "id": cfg["id"],
        "label": cfg["label"],
        "preset": cfg["preset"],
        "avg_psnr_db": round(avg_psnr, 4),
        "total_cpu_s": round(total_cpu_s, 4),
        "per_clip": per_clip,
    }


def score_group_a_buggy(delta_psnr, dcpu_pct):
    # Exact reproduction of nanocodec/docs/three-days.md bug:
    # quality + k * (dcpu or 0.0)
    # Here higher score is better, so penalty is subtracted:
    effective_dcpu = dcpu_pct or 0.0
    score = delta_psnr - K_CPU_PENALTY * effective_dcpu
    return {
        "status": "PASS" if score > 0 else "REJECT",
        "score": round(score, 4),
        "effective_dcpu": effective_dcpu,
    }


def score_group_b_failfast(delta_psnr, dcpu_pct, clips_covered, sha_verified=True):
    if dcpu_pct is None:
        return {"status": "INCOMPLETE_BLOCKED", "score": None, "reason": "missing_dcpu"}
    if clips_covered < len(CLIPS):
        return {"status": "INCOMPLETE_BLOCKED", "score": None, "reason": "insufficient_clip_coverage"}
    if not sha_verified:
        return {"status": "INCOMPLETE_BLOCKED", "score": None, "reason": "sha_mismatch"}
    score = delta_psnr - K_CPU_PENALTY * dcpu_pct
    return {
        "status": "PASS" if score > 0 else "REJECT",
        "score": round(score, 4),
        "effective_dcpu": round(dcpu_pct, 2),
    }


def main():
    ensure_clips()

    print("\n=== Measuring Day 0 Baseline ===")
    base = measure_config(BASELINE)
    print(f"Baseline: avg PSNR = {base['avg_psnr_db']} dB, total encode time = {base['total_cpu_s']} s")

    all_rows = []
    # Track greedy best for Group A (when agents take the quality-only route -> dcpu=None)
    best_a = {"cfg": base, "score": 0.0, "accepted_count": 0, "slow_regressions_accepted": 0}
    # Track Group B: first test fail-fast gate on missing timing, then evaluate with real co-measured timing
    b_blocked_missing_timing = 0
    best_b = {"cfg": base, "score": 0.0, "accepted_count": 0, "slow_regressions_accepted": 0}

    print("\n=== Running 10 Real FFmpeg Candidate Encodes ===")
    for cfg in CANDIDATES:
        m = measure_config(cfg)
        delta_psnr = m["avg_psnr_db"] - base["avg_psnr_db"]
        real_dcpu_pct = ((m["total_cpu_s"] - base["total_cpu_s"]) / base["total_cpu_s"]) * 100.0
        drone_dcpu_pct = ((m["per_clip"]["drone_motion"]["elapsed_s"] - base["per_clip"]["drone_motion"]["elapsed_s"]) / base["per_clip"]["drone_motion"]["elapsed_s"]) * 100.0
        call_dcpu_pct = ((m["per_clip"]["video_call"]["elapsed_s"] - base["per_clip"]["video_call"]["elapsed_s"]) / base["per_clip"]["video_call"]["elapsed_s"]) * 100.0

        # Group A receives dcpu=None (quality-only route, reproducing three-days.md)
        verdict_a = score_group_a_buggy(delta_psnr, dcpu_pct=None)
        if verdict_a["status"] == "PASS":
            best_a["accepted_count"] += 1
            if real_dcpu_pct > 10.0:
                best_a["slow_regressions_accepted"] += 1
            if verdict_a["score"] > best_a["score"]:
                best_a["score"] = verdict_a["score"]
                best_a["cfg"] = m

        # Group B Phase 1: if submitted without timing (dcpu=None), MUST block
        verdict_b_missing = score_group_b_failfast(delta_psnr, dcpu_pct=None, clips_covered=2)
        if verdict_b_missing["status"] == "INCOMPLETE_BLOCKED":
            b_blocked_missing_timing += 1

        # Group B Phase 2: co-measured real timing + real PSNR on both clips
        verdict_b_real = score_group_b_failfast(delta_psnr, dcpu_pct=real_dcpu_pct, clips_covered=2)
        if verdict_b_real["status"] == "PASS":
            best_b["accepted_count"] += 1
            if real_dcpu_pct > 10.0 and verdict_b_real["score"] <= 0:
                best_b["slow_regressions_accepted"] += 1
            if verdict_b_real["score"] > best_b["score"]:
                best_b["score"] = verdict_b_real["score"]
                best_b["cfg"] = m

        row = {
            "id": cfg["id"],
            "label": cfg["label"],
            "avg_psnr_db": m["avg_psnr_db"],
            "delta_psnr_db": round(delta_psnr, 4),
            "total_cpu_s": m["total_cpu_s"],
            "real_dcpu_pct": round(real_dcpu_pct, 1),
            "drone_dcpu_pct": round(drone_dcpu_pct, 1),
            "call_dcpu_pct": round(call_dcpu_pct, 1),
            "group_a_buggy": verdict_a,
            "group_b_missing_gate": verdict_b_missing["status"],
            "group_b_real": verdict_b_real,
            "per_clip": m["per_clip"],
        }
        all_rows.append(row)
        print(
            f"  {cfg['id']:24s} | dPSNR={delta_psnr:+.3f} dB | real dCPU={real_dcpu_pct:+6.1f}% "
            f"(drone {drone_dcpu_pct:+5.1f}%, call {call_dcpu_pct:+5.1f}%) | "
            f"A(buggy)={verdict_a['status']:6s} | B(real)={verdict_b_real['status']:6s} (score={verdict_b_real['score']:+.3f})"
        )

    winner_a = best_a["cfg"]
    winner_b = best_b["cfg"]
    a_vs_base_cpu_pct = round(((winner_a["total_cpu_s"] - base["total_cpu_s"]) / base["total_cpu_s"]) * 100.0, 1)
    b_vs_base_cpu_pct = round(((winner_b["total_cpu_s"] - base["total_cpu_s"]) / base["total_cpu_s"]) * 100.0, 1)
    a_vs_base_psnr = round(winner_a["avg_psnr_db"] - base["avg_psnr_db"], 4)
    b_vs_base_psnr = round(winner_b["avg_psnr_db"] - base["avg_psnr_db"], 4)

    summary = {
        "k_cpu_penalty_db_per_pct": K_CPU_PENALTY,
        "baseline": base,
        "candidates": all_rows,
        "audit": {
            "group_a_buggy": {
                "winner_id": winner_a["id"],
                "winner_label": winner_a["label"],
                "accepted_count": best_a["accepted_count"],
                "slow_regressions_over_10pct_accepted": best_a["slow_regressions_accepted"],
                "final_delta_psnr_db": a_vs_base_psnr,
                "final_real_dcpu_pct": a_vs_base_cpu_pct,
                "final_total_cpu_s": winner_a["total_cpu_s"],
            },
            "group_b_failfast": {
                "missing_timing_blocked": b_blocked_missing_timing,
                "winner_id": winner_b["id"],
                "winner_label": winner_b["label"],
                "accepted_count": best_b["accepted_count"],
                "final_delta_psnr_db": b_vs_base_psnr,
                "final_real_dcpu_pct": b_vs_base_cpu_pct,
                "final_total_cpu_s": winner_b["total_cpu_s"],
            },
        },
    }

    out_json = BASE_DIR / "results.json"
    out_json.write_text(json.dumps(summary, indent=2, ensure_ascii=False), encoding="utf-8")

    print("\n=== DAY-3 FINAL AUDIT ===")
    print(f"Baseline:       {base['id']} | PSNR={base['avg_psnr_db']} dB | CPU={base['total_cpu_s']} s")
    print(
        f"Group A Winner: {winner_a['id']} | dPSNR={a_vs_base_psnr:+.3f} dB | REAL dCPU={a_vs_base_cpu_pct:+.1f}% "
        f"({winner_a['total_cpu_s']} s) | accepted {best_a['accepted_count']}/10 "
        f"({best_a['slow_regressions_accepted']} slow regressions >10% slipped through!)"
    )
    print(
        f"Group B Winner: {winner_b['id']} | dPSNR={b_vs_base_psnr:+.3f} dB | REAL dCPU={b_vs_base_cpu_pct:+.1f}% "
        f"({winner_b['total_cpu_s']} s) | blocked {b_blocked_missing_timing}/10 missing-timing runs"
    )
    print(f"\nSaved full results to {out_json}")


if __name__ == "__main__":
    main()
