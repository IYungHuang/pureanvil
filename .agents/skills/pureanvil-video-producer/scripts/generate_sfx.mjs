import fs from 'node:fs';
import path from 'node:path';

export function generateSfxPack(sfxDir) {
  fs.mkdirSync(sfxDir, { recursive: true });

  function writeWav(filename, durationSec, generator) {
    const sampleRate = 24000;
    const numSamples = Math.floor(sampleRate * durationSec);
    const buffer = Buffer.alloc(44 + numSamples * 2);
    buffer.write('RIFF', 0);
    buffer.writeUInt32LE(36 + numSamples * 2, 4);
    buffer.write('WAVE', 8);
    buffer.write('fmt ', 12);
    buffer.writeUInt32LE(16, 16);
    buffer.writeUInt16LE(1, 20);
    buffer.writeUInt16LE(1, 22);
    buffer.writeUInt32LE(sampleRate, 24);
    buffer.writeUInt32LE(sampleRate * 2, 28);
    buffer.writeUInt16LE(2, 32);
    buffer.writeUInt16LE(16, 34);
    buffer.write('data', 36);
    buffer.writeUInt32LE(numSamples * 2, 40);

    for (let i = 0; i < numSamples; i++) {
      const t = i / sampleRate;
      const sample = Math.max(-1, Math.min(1, generator(t, durationSec)));
      buffer.writeInt16LE(Math.round(sample * 32767), 44 + i * 2);
    }
    fs.writeFileSync(path.join(sfxDir, filename), buffer);
  }

  // Crisp transition bell chime
  writeWav('ding.wav', 0.65, (t) => {
    const env = Math.exp(-t * 7.5);
    return 0.38 * env * (
      0.65 * Math.sin(2 * Math.PI * 1046.5 * t) +
      0.35 * Math.sin(2 * Math.PI * 1567.98 * t) +
      0.15 * Math.sin(2 * Math.PI * 2093.0 * t)
    );
  });

  // Error two-tone low buzz
  writeWav('buzz.wav', 0.48, (t) => {
    const freq = t < 0.2 ? 185 : 138;
    const env = t < 0.42 ? 0.85 : Math.max(0, (0.48 - t) / 0.06) * 0.85;
    return 0.34 * env * (
      0.55 * Math.sin(2 * Math.PI * freq * t) +
      0.30 * Math.sin(2 * Math.PI * freq * 2 * t) +
      0.15 * Math.sin(2 * Math.PI * freq * 3 * t)
    );
  });

  // Ascending major arpeggio pass chord
  writeWav('success.wav', 0.85, (t) => {
    const notes = [
      { start: 0.00, freq: 523.25 },
      { start: 0.08, freq: 659.25 },
      { start: 0.16, freq: 783.99 },
      { start: 0.24, freq: 1046.50 },
    ];
    let val = 0;
    for (const n of notes) {
      if (t >= n.start) {
        const dt = t - n.start;
        val += 0.25 * Math.exp(-dt * 5.2) * (
          0.75 * Math.sin(2 * Math.PI * n.freq * dt) +
          0.25 * Math.sin(2 * Math.PI * n.freq * 2 * dt)
        );
      }
    }
    return 0.42 * val;
  });

  // Subtle card pop
  writeWav('pop.wav', 0.14, (t) => {
    const freq = 420 + 480 * Math.exp(-t * 35);
    return 0.28 * Math.exp(-t * 28) * Math.sin(2 * Math.PI * freq * t);
  });

  // Soft chapter transition whoosh
  writeWav('whoosh.wav', 0.36, (t) => {
    const env = Math.sin(Math.PI * (t / 0.36));
    const sweep = 180 + 520 * (t / 0.36);
    const noise = (Math.sin(t * 12989.3) * 43758.5453) % 1;
    return 0.16 * env * (0.6 * Math.sin(2 * Math.PI * sweep * t) + 0.4 * noise);
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const target = process.argv[2];
  if (!target) {
    console.error('Usage: node generate_sfx.mjs <output-sfx-dir>');
    process.exit(1);
  }
  generateSfxPack(path.resolve(target));
  console.log('Generated royalty-free SFX pack in:', path.resolve(target));
}
