// Build media_drop/ (git-ignored) from repo sources. Run: node prep_media.mjs
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
const DIR = import.meta.dirname;
const ROOT = path.resolve(DIR, '../..');
const MD = path.join(DIR, 'media_drop');
fs.mkdirSync(MD, { recursive: true });
const ff = (...a) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a]);
const ABL = path.join(ROOT, 'docs/plans/ablation');
const clips = { B0: 'B0-full-rephrased.mp4', A1: 'A1-one-liner.mp4', C1: 'C1-one-liner-no-image.mp4', A3: 'A3-no-face-lock.mp4', A7: 'A7-no-negative.mp4', A6: 'A6-no-timeline.mp4' };
const orig = path.join(ROOT, 'docs/plans/assets/9s-closeup-final.mp4');
const srcs = { ...Object.fromEntries(Object.entries(clips).map(([k, v]) => [k, path.join(ABL, v)])), ORIG: orig };
for (const [k, f] of Object.entries(srcs)) {
  if (!fs.existsSync(f)) { console.log('MISSING', f); continue; }
  const d = path.join(MD, `seq_${k}`);
  fs.mkdirSync(d, { recursive: true });
  ff('-i', f, '-vf', 'fps=24,scale=540:960:force_original_aspect_ratio=increase,crop=540:960', '-t', '9.9', '-q:v', '3', path.join(d, '%04d.jpg'));
  console.log(k, fs.readdirSync(d).length, 'frames');
}
const cp = (from, to) => fs.copyFileSync(path.join(ROOT, from), path.join(MD, to));
const rd = path.join(ROOT, 'docs/plans/assets/racing');
for (const f of fs.readdirSync(rd)) fs.copyFileSync(path.join(rd, f), path.join(MD, f));
cp('docs/plans/assets/frame-check/A7-vs-B0-mole-6.5s-vs-5.5s.jpg', 'A7-vs-B0.jpg');
