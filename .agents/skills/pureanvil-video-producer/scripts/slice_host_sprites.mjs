#!/usr/bin/env node
/**
 * slice_host_sprites.mjs
 * Slices a 3x2 8-bit blacksmith sprite sheet into 6 named expression PNGs
 * using ffmpeg (zero external npm dependencies, nearest-neighbor crisp scaling).
 *
 * Grid order (3 columns x 2 rows):
 *   [0,0] idle.png   [1,0] talk.png   [2,0] hype.png
 *   [0,1] sus.png    [1,1] shock.png  [2,1] stamp.png
 *
 * Usage:
 *   node slice_host_sprites.mjs [inputSpriteSheet] [outDir] [insetPct=2]
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const NAMES = [
  ['idle', 0, 0],
  ['talk', 1, 0],
  ['hype', 2, 0],
  ['sus', 0, 1],
  ['shock', 1, 1],
  ['stamp', 2, 1],
];

function main() {
  const input = process.argv[2] || 'docs/assets/host/sprite-sheet.png';
  const outDir = process.argv[3] || path.dirname(input);
  const insetPct = Number(process.argv[4] ?? 2); // Trim 2% margin per cell to remove any accidental grid edge

  if (!fs.existsSync(input)) {
    console.error(`Sprite sheet not found: ${input}`);
    process.exit(1);
  }

  fs.mkdirSync(outDir, { recursive: true });

  const probe = execFileSync('ffprobe', [
    '-v', 'error',
    '-select_streams', 'v:0',
    '-show_entries', 'stream=width,height',
    '-of', 'csv=p=0:s=x',
    input
  ], { encoding: 'utf8' }).trim();

  const [w, h] = probe.split('x').map(Number);
  const cellW = Math.floor(w / 3);
  const cellH = Math.floor(h / 2);
  const padX = Math.floor((cellW * insetPct) / 100);
  const padY = Math.floor((cellH * insetPct) / 100);
  const cropW = cellW - padX * 2;
  const cropH = cellH - padY * 2;

  for (const [name, col, row] of NAMES) {
    const x = col * cellW + padX;
    const y = row * cellH + padY;
    const outPath = path.join(outDir, `${name}.png`);
    execFileSync('ffmpeg', [
      '-v', 'error',
      '-y',
      '-i', input,
      '-vf', `crop=${cropW}:${cropH}:${x}:${y},scale=512:512:flags=neighbor:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=#0B0D12`,
      outPath
    ]);
    console.log(`Sliced ${outPath} (${cropW}x${cropH} -> 512x512 crisp 8-bit)`);
  }
}

main();
