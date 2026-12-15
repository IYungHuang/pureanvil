// Build Experiment B (ab_b_final.mp4): 8s 1920x1080 30fps
// 2 static Korean indie stills -> 3% Ken Burns slow push-in + unified cool teal LUT
// + synthesized realistic 3 AM empty laundromat drum hum & rhythmic spin soundscape (zero music).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const DIR = import.meta.dirname;
const DROP = path.join(DIR, 'media_drop');
const GP = path.join(DIR, 'gp');
fs.mkdirSync(GP, { recursive: true });

// 1) Synthesize realistic 8.5s stereo 48kHz 3 AM laundromat soundscape (no music!)
// Components:
// - 60Hz + 120Hz fluorescent ballast subtle hum
// - Low-frequency motor drone (~48Hz + 96Hz)
// - Rhythmic washing machine drum spin cycle (~1.05 Hz tumbling whoosh, filtered pink-ish noise)
// - Subtle metallic drum rattle + occasional soft water slosh
const SR = 48000;
const DUR = 8.5;
const N = Math.floor(SR * DUR);
const L = new Float32Array(N);
const R = new Float32Array(N);

let b0L = 0, b1L = 0, b2L = 0, b0R = 0, b1R = 0, b2R = 0;
let seed = 1337;
const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return (seed / 0x100000000) * 2 - 1; };

for (let i = 0; i < N; i++) {
  const t = i / SR;
  const env = Math.min(1, t / 0.25) * Math.min(1, (DUR - t) / 0.35);

  // Pink-ish filtered noise for drum tumble & water swish
  const wL = rand(), wR = rand();
  b0L = 0.996 * b0L + wL * 0.045;
  b1L = 0.975 * b1L + wL * 0.095;
  b2L = 0.85 * b2L + wL * 0.14;
  b0R = 0.996 * b0R + wR * 0.045;
  b1R = 0.975 * b1R + wR * 0.095;
  b2R = 0.85 * b2R + wR * 0.14;

  // Drum rotation cycle: ~0.92 rev/sec (slow, hypnotic 3 AM rhythm)
  const spinPhase = 2 * Math.PI * 0.92 * t;
  const tumble = 0.55 + 0.45 * Math.sin(spinPhase);
  const tumbleR = 0.55 + 0.45 * Math.sin(spinPhase - 0.35);
  const thump = Math.pow(Math.max(0, Math.sin(spinPhase)), 6) * 0.18;

  // Low mechanical drum motor + fluorescent ballast hum
  const motor = 0.14 * Math.sin(2 * Math.PI * 52 * t)
    + 0.07 * Math.sin(2 * Math.PI * 104 * t + 0.4)
    + 0.03 * Math.sin(2 * Math.PI * 156 * t);
  const fluor = 0.018 * Math.sin(2 * Math.PI * 120 * t) + 0.008 * Math.sin(2 * Math.PI * 240 * t);

  // Combine into warm, deep, quiet 3 AM room tone
  const sL = (motor + fluor + (b0L * 1.4 + b1L * 0.65 + b2L * 0.12) * tumble + thump * b1L * 1.6) * 0.62 * env;
  const sR = (motor + fluor + (b0R * 1.4 + b1R * 0.65 + b2R * 0.12) * tumbleR + thump * b1R * 1.6) * 0.62 * env;

  L[i] = Math.max(-0.95, Math.min(0.95, sL));
  R[i] = Math.max(-0.95, Math.min(0.95, sR));
}

function writeWavStereo(filePath, left, right, sr) {
  const numSamples = left.length;
  const dataSize = numSamples * 4;
  const buf = Buffer.alloc(44 + dataSize);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(sr, 24);
  buf.writeUInt32LE(sr * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataSize, 40);
  let off = 44;
  for (let i = 0; i < numSamples; i++) {
    buf.writeInt16LE(Math.round(left[i] * 32767), off);
    buf.writeInt16LE(Math.round(right[i] * 32767), off + 2);
    off += 4;
  }
  fs.writeFileSync(filePath, buf);
}

const wavPath = path.join(DROP, 'ab_b_laundromat.wav');
writeWavStereo(wavPath, L, R, SR);

// 2) Render 8s video: 4s still1 (3% Ken Burns) + 4s still2 (3% Ken Burns) + unified retro cool teal LUT
const still1 = path.join(DROP, 'ab_b_still1.jpg');
const still2 = path.join(DROP, 'ab_b_still2.jpg');
const outMp4 = path.join(DROP, 'ab_b_final.mp4');

// Unified Korean indie cool retro LUT filter
const lut = 'colorbalance=rs=-0.05:gs=0.01:bs=0.07:rm=-0.04:gm=0.01:bm=0.05:rh=-0.02:gh=0.01:bh=0.03,eq=contrast=1.06:saturation=0.86:brightness=-0.02,vignette=PI/6';

// Scale to 2880x1620 first so zoompan 1.00 -> 1.03 is silky smooth with zero jitter
const filterComplex = [
  `[0:v]scale=2880:1620:force_original_aspect_ratio=increase,crop=2880:1620,zoompan=z='1+0.03*(on/120)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=120:s=1920x1080:fps=30,${lut}[v0]`,
  `[1:v]scale=2880:1620:force_original_aspect_ratio=increase,crop=2880:1620,zoompan=z='1+0.03*(on/120)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=120:s=1920x1080:fps=30,${lut}[v1]`,
  `[v0][v1]concat=n=2:v=1:a=0,format=yuv420p[vout]`,
].join(';');

execFileSync('ffmpeg', [
  '-y', '-v', 'error',
  '-loop', '1', '-t', '4', '-i', still1,
  '-loop', '1', '-t', '4', '-i', still2,
  '-i', wavPath,
  '-filter_complex', filterComplex,
  '-map', '[vout]', '-map', '2:a',
  '-t', '8',
  '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p',
  '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
  '-movflags', '+faststart',
  outMp4,
]);

// Extract 30fps frames for CRT stage (240 frames: b_0001.jpg .. b_0240.jpg)
execFileSync('ffmpeg', [
  '-y', '-v', 'error',
  '-i', outMp4,
  '-vf', 'fps=30',
  '-q:v', '3',
  path.join(GP, 'b_%04d.jpg'),
]);

console.log('Built Experiment B:', outMp4);
