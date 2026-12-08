import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

function probeDuration(filePath) {
  const out = execFileSync('ffprobe', [
    '-v', 'error',
    '-show_entries', 'format=duration',
    '-of', 'default=noprint_wrappers=1:nokey=1',
    filePath,
  ], { encoding: 'utf8' }).trim();
  return Number(out);
}

/**
 * Extends video end card by `tailSec` so BGM blooms solo for 1-2 musical bars
 * after voiceover finishes, with stereo 48kHz seamless crossfade looping,
 * gentle dynamic leveling (`dynaudnorm`), 2.1kHz vocal-pocket EQ, and sidechain ducking.
 */
export function mixBgmWithDucking({
  videoMp4,
  bgmFile,
  outMp4,
  bgmStartSec = 1.75,
  bgmTrimEndSec = 3.2,
  bgmBaseVolume = 0.72,
  tailSec = 5.4,
  fadeOutSec = 1.8,
  muteWindows = [],
}) {
  const origDur = probeDuration(videoMp4);
  const totalDur = Number((origDur + tailSec).toFixed(3));
  const rawBgmDur = probeDuration(bgmFile);
  // Trim at 113.5s (1:53.5, right before the quiet ambient celesta breakdown) if track is >125s,
  // so every loop & the solo outro bar always lands on the rich full-band groove!
  const defaultGrooveEnd = rawBgmDur > 125 ? 113.5 : Math.max(bgmStartSec + 10, rawBgmDur - bgmTrimEndSec);
  const segEnd = Math.min(rawBgmDur - bgmTrimEndSec, defaultGrooveEnd);
  const segLen = segEnd - bgmStartSec;
  const xfade = 2.5;

  const loopsNeeded = Math.max(1, Math.ceil((totalDur + 4) / Math.max(5, segLen - xfade)));

  const filterParts = [];

  // 0. Clone final clean end-card frame for `tailSec` so solo BGM bar plays over end screen
  if (tailSec > 0) {
    filterParts.push(`[0:v:0]tpad=stop_mode=clone:stop_duration=${tailSec.toFixed(3)}[vout]`);
  }

  // 1. Pad voiceover + SFX with `tailSec` of silence so sidechain releases during the solo BGM bar
  filterParts.push(
    `[0:a:0]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,volume=1.08,apad=pad_dur=${tailSec.toFixed(3)},atrim=0:${totalDur.toFixed(3)},asetpts=PTS-STARTPTS,asplit=2[vo_main][vo_sc]`
  );

  // 2. Build seamless crossfaded stereo 48kHz BGM bed covering totalDur
  if (loopsNeeded === 1) {
    filterParts.push(
      `[1:a:0]atrim=start=${bgmStartSec}:end=${Math.min(rawBgmDur, bgmStartSec + totalDur + 1).toFixed(2)},asetpts=PTS-STARTPTS,aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo[bgm_raw]`
    );
  } else {
    const splitTags = Array.from({ length: loopsNeeded }, (_, i) => `[bsrc${i}]`).join('');
    filterParts.push(
      `[1:a:0]atrim=start=${bgmStartSec}:end=${segEnd.toFixed(2)},asetpts=PTS-STARTPTS,aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,asplit=${loopsNeeded}${splitTags}`
    );
    let prev = 'bsrc0';
    for (let i = 1; i < loopsNeeded; i++) {
      const nextOut = i === loopsNeeded - 1 ? 'bgm_raw' : `bxf${i}`;
      filterParts.push(`[${prev}][bsrc${i}]acrossfade=d=${xfade}:c1=tri:c2=tri[${nextOut}]`);
      prev = nextOut;
    }
  }

  // 3. Smooth level consistency (`dynaudnorm`), -3.5dB @ 2.1kHz vocal pocket, rich solo volume, fade in/out
  const fadeOutStart = Math.max(0, totalDur - fadeOutSec).toFixed(2);
  let muteExpr = '';
  if (muteWindows.length > 0) {
    const terms = muteWindows.map(([s, e]) => {
      const s0 = Math.max(0, s - 0.35).toFixed(3);
      const s1 = Number(s).toFixed(3);
      const e0 = Number(e).toFixed(3);
      const e1 = (Number(e) + 0.45).toFixed(3);
      return `if(between(t,${s0},${s1}),(${s1}-t)/0.35,if(between(t,${s1},${e0}),0,if(between(t,${e0},${e1}),(t-${e0})/0.45,1)))`;
    });
    muteExpr = `,volume='${terms.join('*')}':eval=frame`;
  }
  filterParts.push(
    `[bgm_raw]atrim=0:${totalDur.toFixed(3)},asetpts=PTS-STARTPTS,dynaudnorm=f=300:g=15:p=0.88:m=2.5,equalizer=f=2100:t=q:w=1.1:g=-3.5,volume=${bgmBaseVolume},afade=t=in:st=0:d=0.50,afade=t=out:st=${fadeOutStart}:d=${fadeOutSec}${muteExpr}[bgm_eq]`
  );

  // 4. Sidechain ducking: tucks BGM cleanly under voiceover, then blooms to full rich groove on the solo outro bar!
  filterParts.push(
    `[bgm_eq][vo_sc]sidechaincompress=threshold=0.024:ratio=3.6:attack=25:release=460:makeup=1[bgm_ducked]`
  );

  // 5. Final stereo sum + lookahead limiter
  filterParts.push(
    `[vo_main][bgm_ducked]amix=inputs=2:duration=first:dropout_transition=0:normalize=0,alimiter=limit=0.96[aout]`
  );

  fs.mkdirSync(path.dirname(outMp4), { recursive: true });
  const args = [
    '-y',
    '-i', videoMp4,
    '-i', bgmFile,
    '-filter_complex', filterParts.join(';'),
  ];

  if (tailSec > 0) {
    args.push(
      '-map', '[vout]',
      '-map', '[aout]',
      '-c:v', 'libx264',
      '-pix_fmt', 'yuv420p',
      '-crf', '17',
      '-preset', 'fast',
    );
  } else {
    args.push(
      '-map', '0:v:0',
      '-map', '[aout]',
      '-c:v', 'copy',
    );
  }

  args.push(
    '-c:a', 'aac',
    '-b:a', '256k',
    '-ar', '48000',
    '-ac', '2',
    '-movflags', '+faststart',
    outMp4,
  );

  execFileSync('ffmpeg', args, { stdio: 'pipe' });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [videoMp4, bgmFile, outMp4, bgmStartArg, volArg, tailArg, muteArg] = process.argv.slice(2);
  if (!videoMp4 || !bgmFile || !outMp4) {
    console.error('Usage: node mix_bgm.mjs <video-final.mp4> <bgm.m4a|mp3> <out-bgm.mp4> [bgmStartSec=1.75] [bgmVolume=0.72] [tailSec=5.4] [muteWindows=s1-e1,s2-e2]');
    process.exit(1);
  }
  const muteWindows = muteArg
    ? muteArg.split(',').map((p) => p.split('-').map(Number)).filter(([a, b]) => Number.isFinite(a) && Number.isFinite(b) && b > a)
    : [];
  mixBgmWithDucking({
    videoMp4: path.resolve(videoMp4),
    bgmFile: path.resolve(bgmFile),
    outMp4: path.resolve(outMp4),
    bgmStartSec: bgmStartArg !== undefined ? Number(bgmStartArg) : 1.75,
    bgmBaseVolume: volArg !== undefined ? Number(volArg) : 0.72,
    tailSec: tailArg !== undefined ? Number(tailArg) : 5.4,
    muteWindows,
  });
  console.log(`Mixed stereo 48kHz BGM (vol=${volArg ?? 0.72}, soloTail=+${tailArg ?? 5.4}s, muteWindows=${muteWindows.length}) -> ${path.resolve(outMp4)}`);
}
