// EP.10 timeline: trims each voice clip (same filter as prep_voice_pack.mjs) and
// reserves silent-narration slots for the film screening windows, which
// prep_voice_pack.mjs cannot do (it needs a wav for every segment).
// Output timeline.json: segments[] = voice clips, screenings[] = screening windows.
// Usage: node episodes/ep10-one-more-hour/gen_timeline.mjs
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const DIR = import.meta.dirname;
const SCREEN_SEC = { SCREEN_S1: 10.1, SCREEN_S2: 10, SCREEN_S3A: 7, SCREEN_S3B: 7 };
const TRIM = 'silenceremove=start_periods=1:start_silence=0.05:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_silence=0.08:start_threshold=-45dB,areverse';
const r3 = (n) => Number(n.toFixed(3));

fs.mkdirSync(path.join(DIR, 'audio'), { recursive: true });
const segments = [], screenings = [];
let cursor = 0.2, longEndSec = 0;
for (const seg of JSON.parse(fs.readFileSync(path.join(DIR, 'segments.json'), 'utf8'))) {
  let durationSec, wavPath;
  if (seg.screening) {
    durationSec = SCREEN_SEC[seg.id];
    if (!durationSec) throw new Error(`No duration for ${seg.id}`);
  } else {
    wavPath = path.join(DIR, 'audio', `${seg.id}.wav`);
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', path.join(DIR, 'audio_raw', `${seg.id}.wav`), '-af', TRIM, wavPath]);
    durationSec = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wavPath], { encoding: 'utf8' }));
  }
  const endSec = cursor + durationSec;
  const sceneEndSec = endSec + (seg.gapAfter ?? (seg.screening ? 0 : 0.4));
  (seg.screening ? screenings : segments).push({ ...seg, ...(wavPath && { wavPath }), durationSec: r3(durationSec), startSec: r3(cursor), endSec: r3(endSec), sceneEndSec: r3(sceneEndSec) });
  cursor = sceneEndSec;
  if (seg.id === '22_cta') longEndSec = r3(cursor); // 23 is Shorts-only
}
fs.writeFileSync(path.join(DIR, 'timeline.json'), JSON.stringify({ longEndSec, totalDurationSec: r3(cursor + 0.35), segments, screenings }, null, 2));
console.log({ longEndSec, voice: segments.length, screenings: screenings.map((s) => `${s.id} ${s.startSec}-${s.endSec}`) });
