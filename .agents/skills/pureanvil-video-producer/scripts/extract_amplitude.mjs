#!/usr/bin/env node
/**
 * extract_amplitude.mjs
 * Extracts normalized per-frame RMS audio amplitude (0.0 .. 1.0) from a WAV/MP3/M4A
 * file (or a timeline.json of segment WAVs) so the 8-bit host comms box can drive
 * deterministic lip-sync (idle <-> talk) and VU meter bars inside window.setTime(t).
 *
 * Zero external npm dependencies (uses ffmpeg raw s16le PCM pipe).
 *
 * Usage:
 *   node extract_amplitude.mjs <audioFileOrWorkdir> [fps=30] [outJson]
 *
 * Examples:
 *   node extract_amplitude.mjs episodes/ep09-arcay/audio/01_hook.wav 30
 *   node extract_amplitude.mjs episodes/ep09-arcay 30
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

function extractPcmAmplitudes(audioPath, fps = 30, sampleRate = 16000) {
  const buf = execFileSync('ffmpeg', [
    '-v', 'error',
    '-i', audioPath,
    '-ac', '1',
    '-ar', String(sampleRate),
    '-f', 's16le',
    '-'
  ], { maxBuffer: 256 * 1024 * 1024 });

  const totalSamples = Math.floor(buf.length / 2);
  const samplesPerFrame = Math.max(1, Math.floor(sampleRate / fps));
  const frameCount = Math.ceil(totalSamples / samplesPerFrame);
  const raw = new Array(frameCount);
  let maxRms = 1e-6;

  for (let f = 0; f < frameCount; f++) {
    const start = f * samplesPerFrame;
    const end = Math.min(totalSamples, start + samplesPerFrame);
    let sumSq = 0;
    for (let i = start; i < end; i++) {
      const s = buf.readInt16LE(i * 2) / 32768;
      sumSq += s * s;
    }
    const rms = Math.sqrt(sumSq / Math.max(1, end - start));
    raw[f] = rms;
    if (rms > maxRms) maxRms = rms;
  }

  // Normalize with soft floor so breaths/noise don't trigger talking
  return raw.map((v) => {
    const n = Math.min(1, v / Math.max(0.08, maxRms * 0.85));
    return Number(n.toFixed(3));
  });
}

function main() {
  const target = process.argv[2];
  const fps = Number(process.argv[3] || 30);
  if (!target) {
    console.error('Usage: node extract_amplitude.mjs <audioFileOrWorkdir> [fps=30] [outJson]');
    process.exit(1);
  }

  const stat = fs.statSync(target);
  if (stat.isDirectory()) {
    const timelinePath = path.join(target, 'timeline.json');
    if (!fs.existsSync(timelinePath)) {
      console.error(`Missing ${timelinePath}. Run prep_voice_pack.mjs --measure first.`);
      process.exit(1);
    }
    const timeline = JSON.parse(fs.readFileSync(timelinePath, 'utf8'));
    const segments = Array.isArray(timeline) ? timeline : (timeline.segments || []);
    const result = { fps, segments: {} };

    for (const seg of segments) {
      const wavPath = seg.wav || seg.file || path.join(target, 'audio', `${seg.id}.wav`);
      if (!fs.existsSync(wavPath)) {
        console.warn(`Skipping missing wav: ${wavPath}`);
        continue;
      }
      result.segments[seg.id] = extractPcmAmplitudes(wavPath, fps);
    }

    const outPath = process.argv[4] || path.join(target, 'amplitude.json');
    fs.writeFileSync(outPath, JSON.stringify(result));
    console.log(`Wrote ${outPath} (${Object.keys(result.segments).length} segments @ ${fps}fps)`);
  } else {
    const frames = extractPcmAmplitudes(target, fps);
    const outPath = process.argv[4] || target.replace(/\.[^.]+$/, '.amplitude.json');
    fs.writeFileSync(outPath, JSON.stringify({ fps, frames }));
    console.log(`Wrote ${outPath} (${frames.length} frames @ ${fps}fps)`);
  }
}

main();
