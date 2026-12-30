#!/usr/bin/env python3
"""Split 4 batch WAVs (3 long + 1 shorts) into 9 long + 4 shorts WAVs using whisper-cli + DP alignment + silencedetect."""
import json, os, re, subprocess, tempfile

DIR = os.path.dirname(os.path.abspath(__file__))
MODEL = os.path.expanduser('~/.cache/whisper/ggml-small.bin')
PUNCT = re.compile(r'[，。；：！？、『』《》「」（）()\s—…,.!?;:"\'-]')

long_segs = json.load(open(os.path.join(DIR, 'segments.json'), encoding='utf-8'))
short_segs = json.load(open(os.path.join(DIR, 'shorts_segments.json'), encoding='utf-8'))

CHAP_DIR = os.path.join(DIR, 'audio_chapters')
LONG_OUT = os.path.join(DIR, 'audio_raw')
SHORT_OUT = os.path.join(DIR, 'shorts_work', 'audio_raw')
os.makedirs(LONG_OUT, exist_ok=True)
os.makedirs(SHORT_OUT, exist_ok=True)

GROUPS = [
    ('sculpt_batch_01.wav', long_segs[0:3], LONG_OUT),
    ('sculpt_batch_02.wav', long_segs[3:6], LONG_OUT),
    ('sculpt_batch_03.wav', long_segs[6:9], LONG_OUT),
    ('sculpt_batch_04.wav', short_segs[0:4], SHORT_OUT),
]

def get_dur(wav):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav], text=True).strip())

def get_silences(wav):
    p = subprocess.run(['ffmpeg', '-i', wav, '-af', 'silencedetect=noise=-38dB:d=0.14', '-f', 'null', '-'],
                       capture_output=True, text=True)
    sil, st = [], None
    for ln in p.stderr.splitlines():
        m1 = re.search(r'silence_start:\s*([0-9.]+)', ln)
        m2 = re.search(r'silence_end:\s*([0-9.]+)', ln)
        if m1: st = float(m1.group(1))
        if m2 and st is not None:
            sil.append((st, float(m2.group(1))))
            st = None
    return sil

def recognise(wav):
    with tempfile.TemporaryDirectory() as td:
        w16 = os.path.join(td, 'a.wav')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-ar', '16000', '-ac', '1', w16], check=True)
        base = os.path.join(td, 'out')
        subprocess.run(['whisper-cli', '-m', MODEL, '-l', 'zh', '-ml', '1', '-oj', '-of', base, '-np', w16],
                       check=True, capture_output=True)
        data = json.load(open(base + '.json', encoding='utf-8', errors='replace'))
    chars = []
    for seg in data.get('transcription', []):
        txt = seg.get('text', '')
        if not txt.strip(): continue
        t0, t1 = seg['offsets']['from'] / 1000.0, seg['offsets']['to'] / 1000.0
        cs = [c for c in txt if not PUNCT.match(c) and c != '']
        for k, c in enumerate(cs):
            a = t0 + (t1 - t0) * k / len(cs)
            b = t0 + (t1 - t0) * (k + 1) / len(cs)
            chars.append((c, a, b))
    return chars

def align(script, rec):
    n, m = len(script), len(rec)
    INF = 10 ** 9
    dp = [[INF] * (m + 1) for _ in range(n + 1)]
    bt = [[0] * (m + 1) for _ in range(n + 1)]
    dp[0][0] = 0
    for i in range(n + 1):
        row = dp[i]
        for j in range(m + 1):
            v = row[j]
            if v >= INF: continue
            if i < n and j < m:
                c = 0 if script[i].lower() == rec[j][0].lower() else 1
                if v + c < dp[i + 1][j + 1]:
                    dp[i + 1][j + 1] = v + c; bt[i + 1][j + 1] = 1
            if i < n and v + 1 < dp[i + 1][j]:
                dp[i + 1][j] = v + 1; bt[i + 1][j] = 2
            if j < m and v + 1 < row[j + 1]:
                row[j + 1] = v + 1; bt[i][j + 1] = 3
    out = [None] * n
    i, j = n, m
    while i > 0 or j > 0:
        b = bt[i][j]
        if b == 1: out[i - 1] = j - 1; i -= 1; j -= 1
        elif b == 2: i -= 1
        else: j -= 1
    return out

def snap_to_silence(t_target, silences, max_dist=0.80):
    best, best_d = t_target, max_dist
    for s0, s1 in silences:
        mid = (s0 + s1) * 0.5
        d = abs(mid - t_target)
        if d < best_d:
            best, best_d = mid, d
    return best

for fname, segs, out_dir in GROUPS:
    wav = os.path.join(CHAP_DIR, fname)
    dur = get_dur(wav)
    print(f"\n=== {fname} ({dur:.2f}s) -> {len(segs)} segs ===")
    silences = get_silences(wav)
    rec = recognise(wav)
    full_script = []
    bounds = []
    for s in segs:
        cs = [c for c in s['text'] if not PUNCT.match(c) and c != '']
        bounds.append((len(full_script), len(full_script) + len(cs)))
        full_script.extend(cs)
    mapping = align(full_script, rec)

    cuts = [0.0]
    for k in range(len(segs) - 1):
        end_idx = bounds[k][1] - 1
        next_idx = bounds[k + 1][0]
        t_end = None
        for idx in range(end_idx, max(-1, end_idx - 12), -1):
            if mapping[idx] is not None:
                t_end = rec[mapping[idx]][2]; break
        t_nxt = None
        for idx in range(next_idx, min(len(full_script), next_idx + 12)):
            if mapping[idx] is not None:
                t_nxt = rec[mapping[idx]][1]; break
        t_mid = (t_end + t_nxt) * 0.5 if (t_end is not None and t_nxt is not None) else (t_end or t_nxt or dur * (k + 1) / len(segs))
        t_snap = snap_to_silence(t_mid, silences)
        cuts.append(max(cuts[-1] + 1.0, min(dur - 0.5, t_snap)))
    cuts.append(dur)

    for k, s in enumerate(segs):
        t0, t1 = cuts[k], cuts[k + 1]
        out_wav = os.path.join(out_dir, f"{s['id']}.wav")
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-ss', f"{t0:.3f}", '-to', f"{t1:.3f}",
                        '-ar', '24000', '-ac', '1', out_wav], check=True)
        print(f"  {s['id']:24s} [{t0:6.2f} -> {t1:6.2f}] ({t1 - t0:5.2f}s)")

print("\nALL BATCHES SPLIT CLEANLY!")
