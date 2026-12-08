import path from 'node:path';
import {
  renderHtmlToVideo,
  mixAudioAndMux,
} from '/Users/appgongyong/pureanvil/.agents/skills/pureanvil-video-producer/scripts/render_engine.mjs';

const workDir = '/Users/appgongyong/pureanvil/episodes/ep03-reddoor';
const audDir = path.join(workDir, 'audio');
const sfxDir = path.join(workDir, 'sfx');
const outVideosDir = '/Users/appgongyong/pureanvil/docs/assets/videos';

const DURATION = 43.15;
const silentMp4 = path.join(workDir, 'shorts_ep03_silent.mp4');

console.log(`=== Rendering EP.03 Shorts (${DURATION}s @ 1080x1920 30fps) ===`);
await renderHtmlToVideo({
  rootDir: workDir,
  htmlFile: 'shorts_ep03.html',
  width: 1080,
  height: 1920,
  fps: 30,
  durationSec: DURATION,
  outSilentMp4: silentMp4,
});

const sfxEvents = [
  { path: path.join(sfxDir, 'whoosh.wav'),       startSec: 0.05,  gain: 0.45 },
  { path: path.join(sfxDir, 'ding.wav'),         startSec: 8.95,  gain: 0.65 },
  { path: path.join(sfxDir, 'ab_a_native3s.wav'),startSec: 25.50, gain: 1.05 },
  { path: path.join(sfxDir, 'ab_b_native3s.wav'),startSec: 28.50, gain: 1.25 },
  { path: path.join(sfxDir, 'success.wav'),      startSec: 31.65, gain: 0.70 },
];

const voEvents = [
  { path: path.join(audDir, '09_shorts_hook.wav'), startSec: 0.12,   gain: 1.18 },
  { path: path.join(audDir, '10_shorts_ab.wav'),   startSec: 8.98,   gain: 1.18 },
  { path: path.join(audDir, '11_shorts_cta.wav'),  startSec: 31.80,  gain: 1.18 },
];

mixAudioAndMux({ silentMp4, durationSec: DURATION, events: [...voEvents, ...sfxEvents], outMp4: path.join(outVideosDir, 'shorts-03-reddoor-final.mp4') });
mixAudioAndMux({ silentMp4, durationSec: DURATION, events: sfxEvents, outMp4: path.join(outVideosDir, 'shorts-03-reddoor-no-vo.mp4') });
console.log('DONE EP.03 Shorts!');
