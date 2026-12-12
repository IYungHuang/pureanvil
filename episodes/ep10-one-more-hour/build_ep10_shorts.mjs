// EP.10 9:16 Shorts build -> docs/assets/videos/shorts-10-one-more-hour-{final,no-vo}.mp4
//   node build_ep10_shorts.mjs              render + mix
//   node build_ep10_shorts.mjs --mix-only   reuse the rendered silent video
//   node build_ep10_shorts.mjs --plan       write timeline_shorts.json and print subtitles only
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { renderHtmlToVideo, mixAudioAndMux } from '../../.agents/skills/pureanvil-video-producer/scripts/render_engine.mjs';
import { mixBgmWithDucking } from '../../.agents/skills/pureanvil-video-producer/scripts/mix_bgm.mjs';

const DIR = import.meta.dirname, at = (...p) => path.join(DIR, ...p);
const OUT = path.resolve(DIR, '../../docs/assets/videos'), BGM = path.resolve(DIR, '../../docs/assets/audio/youtube-bgm.m4a');
const J = (f) => JSON.parse(fs.readFileSync(at(f), 'utf8')), r3 = (x) => Number(x.toFixed(3));
const tl = J('timeline.json');

const SCREEN = { filmSec: 7.4, durationSec: 5 }, SLAM_DUR = 1.4, S1_FILM_START = 3.5; // S1_opening.mp4 starts at film 3.5s
const segments = [];
let t = 0.2, screening, slamEndSec;
for (const k of ['01', 'SCREEN', '02', 'SLAM', '16', '17', '23']) {
  if (k === 'SCREEN') { screening = { ...SCREEN, startSec: r3(t), endSec: r3(t + SCREEN.durationSec) }; t = screening.endSec; continue; }
  if (k === 'SLAM') { t = slamEndSec = r3(t + SLAM_DUR); continue; }
  const s = tl.segments.find((x) => x.id.startsWith(k)), startSec = r3(t), endSec = r3(t + s.durationSec);
  t = r3(endSec + (k === '23' ? 1.0 : s.gapAfter));
  segments.push({ ...s, startSec, endSec, sceneEndSec: t });
}
const timeline = { totalDurationSec: t, slamEndSec, screening, segments };
fs.writeFileSync(at('timeline_shorts.json'), JSON.stringify(timeline, null, 2));

// evaluate the scene in Node for its SFX cues (same approach as check_scene.mjs)
const window = { SPOKEN: J('subs_spoken.json'), CHARTIMES: J('chartimes.json'), PAUSES: J('pauses.json') };
const ctx = vm.createContext({ window, console });
for (const f of ['subs_align.js', 'ep10_scene.js', 'ep10_shorts_scene.js']) vm.runInContext(fs.readFileSync(at(f), 'utf8'), ctx);
const scene = window.buildShorts(timeline, J('amplitude.json'));
console.log(`Shorts ${t}s, film window ${screening.startSec}-${screening.endSec}`);
if (process.argv.includes('--plan')) { scene.subs.forEach((s) => console.log(s.t.toFixed(2), s.d.toFixed(2), s.html)); process.exit(0); }

const film = at('audio', 'SHORTS_S1.wav');
execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', String(SCREEN.filmSec - S1_FILM_START), '-t', String(SCREEN.durationSec), '-i', at('media_drop', 'S1_opening.mp4'), '-vn',
  '-af', `afade=t=in:d=0.1,afade=t=out:st=${SCREEN.durationSec - 0.35}:d=0.35`, '-ar', '48000', film]);
const gains = { whoosh: 0.45, pop: 0.4, ding: 0.55, buzz: 0.4, success: 0.6 };
const sfx = [{ path: film, startSec: screening.startSec, gain: 1 }, ...scene.sfx.map((x) => ({ path: at('sfx', `${x.name}.wav`), startSec: r3(x.t), gain: gains[x.name] }))];
const vo = segments.map((s) => ({ path: s.wavPath, startSec: s.startSec, gain: 1.18 }));
const silent = at('ep10_shorts_silent.mp4');
if (!process.argv.includes('--mix-only')) await renderHtmlToVideo({ rootDir: DIR, htmlFile: 'ep10_shorts.html', width: 1080, height: 1920, fps: 30, durationSec: t, outSilentMp4: silent });
for (const [name, events] of [['final', [...vo, ...sfx]], ['no-vo', sfx]]) {
  const mixed = at(`ep10_shorts_${name}_nobgm.mp4`), outMp4 = path.join(OUT, `shorts-10-one-more-hour-${name}.mp4`);
  mixAudioAndMux({ silentMp4: silent, durationSec: t, events, outMp4: mixed });
  mixBgmWithDucking({ videoMp4: mixed, bgmFile: BGM, outMp4, tailSec: 1.2, fadeOutSec: 1.2, muteWindows: [[screening.startSec, screening.endSec]] });
  console.log(`DONE ${outMp4}`);
}
process.exit(0);
