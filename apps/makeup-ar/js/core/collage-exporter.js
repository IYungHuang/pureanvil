/**
 * Generic 2x2 collage card exporter decoupled from makeup internals.
 * Reusable across #1 Makeup AR, #2 Face Reshape, #3 Virtual Try-On & #4 Pet Grooming.
 */

import { roundRect } from './canvas-utils.js';

/**
 * @param {import('./types.js').CollageConfig} cfg
 * @returns {HTMLCanvasElement}
 */
export function exportCollageCanvas(cfg) {
  const outW = cfg.width ?? 1200;
  const outH = cfg.height ?? 1600;
  const out = document.createElement('canvas');
  out.width = outW;
  out.height = outH;
  const ctx = out.getContext('2d');

  ctx.fillStyle = '#FAF5EE';
  ctx.fillRect(0, 0, outW, outH);

  ctx.fillStyle = '#2F2522';
  ctx.font = '700 38px -apple-system, BlinkMacSystemFont, "PingFang TC", "Noto Sans TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(cfg.title, outW / 2, 74);

  ctx.fillStyle = '#8B6D62';
  ctx.font = '500 21px -apple-system, BlinkMacSystemFont, "PingFang TC", "Noto Sans TC", sans-serif';
  ctx.fillText(cfg.subtitle, outW / 2, 112);

  const padX = 44;
  const gap = 24;
  const topY = 148;
  const cardW = (outW - padX * 2 - gap) / 2;
  const cardH = 650;
  const imgH = 564;

  const tileCanvas = document.createElement('canvas');
  tileCanvas.width = Math.round(cardW);
  tileCanvas.height = Math.round(imgH);
  const tCtx = tileCanvas.getContext('2d');

  cfg.tiles.slice(0, 4).forEach((tile, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = padX + col * (cardW + gap);
    const y = topY + row * (cardH + gap);

    ctx.save();
    ctx.shadowColor = 'rgba(65, 42, 34, 0.08)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, x, y, cardW, cardH, 24);
    ctx.fill();
    ctx.restore();

    tCtx.clearRect(0, 0, tileCanvas.width, tileCanvas.height);
    cfg.renderTile(tCtx, tile, tileCanvas.width, tileCanvas.height);

    ctx.save();
    roundRect(ctx, x, y, cardW, imgH, 24, true, false);
    ctx.clip();
    ctx.drawImage(tileCanvas, x, y, cardW, imgH);
    ctx.restore();

    // Corner index badge
    ctx.save();
    ctx.fillStyle = 'rgba(47, 37, 34, 0.72)';
    roundRect(ctx, x + 16, y + 16, 46, 46, 23);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 24px -apple-system, BlinkMacSystemFont, "PingFang TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(idx + 1), x + 39, y + 40);
    ctx.restore();

    // Card label
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#2F2522';
    ctx.font = '700 26px -apple-system, BlinkMacSystemFont, "PingFang TC", "Noto Sans TC", sans-serif';
    ctx.fillText(tile.label, x + 22, y + imgH + 44);

    if (tile.badgeText) {
      ctx.textAlign = 'right';
      ctx.fillStyle = '#8B6D62';
      ctx.font = '600 18px -apple-system, BlinkMacSystemFont, "PingFang TC", sans-serif';
      ctx.fillText(tile.badgeText, x + cardW - 22, y + imgH + 44);
    } else if (tile.swatches?.length) {
      tile.swatches.slice(0, 2).forEach((sw, sIdx) => {
        ctx.fillStyle = sw;
        ctx.beginPath();
        ctx.arc(x + cardW - 30 - sIdx * 28, y + imgH + 44, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(47,37,34,0.12)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });
    }
  });

  ctx.fillStyle = '#9E857B';
  ctx.font = '500 20px -apple-system, BlinkMacSystemFont, "PingFang TC", "Noto Sans TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(cfg.footer, outW / 2, outH - 42);

  return out;
}
