"""ASR check + per-character timing for every voice clip (local whisper.cpp).

Why: TTS takes do not always follow the script (EP.09: one take added ~7s of
ad-lib, another dropped its opening clause). This catches that before
render, and gives subtitles real per-character times.

Outputs (in <workdir>):
  verify/asr_vs_script.md  side-by-side script vs heard text per segment,
                           flagged when the take differs a lot (review it!)
  chartimes.json           per-character start times for subtitle timing

For each segment in timeline.json: run whisper-cli (zh, token timestamps,
script text as the initial prompt) on the trimmed clip, then align the
recognised characters to the script characters with an edit-distance DP
(whisper may print simplified characters or digits, which count as
substitutions and still line up 1:1). Writes chartimes.json:
  { "<segId>": [startSec of script char 0, char 1, ...] }   (clip-relative,
  only for characters subs_align.js counts: punctuation and spaces removed).

Subtitle text may differ from the script: put what was actually said in
<workdir>/subs_spoken.json ({ "<segId>": "spoken text" }) and re-run.

Setup (once): brew install whisper-cpp; download ggml-small.bin from
https://huggingface.co/ggerganov/whisper.cpp to ~/.cache/whisper/

Usage: python3 asr_check.py <workdir> [model=~/.cache/whisper/ggml-small.bin]
"""
import json, os, re, subprocess, sys, tempfile

WORK = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else sys.exit(__doc__)
MODEL = os.path.expanduser(sys.argv[2] if len(sys.argv) > 2 else '~/.cache/whisper/ggml-small.bin')
PUNCT = re.compile(r'[，。；：！？、『』《》「」（）()\s—…,.!?;:"\'-]')


def recognise(wav):
    with tempfile.TemporaryDirectory() as td:
        w16 = os.path.join(td, 'a.wav')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-ar', '16000', '-ac', '1', w16], check=True)
        base = os.path.join(td, 'out')
        # -ml 1: one output segment per token, timed by whisper's timestamp
        # tokens (noticeably more accurate than per-token offsets in -ojf)
        subprocess.run(['whisper-cli', '-m', MODEL, '-l', 'zh', '-ml', '1', '-oj', '-of', base, '-np', w16],
                       check=True, capture_output=True)
        data = json.load(open(base + '.json', encoding='utf-8', errors='replace'))
    chars = []  # (char, t0_sec, t1_sec)
    for seg in data.get('transcription', []):
        txt = seg.get('text', '')
        if not txt.strip():
            continue
        t0 = seg['offsets']['from'] / 1000
        t1 = seg['offsets']['to'] / 1000
        if True:
            cs = [c for c in txt if not PUNCT.match(c) and c != '�']
            for k, c in enumerate(cs):  # spread multi-char tokens over the token span
                a = t0 + (t1 - t0) * k / len(cs)
                chars.append((c, a, t0 + (t1 - t0) * (k + 1) / len(cs)))
    return chars


def align(script, rec):
    """Edit-distance alignment; returns rec index (or None) per script index."""
    n, m = len(script), len(rec)
    INF = 10 ** 9
    dp = [[INF] * (m + 1) for _ in range(n + 1)]
    bt = [[0] * (m + 1) for _ in range(n + 1)]
    dp[0][0] = 0
    for i in range(n + 1):
        for j in range(m + 1):
            v = dp[i][j]
            if v >= INF:
                continue
            if i < n and j < m:
                c = 0 if script[i].lower() == rec[j][0].lower() else 1
                if v + c < dp[i + 1][j + 1]:
                    dp[i + 1][j + 1], bt[i + 1][j + 1] = v + c, 1
            if i < n and v + 1 < dp[i + 1][j]:
                dp[i + 1][j], bt[i + 1][j] = v + 1, 2  # script char not heard
            if j < m and v + 1 < dp[i][j + 1]:
                dp[i][j + 1], bt[i][j + 1] = v + 1, 3  # extra recognised char
    out = [None] * n
    ops = []
    i, j = n, m
    while i > 0 or j > 0:
        b = bt[i][j]
        if b == 1:
            out[i - 1] = j - 1; i -= 1; j -= 1; ops.append('=')
        elif b == 2:
            i -= 1; ops.append('-')
        else:
            j -= 1; ops.append('+')
    s = ''.join(reversed(ops))
    longest = lambda ch: max((len(r) for r in re.findall(re.escape(ch) + '+', s)), default=0)
    return out, longest('-'), longest('+')  # longest dropped / added run


def main():
    tl = json.load(open(os.path.join(WORK, 'timeline.json'), encoding='utf-8'))
    sp = os.path.join(WORK, 'subs_spoken.json')
    spoken = json.load(open(sp, encoding='utf-8')) if os.path.exists(sp) else {}
    res, report = {}, []
    for s in tl['segments']:
        text = spoken.get(s['id'], s['text'])
        sc = [c for c in text if not PUNCT.match(c)]
        rec = recognise(s['wavPath'])
        idx, dropped, added = align(sc, rec)
        dur = s['durationSec']
        times = [None] * len(sc)
        for i, j in enumerate(idx):
            if j is not None:
                times[i] = rec[j][1]
        # fill unmatched chars by interpolating between known neighbours
        known = [(i, t) for i, t in enumerate(times) if t is not None]
        known = [(-1, 0.0)] + known + [(len(sc), dur)]
        for k in range(1, len(known)):
            (i0, t0), (i1, t1) = known[k - 1], known[k]
            for i in range(i0 + 1, i1):
                times[i] = t0 + (t1 - t0) * (i - i0) / (i1 - i0)
        # monotonic
        for i in range(1, len(times)):
            times[i] = max(times[i], times[i - 1])
        matched = sum(1 for i, j in enumerate(idx) if j is not None and sc[i] == rec[j][0])
        res[s['id']] = [round(t, 3) for t in times]
        heard = ''.join(c for c, _, _ in rec)
        # simplified chars / digits / misheard names show up as substitutions or
        # short gaps; a dropped clause or an ad-lib shows up as a long run
        flag = []
        if dropped >= 5: flag.append(f'⚠️ {dropped} script chars not heard')
        if added >= 5: flag.append(f'⚠️ {added} extra chars heard')
        report.append({'id': s['id'], 'dur': dur, 'text': text, 'heard': heard, 'flag': '; '.join(flag)})
        print(f"{s['id']:24s} script {len(sc):3d}  heard {len(rec):3d}  exact {matched:3d}  "
              f"rec: {''.join(c for c, _, _ in rec)[:40]}", flush=True)
    json.dump(res, open(os.path.join(WORK, 'chartimes.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    os.makedirs(os.path.join(WORK, 'verify'), exist_ok=True)
    with open(os.path.join(WORK, 'verify', 'asr_vs_script.md'), 'w', encoding='utf-8') as f:
        f.write('# ASR vs script (whisper misspells names/numbers: judge meaning, not typos)\n\n')
        f.write('⚠️ = a run of 5+ characters was dropped or added (ad-lib / skipped clause): listen to it.\n\n')
        for r in report:
            f.write(f"## {r['id']} ({r['dur']:.1f}s) {r['flag']}\n- script: {r['text']}\n- heard:  {r['heard']}\n\n")
    bad = [r['id'] for r in report if r['flag']]
    print(f"\nreport: verify/asr_vs_script.md  flagged: {', '.join(bad) or 'none'}")


if __name__ == '__main__':
    main()
