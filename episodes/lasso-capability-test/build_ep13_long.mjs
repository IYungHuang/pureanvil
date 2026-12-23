import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { renderHtmlToVideo, mixAudioAndMux } from './render_engine_linux.mjs';
import { renderChannelStinger } from './render_stinger_linux.mjs';
import { mixBgmWithDucking } from '../../.agents/skills/pureanvil-video-producer/scripts/mix_bgm.mjs';
import { fileURLToPath } from 'node:url';

const DIR = fileURLToPath(new URL('.', import.meta.url));
const OUT = fileURLToPath(new URL('./output', import.meta.url));
const STINGER = path.join(DIR, 'stinger_ep13.mp4');
const BGM = fileURLToPath(new URL('./ep13_bgm.m4a', import.meta.url));
const ff = (...a) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a]);
const dur = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }));
const J = (f) => JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));

if (!fs.existsSync(STINGER)) {
  console.log('=== Rendering EP.13 Stinger ===');
  await renderChannelStinger({ ep: 'EP.13', topic: 'LASSO · 732KB 預計算地球儀', outMp4: STINGER });
}

const tl = J('timeline.json');
const pauses = J('pauses.json');
const chartimes = J('chartimes.json');
const cut = tl.segments.find((s) => s.id.startsWith('02_')).startSec;

const PARTS = [
  { name: 'co', from: 0, to: cut, amp: J('amp_co.json') },
  { name: 'main', from: cut, to: tl.longEndSec, amp: J('amp_main.json') },
];

function loadScene(from, to, amp) {
  const window = { PART: { from, to }, PAUSES: pauses, CHARTIMES: chartimes, SPOKEN: {} };
  const ctx = vm.createContext({ window, console });
  for (const f of ['subs_align.js', 'ep13_scene.js']) vm.runInContext(fs.readFileSync(path.join(DIR, f), 'utf8'), ctx);
  return window.buildScene(tl, amp);
}

const gains = { whoosh: 0.45, pop: 0.4, ding: 0.55, buzz: 0.4, success: 0.6 };
const outs = [];

for (const p of PARTS) {
  const d = Number((p.to - p.from).toFixed(3));
  const silent = path.join(DIR, 'ep13_' + p.name + '_silent.mp4');
  console.log('=== Rendering ' + p.name + ' (' + d + 's) ===');
  await renderHtmlToVideo({ rootDir: DIR, htmlFile: 'ep13_' + p.name + '.html', width: 1920, height: 1080, fps: 30, durationSec: d, outSilentMp4: silent });
  const inPart = (s) => s.startSec >= p.from - 1e-3 && s.startSec < p.to - 1e-3;
  const rel = (t) => Number(Math.max(0, t - p.from).toFixed(3));
  const vo = tl.segments
    .filter((s) => !s.id.startsWith('10_') && !s.id.startsWith('11_') && !s.id.startsWith('12_') && inPart(s))
    .map((s) => ({ path: path.resolve(DIR, s.wavPath), startSec: rel(s.startSec), gain: 1.18 }));
  const sfx = loadScene(p.from, p.to, p.amp).sfx.map((x) => ({ path: path.join(DIR, 'sfx', x.name + '.wav'), startSec: Number(x.t.toFixed(3)), gain: gains[x.name] || 0.45 }));
  const finalPart = path.join(DIR, 'ep13_' + p.name + '_final.mp4');
  mixAudioAndMux({ silentMp4: silent, durationSec: d, events: [...vo, ...sfx], outMp4: finalPart });
  outs.push(finalPart);
}

const files = [outs[0], STINGER, outs[1]];
const list = path.join(DIR, 'concat.txt');
const joined = path.join(DIR, 'ep13_long_nobgm.mp4');
fs.writeFileSync(list, files.map((f) => "file '" + f + "'").join('\n') + '\n');
ff('-f', 'concat', '-safe', '0', '-i', list, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', joined);
fs.rmSync(list);

const outMp4 = path.join(OUT, 'youtube-13-lasso-full-final.mp4');
mixBgmWithDucking({ videoMp4: joined, bgmFile: BGM, outMp4, muteWindows: [] });
console.log('LONG DONE:', outMp4, '(' + dur(outMp4).toFixed(1) + 's)');
process.exit(0);
