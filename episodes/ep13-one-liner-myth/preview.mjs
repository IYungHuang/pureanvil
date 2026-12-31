// Preview stills: node preview.mjs 5 50 100 ...  (absolute seconds) -> verify/pv_<t>.jpg
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { renderHtmlToVideo } from '../../.agents/skills/pureanvil-video-producer/scripts/render_engine.mjs';
const DIR = import.meta.dirname;
const tl = JSON.parse(fs.readFileSync(path.join(DIR, 'timeline.json'), 'utf8'));
const cut = tl.segments.find((s) => s.id.startsWith('02_')).startSec;
fs.mkdirSync(path.join(DIR, 'verify'), { recursive: true });
for (const a of process.argv.slice(2).map(Number)) {
  const part = a < cut ? 'co' : 'main';
  const off = part === 'co' ? a : a - cut;
  const out = path.join(DIR, 'verify', `pv_tmp.mp4`);
  await renderHtmlToVideo({ rootDir: DIR, htmlFile: `ep13_${part}.html?off=${off}`, width: 1920, height: 1080, fps: 30, durationSec: 0.1, outSilentMp4: out });
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', out, '-frames:v', '1', '-q:v', '3', path.join(DIR, 'verify', `pv_${String(a).padStart(3, '0')}.jpg`)]);
}
fs.rmSync(path.join(DIR, 'verify', 'pv_tmp.mp4'), { force: true });
process.exit(0);
