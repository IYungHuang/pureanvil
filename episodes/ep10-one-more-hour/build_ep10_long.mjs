// EP.10 long-form build.
//   node build_ep10_long.mjs             full episode -> docs/assets/videos/
//   node build_ep10_long.mjs --preview   cold open + stinger + A/B test only -> ep10_preview.mp4
//   add --mix-only to reuse the rendered silent parts
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { renderHtmlToVideo, mixAudioAndMux } from '../../.agents/skills/pureanvil-video-producer/scripts/render_engine.mjs';
import { mixBgmWithDucking } from '../../.agents/skills/pureanvil-video-producer/scripts/mix_bgm.mjs';
import { genPauses } from './gen_pauses.mjs';
import { loadScene } from './check_scene.mjs';

const DIR = import.meta.dirname, at = (...p) => path.join(DIR, ...p);
const VIDEOS = path.resolve(DIR, '../../docs/assets/videos');
const STINGER = path.join(VIDEOS, 'pureanvil-channel-stinger-ep10.mp4');
const BGM = path.resolve(DIR, '../../docs/assets/audio/youtube-bgm.m4a');
const preview = process.argv.includes('--preview'), mixOnly = process.argv.includes('--mix-only');
const ff = (...a) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a]);
const dur = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }));

const tl = JSON.parse(fs.readFileSync(at('timeline.json'), 'utf8'));
genPauses(DIR);
const seg = (k) => tl.segments.find((s) => s.id.startsWith(k));
const PARTS = preview
  ? [{ name: 'co', from: 0, to: seg('04').startSec }, { name: 'ab', from: seg('15').startSec, to: seg('17').sceneEndSec }]
  : [{ name: 'co', from: 0, to: seg('04').startSec }, { name: 'main', from: seg('04').startSec, to: tl.longEndSec }];

// original sound of the screening windows
const SRC = { SCREEN_S1: ['S1_opening.mp4', 0], SCREEN_S2: ['S2_beethoven.mp4', 0], SCREEN_S3A: ['A1_test_a.mp4', 2.5], SCREEN_S3B: ['B1_test_b.mp4', 0] };
const screenWav = {};
for (const s of tl.screenings) {
  const [file, ss] = SRC[s.id];
  screenWav[s.id] = at('audio', `${s.id}.wav`);
  const norm = s.id.startsWith('SCREEN_S3') ? `loudnorm=I=-19:TP=-2,afade=t=in:d=0.1,afade=t=out:st=${s.durationSec - 0.4}:d=0.4` : 'anull';
  ff('-ss', String(ss), '-t', String(s.durationSec), '-i', at('media_drop', file), '-vn', '-af', norm, '-ar', '48000', screenWav[s.id]);
}

const gains = { whoosh: 0.45, pop: 0.4, ding: 0.55, buzz: 0.4, success: 0.6 };
const outs = [];
for (const p of PARTS) {
  const d = Number((p.to - p.from).toFixed(3)), silent = at(`ep10_${p.name}_silent.mp4`);
  if (!mixOnly) {
    console.log(`=== Rendering ${p.name} (${d}s) ===`);
    await renderHtmlToVideo({ rootDir: DIR, htmlFile: `ep10_${p.name}.html`, width: 1920, height: 1080, fps: 30, durationSec: d, outSilentMp4: silent });
  }
  const inPart = (s) => s.startSec >= p.from - 1e-3 && s.startSec < p.to - 1e-3;
  const rel = (t) => Number(Math.max(0, t - p.from).toFixed(3));
  const vo = tl.segments.filter((s) => !s.id.startsWith('23') && inPart(s)).map((s) => ({ path: s.wavPath, startSec: rel(s.startSec), gain: 1.18 }));
  const scr = tl.screenings.filter(inPart).map((s) => ({ path: screenWav[s.id], startSec: rel(s.startSec), gain: 1 }));
  const sfx = loadScene(p.from, p.to).sfx.map((x) => ({ path: at('sfx', `${x.name}.wav`), startSec: Number(x.t.toFixed(3)), gain: gains[x.name] }));
  const o = { ...p, final: at(`ep10_${p.name}_final.mp4`), noVo: at(`ep10_${p.name}_no_vo.mp4`) };
  mixAudioAndMux({ silentMp4: silent, durationSec: d, events: [...vo, ...scr, ...sfx], outMp4: o.final });
  if (!preview) mixAudioAndMux({ silentMp4: silent, durationSec: d, events: [...scr, ...sfx], outMp4: o.noVo });
  outs.push(o);
}

function assemble(key, outMp4) {
  const files = [outs[0][key], STINGER, outs[1][key]], list = at('concat.txt'), joined = at(`ep10_${key}_nobgm.mp4`);
  fs.writeFileSync(list, files.map((f) => `file '${f}'`).join('\n') + '\n');
  ff('-f', 'concat', '-safe', '0', '-i', list, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '24000', '-ac', '1', '-movflags', '+faststart', joined);
  fs.rmSync(list);
  // music drops out while the film / test clips play their own sound
  const second = dur(files[0]) + dur(STINGER);
  const muteWindows = outs.flatMap((o, i) => tl.screenings.filter((s) => s.startSec >= o.from - 1e-3 && s.startSec < o.to - 1e-3)
    .map((s) => [s.startSec - o.from, s.endSec - o.from].map((t) => t + (i ? second : 0))));
  mixBgmWithDucking({ videoMp4: joined, bgmFile: BGM, outMp4, muteWindows });
  console.log(`DONE ${outMp4} (${dur(outMp4).toFixed(1)}s) mute ${JSON.stringify(muteWindows.map((w) => w.map((t) => +t.toFixed(2))))}`);
}
if (preview) assemble('final', at('ep10_preview.mp4'));
else {
  assemble('final', path.join(VIDEOS, 'youtube-10-one-more-hour-full-final.mp4'));
  assemble('noVo', path.join(VIDEOS, 'youtube-10-one-more-hour-full-no-vo.mp4'));
}
process.exit(0);
