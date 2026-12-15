// EP.05 SPIN CYCLE 9:16 Shorts build -> docs/assets/videos/shorts-05-spin-cycle-{final,no-vo}.mp4
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { renderHtmlToVideo, mixAudioAndMux } from '../../.agents/skills/pureanvil-video-producer/scripts/render_engine.mjs';
import { mixBgmWithDucking } from '../../.agents/skills/pureanvil-video-producer/scripts/mix_bgm.mjs';

const DIR = import.meta.dirname, at = (...p) => path.join(DIR, ...p);
const OUT = path.resolve(DIR, '../../docs/assets/videos');
const BGM = path.resolve(DIR, '../../docs/assets/audio/youtube-bgm.m4a');
const J = (f) => JSON.parse(fs.readFileSync(at(f), 'utf8')), r3 = (x) => Number(x.toFixed(3));
const ff = (...a) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a]);
const tl = J('timeline.json');

const segments = [];
let t = 0.2, screenA, screenB;
for (const k of ['09', '10', 'SCREEN', '11']) {
  if (k === 'SCREEN') {
    screenA = { startSec: r3(t), endSec: r3(t + 3.0), durationSec: 3.0 };
    t = screenA.endSec;
    screenB = { startSec: r3(t), endSec: r3(t + 3.0), durationSec: 3.0 };
    t = screenB.endSec;
    continue;
  }
  const s = tl.segments.find((x) => x.id.startsWith(k));
  const startSec = r3(t), endSec = r3(t + s.durationSec);
  t = r3(endSec + (k === '11' ? 1.0 : s.gapAfter));
  segments.push({ ...s, startSec, endSec, sceneEndSec: t });
}
const timeline = { totalDurationSec: t, screenA, screenB, segments };
fs.writeFileSync(at('timeline_shorts.json'), JSON.stringify(timeline, null, 2));

const window = { SPOKEN: J('subs_spoken.json'), CHARTIMES: J('chartimes.json'), PAUSES: J('pauses.json') };
const ctx = vm.createContext({ window, console });
for (const f of ['subs_align.js', 'ep05_scene.js', 'ep05_shorts_scene.js']) vm.runInContext(fs.readFileSync(at(f), 'utf8'), ctx);
const scene = window.buildShorts(timeline, J('amplitude.json'));
console.log(`EP.05 Shorts ${t}s | screenA=${screenA.startSec}-${screenA.endSec} | screenB=${screenB.startSec}-${screenB.endSec}`);

// Extract 3s Group A audio + 3s Group B audio
const wavA = at('audio', 'SHORTS_A.wav'), wavB = at('audio', 'SHORTS_B.wav');
ff('-ss', '3.0', '-t', '3.0', '-i', at('media_drop', 'ab_a_motion.mp4'), '-vn', '-af', 'loudnorm=I=-18:TP=-2,afade=t=in:d=0.1,afade=t=out:st=2.7:d=0.3', '-ar', '48000', wavA);
ff('-ss', '2.0', '-t', '3.0', '-i', at('media_drop', 'ab_b_final.mp4'), '-vn', '-af', 'loudnorm=I=-18:TP=-2,afade=t=in:d=0.1,afade=t=out:st=2.7:d=0.3', '-ar', '48000', wavB);

const gains = { whoosh: 0.45, pop: 0.4, ding: 0.55, buzz: 0.4, success: 0.6 };
const sfx = [
  { path: wavA, startSec: screenA.startSec, gain: 1.0 },
  { path: wavB, startSec: screenB.startSec, gain: 1.0 },
  ...scene.sfx.map((x) => ({ path: at('sfx', `${x.name}.wav`), startSec: r3(x.t), gain: gains[x.name] })),
];
const vo = segments.map((s) => ({ path: s.wavPath, startSec: s.startSec, gain: 1.18 }));
const silent = at('ep05_shorts_silent.mp4');

if (!process.argv.includes('--mix-only')) {
  await renderHtmlToVideo({ rootDir: DIR, htmlFile: 'ep05_shorts.html', width: 1080, height: 1920, fps: 30, durationSec: t, outSilentMp4: silent });
}
for (const [name, events] of [['final', [...vo, ...sfx]], ['no-vo', sfx]]) {
  const mixed = at(`ep05_shorts_${name}_nobgm.mp4`);
  const outMp4 = path.join(OUT, `shorts-05-spin-cycle-${name}.mp4`);
  mixAudioAndMux({ silentMp4: silent, durationSec: t, events, outMp4: mixed });
  mixBgmWithDucking({ videoMp4: mixed, bgmFile: BGM, outMp4, tailSec: 1.2, fadeOutSec: 1.2, muteWindows: [[screenA.startSec, screenB.endSec]] });
  console.log(`DONE ${outMp4}`);
}
process.exit(0);
