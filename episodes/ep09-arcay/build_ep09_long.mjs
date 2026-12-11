import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { renderHtmlToVideo, mixAudioAndMux } from '/Users/appgongyong/pureanvil/.agents/skills/pureanvil-video-producer/scripts/render_engine.mjs';
import { mixBgmWithDucking } from '/Users/appgongyong/pureanvil/.agents/skills/pureanvil-video-producer/scripts/mix_bgm.mjs';
import { genPauses } from './gen_pauses.mjs';

const workDir = '/Users/appgongyong/pureanvil/episodes/ep09-arcay';
const sfxDir = path.join(workDir, 'sfx');
const outVideosDir = '/Users/appgongyong/pureanvil/docs/assets/videos';
const stingerMp4 = path.join(outVideosDir, 'pureanvil-channel-stinger-ep09.mp4');
const bgm = '/Users/appgongyong/pureanvil/docs/assets/audio/youtube-bgm.m4a';
const tl = JSON.parse(fs.readFileSync(path.join(workDir, 'timeline.json'), 'utf8'));
genPauses(workDir); // pauses.json: real pauses + syllable peaks for subtitle timing
const seg = Object.fromEntries(tl.segments.map((s) => [s.id.slice(0, 2), s]));

const PARTS = [
  { name: 'co', html: 'ep09_co.html', from: 0, to: seg['04'].startSec },
  { name: 'main', html: 'ep09_main.html', from: seg['04'].startSec, to: seg['22'].sceneEndSec },
];

// SFX in absolute episode seconds
const S = (k) => seg[k].startSec, E = (k) => seg[k].sceneEndSec;
const sfxAbs = [
  ['whoosh', 0.05], ['whoosh', 15.0], ['buzz', 28.4], ['ding', 29.2],
  ['pop', 9.2], ['pop', 16.0],
  ['whoosh', S('04')], ['whoosh', E('04')], ['pop', S('06') + 0.5], ['whoosh', E('06')], ['success', S('08') + 9.9],
  ['pop', S('09') + 0.5], ['buzz', S('10') + 0.05], ['whoosh', E('10')], ['buzz', S('12') + 2.6],
  ['buzz', S('13') + 0.05], ['pop', S('13') + 12.4], ['ding', S('14') + 5.1],
  ['whoosh', E('14')], ['whoosh', E('15')], ['buzz', S('16') + 11.1], ['whoosh', E('16')], ['success', S('17') + 9.9],
  ['whoosh', E('17')], ['pop', S('19') + 0.4], ['pop', S('19') + 9.8], ['ding', S('20') + 4], ['success', E('22') - 3.0],
];
const gains = { whoosh: 0.45, pop: 0.4, ding: 0.55, buzz: 0.4, success: 0.6 };

const outs = {};
for (const p of PARTS) {
  const dur = Number((p.to - p.from).toFixed(3));
  const silent = path.join(workDir, `ep09_${p.name}_silent.mp4`);
  if (!process.argv.includes('--mix-only')) {
    console.log(`=== Rendering EP.09 ${p.name} (${dur}s) ===`);
    await renderHtmlToVideo({ rootDir: workDir, htmlFile: p.html, width: 1920, height: 1080, fps: 30, durationSec: dur, outSilentMp4: silent });
  }
  const inPart = (t) => t >= p.from && t < p.to;
  const vo = tl.segments.filter((s) => s.id !== '23_shorts_outro' && inPart(s.startSec))
    .map((s) => ({ path: s.wavPath, startSec: Number((s.startSec - p.from).toFixed(3)), gain: 1.18 }));
  const sfx = sfxAbs.filter(([, t]) => inPart(t))
    .map(([n, t]) => ({ path: path.join(sfxDir, `${n}.wav`), startSec: Number((t - p.from).toFixed(3)), gain: gains[n] }));
  outs[p.name] = { final: path.join(workDir, `ep09_${p.name}_final.mp4`), noVo: path.join(workDir, `ep09_${p.name}_no_vo.mp4`) };
  mixAudioAndMux({ silentMp4: silent, durationSec: dur, events: [...vo, ...sfx], outMp4: outs[p.name].final });
  mixAudioAndMux({ silentMp4: silent, durationSec: dur, events: sfx, outMp4: outs[p.name].noVo });
}

function concat(files, outMp4) {
  const list = path.join(workDir, `concat_${path.basename(outMp4)}.txt`);
  fs.writeFileSync(list, files.map((f) => `file '${f}'`).join('\n') + '\n');
  execFileSync('ffmpeg', ['-y', '-f', 'concat', '-safe', '0', '-i', list, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
    '-ar', '24000', '-ac', '1', '-movflags', '+faststart', outMp4], { stdio: 'pipe' });
}

const fullNoBgm = path.join(workDir, 'ep09_full_nobgm.mp4');
const fullNoVoNoBgm = path.join(workDir, 'ep09_full_no_vo_nobgm.mp4');
concat([outs.co.final, stingerMp4, outs.main.final], fullNoBgm);
concat([outs.co.noVo, stingerMp4, outs.main.noVo], fullNoVoNoBgm);
mixBgmWithDucking({ videoMp4: fullNoBgm, bgmFile: bgm, outMp4: path.join(outVideosDir, 'youtube-09-arcay-full-final.mp4') });
mixBgmWithDucking({ videoMp4: fullNoVoNoBgm, bgmFile: bgm, outMp4: path.join(outVideosDir, 'youtube-09-arcay-full-no-vo.mp4') });
console.log('DONE EP.09 long-form');
