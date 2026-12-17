// EP.13 Shorts 9:16 build -> docs/assets/videos/shorts-13-one-liner-myth-{final,no-vo}.mp4
// Usage: node build_ep13_shorts.mjs [--mix-only] | preview: node build_ep13_shorts.mjs --preview 5 20 40
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { renderHtmlToVideo, mixAudioAndMux } from '../../.agents/skills/pureanvil-video-producer/scripts/render_engine.mjs';
import { mixBgmWithDucking } from '../../.agents/skills/pureanvil-video-producer/scripts/mix_bgm.mjs';

const DIR = import.meta.dirname, at = (...p) => path.join(DIR, ...p);
const OUT = path.resolve(DIR, '../../docs/assets/videos');
const BGM = path.resolve(DIR, '../../docs/assets/audio/youtube-bgm.m4a');
const J = (f) => JSON.parse(fs.readFileSync(at(f), 'utf8'));
const tl = J('shorts_work/timeline.json');
const t = tl.totalDurationSec;

if (process.argv.includes('--preview')) {
  fs.mkdirSync(at('verify'), { recursive: true });
  for (const a of process.argv.slice(process.argv.indexOf('--preview') + 1).map(Number)) {
    const out = at('verify', 'pvs_tmp.mp4');
    await renderHtmlToVideo({ rootDir: DIR, htmlFile: `ep13_shorts.html?off=${a}`, width: 1080, height: 1920, fps: 30, durationSec: 0.1, outSilentMp4: out });
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', out, '-frames:v', '1', '-q:v', '3', at('verify', `pvs_${String(a).padStart(2, '0')}.jpg`)]);
  }
  process.exit(0);
}

const window = { SPOKEN: {}, CHARTIMES: J('shorts_work/chartimes.json'), PAUSES: J('pauses.json') };
const ctx = vm.createContext({ window, console });
for (const f of ['subs_align.js', 'ep13_shorts_scene.js']) vm.runInContext(fs.readFileSync(at(f), 'utf8'), ctx);
const scene = window.buildShorts(tl, J('amp_shorts.json'));
console.log(`EP.13 Shorts: ${t}s, subs=${scene.subs.length}`);

const gains = { whoosh: 0.45, pop: 0.4, ding: 0.55, buzz: 0.4, success: 0.6 };
const sfx = scene.sfx.map((x) => ({ path: at('sfx', `${x.name}.wav`), startSec: Number(x.t.toFixed(3)), gain: gains[x.name] || 0.45 }));
const vo = tl.segments.map((s) => ({ path: s.wavPath, startSec: s.startSec, gain: 1.18 }));
const silent = at('ep13_shorts_silent.mp4');
if (!process.argv.includes('--mix-only')) {
  await renderHtmlToVideo({ rootDir: DIR, htmlFile: 'ep13_shorts.html', width: 1080, height: 1920, fps: 30, durationSec: t, outSilentMp4: silent });
}
for (const [name, events] of [['final', [...vo, ...sfx]], ['no-vo', sfx]]) {
  const mixed = at(`ep13_shorts_${name}_nobgm.mp4`);
  const outMp4 = path.join(OUT, `shorts-13-one-liner-myth-${name}.mp4`);
  mixAudioAndMux({ silentMp4: silent, durationSec: t, events, outMp4: mixed });
  mixBgmWithDucking({ videoMp4: mixed, bgmFile: BGM, outMp4, tailSec: 1.0, fadeOutSec: 1.0, muteWindows: [] });
  console.log(`DONE ${outMp4}`);
}
process.exit(0);
