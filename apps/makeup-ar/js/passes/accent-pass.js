/**
 * Mood Accents Pass: Tear-drop beauty mole, sun-kissed freckles & faceted crystal micro-gems.
 * Deterministic PRNG keeps all particles locked cleanly to face coordinates on live camera.
 */

import { VisualPass } from '../core/visual-pass.js';
import { clamp, hexToRgba, mulberry32, pt } from '../core/canvas-utils.js';

export class AccentPass extends VisualPass {
  constructor() {
    super('accents');
  }

  isEnabled(rc) {
    const a = rc.preset.accents;
    return Boolean(a && (a.mole || a.freckles || a.gems));
  }

  apply(rc) {
    const { ctx, w, h, lm, faceWidth, blurUnit, preset, master } = rc;
    const accents = preset.accents;
    const strength = Math.min(1.15, master);

    if (accents.mole) {
      const anchor = pt(lm, 373, w, h);
      const outer = pt(lm, 263, w, h);
      const signX = outer.x >= anchor.x ? 1 : -1;
      const mx = anchor.x + signX * faceWidth * 0.014;
      const my = anchor.y + faceWidth * 0.045;
      const mr = Math.max(1.6, faceWidth * 0.0072);

      const lCtx = rc.layerCtx;
      lCtx.save();
      lCtx.clearRect(0, 0, w, h);
      rc.setFilter(lCtx, Math.max(0.4, 0.65 * blurUnit));
      lCtx.fillStyle = hexToRgba('#2F1F1A', clamp(0.84 * strength, 0, 0.88));
      lCtx.beginPath();
      lCtx.arc(mx, my, mr, 0, Math.PI * 2);
      lCtx.fill();
      lCtx.filter = 'none';
      lCtx.restore();

      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.drawImage(rc.layerCanvas, 0, 0);
      ctx.restore();
    }

    if (accents.freckles) {
      const rand = mulberry32(2026);
      const anchors = [
        { p: pt(lm, 195, w, h), sx: 0.08, sy: 0.045, n: 8 },
        { p: pt(lm, 118, w, h), sx: 0.14, sy: 0.07, n: 11 },
        { p: pt(lm, 347, w, h), sx: 0.14, sy: 0.07, n: 11 },
      ];
      const lCtx = rc.layerCtx;
      lCtx.save();
      lCtx.clearRect(0, 0, w, h);
      rc.setFilter(lCtx, Math.max(0.35, 0.55 * blurUnit));
      for (const grp of anchors) {
        for (let i = 0; i < grp.n; i++) {
          const fx = grp.p.x + (rand() - 0.5) * faceWidth * grp.sx;
          const fy = grp.p.y + (rand() - 0.5) * faceWidth * grp.sy;
          const fr = Math.max(0.9, faceWidth * (0.0026 + rand() * 0.0044));
          const col = rand() > 0.45 ? '#7A482A' : '#9B6240';
          lCtx.fillStyle = hexToRgba(col, clamp((0.24 + rand() * 0.28) * strength, 0, 0.54));
          lCtx.beginPath();
          lCtx.ellipse(fx, fy, fr * (0.85 + rand() * 0.3), fr * (0.75 + rand() * 0.35), rand() * Math.PI, 0, Math.PI * 2);
          lCtx.fill();
        }
      }
      lCtx.filter = 'none';
      lCtx.restore();

      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.drawImage(rc.layerCanvas, 0, 0);
      ctx.restore();
    }

    if (accents.gems) {
      const drawGem = (c, x, y, r) => {
        c.save();
        c.fillStyle = 'rgba(38, 48, 68, 0.22)';
        c.beginPath();
        c.arc(x, y + r * 0.24, r * 1.08, 0, Math.PI * 2);
        c.fill();
        const halo = c.createRadialGradient(x, y, 0, x, y, r * 2.1);
        halo.addColorStop(0, 'rgba(220, 240, 255, 0.36)');
        halo.addColorStop(1, 'rgba(220, 240, 255, 0)');
        c.fillStyle = halo;
        c.beginPath();
        c.arc(x, y, r * 2.1, 0, Math.PI * 2);
        c.fill();
        const g = c.createRadialGradient(x - r * 0.32, y - r * 0.32, 0, x, y, r);
        g.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
        g.addColorStop(0.42, 'rgba(218, 236, 252, 0.86)');
        g.addColorStop(0.78, 'rgba(136, 174, 212, 0.78)');
        g.addColorStop(1, 'rgba(84, 114, 148, 0.72)');
        c.fillStyle = g;
        c.beginPath();
        c.arc(x, y, r, 0, Math.PI * 2);
        c.fill();
        const s = r * 1.48;
        c.fillStyle = 'rgba(255, 255, 255, 0.74)';
        c.beginPath();
        c.moveTo(x, y - s);
        c.quadraticCurveTo(x + r * 0.16, y - r * 0.16, x + s, y);
        c.quadraticCurveTo(x + r * 0.16, y + r * 0.16, x, y + s);
        c.quadraticCurveTo(x - r * 0.16, y + r * 0.16, x - s, y);
        c.quadraticCurveTo(x - r * 0.16, y - r * 0.16, x, y - s);
        c.closePath();
        c.fill();
        c.restore();
      };

      const lCtx = rc.layerCtx;
      lCtx.save();
      lCtx.clearRect(0, 0, w, h);
      const pairs = [
        { outer: pt(lm, 33, w, h), inner: pt(lm, 133, w, h), midLow: pt(lm, 145, w, h) },
        { outer: pt(lm, 263, w, h), inner: pt(lm, 362, w, h), midLow: pt(lm, 374, w, h) },
      ];
      for (const eye of pairs) {
        const dirX = eye.outer.x >= eye.inner.x ? 1 : -1;
        drawGem(lCtx, eye.outer.x + dirX * faceWidth * 0.036, eye.outer.y - faceWidth * 0.016, Math.max(1.9, faceWidth * 0.0074));
        drawGem(lCtx, eye.outer.x + dirX * faceWidth * 0.056, eye.outer.y + faceWidth * 0.006, Math.max(1.4, faceWidth * 0.0048));
        drawGem(lCtx, eye.midLow.x, eye.midLow.y + faceWidth * 0.034, Math.max(1.4, faceWidth * 0.0052));
      }
      lCtx.restore();

      ctx.save();
      ctx.drawImage(rc.layerCanvas, 0, 0);
      ctx.restore();
    }
  }
}
