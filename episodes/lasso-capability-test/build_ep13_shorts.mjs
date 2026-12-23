import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { renderHtmlToVideo, mixAudioAndMux } from './render_engine_linux.mjs';
import { mixBgmWithDucking } from '../../.agents/skills/pureanvil-video-producer/scripts/mix_bgm.mjs';
import { fileURLToPath } from 'node:url';

const DIR = fileURLToPath(new URL('.', import.meta.url));
const OUT = fileURLToPath(new URL('./output', import.meta.url));
const BGM = fileURLToPath(new URL('./ep13_bgm.m4a', import.meta.url));
const J = (f) => JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
const r3 = (x) => Number(x.toFixed(3));

const tl = J('timeline_shorts.json');
const window = { SPOKEN: {}, CHARTIMES: J('chartimes.json'), PAUSES: J('pauses.json') };
const ctx = vm.createContext({ window, console });
for (const f of ['subs_align.js', 'ep13_shorts_scene.js']) vm.runInContext(fs.readFileSync(path.join(DIR, f), 'utf8'), ctx);
const scene = window.buildShorts(tl, J('amp_shorts.json'));
console.log('EP.13 Shorts:', tl.totalDurationSec + 's, subs=' + scene.subs.length);

const silent = path.join(DIR, 'ep13_shorts_silent.mp4');
await renderHtmlToVideo({ rootDir: DIR, htmlFile: 'ep13_shorts.html', width: 1080, height: 1920, fps: 30, durationSec: tl.totalDurationSec, outSilentMp4: silent });

const gains = { whoosh: 0.45, pop: 0.4, ding: 0.55, buzz: 0.4, success: 0.6 };
const vo = tl.segments.map((s) => ({ path: path.resolve(DIR, s.wavPath), startSec: r3(s.startSec), gain: 1.18 }));
const sfx = scene.sfx.map((x) => ({ path: path.join(DIR, 'sfx', x.name + '.wav'), startSec: r3(x.t), gain: gains[x.name] || 0.45 }));

const nobgm = path.join(DIR, 'ep13_shorts_nobgm.mp4');
mixAudioAndMux({ silentMp4: silent, durationSec: tl.totalDurationSec, events: [...vo, ...sfx], outMp4: nobgm });
const finalMp4 = path.join(OUT, 'shorts-13-lasso-final.mp4');
mixBgmWithDucking({ videoMp4: nobgm, bgmFile: BGM, outMp4: finalMp4, muteWindows: [] });
console.log('SHORTS DONE:', finalMp4);
process.exit(0);
