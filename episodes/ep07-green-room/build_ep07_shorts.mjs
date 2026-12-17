// EP.07 GREEN ROOM 9:16 Shorts build -> docs/assets/videos/shorts-07-green-room-{final,no-vo}.mp4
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
const r3 = (x) => Number(x.toFixed(3));
const ff = (...a) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a]);
const tl = J('timeline.json');

const s10 = tl.segments.find((x) => x.id.startsWith('10_'));
const s11 = tl.segments.find((x) => x.id.startsWith('11_'));
const s12 = tl.segments.find((x) => x.id.startsWith('12_'));

const t10 = 0.2;
const t11 = r3(t10 + s10.durationSec + 0.35);
const scrStart = r3(t11 + s11.durationSec + 0.35);
const scrDur = 6.0;
const scrEnd = r3(scrStart + scrDur);
const t12 = r3(scrEnd + 0.25);
const totalSec = r3(t12 + s12.durationSec + 0.55);

const segments = [
  { ...s10, startSec: t10, endSec: r3(t10 + s10.durationSec), sceneEndSec: t11 },
  { ...s11, startSec: t11, endSec: r3(t11 + s11.durationSec), sceneEndSec: scrStart },
  { ...s12, startSec: t12, endSec: r3(t12 + s12.durationSec), sceneEndSec: totalSec },
];
const timeline = {
  totalDurationSec: totalSec,
  screening: { startSec: scrStart, durationSec: scrDur, endSec: scrEnd },
  segments,
};
fs.writeFileSync(at('timeline_shorts.json'), JSON.stringify(timeline, null, 2));

// 3s Group A chaotic audio + 3s Group B off-screen green-room explosion audio!
const shA = at('sh_a_3s.wav'), shB = at('sh_b_3s.wav');
ff('-ss', '2.0', '-t', '3.0', '-i', at('media_drop/ab_a_spectacle.mp4'), '-vn', '-af', 'loudnorm=I=-16:TP=-2,afade=t=in:d=0.1,afade=t=out:st=2.8:d=0.2', '-ar', '48000', shA);
ff('-ss', '5.8', '-t', '3.0', '-i', at('media_drop/ab_b_greenroom.mp4'), '-vn', '-af', 'loudnorm=I=-16:TP=-2,afade=t=in:d=0.1,afade=t=out:st=2.75:d=0.25', '-ar', '48000', shB);

const window = { SPOKEN: {}, CHARTIMES: J('chartimes.json'), PAUSES: J('pauses.json') };
const ctx = vm.createContext({ window, console });
for (const f of ['subs_align.js', 'ep07_shorts_scene.js']) vm.runInContext(fs.readFileSync(at(f), 'utf8'), ctx);
const scene = window.buildShorts(timeline, J('amp_shorts.json'));
console.log(`EP.07 Shorts: ${totalSec}s, subs=${scene.subs.length}, actors=${scene.actors.length}, scr=${scrStart}-${scrEnd}s`);

const gains = { whoosh: 0.45, pop: 0.4, ding: 0.55, buzz: 0.4, success: 0.6 };
const sfx = scene.sfx.map((x) => ({ path: at('sfx', `${x.name}.wav`), startSec: r3(x.t), gain: gains[x.name] || 0.45 }));
const scrAud = [
  { path: shA, startSec: scrStart, gain: 1.0 },
  { path: shB, startSec: r3(scrStart + 3.0), gain: 1.0 },
];
const vo = segments.map((s) => ({ path: s.wavPath, startSec: s.startSec, gain: 1.18 }));
const silent = at('ep07_shorts_silent.mp4');

if (!process.argv.includes('--mix-only')) {
  await renderHtmlToVideo({ rootDir: DIR, htmlFile: 'ep07_shorts.html', width: 1080, height: 1920, fps: 30, durationSec: totalSec, outSilentMp4: silent });
}
for (const [name, events] of [['final', [...vo, ...scrAud, ...sfx]], ['no-vo', [...scrAud, ...sfx]]]) {
  const mixed = at(`ep07_shorts_${name}_nobgm.mp4`);
  const outMp4 = path.join(OUT, `shorts-07-green-room-${name}.mp4`);
  mixAudioAndMux({ silentMp4: silent, durationSec: totalSec, events, outMp4: mixed });
  mixBgmWithDucking({ videoMp4: mixed, bgmFile: BGM, outMp4, tailSec: 1.0, fadeOutSec: 1.0, muteWindows: [[scrStart, scrEnd]] });
  console.log(`DONE ${outMp4}`);
}
process.exit(0);
