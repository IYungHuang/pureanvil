#!/usr/bin/env node
// Render a PureAnvil 2.0 CRT demo page:
//   node render_crt_demo.mjs [voice.wav|-] [out.mp4] [page.html=stage-16x9.html] [durationSec=8]
// Pages whose name contains 9x16 render at 1080x1920.
import path from 'node:path';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { renderHtmlToVideo, mixAudioAndMux } from './render_engine.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../examples/crt-demo');
const voice = process.argv[2] && process.argv[2] !== '-' ? process.argv[2] : null;
const page = process.argv[4] || 'stage-16x9.html';
const vertical = page.includes('9x16');
const out = path.resolve(process.argv[3] || path.join(root, 'crt-demo.mp4'));
const duration = Number(process.argv[5] || 8);

if (voice) {
  execFileSync('node', [path.join(here, 'extract_amplitude.mjs'), voice, '30', path.join(root, 'amplitude.json')], { stdio: 'inherit' });
}
const silent = out.replace(/\.mp4$/, '.silent.mp4');
await renderHtmlToVideo({ rootDir: root, htmlFile: page, width: vertical ? 1080 : 1920, height: vertical ? 1920 : 1080, fps: 30, durationSec: duration, outSilentMp4: silent });
mixAudioAndMux({ silentMp4: silent, durationSec: duration, events: voice ? [{ path: path.resolve(voice), startSec: 0 }] : [], outMp4: out });
fs.rmSync(silent, { force: true });
console.log('Wrote', out);
