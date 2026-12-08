import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import {
  renderHtmlToVideo,
  mixAudioAndMux,
} from '/Users/appgongyong/pureanvil/.agents/skills/pureanvil-video-producer/scripts/render_engine.mjs';

const workDir = '/Users/appgongyong/pureanvil/episodes/ep02-orikata';
const audDir = path.join(workDir, 'audio');
const sfxDir = path.join(workDir, 'sfx');
const outVideosDir = '/Users/appgongyong/pureanvil/docs/assets/videos';
const stingerMp4 = path.join(outVideosDir, 'pureanvil-channel-stinger-ep02.mp4');

// 1. Render Cold Open (23.98s)
const coDur = 23.98;
const coSilent = path.join(workDir, 'ep02_co_silent.mp4');
console.log(`=== Rendering EP.02 Cold Open (${coDur}s @ 1920x1080 30fps) ===`);
await renderHtmlToVideo({
  rootDir: workDir,
  htmlFile: 'ep02_cold_open.html',
  width: 1920,
  height: 1080,
  fps: 30,
  durationSec: coDur,
  outSilentMp4: coSilent,
});

const coSfx = [
  { path: path.join(sfxDir, 'whoosh.wav'), startSec: 0.05, gain: 0.45 },
  { path: path.join(sfxDir, 'pop.wav'),    startSec: 6.50, gain: 0.38 },
  { path: path.join(sfxDir, 'pop.wav'),    startSec: 10.00, gain: 0.38 },
  { path: path.join(sfxDir, 'pop.wav'),    startSec: 14.00, gain: 0.38 },
];
const coVo = [{ path: path.join(audDir, '01_cold_open.wav'), startSec: 0.20, gain: 1.18 }];
const coFinal = path.join(workDir, 'ep02_co_final.mp4');
const coNoVo  = path.join(workDir, 'ep02_co_no_vo.mp4');
mixAudioAndMux({ silentMp4: coSilent, durationSec: coDur, events: [...coVo, ...coSfx], outMp4: coFinal });
mixAudioAndMux({ silentMp4: coSilent, durationSec: coDur, events: coSfx, outMp4: coNoVo });

// 2. Render Main Body (234.28s)
const mainDur = 234.28;
const mainSilent = path.join(workDir, 'ep02_main_silent.mp4');
console.log(`=== Rendering EP.02 Main (${mainDur}s @ 1920x1080 30fps) ===`);
await renderHtmlToVideo({
  rootDir: workDir,
  htmlFile: 'ep02_main.html',
  width: 1920,
  height: 1080,
  fps: 30,
  durationSec: mainDur,
  outSilentMp4: mainSilent,
});

const mainSfx = [
  { path: path.join(sfxDir, 'whoosh.wav'),  startSec: 0.05,   gain: 0.45 },
  { path: path.join(sfxDir, 'whoosh.wav'),  startSec: 27.50,  gain: 0.45 },
  { path: path.join(sfxDir, 'whoosh.wav'),  startSec: 51.45,  gain: 0.45 },
  { path: path.join(sfxDir, 'pop.wav'),     startSec: 58.00,  gain: 0.40 },
  { path: path.join(sfxDir, 'pop.wav'),     startSec: 63.00,  gain: 0.40 },
  { path: path.join(sfxDir, 'pop.wav'),     startSec: 68.00,  gain: 0.40 },
  { path: path.join(sfxDir, 'whoosh.wav'),  startSec: 77.39,  gain: 0.45 },
  { path: path.join(sfxDir, 'pop.wav'),     startSec: 78.50,  gain: 0.40 },
  { path: path.join(sfxDir, 'pop.wav'),     startSec: 94.00,  gain: 0.40 },
  { path: path.join(sfxDir, 'pop.wav'),     startSec: 105.00, gain: 0.40 },
  { path: path.join(sfxDir, 'whoosh.wav'),  startSec: 116.32, gain: 0.45 },
  { path: path.join(sfxDir, 'buzz.wav'),    startSec: 141.50, gain: 0.65 },
  { path: path.join(sfxDir, 'whoosh.wav'),  startSec: 146.96, gain: 0.45 },
  { path: path.join(sfxDir, 'success.wav'), startSec: 166.00, gain: 0.65 },
  { path: path.join(sfxDir, 'success.wav'), startSec: 181.00, gain: 0.65 },
  { path: path.join(sfxDir, 'whoosh.wav'),  startSec: 184.97, gain: 0.45 },
  { path: path.join(sfxDir, 'pop.wav'),     startSec: 186.00, gain: 0.40 },
  { path: path.join(sfxDir, 'pop.wav'),     startSec: 191.50, gain: 0.40 },
  { path: path.join(sfxDir, 'pop.wav'),     startSec: 197.00, gain: 0.40 },
  { path: path.join(sfxDir, 'ding.wav'),    startSec: 205.50, gain: 0.65 },
];

const mainVo = [
  { path: path.join(audDir, '02_thesis_promise.wav'),  startSec: 0.000,   gain: 1.18 },
  { path: path.join(audDir, '03_accept_local.wav'),    startSec: 27.497,  gain: 1.18 },
  { path: path.join(audDir, '04_accept_fsm.wav'),      startSec: 51.449,  gain: 1.18 },
  { path: path.join(audDir, '05_critique_limits.wav'), startSec: 77.393,  gain: 1.18 },
  { path: path.join(audDir, '06_ab_group_a.wav'),      startSec: 116.316, gain: 1.18 },
  { path: path.join(audDir, '07_ab_group_b.wav'),      startSec: 146.958, gain: 1.18 },
  { path: path.join(audDir, '08_takeaways_cta.wav'),   startSec: 184.967, gain: 1.18 },
];

const mainFinal = path.join(workDir, 'ep02_main_final.mp4');
const mainNoVo  = path.join(workDir, 'ep02_main_no_vo.mp4');
mixAudioAndMux({ silentMp4: mainSilent, durationSec: mainDur, events: [...mainVo, ...mainSfx], outMp4: mainFinal });
mixAudioAndMux({ silentMp4: mainSilent, durationSec: mainDur, events: mainSfx, outMp4: mainNoVo });

// 3. Concat [Cold Open] + [Stinger] + [Main]
function concatThree(p1, p2, p3, outMp4) {
  const listTxt = path.join(workDir, `concat_${path.basename(outMp4)}.txt`);
  fs.writeFileSync(listTxt, `file '${p1}'\nfile '${p2}'\nfile '${p3}'\n`);
  execFileSync('ffmpeg', [
    '-y', '-f', 'concat', '-safe', '0', '-i', listTxt,
    '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '24000', '-ac', '1',
    '-movflags', '+faststart',
    outMp4,
  ], { stdio: 'pipe' });
}

console.log('=== Concatenating Full EP.02 Episode ===');
concatThree(coFinal, stingerMp4, mainFinal, path.join(outVideosDir, 'youtube-02-orikata-full-final.mp4'));
concatThree(coNoVo,  stingerMp4, mainNoVo,  path.join(outVideosDir, 'youtube-02-orikata-full-no-vo.mp4'));
console.log('DONE EP.02 Long-form!');
