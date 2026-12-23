import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DIR = fileURLToPath(new URL('.', import.meta.url));
const rawDir = path.join(DIR, 'audio_raw');
const normDir = path.join(DIR, 'audio_norm');
fs.mkdirSync(rawDir, { recursive: true });
fs.mkdirSync(normDir, { recursive: true });

const segs = JSON.parse(fs.readFileSync(path.join(DIR, 'segments.json'), 'utf8'));
const API_KEY = process.env.GEMINI_API_KEY;
const URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent?key=' + API_KEY;

const BASE = 'Natural, witty Taiwanese tech YouTuber speaking Mandarin (zh-TW) clearly';
const STYLES = {
  '01_cold_open': BASE + ', starting with relatable playful self-deprecation then brisk hook curiosity',
  '02_thesis_promise': BASE + ', grounded, honest, conversational, crisp pacing',
  '03_accept_precompute': BASE + ', impressed and analytical, highlighting verified numbers cleanly',
  '04_accept_arch': BASE + ', enthusiastic and lucid, sharing a clever hidden engineering detail',
  '05_critique_limits': BASE + ', candid, balanced, respectful peer-review tone with measured pacing',
  '06_anvil_audit': BASE + ', punchy scorecard cadence with clear emphasis on yellow and green verdicts',
  '07_ab_group_a': BASE + ', amused and incredulous revealing real Group A failure numbers, lively storytelling',
  '08_ab_group_b': BASE + ', crisp, confident, and satisfied as every check passes cleanly',
  '09_takeaways_cta': BASE + ', warm, practical, inviting, ending on a friendly open question',
  '10_shorts_hook': BASE + ', super punchy fast YouTube Shorts hook energy, immediate grab',
  '11_shorts_ab': BASE + ', brisk high-contrast A/B reveal energy, sharp and lively',
  '12_shorts_cta': BASE + ', crisp upbeat closing takeaway and inviting question',
};

async function synthOne(s) {
  const rawWav = path.join(rawDir, s.id + '.wav');
  const normWav = path.join(normDir, s.id + '.wav');
  if (!fs.existsSync(rawWav) || fs.statSync(rawWav).size < 10000) {
    const prompt = 'Say in this style (' + (STYLES[s.id] || BASE) + '):\n' + s.text;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const res = await fetch(URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              responseModalities: ['AUDIO'],
              speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Puck' } } }
            }
          })
        });
        const j = await res.json();
        if (!res.ok) throw new Error('HTTP ' + res.status + ': ' + JSON.stringify(j).slice(0, 200));
        const b64 = j.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (!b64) throw new Error('No inlineData audio');
        fs.writeFileSync(rawWav, Buffer.from(b64, 'base64'));
        break;
      } catch (e) {
        if (attempt === 3) throw e;
        console.warn('[RETRY ' + attempt + '] ' + s.id + ': ' + e.message);
        await new Promise(r => setTimeout(r, 2000 * attempt));
      }
    }
  }
  // Normalize to 48kHz stereo PCM WAV with trim of trailing dead silence and loudnorm -16 LUFS
  execFileSync('ffmpeg', [
    '-y', '-v', 'error', '-i', rawWav,
    '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11',
    '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', normWav
  ]);
  const dur = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', normWav], { encoding: 'utf8' }).trim());
  console.log('[OK] ' + s.id + ' -> ' + dur.toFixed(2) + 's');
  return { ...s, wavPath: normWav, durationSec: Number(dur.toFixed(3)) };
}

// Run in batches of 4
const results = [];
for (let i = 0; i < segs.length; i += 4) {
  const batch = await Promise.all(segs.slice(i, i + 4).map(synthOne));
  results.push(...batch);
}

// Build timeline.json matching EP.12 schema
const r3 = (x) => Number(x.toFixed(3));
const tlSegs = [];
let tLong = 0.25;
let longEndSec = 0;
for (const s of results) {
  if (s.id.startsWith('10_') || s.id.startsWith('11_') || s.id.startsWith('12_')) {
    tlSegs.push({ ...s, startSec: 0, endSec: s.durationSec, sceneEndSec: r3(s.durationSec + s.gapAfter) });
  } else {
    const startSec = r3(tLong);
    const endSec = r3(startSec + s.durationSec);
    // Add 4.5s extra at end of 09_ for the 5.8s Official-Avatar Forge Subscribe Outro
    const extraTail = s.id.startsWith('09_') ? 4.8 : s.gapAfter;
    const sceneEndSec = r3(endSec + extraTail);
    tlSegs.push({ ...s, startSec, endSec, sceneEndSec });
    tLong = sceneEndSec;
    longEndSec = sceneEndSec;
  }
}

const timeline = { longEndSec: r3(longEndSec), segments: tlSegs };
fs.writeFileSync(path.join(DIR, 'timeline.json'), JSON.stringify(timeline, null, 2));

// Detect pauses per segment using ffmpeg silencedetect
const pauses = {};
for (const s of tlSegs) {
  let stderr = '';
  try {
    execFileSync('ffmpeg', ['-i', s.wavPath, '-af', 'silencedetect=n=-32dB:d=0.14', '-f', 'null', '-'], { stdio: ['ignore', 'ignore', 'pipe'], encoding: 'utf8' });
  } catch (e) {
    stderr = e.stderr || '';
  }
  // ffmpeg writes silencedetect to stderr even on exit 0; capture via spawnSync
  const { spawnSync } = await import('node:child_process');
  const sp = spawnSync('ffmpeg', ['-i', s.wavPath, '-af', 'silencedetect=n=-32dB:d=0.14', '-f', 'null', '-'], { encoding: 'utf8' });
  stderr = sp.stderr || '';
  const starts = [...stderr.matchAll(/silence_start:s*([d.]+)/g)].map(m => Number(m[1]));
  const ends = [...stderr.matchAll(/silence_end:s*([d.]+)/g)].map(m => Number(m[1]));
  const list = [];
  for (let i = 0; i < Math.min(starts.length, ends.length); i++) {
    list.push({ start: r3(starts[i]), end: r3(ends[i]), mid: r3((starts[i] + ends[i]) / 2), dur: r3(ends[i] - starts[i]) });
  }
  pauses[s.id] = list;
}
fs.writeFileSync(path.join(DIR, 'pauses.json'), JSON.stringify(pauses, null, 2));
fs.writeFileSync(path.join(DIR, 'chartimes.json'), JSON.stringify({}, null, 2));

// Build 30fps amplitude arrays for co, main, and shorts
function computeAmp(wavList, totalSec, fps = 30) {
  const nFrames = Math.ceil(totalSec * fps);
  const arr = new Array(nFrames).fill(0);
  for (const item of wavList) {
    const pcm = execFileSync('ffmpeg', ['-v', 'error', '-i', item.path, '-ac', '1', '-ar', '12000', '-f', 's16le', '-']);
    const samplesPerFrame = Math.floor(12000 / fps);
    const totalSamples = pcm.length / 2;
    const nSegFrames = Math.ceil(totalSamples / samplesPerFrame);
    for (let f = 0; f < nSegFrames; f++) {
      let sumSq = 0, cnt = 0;
      const start = f * samplesPerFrame;
      const end = Math.min(totalSamples, start + samplesPerFrame);
      for (let i = start; i < end; i++) {
        const v = pcm.readInt16LE(i * 2) / 32768;
        sumSq += v * v;
        cnt++;
      }
      const rms = cnt ? Math.sqrt(sumSq / cnt) : 0;
      const norm = Math.min(1, Number((rms * 4.5).toFixed(3)));
      const idx = Math.floor(item.startSec * fps) + f;
      if (idx >= 0 && idx < nFrames && norm > arr[idx]) arr[idx] = norm;
    }
  }
  return arr;
}

const cut = tlSegs.find(s => s.id.startsWith('02_')).startSec;
const coList = tlSegs.filter(s => s.id.startsWith('01_')).map(s => ({ path: s.wavPath, startSec: s.startSec }));
const mainList = tlSegs.filter(s => !s.id.startsWith('01_') && !s.id.startsWith('10_') && !s.id.startsWith('11_') && !s.id.startsWith('12_'))
  .map(s => ({ path: s.wavPath, startSec: r3(s.startSec - cut) }));

let ts = 0.2;
const shortsSegs = [];
for (const k of ['10_', '11_', '12_']) {
  const s = tlSegs.find(x => x.id.startsWith(k));
  const startSec = r3(ts);
  const endSec = r3(ts + s.durationSec);
  ts = r3(endSec + (k === '12_' ? 0.7 : s.gapAfter));
  shortsSegs.push({ ...s, startSec, endSec, sceneEndSec: ts });
}
const timelineShorts = { totalDurationSec: ts, segments: shortsSegs };
fs.writeFileSync(path.join(DIR, 'timeline_shorts.json'), JSON.stringify(timelineShorts, null, 2));

fs.writeFileSync(path.join(DIR, 'amp_co.json'), JSON.stringify(computeAmp(coList, cut)));
fs.writeFileSync(path.join(DIR, 'amp_main.json'), JSON.stringify(computeAmp(mainList, longEndSec - cut)));
fs.writeFileSync(path.join(DIR, 'amp_shorts.json'), JSON.stringify(computeAmp(shortsSegs.map(s => ({ path: s.wavPath, startSec: s.startSec })), ts)));

console.log('DONE! Long total:', longEndSec.toFixed(2) + 's (cut=' + cut.toFixed(2) + 's) | Shorts total:', ts.toFixed(2) + 's');
