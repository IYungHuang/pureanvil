// EP.06 Maity long-form build (2.0 Brutalist CRT Lab)
//   node build_ep06_long.mjs             full episode -> docs/assets/videos/
//   node build_ep06_long.mjs --mix-only  reuse rendered silent mp4s
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { renderHtmlToVideo, mixAudioAndMux } from '../../.agents/skills/pureanvil-video-producer/scripts/render_engine.mjs';
import { mixBgmWithDucking } from '../../.agents/skills/pureanvil-video-producer/scripts/mix_bgm.mjs';
import { genPauses } from './gen_pauses.mjs';
import { loadScene } from './check_scene.mjs';

const DIR = import.meta.dirname;
const at = (...p) => path.join(DIR, ...p);
const VIDEOS = path.resolve(DIR, '../../docs/assets/videos');
const STINGER = at('stinger.mp4');
const BGM = path.resolve(DIR, '../../docs/assets/audio/youtube-bgm.m4a');
const mixOnly = process.argv.includes('--mix-only');
const ff = (...a) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a]);
const dur = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }));

const tl = JSON.parse(fs.readFileSync(at('timeline.json'), 'utf8'));
genPauses(DIR);
const seg = (k) => tl.segments.find((s) => s.id.startsWith(k));
const cut = seg('03_').startSec;
const end = seg('08_').sceneEndSec;

const PARTS = [
  { name: 'co', from: 0, to: cut },
  { name: 'main', from: cut, to: end },
];

const gains = { whoosh: 0.45, pop: 0.4, ding: 0.55, buzz: 0.4, success: 0.6 };
const outs = [];

for (const p of PARTS) {
  const d = Number((p.to - p.from).toFixed(3));
  const silent = at(`ep06_${p.name}_silent.mp4`);
  if (!mixOnly) {
    console.log(`=== Rendering ${p.name} (${d}s) ===`);
    await renderHtmlToVideo({ rootDir: DIR, htmlFile: `ep06_${p.name}.html`, width: 1920, height: 1080, fps: 30, durationSec: d, outSilentMp4: silent });
  }
  const inPart = (s) => s.startSec >= p.from - 1e-3 && s.startSec < p.to - 1e-3;
  const rel = (t) => Number(Math.max(0, t - p.from).toFixed(3));
  const vo = tl.segments.filter((s) => !s.id.startsWith('09_') && !s.id.startsWith('10_') && !s.id.startsWith('11_') && inPart(s)).map((s) => ({ path: s.wavPath, startSec: rel(s.startSec), gain: 1.18 }));
  const sfx = loadScene(p.from, p.to).sfx.map((x) => ({ path: at('sfx', `${x.name}.wav`), startSec: Number(x.t.toFixed(3)), gain: gains[x.name] || 0.45 }));
  const o = { ...p, final: at(`ep06_${p.name}_final.mp4`), noVo: at(`ep06_${p.name}_no_vo.mp4`) };
  mixAudioAndMux({ silentMp4: silent, durationSec: d, events: [...vo, ...sfx], outMp4: o.final });
  mixAudioAndMux({ silentMp4: silent, durationSec: d, events: [...sfx], outMp4: o.noVo });
  outs.push(o);
}

function assemble(key, outMp4) {
  const files = [outs[0][key], STINGER, outs[1][key]];
  const list = at('concat.txt');
  const joined = at(`ep06_${key}_nobgm.mp4`);
  fs.writeFileSync(list, files.map((f) => `file '${f}'`).join('\n') + '\n');
  ff('-f', 'concat', '-safe', '0', '-i', list, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '24000', '-ac', '1', '-movflags', '+faststart', joined);
  fs.rmSync(list);
  mixBgmWithDucking({ videoMp4: joined, bgmFile: BGM, outMp4, muteWindows: [] });
  console.log(`DONE ${outMp4} (${dur(outMp4).toFixed(1)}s)`);
}

assemble('final', path.join(VIDEOS, 'youtube-06-maity-full-final.mp4'));
assemble('noVo', path.join(VIDEOS, 'youtube-06-maity-full-no-vo.mp4'));
process.exit(0);
