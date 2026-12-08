import path from 'node:path';
import {
  renderHtmlToVideo,
  mixAudioAndMux,
} from '/Users/appgongyong/pureanvil/.agents/skills/pureanvil-video-producer/scripts/render_engine.mjs';

const workDir = '/Users/appgongyong/pureanvil/episodes/ep02-orikata';
const audDir = path.join(workDir, 'audio');
const sfxDir = path.join(workDir, 'sfx');
const outVideosDir = '/Users/appgongyong/pureanvil/docs/assets/videos';

const DURATION = 37.60;
const silentMp4 = path.join(workDir, 'shorts_ep02_silent.mp4');

console.log(`=== Rendering EP.02 Shorts (${DURATION}s @ 1080x1920 30fps) ===`);
await renderHtmlToVideo({
  rootDir: workDir,
  htmlFile: 'shorts_ep02.html',
  width: 1080,
  height: 1920,
  fps: 30,
  durationSec: DURATION,
  outSilentMp4: silentMp4,
});

const sfxEvents = [
  { path: path.join(sfxDir, 'whoosh.wav'),  startSec: 0.05,  gain: 0.45 },
  { path: path.join(sfxDir, 'ding.wav'),    startSec: 10.60, gain: 0.60 },
  { path: path.join(sfxDir, 'buzz.wav'),    startSec: 15.27, gain: 0.65 },
  { path: path.join(sfxDir, 'success.wav'), startSec: 23.07, gain: 0.70 },
  { path: path.join(sfxDir, 'whoosh.wav'),  startSec: 26.40, gain: 0.45 },
];

const voEvents = [
  { path: path.join(audDir, '09_shorts_hook.wav'), startSec: 0.12,  gain: 1.18 },
  { path: path.join(audDir, '10_shorts_ab.wav'),   startSec: 10.67, gain: 1.18 },
  { path: path.join(audDir, '11_shorts_cta.wav'),  startSec: 26.41, gain: 1.18 },
];

mixAudioAndMux({ silentMp4, durationSec: DURATION, events: [...voEvents, ...sfxEvents], outMp4: path.join(outVideosDir, 'shorts-02-orikata-final.mp4') });
mixAudioAndMux({ silentMp4, durationSec: DURATION, events: sfxEvents, outMp4: path.join(outVideosDir, 'shorts-02-orikata-no-vo.mp4') });
console.log('DONE EP.02 Shorts!');
