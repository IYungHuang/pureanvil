// PureAnvil Hair & Beard Studio — Pre-render Gate + Smoke Shot + Long & Shorts Full Renderer
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { renderHtmlToVideo, mixAudioAndMux } from '../../.agents/skills/pureanvil-video-producer/scripts/render_engine.mjs';
import { mixBgmWithDucking } from '../../.agents/skills/pureanvil-video-producer/scripts/mix_bgm.mjs';

const DIR = import.meta.dirname;
const at = (...p) => path.join(DIR, ...p);
const VIDEOS = path.resolve(DIR, '../../docs/assets/videos');
const BGM = path.resolve(DIR, '../../docs/assets/audio/youtube-bgm.m4a');
const J = (f) => JSON.parse(fs.readFileSync(at(f), 'utf8'));
const ff = (...a) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a], { stdio: 'inherit' });

const tl = J('timeline_blocks.json');
const tlShorts = J('timeline_shorts.json');
const pauses = J('pauses_all.json');
const chartimes = J('chartimes_all.json');
const spoken = fs.existsSync(at('subs_spoken.json')) ? J('subs_spoken.json') : {};
const parts = tl.blocks.filter((b) => b.type === 'part');

function loadScene(part, amp) {
  const window = { PART: part, PAUSES: pauses, CHARTIMES: chartimes, SPOKEN: spoken };
  const ctx = vm.createContext({ window, console });
  for (const f of ['subs_align.js', 'hs_scene.js']) vm.runInContext(fs.readFileSync(at(f), 'utf8'), ctx);
  return (window.buildScene || ctx.buildScene)(tl, amp);
}

// === MANDATORY PRE-RENDER GATE ===
console.log('=== Running Hair Studio Pre-render Gate ===');
let totalMedia = 0, totalSeq = 0;
for (const p of parts) {
  const sc = loadScene(p, J(`amp_${p.name}.json`));
  totalMedia += sc.media.length;
  totalSeq += sc.media.filter((m) => !!m.seq).length;
  if (sc.slime !== false) throw new Error(`Gate FAIL: slime must be false in ${p.name}`);
  for (const m of sc.media) {
    if (Array.isArray(m.zoom)) throw new Error(`Gate FAIL: array zoom in ${p.name}`);
    if (m.seq) {
      if (!m.seq.includes('%04d') || !m.seqStart || m.seqStart < 1) throw new Error(`Gate FAIL: bad seq in ${p.name}: ${m.seq}`);
      const maxD = (m.seqCount - 1) / m.seqFps;
      if (m.d > maxD + 0.05) throw new Error(`Gate FAIL: seq overflow in ${p.name} (${m.d} > ${maxD})`);
    }
  }
  for (const sb of sc.subs || []) {
    if (!sb.html || typeof sb.html !== 'string' || sb.html.includes('undefined')) throw new Error(`Gate FAIL: bad sub in ${p.name}`);
  }
  for (let i = 0; i < p.segments.length - 1; i++) {
    const gap = p.segments[i + 1].startSec - p.segments[i].endSec;
    if (gap > 2.5) throw new Error(`Gate FAIL (Dead-Air): ${p.segments[i].id} -> ${p.segments[i + 1].id} gap=${gap.toFixed(2)}s`);
  }
}
console.log(`Pre-render Gate PASSED! (${totalMedia} media shots, ${totalSeq} dynamic seqs, ${(tl.fullVideoDur / 60).toFixed(2)} min total)`);

// === MANDATORY LIVE SMOKE SHOT (--smoke) ===
if (process.argv.includes('--smoke')) {
  const smokeDir = at('verify', 'smoke');
  fs.mkdirSync(smokeDir, { recursive: true });
  const p2 = parts.find((p) => p.name === 'part_02');
  const S2 = Object.fromEntries(p2.segments.map((s) => [s.id, s]));
  const shots = [
    { name: 'smoke_1_hook.jpg',     part: 'part_01', t: 20.0 },
    { name: 'smoke_2_3d_mag.jpg',   part: 'part_02', t: S2['seg_02_gate1_3d_fail'].startSec + 12.0 },
    { name: 'smoke_3_beard_svg.jpg',part: 'part_02', t: S2['seg_04_gate2_beard'].startSec + 6.5 },
    { name: 'smoke_4_gap_cmp.jpg',  part: 'part_02', t: S2['seg_05_gate2_hair_hell'].startSec + 8.0 },
    { name: 'smoke_5_star_pip.jpg', part: 'part_02', t: S2['seg_06_gate3_star'].startSec + 8.0 },
    { name: 'smoke_6_table.jpg',    part: 'part_02', t: S2['seg_09_takeaways'].startSec + 20.0 },
  ];
  for (const sh of shots) {
    const tmpMp4 = path.join(smokeDir, '_tmp.mp4');
    await renderHtmlToVideo({
      rootDir: DIR,
      htmlFile: `hs_stage.html?part=${sh.part}&offset=${sh.t.toFixed(3)}`,
      width: 1920, height: 1080, fps: 1, durationSec: 1,
      outSilentMp4: tmpMp4,
    });
    ff('-i', tmpMp4, '-frames:v', '1', '-q:v', '2', path.join(smokeDir, sh.name));
    fs.rmSync(tmpMp4);
  }
  console.log('SMOKE SHOTS READY IN verify/smoke/');
  process.exit(0);
}

// === FULL RENDER (Long + Shorts) ===
const gains = { whoosh: 0.42, pop: 0.40, ding: 0.52, buzz: 0.42, success: 0.58 };
const onlyShorts = process.argv.includes('--shorts-only');

if (!onlyShorts) {
  fs.mkdirSync(at('parts'), { recursive: true });
  for (const p of parts) {
    const finalOut = at('parts', `${p.name}_final.mp4`);
    const noVoOut = at('parts', `${p.name}_no_vo.mp4`);
    const silent = at('parts', `${p.name}_silent.mp4`);
    if (!fs.existsSync(finalOut) || !fs.existsSync(noVoOut)) {
      console.log(`\n=== Rendering ${p.name} (${p.dur}s) ===`);
      await renderHtmlToVideo({
        rootDir: DIR, htmlFile: `hs_stage.html?part=${p.name}`,
        width: 1920, height: 1080, fps: 30, durationSec: p.dur, outSilentMp4: silent,
      });
      const sc = loadScene(p, J(`amp_${p.name}.json`));
      const vo = p.segments.map((s) => ({ path: s.wavPath, startSec: s.startSec, gain: 1.18 }));
      const sfx = sc.sfx.map((x) => ({ path: at('sfx', `${x.name}.wav`), startSec: Number(x.t.toFixed(3)), gain: gains[x.name] || 0.45 }));
      mixAudioAndMux({ silentMp4: silent, durationSec: p.dur, events: [...vo, ...sfx], outMp4: finalOut });
      mixAudioAndMux({ silentMp4: silent, durationSec: p.dur, events: [...sfx], outMp4: noVoOut });
      if (fs.existsSync(silent)) fs.rmSync(silent);
    }
  }

  function assembleLong(tag, outMp4) {
    const files = tl.blocks.map((b) => (b.type === 'splice' ? b.file : at('parts', `${b.name}_${tag}.mp4`)));
    const ffArgs = [];
    files.forEach((f) => ffArgs.push('-i', f));
    const vNorm = files.map((_, i) => `[${i}:v]fps=30,scale=1920:1080:flags=lanczos,format=yuv420p,setsar=1[v${i}]`);
    const aNorm = files.map((_, i) => `[${i}:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo[a${i}]`);
    const pairs = files.map((_, i) => `[v${i}][a${i}]`).join('');
    const fc = [...vNorm, ...aNorm, `${pairs}concat=n=${files.length}:v=1:a=1[vout][aout]`].join(';');
    const rawOut = at(`_raw_long_${tag}.mp4`);
    ff(...ffArgs, '-filter_complex', fc, '-map', '[vout]', '-map', '[aout]',
      '-c:v', 'libx264', '-crf', '18', '-preset', 'fast', '-pix_fmt', 'yuv420p',
      '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', rawOut);
    if (tag === 'final') {
      mixBgmWithDucking({
        videoMp4: rawOut, bgmFile: BGM, outMp4, muteWindows: tl.muteWindows,
      });
    } else {
      fs.renameSync(rawOut, outMp4);
    }
    if (fs.existsSync(rawOut)) fs.rmSync(rawOut);
  }

  fs.mkdirSync(VIDEOS, { recursive: true });
  assembleLong('final', path.join(VIDEOS, 'youtube-gift05-hair-studio-final.mp4'));
  assembleLong('no_vo', path.join(VIDEOS, 'youtube-gift05-hair-studio-no-vo.mp4'));
  console.log('LONG VIDEO COMPLETE!');
}

// === SHORTS RENDER ===
console.log(`\n=== Rendering Shorts (${tlShorts.dur}s) ===`);
const shSilent = at('shorts_silent.mp4');
const shRawFinal = at('shorts_raw_final.mp4');
await renderHtmlToVideo({
  rootDir: DIR, htmlFile: 'hs_shorts.html',
  width: 1080, height: 1920, fps: 30, durationSec: tlShorts.dur, outSilentMp4: shSilent,
});
const shVo = tlShorts.segments.map((s) => ({ path: s.wavPath, startSec: s.startSec, gain: 1.2 }));
const shSfx = [
  { path: at('sfx', 'whoosh.wav'), startSec: 0.1, gain: 0.42 },
  { path: at('sfx', 'ding.wav'), startSec: tlShorts.segments[1].startSec, gain: 0.5 },
  { path: at('sfx', 'success.wav'), startSec: tlShorts.segments[2].startSec, gain: 0.55 },
  { path: at('sfx', 'ding.wav'), startSec: tlShorts.segments[3].startSec, gain: 0.5 },
];
mixAudioAndMux({ silentMp4: shSilent, durationSec: tlShorts.dur, events: [...shVo, ...shSfx], outMp4: shRawFinal });
mixAudioAndMux({ silentMp4: shSilent, durationSec: tlShorts.dur, events: [...shSfx], outMp4: path.join(VIDEOS, 'shorts-gift05-hair-studio-no-vo.mp4') });
mixBgmWithDucking({
  videoMp4: shRawFinal, bgmFile: BGM, outMp4: path.join(VIDEOS, 'shorts-gift05-hair-studio-final.mp4'),
  tailSec: 1.5,
});
if (fs.existsSync(shSilent)) fs.rmSync(shSilent);
if (fs.existsSync(shRawFinal)) fs.rmSync(shRawFinal);
console.log('SHORTS COMPLETE!');
