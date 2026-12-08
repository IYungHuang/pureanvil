import fs from 'node:fs';
import path from 'node:path';

const outDir = '/Users/appgongyong/pureanvil/episodes/ep03-reddoor/sfx';
fs.mkdirSync(outDir, { recursive: true });

function writeWav(filePath, samples, sampleRate = 24000) {
  const numSamples = samples.length;
  const buf = Buffer.alloc(44 + numSamples * 2);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + numSamples * 2, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(numSamples * 2, 40);
  for (let i = 0; i < numSamples; i++) {
    const v = Math.max(-1, Math.min(1, samples[i]));
    buf.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  }
  fs.writeFileSync(filePath, buf);
}

const sr = 24000;
const dur = 5.0;
const n = Math.floor(sr * dur);

// 1. Group A: thin, generic single-track flat synth loop
const flatSamples = new Float32Array(n);
for (let i = 0; i < n; i++) {
  const t = i / sr;
  const env = Math.min(1, t / 0.15) * Math.min(1, (dur - t) / 0.25);
  const beat = Math.floor(t * 2) % 2 === 0 ? 220 : 261.63;
  const note = 0.28 * Math.sin(2 * Math.PI * beat * t) + 0.08 * Math.sin(2 * Math.PI * (beat * 2) * t);
  flatSamples[i] = note * env * 0.65;
}
writeWav(path.join(outDir, 'ab_a_flat.wav'), flatSamples, sr);

// 2. Group B: 3-Layer Soundscape (Deep Cello Drone + Tense Breath/Air + Rusty Door Hinge Creak & Latch Clank)
const richSamples = new Float32Array(n);
let noisePrev = 0;
let seed = 1337;
const rand = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 4294967296) * 2 - 1;
};

for (let i = 0; i < n; i++) {
  const t = i / sr;
  const masterEnv = Math.min(1, t / 0.2) * Math.min(1, (dur - t) / 0.35);

  // Layer 1: Deep Cello / Low Strings Drone (D2=73.42Hz + A2=110Hz + subtle bow vibrato)
  const vib = 1 + 0.004 * Math.sin(2 * Math.PI * 4.5 * t);
  const cello =
    0.34 * Math.sin(2 * Math.PI * 73.42 * vib * t) +
    0.18 * Math.sin(2 * Math.PI * 146.83 * vib * t) +
    0.14 * Math.sin(2 * Math.PI * 110.0 * t);

  // Layer 2: Tense Breath & Room Tone (filtered noise swells at t=0.8s and t=2.9s)
  const rawN = rand();
  noisePrev = 0.92 * noisePrev + 0.08 * rawN;
  const breath1 = Math.exp(-Math.pow((t - 1.1) / 0.45, 2));
  const breath2 = Math.exp(-Math.pow((t - 3.3) / 0.50, 2));
  const breath = (0.12 + 0.45 * (breath1 + breath2)) * noisePrev;

  // Layer 3: Heavy Rusty Door Hinge Creak (1.4s..3.8s) + Latch Clank (0.45s)
  let foley = 0;
  if (t >= 0.40 && t <= 0.65) {
    const dt = t - 0.40;
    foley += 0.55 * Math.exp(-dt * 28) * (Math.sin(2 * Math.PI * 420 * dt) + 0.6 * Math.sin(2 * Math.PI * 980 * dt));
  }
  if (t >= 1.35 && t <= 3.90) {
    const ct = t - 1.35;
    const creakEnv = Math.sin(Math.PI * (ct / 2.55));
    const stickSlip = 0.5 + 0.5 * Math.sin(2 * Math.PI * (18 + 7 * Math.sin(ct * 3.1)) * ct);
    const freq = 260 + 140 * Math.sin(ct * 2.2) + 45 * Math.sin(ct * 11);
    foley += 0.32 * creakEnv * stickSlip * (Math.sin(2 * Math.PI * freq * t) + 0.45 * Math.sin(2 * Math.PI * freq * 2.13 * t));
  }

  richSamples[i] = (cello + breath + foley) * masterEnv * 0.85;
}
writeWav(path.join(outDir, 'ab_b_3layer.wav'), richSamples, sr);
console.log('Generated ab_a_flat.wav & ab_b_3layer.wav in', outDir);
