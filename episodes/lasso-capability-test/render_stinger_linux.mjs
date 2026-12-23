import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { renderHtmlToVideo, mixAudioAndMux } from './render_engine_linux.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SKILL_DIR = fileURLToPath(new URL('../../.agents/skills/pureanvil-video-producer', import.meta.url));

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


// ---------- PureAnvil 2.0 CRT Forge Strike stinger ----------
// Shared timeline: injected into stinger-crt-template.html so picture and SFX use identical numbers.
export const CRT_STINGER_T = {
  ON_END: 0.16, NOISE_END: 0.34, RUN_START: 0.22, RUN_END: 0.62, STEPS: [0.27, 0.41, 0.55],
  JUMP_END: 0.80, SMASH_FRAME_DT: 0.05, IMPACT: 1.00, OFF_START: 1.78, DUR: 2.05,
};

/**
 * 8-bit CRT sonic logo: CRT power-on thunk+whine -> static burst -> chiptune footsteps ->
 * square-wave jump -> ANVIL CLANG (same steel partials as classic, bit-crushed layer on top)
 * -> 3-note forge arpeggio -> CRT power-off zap.
 */
export function writeCrtStingerWav(outWav, T = CRT_STINGER_T) {
  const sr = 24000;
  const n = Math.floor(sr * T.DUR);
  const buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVE', 8); buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(sr, 24);
  buf.writeUInt32LE(sr * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36);
  buf.writeUInt32LE(n * 2, 40);

  const sq = (ph) => (ph % 1 < 0.5 ? 1 : -1);
  const hashN = (i) => { let h = Math.imul(i ^ 0x9e3779b9, 2654435761); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; return ((h >>> 0) / 4294967295) * 2 - 1; };
  const crunchNoise = (i, hold) => hashN(Math.floor(i / hold));   // sample-and-hold = 8-bit NES noise
  const crush = (v, bits) => Math.round(v * (1 << (bits - 1))) / (1 << (bits - 1));
  const smashStart = T.IMPACT - 4 * T.SMASH_FRAME_DT;
  const ARP = [[T.IMPACT + 0.10, 1046.5], [T.IMPACT + 0.16, 1318.5], [T.IMPACT + 0.22, 1568.0]];
  let jumpPh = 0;

  for (let i = 0; i < n; i++) {
    const t = i / sr;
    let s = 0;

    // 1. CRT power-on: degauss thunk + faint flyback whine
    if (t < 0.25) {
      s += 0.45 * Math.exp(-t * 28) * Math.sin(2 * Math.PI * (55 + 40 * Math.exp(-t * 30)) * t);
      s += 0.05 * Math.exp(-t * 9) * Math.sin(2 * Math.PI * 7800 * t);
    }
    // 2. Static burst (matches noise picture window)
    if (t >= T.ON_END * 0.6 && t < T.NOISE_END + 0.04) {
      const p = (t - T.ON_END * 0.6) / (T.NOISE_END + 0.04 - T.ON_END * 0.6);
      s += 0.22 * (1 - p) * crunchNoise(i, 2);
    }
    // 3. Chiptune footsteps
    for (const st of T.STEPS) {
      const dt = t - st;
      if (dt >= 0 && dt < 0.05) s += 0.16 * Math.exp(-dt * 70) * (sq(dt * 150) * 0.6 + crunchNoise(i, 6) * 0.4);
    }
    // 4. Square-wave jump sweep (RUN_END -> smashStart)
    if (t >= T.RUN_END && t < smashStart) {
      const p = (t - T.RUN_END) / (smashStart - T.RUN_END);
      jumpPh += (300 + 700 * p) / sr;
      s += 0.13 * (1 - p * 0.6) * sq(jumpPh);
    }
    // 5. Hammer wind-up whoosh into impact
    if (t >= smashStart && t < T.IMPACT) {
      const p = (t - smashStart) / (T.IMPACT - smashStart);
      s += 0.12 * p * p * crunchNoise(i, 1 + Math.floor((1 - p) * 6));
    }
    // 6. THE ANVIL STRIKE
    if (t >= T.IMPACT) {
      const dt = t - T.IMPACT;
      const click = Math.exp(-dt * 220) * Math.sin(2 * Math.PI * 2950 * dt) * 0.5;
      const sub = Math.exp(-dt * 5.8) * Math.sin(2 * Math.PI * (42 + 28 * Math.exp(-dt * 18)) * dt) * 0.5;
      let ring = 0;
      for (const [f, decay, amp] of [[784.0, 3.4, 0.30], [1174.7, 3.8, 0.24], [1682.0, 4.8, 0.2], [2488.0, 6.2, 0.16], [3710.0, 8.5, 0.11]]) {
        ring += amp * Math.exp(-dt * decay) * Math.sin(2 * Math.PI * f * dt);
      }
      const bitLayer = crush(Math.exp(-dt * 9) * (0.5 * sq(dt * 784) + 0.5 * crunchNoise(i, 3)), 4) * 0.16;
      const sparks = 0.08 * Math.exp(-dt * 10) * crunchNoise(i, 1);
      s += click + sub + ring + bitLayer + sparks;
    }
    // 7. Forge arpeggio (title slam flourish)
    for (const [at, f] of ARP) {
      const dt = t - at;
      if (dt >= 0 && dt < 0.12) s += 0.09 * Math.exp(-dt * 14) * sq(dt * f) * (dt < 0.004 ? dt / 0.004 : 1);
    }
    // 8. CRT power-off zap + final pop
    if (t >= T.OFF_START) {
      const dt = t - T.OFF_START;
      const f = 1400 * Math.exp(-dt * 14) + 60;
      s += 0.2 * Math.exp(-dt * 7) * Math.sin(2 * Math.PI * f * dt);
      const pop = t - (T.DUR - 0.07);
      if (pop >= 0) s += 0.25 * Math.exp(-pop * 120) * Math.sin(2 * Math.PI * 90 * pop);
    }
    if (t > T.DUR - 0.03) s *= Math.max(0, (T.DUR - t) / 0.03);
    const sat = Math.tanh(s * 1.2) * 0.92;
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, sat)) * 32767), 44 + i * 2);
  }
  fs.mkdirSync(path.dirname(outWav), { recursive: true });
  fs.writeFileSync(outWav, buf);
}

/** Pick stinger style: 'classic' | 'crt' | 'auto' (odd EP -> crt, even EP -> classic) */
export function resolveStingerStyle(style, ep) {
  if (style === 'classic' || style === 'crt') return style;
  const num = parseInt(String(ep).replace(/\D/g, ''), 10) || 1;
  return num % 2 === 1 ? 'crt' : 'classic';
}

export async function renderChannelStinger({
  ep = 'EP.01',
  topic = 'LEST · 6502 ASM & GUARDRAIL BENCHMARK',
  durationSec = 2.05,
  style = 'classic',
  outMp4,
}) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pa-stinger-'));
  const useCrt = resolveStingerStyle(style, ep) === 'crt';
  if (useCrt) durationSec = CRT_STINGER_T.DUR;
  let tpl = fs.readFileSync(path.join(SKILL_DIR, useCrt ? 'resources/stinger-crt-template.html' : 'resources/stinger-template.html'), 'utf8');
  if (useCrt) tpl = tpl.replace(/const T = window\.STINGER_T = \{[\s\S]*?\};/, `const T = window.STINGER_T = ${JSON.stringify(CRT_STINGER_T)};`);
  // Bake ep & topic defaults directly into temp copy so renderHtmlToVideo needs no query params
  const customized = tpl
    .replace("const ep = params.get('ep') || 'EP.01';", `const ep = ${JSON.stringify(ep)};`)
    .replace("const topic = params.get('topic') || 'LEST · 6502 ASM & GUARDRAIL BENCHMARK';", `const topic = ${JSON.stringify(topic)};`);
  fs.writeFileSync(path.join(tmpDir, 'stinger.html'), customized);

  const silentMp4 = path.join(tmpDir, 'stinger_silent.mp4');
  const sonicWav = path.join(tmpDir, 'anvil_stinger.wav');
  if (useCrt) writeCrtStingerWav(sonicWav);
  else writeAnvilSonicLogoWav(sonicWav, durationSec);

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
  const style = getArg('--style', 'classic');
  await renderChannelStinger({ ep, topic, style, outMp4 });
  console.log(`Rendered PureAnvil Stinger (${ep}, ${resolveStingerStyle(style, ep)}) -> ${outMp4}`);
}
