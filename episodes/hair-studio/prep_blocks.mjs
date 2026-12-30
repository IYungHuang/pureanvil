// Build block timelines & per-part amplitude JSONs for Hair & Beard Studio (Long + Shorts)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const DIR = import.meta.dirname;
const at = (...p) => path.join(DIR, ...p);
const rawLong = JSON.parse(fs.readFileSync(at('timeline.json'), 'utf8'));
const rawShort = JSON.parse(fs.readFileSync(at('shorts_work', 'timeline.json'), 'utf8'));
const longMap = Object.fromEntries(rawLong.segments.map((s) => [s.id, s]));
const shortMap = Object.fromEntries(rawShort.segments.map((s) => [s.id, s]));

function ffDur(file) {
  return Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' }).trim());
}

function buildPart(name, ids, map, { gap = 0.50, lead = 0.25, tail = 0.35, extraHold = 0, endscreenDur = 0 } = {}) {
  let cursor = lead;
  const segs = [];
  for (const id of ids) {
    const s = map[id];
    if (!s) throw new Error(`Missing segment ${id}`);
    const startSec = Number(cursor.toFixed(3));
    const endSec = Number((cursor + s.durationSec).toFixed(3));
    segs.push({ ...s, startSec, endSec });
    cursor = endSec + gap;
  }
  const voEnd = segs[segs.length - 1].endSec;
  const holdStart = voEnd + 0.30;
  const endscreenStart = holdStart + extraHold;
  const dur = Number((endscreenStart + endscreenDur + tail).toFixed(3));
  return { type: 'part', name, dur, voEnd, holdStart, endscreenStart, endscreenDur, segments: segs };
}

const fStinger = at('stinger.mp4');
const part01 = buildPart('part_01', ['seg_01_hook'], longMap, { lead: 0.25, gap: 0.45, tail: 0.30 });
const part02 = buildPart('part_02', [
  'seg_02_gate1_3d_fail', 'seg_03_gate1_dye', 'seg_04_gate2_beard',
  'seg_05_gate2_hair_hell', 'seg_06_gate3_star', 'seg_07_stylist_roast',
  'seg_08_honest_audit', 'seg_09_takeaways', 'seg_10_outro',
], longMap, { lead: 0.25, gap: 0.50, extraHold: 3.5, endscreenDur: 9.0, tail: 0.30 });

const blocks = [
  part01,
  { type: 'splice', name: 'stinger', file: fStinger, dur: Number(ffDur(fStinger).toFixed(3)), muteBgm: true },
  part02,
];

let acc = 0;
const muteWindows = [];
for (const b of blocks) {
  b.globalStart = Number(acc.toFixed(3));
  b.globalEnd = Number((acc + b.dur).toFixed(3));
  if (b.muteBgm) muteWindows.push([b.globalStart, b.globalEnd]);
  acc += b.dur;
}
const fullVideoDur = Number(acc.toFixed(3));
fs.writeFileSync(at('timeline_blocks.json'), JSON.stringify({ episode: 'gift05-hair-studio', fullVideoDur, muteWindows, blocks }, null, 2));

const shortsPart = buildPart('shorts', ['s01_hook', 's02_dye_beard', 's03_star_extract', 's04_card_loop'], shortMap, { lead: 0.15, gap: 0.22, tail: 0.35 });
fs.writeFileSync(at('timeline_shorts.json'), JSON.stringify(shortsPart, null, 2));

// Merge chartimes from long & shorts into one chartimes_all.json
const ctLong = JSON.parse(fs.readFileSync(at('chartimes.json'), 'utf8'));
const ctShort = JSON.parse(fs.readFileSync(at('shorts_work', 'chartimes.json'), 'utf8'));
fs.writeFileSync(at('chartimes_all.json'), JSON.stringify({ ...ctLong, ...ctShort }, null, 2));

const extractScript = path.resolve(DIR, '../../.agents/skills/pureanvil-video-producer/scripts/extract_amplitude.mjs');
function genAmp(part, ampOut) {
  const tmpWav = at(`_tmp_${part.name}.wav`);
  const inputs = [], filters = [];
  part.segments.forEach((s, i) => {
    inputs.push('-i', s.wavPath);
    const ms = Math.round(s.startSec * 1000);
    filters.push(`[${i}:a]aresample=24000,adelay=${ms}|${ms}[a${i}]`);
  });
  const mixInputs = part.segments.map((_, i) => `[a${i}]`).join('');
  filters.push(`${mixInputs}amix=inputs=${part.segments.length}:normalize=0,apad=whole_dur=${part.dur}[out]`);
  execFileSync('ffmpeg', ['-y', '-v', 'error', ...inputs, '-filter_complex', filters.join(';'), '-map', '[out]', '-t', String(part.dur), '-ar', '24000', '-ac', '1', tmpWav]);
  execFileSync('node', [extractScript, tmpWav, '30', ampOut]);
  fs.rmSync(tmpWav);
}

for (const p of [part01, part02]) genAmp(p, at(`amp_${p.name}.json`));
genAmp(shortsPart, at('amp_shorts.json'));
console.log(`Prepared Hair Studio! Long=${fullVideoDur}s (${(fullVideoDur / 60).toFixed(2)} min), Shorts=${shortsPart.dur}s, muteWindows=${JSON.stringify(muteWindows)}`);
