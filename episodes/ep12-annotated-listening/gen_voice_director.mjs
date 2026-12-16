import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const DIR = import.meta.dirname;
const segs = JSON.parse(fs.readFileSync(path.join(DIR, 'segments.json'), 'utf8'));
const rawDir = path.join(DIR, 'audio_raw');
fs.mkdirSync(rawDir, { recursive: true });

const BASE = 'Natural, witty Taiwanese tech YouTuber speaking Mandarin (zh-TW) clearly';
const STYLES = {
  '01_cold_open': `${BASE}, starting with relatable playful frustration then lighting up with genuine excitement and brisk hook energy`,
  '02_thesis_promise': `${BASE}, curious and engaging, crisp pacing with a warm reassuring promise at the end`,
  '03_accept_guardrail': `${BASE}, impressed and analytical, emphasizing key technical turns with sharp clarity`,
  '04_accept_sync': `${BASE}, enthusiastic and lucid, explaining clever engineering with conversational analogies`,
  '05_critique_limits': `${BASE}, candid, grounded, and respectful—honest peer-review tone with measured pacing`,
  '06_anvil_audit': `${BASE}, punchy and decisive scorecard cadence, clear emphasis on each green/yellow verdict`,
  '07_ab_group_a': `${BASE}, amused and incredulous while revealing hilarious AI hallucinations, energetic storytelling`,
  '08_ab_group_b': `${BASE}, crisp, confident, and triumphant as every check passes cleanly`,
  '09_takeaways_cta': `${BASE}, warm, practical, and empowering—clear step-by-step rhythm ending with a friendly inviting sign-off`,
  '10_shorts_hook': `${BASE}, super punchy fast YouTube Shorts hook energy, immediate grab`,
  '11_shorts_ab': `${BASE}, brisk high-contrast A/B reveal energy, sharp and lively`,
  '12_shorts_cta': `${BASE}, crisp upbeat closing takeaway and call to action`,
};

async function synth(s) {
  const out = path.join(rawDir, `${s.id}.wav`);
  if (fs.existsSync(out) && fs.statSync(out).size > 10000) {
    console.log(`[SKIP] ${s.id} (already exists)`);
    return;
  }
  const style = STYLES[s.id] || `${BASE}, brisk and engaging`;
  console.log(`[TTS] ${s.id}...`);
  await execFileAsync('gemini-api', [
    'tts', s.text,
    '--model', 'gemini-3.8-flash-tts',
    '--voice', 'Puck',
    '--language', 'zh-TW',
    '--style', style,
    '--out', out,
  ]);
  console.log(`[DONE] ${s.id}`);
}

// Run in batches of 4
for (let i = 0; i < segs.length; i += 4) {
  await Promise.all(segs.slice(i, i + 4).map(synth));
}
console.log('All 12 director-grade voiceovers generated!');
