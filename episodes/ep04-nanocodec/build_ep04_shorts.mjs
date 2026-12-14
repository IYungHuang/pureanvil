// EP.04 9:16 Shorts build -> docs/assets/videos/shorts-04-nanocodec-{final,no-vo}.mp4
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { renderHtmlToVideo, mixAudioAndMux } from '../../.agents/skills/pureanvil-video-producer/scripts/render_engine.mjs';
import { mixBgmWithDucking } from '../../.agents/skills/pureanvil-video-producer/scripts/mix_bgm.mjs';

const DIR = import.meta.dirname, at = (...p) => path.join(DIR, ...p);
const OUT = path.resolve(DIR, '../../docs/assets/videos');
const BGM = path.resolve(DIR, '../../docs/assets/audio/youtube-bgm.m4a');
const J = (f) => JSON.parse(fs.readFileSync(at(f), 'utf8'));
const r3 = (x) => Number(x.toFixed(3));
const tl = J('timeline.json');

const SLAM_DUR = 1.3;
const segments = [];
let t = 0.2, slamEndSec;
for (const k of ['01', 'SLAM', '11', '12', '18']) {
  if (k === 'SLAM') { t = slamEndSec = r3(t + SLAM_DUR); continue; }
  const s = tl.segments.find((x) => x.id.startsWith(k));
  const startSec = r3(t), endSec = r3(t + s.durationSec);
  t = r3(endSec + (k === '18' ? 0.8 : s.gapAfter));
  segments.push({ ...s, startSec, endSec, sceneEndSec: t });
}
const timeline = { totalDurationSec: t, slamEndSec, segments };
fs.writeFileSync(at('timeline_shorts.json'), JSON.stringify(timeline, null, 2));

const window = { SPOKEN: J('subs_spoken.json'), CHARTIMES: J('chartimes.json'), PAUSES: J('pauses.json') };
const ctx = vm.createContext({ window, console });
for (const f of ['subs_align.js', 'ep04_shorts_scene.js']) vm.runInContext(fs.readFileSync(at(f), 'utf8'), ctx);
const scene = window.buildShorts(timeline, J('amplitude.json'));
console.log(`EP.04 Shorts: ${t}s, subs=${scene.subs.length}, sfx=${scene.sfx.length}`);

const gains = { whoosh: 0.45, pop: 0.4, ding: 0.55, buzz: 0.4, success: 0.6 };
const sfx = scene.sfx.map((x) => ({ path: at('sfx', `${x.name}.wav`), startSec: r3(x.t), gain: gains[x.name] || 0.45 }));
const vo = segments.map((s) => ({ path: s.wavPath, startSec: s.startSec, gain: 1.18 }));
const silent = at('ep04_shorts_silent.mp4');

if (!process.argv.includes('--mix-only')) {
  await renderHtmlToVideo({ rootDir: DIR, htmlFile: 'ep04_shorts.html', width: 1080, height: 1920, fps: 30, durationSec: t, outSilentMp4: silent });
}
for (const [name, events] of [['final', [...vo, ...sfx]], ['no-vo', sfx]]) {
  const mixed = at(`ep04_shorts_${name}_nobgm.mp4`);
  const outMp4 = path.join(OUT, `shorts-04-nanocodec-${name}.mp4`);
  mixAudioAndMux({ silentMp4: silent, durationSec: t, events, outMp4: mixed });
  mixBgmWithDucking({ videoMp4: mixed, bgmFile: BGM, outMp4, tailSec: 1.0, fadeOutSec: 1.0, muteWindows: [] });
  console.log(`DONE ${outMp4}`);
}
process.exit(0);
