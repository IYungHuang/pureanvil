/**
 * 5-Finish Optical Lipstick Pass
 * sheer / glass (tanghulu) / ombre / velvet / plumpLine (0% corners, +4.8% center plump + liner)
 */

import { VisualPass } from '../core/visual-pass.js';
import {
  OUTER_LIP,
  INNER_LIP,
  clamp,
  dist,
  hexToRgba,
  pt,
  traceSmoothClosedPath,
} from '../core/canvas-utils.js';

export class LipPass extends VisualPass {
  constructor() {
    super('lip');
  }

  isEnabled(rc) {
    return rc.strengths.lip > 0.01 && Boolean(rc.preset.lip);
  }

  apply(rc) {
    const { ctx, w, h, lm, faceWidth, blurUnit, preset, strengths } = rc;
    const cfg = preset.lip;
    const strength = strengths.lip;
    const finish = cfg.finish || 'velvet';
    const baseOuter = OUTER_LIP.map((i) => pt(lm, i, w, h));
    const innerPts = INNER_LIP.map((i) => pt(lm, i, w, h));

    const lipCenter = {
      x: (pt(lm, 13, w, h).x + pt(lm, 14, w, h).x) * 0.5,
      y: (pt(lm, 13, w, h).y + pt(lm, 14, w, h).y) * 0.5,
    };
    const halfWidth = Math.max(10, dist(pt(lm, 61, w, h), pt(lm, 291, w, h)) * 0.5);

    const outerPts = finish === 'plumpLine'
      ? OUTER_LIP.map((idx, i) => {
          const p = baseOuter[i];
          if (idx === 61 || idx === 291) return p;
          const distFromCenterX = Math.abs(p.x - lipCenter.x) / halfWidth;
          const weight = Math.max(0, 1 - distFromCenterX * distFromCenterX);
          return {
            x: p.x + (p.x - lipCenter.x) * 0.03 * weight,
            y: p.y + (p.y - lipCenter.y) * 0.14 * weight,
          };
        })
      : baseOuter;

    const traceLips = (c) => {
      c.beginPath();
      traceSmoothClosedPath(c, outerPts);
      traceSmoothClosedPath(c, innerPts);
    };

    const edgeBlur = (finish === 'velvet' ? 3.4 : finish === 'plumpLine' ? 2.4 : 2.3) * blurUnit;
    const mulScale = finish === 'sheer' ? 0.68 : 1.0;

    if (finish === 'plumpLine') {
      const lCtx = rc.layerCtx;
      lCtx.save();
      lCtx.clearRect(0, 0, w, h);
      rc.setFilter(lCtx, Math.max(1.2, 2.2 * blurUnit));
      lCtx.strokeStyle = hexToRgba(cfg.linerColor || '#6B3123', clamp(0.4 * strength, 0, 0.44));
      lCtx.lineWidth = Math.max(1.8, faceWidth * 0.011);
      lCtx.lineJoin = 'round';
      lCtx.beginPath();
      traceSmoothClosedPath(lCtx, outerPts);
      lCtx.stroke();
      lCtx.filter = 'none';
      lCtx.restore();

      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.drawImage(rc.layerCanvas, 0, 0);
      ctx.restore();
    }

    const drawMaskedPass = (composite, blurPx, drawFn) => {
      const lCtx = rc.layerCtx;
      lCtx.save();
      lCtx.clearRect(0, 0, w, h);
      rc.setFilter(lCtx, Math.max(0.9, blurPx));
      drawFn(lCtx);
      lCtx.filter = 'none';
      lCtx.restore();

      ctx.save();
      ctx.globalCompositeOperation = composite;
      ctx.drawImage(rc.layerCanvas, 0, 0);
      ctx.restore();
    };

    drawMaskedPass('multiply', edgeBlur, (lCtx) => {
      traceLips(lCtx);
      if (finish === 'ombre') {
        const g = lCtx.createRadialGradient(lipCenter.x, lipCenter.y, halfWidth * 0.14, lipCenter.x, lipCenter.y, halfWidth * 1.1);
        g.addColorStop(0, hexToRgba(cfg.color, clamp(cfg.multiplyAlpha * strength, 0, 0.86)));
        g.addColorStop(0.52, hexToRgba(cfg.outerColor || cfg.color, clamp(cfg.multiplyAlpha * strength * 0.56, 0, 0.56)));
        g.addColorStop(1, hexToRgba(cfg.outerColor || cfg.color, clamp(cfg.multiplyAlpha * strength * 0.24, 0, 0.3)));
        lCtx.fillStyle = g;
      } else if (finish === 'velvet' || finish === 'plumpLine') {
        const g = lCtx.createRadialGradient(lipCenter.x, lipCenter.y, halfWidth * 0.22, lipCenter.x, lipCenter.y, halfWidth * 1.18);
        g.addColorStop(0, hexToRgba(cfg.color, clamp(cfg.multiplyAlpha * strength, 0, 0.84)));
        g.addColorStop(0.76, hexToRgba(cfg.outerColor || cfg.color, clamp(cfg.multiplyAlpha * strength * 0.82, 0, 0.72)));
        g.addColorStop(1, hexToRgba(cfg.outerColor || cfg.color, clamp(cfg.multiplyAlpha * strength * 0.56, 0, 0.56)));
        lCtx.fillStyle = g;
      } else {
        lCtx.fillStyle = hexToRgba(cfg.color, clamp(cfg.multiplyAlpha * mulScale * strength, 0, 0.8));
      }
      lCtx.fill('evenodd');
    });

    drawMaskedPass('soft-light', edgeBlur * 0.9, (lCtx) => {
      traceLips(lCtx);
      lCtx.fillStyle = hexToRgba(cfg.color, clamp((cfg.softLightAlpha ?? 0.32) * mulScale * strength, 0, 0.58));
      lCtx.fill('evenodd');
    });

    const glossAlpha = clamp(
      (finish === 'glass' ? Math.max(cfg.glossAlpha ?? 0.7, 0.74) : finish === 'velvet' ? Math.min(cfg.glossAlpha ?? 0.14, 0.16) : cfg.glossAlpha ?? 0.3) * strength,
      0,
      0.86
    );
    if (glossAlpha > 0.04) {
      const lCtx = rc.layerCtx;
      lCtx.save();
      lCtx.clearRect(0, 0, w, h);
      traceLips(lCtx);
      lCtx.clip('evenodd');

      const lowInner = pt(lm, 14, w, h);
      const lowOuter = pt(lm, 17, w, h);
      const cy = lowInner.y * 0.54 + lowOuter.y * 0.46;
      const rx = Math.max(4, dist(pt(lm, 84, w, h), pt(lm, 314, w, h)) * 0.62);
      const ry = Math.max(2, dist(lowInner, lowOuter) * 0.3);

      rc.setFilter(lCtx, Math.max(1.0, 2.2 * blurUnit));
      const gLow = lCtx.createRadialGradient(lowInner.x, cy, 0, lowInner.x, cy, rx);
      gLow.addColorStop(0, `rgba(255, 250, 250, ${Math.min(0.8, glossAlpha * 0.92)})`);
      gLow.addColorStop(0.58, `rgba(255, 241, 245, ${glossAlpha * 0.52})`);
      gLow.addColorStop(1, 'rgba(255, 238, 240, 0)');
      lCtx.save();
      lCtx.translate(lowInner.x, cy);
      lCtx.scale(1, ry / rx);
      lCtx.fillStyle = gLow;
      lCtx.beginPath();
      lCtx.arc(0, 0, rx, 0, Math.PI * 2);
      lCtx.fill();
      lCtx.restore();

      if (finish === 'glass' || glossAlpha > 0.4) {
        rc.setFilter(lCtx, Math.max(0.4, 0.85 * blurUnit));
        lCtx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.82, glossAlpha * 0.88)})`;
        lCtx.beginPath();
        lCtx.ellipse(lowInner.x - rx * 0.24, cy - ry * 0.08, rx * 0.28, Math.max(1.3, ry * 0.32), -0.07, 0, Math.PI * 2);
        lCtx.fill();
        lCtx.beginPath();
        lCtx.ellipse(lowInner.x + rx * 0.25, cy + ry * 0.02, rx * 0.16, Math.max(1.0, ry * 0.24), 0.06, 0, Math.PI * 2);
        lCtx.fill();

        for (const bp of [pt(lm, 37, w, h), pt(lm, 267, w, h)]) {
          lCtx.beginPath();
          lCtx.ellipse(bp.x, bp.y + ry * 0.45, faceWidth * 0.018, Math.max(0.9, ry * 0.18), 0, 0, Math.PI * 2);
          lCtx.fill();
        }
      }

      lCtx.filter = 'none';
      lCtx.restore();

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.drawImage(rc.layerCanvas, 0, 0);
      ctx.restore();
    }
  }
}
