import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import {
  renderHtmlToVideo,
  mixAudioAndMux,
} from '/Users/appgongyong/pureanvil/.agents/skills/pureanvil-video-producer/scripts/render_engine.mjs';

const workDir = '/Users/appgongyong/pureanvil/episodes/ep03-reddoor';
const audDir = path.join(workDir, 'audio');
const sfxDir = path.join(workDir, 'sfx');
const outVideosDir = '/Users/appgongyong/pureanvil/docs/assets/videos';
const stingerMp4 = path.join(outVideosDir, 'pureanvil-channel-stinger-ep03.mp4');

// 1. Render Cold Open (20.07s)
const coDur = 20.07;
const coSilent = path.join(workDir, 'ep03_co_silent.mp4');
console.log(`=== Rendering EP.03 Cold Open (${coDur}s @ 1920x1080 30fps) ===`);
await renderHtmlToVideo({
  rootDir: workDir,
  htmlFile: 'ep03_cold_open.html',
  width: 1920,
  height: 1080,
  fps: 30,
  durationSec: coDur,
  outSilentMp4: coSilent,
});

const coSfx = [
  { path: path.join(sfxDir, 'whoosh.wav'), startSec: 0.05, gain: 0.50 },
  { path: path.join(sfxDir, 'pop.wav'),    startSec: 4.50, gain: 0.38 },
  { path: path.join(sfxDir, 'pop.wav'),    startSec: 7.50, gain: 0.38 },
  { path: path.join(sfxDir, 'pop.wav'),    startSec: 10.50, gain: 0.38 },
  { path: path.join(sfxDir, 'ding.wav'),   startSec: 12.60, gain: 0.55 },
];
const coVo = [{ path: path.join(audDir, '01_cold_open.wav'), startSec: 0.20, gain: 1.18 }];
const coFinal = path.join(workDir, 'ep03_co_final.mp4');
const coNoVo  = path.join(workDir, 'ep03_co_no_vo.mp4');
mixAudioAndMux({ silentMp4: coSilent, durationSec: coDur, events: [...coVo, ...coSfx], outMp4: coFinal });
mixAudioAndMux({ silentMp4: coSilent, durationSec: coDur, events: coSfx, outMp4: coNoVo });

// 2. Render Main Body (212.71s)
const mainDur = 212.71;
const mainSilent = path.join(workDir, 'ep03_main_silent.mp4');
console.log(`=== Rendering EP.03 Main (${mainDur}s @ 1920x1080 30fps) ===`);
await renderHtmlToVideo({
  rootDir: workDir,
  htmlFile: 'ep03_main.html',
  width: 1920,
  height: 1080,
  fps: 30,
  durationSec: mainDur,
  outSilentMp4: mainSilent,
});

const mainSfx = [
  { path: path.join(sfxDir, 'whoosh.wav'),     startSec: 0.05,   gain: 0.50 },
  { path: path.join(sfxDir, 'ding.wav'),       startSec: 14.50,  gain: 0.55 },
  { path: path.join(sfxDir, 'whoosh.wav'),     startSec: 25.887, gain: 0.50 },
  { path: path.join(sfxDir, 'pop.wav'),        startSec: 56.80,  gain: 0.45 },
  { path: path.join(sfxDir, 'pop.wav'),        startSec: 60.00,  gain: 0.45 },
  { path: path.join(sfxDir, 'pop.wav'),        startSec: 63.20,  gain: 0.45 },
  { path: path.join(sfxDir, 'whoosh.wav'),     startSec: 76.325, gain: 0.50 },
  { path: path.join(sfxDir, 'pop.wav'),        startSec: 86.20,  gain: 0.45 },
  { path: path.join(sfxDir, 'pop.wav'),        startSec: 98.20,  gain: 0.45 },
  { path: path.join(sfxDir, 'ding.wav'),       startSec: 111.401, gain: 0.65 },
  { path: path.join(sfxDir, 'ab_a_flat.wav'),  startSec: 125.00, gain: 0.42 },
  { path: path.join(sfxDir, 'ding.wav'),       startSec: 140.901, gain: 0.65 },
  { path: path.join(sfxDir, 'ab_b_3layer.wav'),startSec: 147.00, gain: 0.52 },
  { path: path.join(sfxDir, 'ab_b_3layer.wav'),startSec: 159.50, gain: 0.55 },
  { path: path.join(sfxDir, 'success.wav'),    startSec: 169.042, gain: 0.65 },
  { path: path.join(sfxDir, 'ding.wav'),       startSec: 185.80, gain: 0.65 },
  { path: path.join(sfxDir, 'pop.wav'),        startSec: 201.00, gain: 0.50 },
];

const mainVo = [
  { path: path.join(audDir, '02_thesis_promise.wav'), startSec: 0.00,    gain: 1.18 },
  { path: path.join(audDir, '03_accept_style.wav'),   startSec: 25.887,  gain: 1.18 },
  { path: path.join(audDir, '04_accept_audio.wav'),   startSec: 49.005,  gain: 1.18 },
  { path: path.join(audDir, '05_critique_costs.wav'), startSec: 76.325,  gain: 1.18 },
  { path: path.join(audDir, '06_ab_group_a.wav'),     startSec: 111.401, gain: 1.18 },
  { path: path.join(audDir, '07_ab_group_b.wav'),     startSec: 140.901, gain: 1.18 },
  { path: path.join(audDir, '08_takeaways_cta.wav'),  startSec: 169.042, gain: 1.18 },
];

const mainFinal = path.join(workDir, 'ep03_main_final.mp4');
const mainNoVo  = path.join(workDir, 'ep03_main_no_vo.mp4');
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

console.log('=== Concatenating Full EP.03 Episode ===');
concatThree(coFinal, stingerMp4, mainFinal, path.join(outVideosDir, 'youtube-03-reddoor-full-final.mp4'));
concatThree(coNoVo,  stingerMp4, mainNoVo,  path.join(outVideosDir, 'youtube-03-reddoor-full-no-vo.mp4'));
console.log('DONE EP.03 Long-form!');
