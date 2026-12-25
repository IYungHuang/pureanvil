/**
 * Contour, Nose Shading & 6-Style Blush Pass
 */

import { VisualPass } from '../core/visual-pass.js';
import {
  CHEEK_HOLLOW_A,
  CHEEK_HOLLOW_B,
  clamp,
  hexToRgba,
  pt,
  traceSmoothOpenPath,
} from '../core/canvas-utils.js';

export class CheekSculptPass extends VisualPass {
  constructor() {
    super('cheek-sculpt');
  }

  isEnabled(rc) {
    return (
      (rc.strengths.base > 0.01 && Boolean(rc.preset.contour)) ||
      (rc.strengths.blush > 0.01 && Boolean(rc.preset.blush))
    );
  }

  apply(rc) {
    if (rc.strengths.base > 0.01 && rc.preset.contour) {
      this.drawContour(rc);
    }
    if (rc.strengths.blush > 0.01 && rc.preset.blush) {
      this.drawBlush(rc);
    }
  }

  drawContour(rc) {
    const { ctx, w, h, lm, faceWidth, blurUnit, preset, strengths } = rc;
    const cfg = preset.contour;
    const sw = rc.smallCanvas.width;
    const sh = rc.smallCanvas.height;
    const fwSmall = faceWidth * (sw / w);
    const sCtx = rc.smallCtx;

    sCtx.save();
    sCtx.clearRect(0, 0, sw, sh);
    rc.setFilter(sCtx, Math.max(2.2, 3.6 * blurUnit));

    const sideAlpha = clamp(cfg.alpha * strengths.base, 0, 0.34);
    if (sideAlpha > 0.01) {
      sCtx.strokeStyle = hexToRgba(cfg.color, sideAlpha);
      sCtx.lineCap = 'round';
      sCtx.lineJoin = 'round';
      sCtx.lineWidth = fwSmall * 0.1;
      sCtx.beginPath();
      traceSmoothOpenPath(sCtx, CHEEK_HOLLOW_A.map((i) => pt(lm, i, sw, sh)));
      sCtx.stroke();
      sCtx.beginPath();
      traceSmoothOpenPath(sCtx, CHEEK_HOLLOW_B.map((i) => pt(lm, i, sw, sh)));
      sCtx.stroke();
    }

    const noseAlpha = clamp((cfg.noseAlpha ?? cfg.alpha) * strengths.base, 0, 0.3);
    if (noseAlpha > 0.01) {
      sCtx.strokeStyle = hexToRgba(cfg.color, noseAlpha);
      sCtx.lineWidth = fwSmall * 0.034;
      sCtx.beginPath();
      traceSmoothOpenPath(sCtx, [193, 245, 188, 174, 217].map((i) => pt(lm, i, sw, sh)));
      sCtx.stroke();
      sCtx.beginPath();
      traceSmoothOpenPath(sCtx, [417, 465, 412, 399, 437].map((i) => pt(lm, i, sw, sh)));
      sCtx.stroke();
    }
    sCtx.filter = 'none';
    sCtx.restore();

    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(rc.smallCanvas, 0, 0, w, h);
    ctx.restore();
  }

  drawBlush(rc) {
    const { ctx, w, h, lm, faceWidth, preset, strengths } = rc;
    const cfg = preset.blush;
    const style = cfg.style || 'apple';
    const noseMid = pt(lm, 1, w, h);
    const r = faceWidth * (cfg.radiusScale ?? 0.155);

    const drawRadial = (lCtx, x, y, rx, scaleY, rot, color, alpha) => {
      lCtx.save();
      lCtx.translate(x, y);
      lCtx.rotate(rot);
      lCtx.scale(1.18, scaleY);
      const g = lCtx.createRadialGradient(0, 0, 0, 0, 0, rx);
      g.addColorStop(0, hexToRgba(color, clamp(alpha)));
      g.addColorStop(0.46, hexToRgba(color, clamp(alpha * 0.56)));
      g.addColorStop(0.8, hexToRgba(color, clamp(alpha * 0.18)));
      g.addColorStop(1, hexToRgba(color, 0));
      lCtx.fillStyle = g;
      lCtx.beginPath();
      lCtx.arc(0, 0, rx, 0, Math.PI * 2);
      lCtx.fill();
      lCtx.restore();
    };

    const drawPass = (composite, alpha) => {
      if (alpha <= 0.01) return;
      const lCtx = rc.layerCtx;
      lCtx.save();
      lCtx.clearRect(0, 0, w, h);

      if (style === 'sunburn') {
        const leftCheek = pt(lm, 118, w, h);
        const rightCheek = pt(lm, 347, w, h);
        const leftOut = pt(lm, 123, w, h);
        const rightOut = pt(lm, 352, w, h);
        const bridge = pt(lm, 195, w, h);
        const tip = pt(lm, 4, w, h);
        drawRadial(lCtx, leftOut.x, leftOut.y - faceWidth * 0.02, r * 0.85, 0.58, -0.25, cfg.color, alpha * 0.72);
        drawRadial(lCtx, rightOut.x, rightOut.y - faceWidth * 0.02, r * 0.85, 0.58, 0.25, cfg.color, alpha * 0.72);
        drawRadial(lCtx, leftCheek.x, leftCheek.y + faceWidth * 0.01, r * 1.15, 0.62, -0.1, cfg.color, alpha * 0.88);
        drawRadial(lCtx, rightCheek.x, rightCheek.y + faceWidth * 0.01, r * 1.15, 0.62, 0.1, cfg.color, alpha * 0.88);
        drawRadial(lCtx, bridge.x, bridge.y, r * 1.05, 0.46, 0, cfg.color, alpha * 0.72);
        drawRadial(lCtx, tip.x, tip.y, r * 0.36, 0.78, 0, cfg.color, alpha * 0.42);
      } else if (style === 'draping') {
        const pairs = [
          { temple: pt(lm, 143, w, h), highCheek: pt(lm, 116, w, h), cheek: pt(lm, 123, w, h) },
          { temple: pt(lm, 372, w, h), highCheek: pt(lm, 345, w, h), cheek: pt(lm, 352, w, h) },
        ];
        for (const p of pairs) {
          const sign = p.cheek.x < noseMid.x ? -1 : 1;
          drawRadial(lCtx, p.temple.x, p.temple.y - faceWidth * 0.02, r * 0.76, 0.75, sign * 0.45, cfg.color, alpha * 0.72);
          drawRadial(lCtx, p.highCheek.x, p.highCheek.y, r * 0.92, 0.65, sign * 0.28, cfg.color, alpha * 0.92);
          drawRadial(lCtx, p.cheek.x, p.cheek.y + faceWidth * 0.02, r * 0.85, 0.55, sign * 0.18, cfg.color, alpha * 0.62);
        }
      } else {
        for (const side of ['A', 'B']) {
          let c;
          let scaleY = 0.78;
          let rx = r;
          if (style === 'midUnderEye') {
            const inner = pt(lm, side === 'A' ? 50 : 280, w, h);
            const under = pt(lm, side === 'A' ? 118 : 347, w, h);
            const mid = pt(lm, side === 'A' ? 205 : 425, w, h);
            c = { x: inner.x * 0.38 + under.x * 0.37 + mid.x * 0.25, y: inner.y * 0.34 + under.y * 0.44 + mid.y * 0.22 };
            scaleY = 0.66;
          } else if (style === 'igari') {
            const a = pt(lm, side === 'A' ? 119 : 348, w, h);
            const b = pt(lm, side === 'A' ? 118 : 347, w, h);
            c = { x: (a.x + b.x) * 0.5, y: (a.y + b.y) * 0.5 + faceWidth * 0.014 };
            scaleY = 0.62;
          } else if (style === 'sculpted') {
            const a = pt(lm, side === 'A' ? 123 : 352, w, h);
            const b = pt(lm, side === 'A' ? 205 : 425, w, h);
            c = { x: a.x * 0.62 + b.x * 0.38, y: a.y * 0.58 + b.y * 0.42 };
            scaleY = 0.56;
          } else {
            const a = pt(lm, side === 'A' ? 50 : 280, w, h);
            const b = pt(lm, side === 'A' ? 205 : 425, w, h);
            c = { x: a.x * 0.65 + b.x * 0.35, y: a.y * 0.68 + b.y * 0.32 };
            scaleY = 0.88;
            rx = r * 0.92;
          }
          const sideSign = c.x < noseMid.x ? -1 : 1;
          drawRadial(lCtx, c.x, c.y, rx, scaleY, sideSign * 0.2, cfg.color, alpha);
        }

        if ((cfg.bridgeFlush ?? 0) > 0.02) {
          const bridge = pt(lm, 195, w, h);
          drawRadial(lCtx, bridge.x, bridge.y, faceWidth * 0.1, 0.48, 0, cfg.color, alpha * cfg.bridgeFlush);
        }
      }

      lCtx.restore();
      ctx.save();
      ctx.globalCompositeOperation = composite;
      ctx.drawImage(rc.layerCanvas, 0, 0);
      ctx.restore();
    };

    drawPass('multiply', cfg.alpha * strengths.blush);
    drawPass('soft-light', (cfg.softLightAlpha ?? 0.22) * strengths.blush);
  }
}
