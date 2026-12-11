// EP.09 Arcay — 9:16 Shorts build.
// Re-times voice segments 01+02 (hook), 16/17/18 (A/B) and 23 (Shorts outro)
// into timeline_shorts.json, renders ep09_shorts.html at 1080x1920, then mixes
// final (VO + SFX + BGM) and no-vo (SFX + BGM) into docs/assets/videos/.
import fs from 'node:fs';
import path from 'node:path';
import { renderHtmlToVideo, mixAudioAndMux } from '/Users/appgongyong/pureanvil/.agents/skills/pureanvil-video-producer/scripts/render_engine.mjs';
import { mixBgmWithDucking } from '/Users/appgongyong/pureanvil/.agents/skills/pureanvil-video-producer/scripts/mix_bgm.mjs';
import { genPauses } from './gen_pauses.mjs';

const workDir = '/Users/appgongyong/pureanvil/episodes/ep09-arcay';
const sfxDir = path.join(workDir, 'sfx');
const outVideosDir = '/Users/appgongyong/pureanvil/docs/assets/videos';
const bgm = '/Users/appgongyong/pureanvil/docs/assets/audio/youtube-bgm.m4a';
const tl = JSON.parse(fs.readFileSync(path.join(workDir, 'timeline.json'), 'utf8'));
genPauses(workDir); // pauses.json: real pauses + syllable peaks for subtitle timing
const byKey = Object.fromEntries(tl.segments.map((s) => [s.id.slice(0, 2), s]));

const SLAM_DUR = 1.4; // wordless "LIVE // A/B TEST" card between hook and A/B
const OUTRO_TAIL = 1.0;
const ORDER = ['01', '02', 'SLAM', '16', '17', '18', '23'];

let t = 0.2, slamEndSec = 0;
const segments = [];
for (const k of ORDER) {
  if (k === 'SLAM') { t += SLAM_DUR; slamEndSec = Number(t.toFixed(3)); continue; }
  const s = byKey[k];
  const gap = k === '23' ? OUTRO_TAIL : s.gapAfter;
  if (k === '23') t += 0.2;
  const startSec = Number(t.toFixed(3));
  const endSec = Number((t + s.durationSec).toFixed(3));
  const sceneEndSec = Number((endSec + gap).toFixed(3));
  segments.push({ ...s, startSec, endSec, sceneEndSec });
  t = sceneEndSec;
}
const totalDurationSec = Number(t.toFixed(3));
fs.writeFileSync(path.join(workDir, 'timeline_shorts.json'),
  JSON.stringify({ ...tl, totalDurationSec, slamEndSec, segments }, null, 2));
console.log(`Shorts timeline: ${totalDurationSec}s`);

const S = Object.fromEntries(segments.map((s) => [s.id.slice(0, 2), s.startSec]));
const E = Object.fromEntries(segments.map((s) => [s.id.slice(0, 2), s.sceneEndSec]));
const SLAM = E['02'];
const sfx = [
  ['whoosh', 0.05], ['pop', 9.2], ['whoosh', 15.0], ['pop', 16.0], ['buzz', 23.4], ['ding', 24.2],
  ['buzz', SLAM + 0.02], ['whoosh', slamEndSec],
  ['buzz', S['16'] + 11.1], ['whoosh', E['16']], ['success', S['17'] + 9.9], ['whoosh', E['17']],
  ['pop', S['18'] + 6], ['whoosh', E['18']], ['success', totalDurationSec - 1.6],
].map(([n, at]) => ({ path: path.join(sfxDir, `${n}.wav`), startSec: Number(at.toFixed(3)),
  gain: { whoosh: 0.45, pop: 0.4, ding: 0.55, buzz: 0.4, success: 0.6 }[n] }));
const vo = segments.map((s) => ({ path: s.wavPath, startSec: s.startSec, gain: 1.18 }));

const silent = path.join(workDir, 'ep09_shorts_silent.mp4');
const finalNoBgm = path.join(workDir, 'ep09_shorts_final_nobgm.mp4');
const noVoNoBgm = path.join(workDir, 'ep09_shorts_no_vo_nobgm.mp4');
if (!process.argv.includes('--mix-only')) {
  await renderHtmlToVideo({ rootDir: workDir, htmlFile: 'ep09_shorts.html', width: 1080, height: 1920, fps: 30,
    durationSec: totalDurationSec, outSilentMp4: silent });
}
mixAudioAndMux({ silentMp4: silent, durationSec: totalDurationSec, events: [...vo, ...sfx], outMp4: finalNoBgm });
mixAudioAndMux({ silentMp4: silent, durationSec: totalDurationSec, events: sfx, outMp4: noVoNoBgm });
const bgmOpts = { bgmFile: bgm, tailSec: 1.2, fadeOutSec: 1.2 };
mixBgmWithDucking({ videoMp4: finalNoBgm, outMp4: path.join(outVideosDir, 'shorts-09-arcay-final.mp4'), ...bgmOpts });
mixBgmWithDucking({ videoMp4: noVoNoBgm, outMp4: path.join(outVideosDir, 'shorts-09-arcay-no-vo.mp4'), ...bgmOpts });
console.log('DONE EP.09 shorts');
