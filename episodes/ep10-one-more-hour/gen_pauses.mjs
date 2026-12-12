// Analyse each trimmed voice clip (audio/*.wav) and write pauses.json:
//   { "<segId>": { pauses: [[startSec, endSec], ...], syl: [peakSec, ...] } }
// pauses = silent gaps (ffmpeg silencedetect); syl = loudness peaks, roughly one
// per spoken Mandarin syllable. subs_align.js uses both to time subtitles to the
// real speech rate instead of spreading text evenly by character count.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

function syllablePeaks(wav) {
  const SR = 16000, HOP = 160, WIN = 400;
  const raw = spawnSync('ffmpeg', ['-v', 'error', '-i', wav, '-ac', '1', '-ar', String(SR), '-f', 's16le', '-'],
    { maxBuffer: 1 << 28 }).stdout;
  const x = new Int16Array(raw.buffer, raw.byteOffset, raw.length >> 1);
  const n = Math.max(0, Math.floor((x.length - WIN) / HOP));
  const db = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    let s = 0;
    for (let k = 0; k < WIN; k++) { const v = x[i * HOP + k] / 32768; s += v * v; }
    db[i] = 20 * Math.log10(Math.sqrt(s / WIN) + 1e-6);
  }
  const sm = db.map((_, i) => {
    let s = 0, c = 0;
    for (let k = -2; k <= 2; k++) if (db[i + k] !== undefined) { s += db[i + k]; c++; }
    return s / c;
  });
  const thr = Math.max(...sm) - 25;
  const peaks = [];
  for (let i = 1; i < n - 1; i++) {
    if (sm[i] < thr || sm[i] < sm[i - 1] || sm[i] < sm[i + 1]) continue;
    const prev = peaks[peaks.length - 1];
    if (prev !== undefined) {
      let dip = Infinity;
      for (let k = prev; k <= i; k++) dip = Math.min(dip, sm[k]);
      if (i - prev < 8 || Math.min(sm[prev], sm[i]) - dip < 2.5) {
        if (sm[i] > sm[prev]) peaks[peaks.length - 1] = i; // merge, keep louder
        continue;
      }
    }
    peaks.push(i);
  }
  return peaks.map((i) => Number(((i * HOP + WIN / 2) / SR).toFixed(3)));
}

export function genPauses(workDir) {
  const tl = JSON.parse(fs.readFileSync(path.join(workDir, 'timeline.json'), 'utf8'));
  const out = {};
  for (const s of tl.segments) {
    const r = spawnSync('ffmpeg', ['-hide_banner', '-i', s.wavPath, '-af', 'silencedetect=noise=-38dB:d=0.12', '-f', 'null', '-'],
      { encoding: 'utf8' });
    const starts = [...r.stderr.matchAll(/silence_start: ([\d.]+)/g)].map((m) => Number(m[1]));
    const ends = [...r.stderr.matchAll(/silence_end: ([\d.]+)/g)].map((m) => Number(m[1]));
    const pauses = starts.map((st, i) => [Number(st.toFixed(3)), Number((ends[i] ?? s.durationSec).toFixed(3))])
      .filter(([a, b]) => a > 0.25 && a < s.durationSec - 0.25 && b > a);
    out[s.id] = { pauses, syl: syllablePeaks(s.wavPath) };
  }
  fs.writeFileSync(path.join(workDir, 'pauses.json'), JSON.stringify(out));
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const p = genPauses(path.dirname(new URL(import.meta.url).pathname));
  for (const [id, v] of Object.entries(p)) console.log(id, 'pauses', v.pauses.length, 'syl', v.syl.length);
}
