import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { renderHtmlToVideo, mixAudioAndMux } from './render_engine.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SKILL_DIR = path.resolve(__dirname, '..');

/**
 * Synthesize PureAnvil's signature Sonic Logo:
 * Descending laser air-slice -> Heavy forged steel Anvil Clang + sub-bass thump + spark shimmer!
 */
export function writeAnvilSonicLogoWav(outWav, durationSec = 2.05) {
  const sr = 24000;
  const n = Math.floor(sr * durationSec);
  const buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + n * 2, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sr, 24);
  buf.writeUInt32LE(sr * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(n * 2, 40);

  const strikeT = 0.38;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    let s = 0;

    // 1. Pre-strike descending beam whoosh (0.08 -> 0.38s)
    if (t >= 0.08 && t < strikeT) {
      const p = (t - 0.08) / (strikeT - 0.08);
      const env = Math.pow(p, 2.2);
      const freq = 1350 - 980 * p;
      const pseudoNoise = Math.sin(i * 12.9898) * 43758.5453 % 1;
      s += 0.22 * env * (0.65 * Math.sin(2 * Math.PI * freq * t) + 0.35 * pseudoNoise);
    }

    // 2. THE ANVIL STRIKE (t >= 0.38s): metallic forged steel partials + sub-bass impact + spark tail
    if (t >= strikeT) {
      const dt = t - strikeT;

      // Crisp hammer transient click (first 18ms)
      const click = Math.exp(-dt * 220) * Math.sin(2 * Math.PI * 2950 * dt) * 0.55;

      // Deep forge sub-bass thump (65Hz -> 42Hz)
      const subFreq = 42 + 28 * Math.exp(-dt * 18);
      const sub = Math.exp(-dt * 5.8) * Math.sin(2 * Math.PI * subFreq * dt) * 0.52;

      // True steel anvil inharmonic ring partials (gives that unmistakable clear blacksmith "CLANG!")
      const partials = [
        [784.0,  3.4, 0.34], // G5 fundamental ring
        [1174.7, 3.8, 0.28], // D6 fifth
        [1682.0, 4.8, 0.24], // metallic inharmonic overtone 1
        [2488.0, 6.2, 0.19], // bright anvil clang presence
        [3710.0, 8.5, 0.13], // high steel ping
        [5120.0, 13.0, 0.08],
      ];
      let ring = 0;
      for (const [f, decay, amp] of partials) {
        ring += amp * Math.exp(-dt * decay) * Math.sin(2 * Math.PI * f * dt);
      }

      // Subtle high-frequency spark crackle shimmer (0..0.35s post-strike)
      const noise = (Math.sin(i * 78.233) * 43758.5453) % 1;
      const shimmer = 0.09 * Math.exp(-dt * 11) * noise;

      s += click + sub + ring + shimmer;
    }

    // Smooth master fade-out over last 0.18s
    if (t > durationSec - 0.18) {
      s *= Math.max(0, (durationSec - t) / 0.18);
    }

    // Soft saturation for punchy fullness without harsh clipping
    const sat = Math.tanh(s * 1.25) * 0.92;
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, sat)) * 32767), 44 + i * 2);
  }

  fs.mkdirSync(path.dirname(outWav), { recursive: true });
  fs.writeFileSync(outWav, buf);
}

export async function renderChannelStinger({
  ep = 'EP.01',
  topic = 'LEST · 6502 ASM & GUARDRAIL BENCHMARK',
  durationSec = 2.05,
  outMp4,
}) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pa-stinger-'));
  const tpl = fs.readFileSync(path.join(SKILL_DIR, 'resources/stinger-template.html'), 'utf8');
  // Bake ep & topic defaults directly into temp copy so renderHtmlToVideo needs no query params
  const customized = tpl
    .replace("const ep = params.get('ep') || 'EP.01';", `const ep = ${JSON.stringify(ep)};`)
    .replace("const topic = params.get('topic') || 'LEST · 6502 ASM & GUARDRAIL BENCHMARK';", `const topic = ${JSON.stringify(topic)};`);
  fs.writeFileSync(path.join(tmpDir, 'stinger.html'), customized);

  const silentMp4 = path.join(tmpDir, 'stinger_silent.mp4');
  const sonicWav = path.join(tmpDir, 'anvil_stinger.wav');
  writeAnvilSonicLogoWav(sonicWav, durationSec);

  await renderHtmlToVideo({
    rootDir: tmpDir,
    htmlFile: 'stinger.html',
    width: 1920,
    height: 1080,
    fps: 30,
    durationSec,
    outSilentMp4: silentMp4,
  });

  fs.mkdirSync(path.dirname(outMp4), { recursive: true });
  mixAudioAndMux({
    silentMp4,
    durationSec,
    events: [{ path: sonicWav, startSec: 0, gain: 1.0 }],
    outMp4,
  });

  fs.rmSync(tmpDir, { recursive: true, force: true });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const getArg = (flag, def) => {
    const idx = args.indexOf(flag);
    return idx >= 0 && args[idx + 1] ? args[idx + 1] : def;
  };
  const ep = getArg('--ep', 'EP.01');
  const topic = getArg('--topic', 'LEST · 6502 ASM & GUARDRAIL BENCHMARK');
  const outMp4 = path.resolve(getArg('--out', './pureanvil-stinger.mp4'));
  await renderChannelStinger({ ep, topic, outMp4 });
  console.log(`Rendered PureAnvil Stinger (${ep}) -> ${outMp4}`);
}
