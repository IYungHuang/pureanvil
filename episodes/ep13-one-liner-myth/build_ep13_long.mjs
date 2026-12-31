// EP.13 One-Liner Myth long-form build (1920x1080, 2.1 CRT). Usage: node build_ep13_long.mjs [--mix-only] [--stinger]
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { renderHtmlToVideo, mixAudioAndMux } from '../../.agents/skills/pureanvil-video-producer/scripts/render_engine.mjs';
import { mixBgmWithDucking } from '../../.agents/skills/pureanvil-video-producer/scripts/mix_bgm.mjs';

const DIR = import.meta.dirname;
const at = (...p) => path.join(DIR, ...p);
const VIDEOS = path.resolve(DIR, '../../docs/assets/videos');
const STINGER = at('stinger_ep13.mp4');
const BGM = path.resolve(DIR, '../../docs/assets/audio/youtube-bgm.m4a');
const mixOnly = process.argv.includes('--mix-only');
const ff = (...a) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a]);
const dur = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }));
const J = (f) => JSON.parse(fs.readFileSync(at(f), 'utf8'));

const tl = J('timeline.json');
tl.longEndSec = tl.segments[tl.segments.length - 1].sceneEndSec + 6.3;
const pauses = J('pauses.json');
const chartimes = J('chartimes.json');
const seg = (k) => tl.segments.find((s) => s.id.startsWith(k));
const cut = seg('02_').startSec;

// per-part amplitude arrays assembled from per-segment amplitudes
const ampAll = J('amp_all.json');
const total = Math.ceil(tl.longEndSec * 30) + 30;
const full = new Array(total).fill(0);
for (const s of tl.segments) {
  const a = ampAll.segments[s.id];
  const frames = Array.isArray(a) ? a : a.frames || a;
  const off = Math.round(s.startSec * 30);
  frames.forEach((v, i) => { if (off + i < total) full[off + i] = v; });
}
const PARTS = [
  { name: 'co', from: 0, to: cut },
  { name: 'main', from: cut, to: tl.longEndSec },
].map((p) => ({ ...p, amp: full.slice(Math.round(p.from * 30), Math.round(p.to * 30) + 30) }));
for (const p of PARTS) fs.writeFileSync(at(`amp_${p.name}.json`), JSON.stringify({ fps: 30, frames: p.amp }));

function loadScene(from, to, amp) {
  const window = { PART: { from, to }, PAUSES: pauses, CHARTIMES: chartimes, SPOKEN: {} };
  const ctx = vm.createContext({ window, console });
  for (const f of ['subs_align.js', 'ep13_scene.js']) vm.runInContext(fs.readFileSync(at(f), 'utf8'), ctx);
  return window.buildScene(tl, amp);
}

const gains = { whoosh: 0.45, pop: 0.4, ding: 0.55, buzz: 0.4, success: 0.6 };
const outs = [];
for (const p of PARTS) {
  const d = Number((p.to - p.from).toFixed(3));
  const silent = at(`ep13_${p.name}_silent.mp4`);
  if (!mixOnly) {
    console.log(`=== Rendering ${p.name} (${d}s) ===`);
    await renderHtmlToVideo({ rootDir: DIR, htmlFile: `ep13_${p.name}.html`, width: 1920, height: 1080, fps: 30, durationSec: d, outSilentMp4: silent });
  }
  const inPart = (s) => s.startSec >= p.from - 1e-3 && s.startSec < p.to - 1e-3;
  const rel = (t) => Number(Math.max(0, t - p.from).toFixed(3));
  const vo = tl.segments.filter(inPart).map((s) => ({ path: s.wavPath, startSec: rel(s.startSec), gain: 1.18 }));
  const sfx = loadScene(p.from, p.to, p.amp).sfx.map((x) => ({ path: at('sfx', `${x.name}.wav`), startSec: Number(x.t.toFixed(3)), gain: gains[x.name] || 0.45 }));
  const o = { ...p, final: at(`ep13_${p.name}_final.mp4`), noVo: at(`ep13_${p.name}_no_vo.mp4`) };
  mixAudioAndMux({ silentMp4: silent, durationSec: d, events: [...vo, ...sfx], outMp4: o.final });
  mixAudioAndMux({ silentMp4: silent, durationSec: d, events: [...sfx], outMp4: o.noVo });
  outs.push(o);
}

function assemble(key, outMp4) {
  const files = [outs[0][key], STINGER, outs[1][key]];
  const list = at('concat.txt');
  const joined = at(`ep13_${key}_nobgm.mp4`);
  fs.writeFileSync(list, files.map((f) => `file '${f}'`).join('\n') + '\n');
  ff('-f', 'concat', '-safe', '0', '-i', list, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', joined);
  fs.rmSync(list);
  mixBgmWithDucking({ videoMp4: joined, bgmFile: BGM, outMp4, muteWindows: [] });
  console.log(`DONE ${outMp4} (${dur(outMp4).toFixed(1)}s)`);
}
assemble('final', path.join(VIDEOS, 'youtube-13-one-liner-myth-full-final.mp4'));
assemble('noVo', path.join(VIDEOS, 'youtube-13-one-liner-myth-full-no-vo.mp4'));
process.exit(0);
