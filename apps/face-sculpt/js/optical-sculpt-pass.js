/**
 * Canvas 2D Optical Sculpt Pass (runs after WebGL geometry warp):
 * - 淚溝疲憊感淡化 (tearTrough): peach-beige under-eye neutralizer + soft crease lift
 * - 自然雙眼皮摺 (doubleEyelid): subtle warm-brown feathered upper-lid crease line
 * - 鼻樑立體感 (noseBridge): delicate side shadow + narrow bridge highlight
 * - 法令紋淡化 (nasolabial): soft luminous lift along nasolabial shadow lines
 */

import {
  SUBJ_RIGHT_EYE_UPPER,
  SUBJ_LEFT_EYE_UPPER,
  clamp,
  dist,
  pt,
  traceSmoothOpenPath,
} from '../../makeup-ar/js/core/canvas-utils.js';

export class OpticalSculptPass {
  constructor(layerCanvas) {
    this.layerCanvas = layerCanvas || document.createElement('canvas');
    this.layerCtx = this.layerCanvas.getContext('2d');
  }

  apply({ ctx, w, h, lm, params, supportsCtxFilter }) {
    if (!lm || lm.length < 468 || !params) return;
    const fw = Math.max(dist(pt(lm, 234, w, h), pt(lm, 454, w, h)), w * 0.12);
    const blurUnit = fw / 300;
    if (this.layerCanvas.width !== w || this.layerCanvas.height !== h) {
      this.layerCanvas.width = w;
      this.layerCanvas.height = h;
    }
    const setFilter = (c, px) => {
      c.filter = supportsCtxFilter ? `blur(${px.toFixed(1)}px)` : 'none';
    };

    const tear = clamp((params.tearTrough || 0) / 100, 0, 1);
    const lid = clamp((params.doubleEyelid || 0) / 100, 0, 1);
    const bridge = clamp((params.noseBridge || 0) / 100, 0, 1);
    const naso = clamp((params.nasolabial || 0) / 100, 0, 1);

    if (tear > 0.01) this._drawTearTrough(ctx, w, h, lm, fw, blurUnit, tear, setFilter);
    if (naso > 0.01) this._drawNasolabial(ctx, w, h, lm, fw, blurUnit, naso, setFilter);
    if (bridge > 0.01) this._drawNoseBridge(ctx, w, h, lm, fw, blurUnit, bridge, setFilter);
    if (lid > 0.01) this._drawDoubleEyelid(ctx, w, h, lm, fw, blurUnit, lid, setFilter);
  }

  _drawTearTrough(ctx, w, h, lm, fw, blurUnit, strength, setFilter) {
    const lCtx = this.layerCtx;
    // Peach-neutral under-eye tone lift
    lCtx.save();
    lCtx.clearRect(0, 0, w, h);
    setFilter(lCtx, Math.max(2.6, 5.2 * blurUnit));
    const drawBlob = (idx, offsetY, rxScale, col, a) => {
      const p = pt(lm, idx, w, h);
      const r = fw * rxScale;
      const g = lCtx.createRadialGradient(p.x, p.y + fw * offsetY, 0, p.x, p.y + fw * offsetY, r);
      g.addColorStop(0, `rgba(${col}, ${clamp(a)})`);
      g.addColorStop(0.55, `rgba(${col}, ${clamp(a * 0.45)})`);
      g.addColorStop(1, `rgba(${col}, 0)`);
      lCtx.fillStyle = g;
      lCtx.beginPath();
      lCtx.ellipse(p.x, p.y + fw * offsetY, r * 1.38, r * 0.68, 0, 0, Math.PI * 2);
      lCtx.fill();
    };
    const pa = strength * 0.42;
    drawBlob(119, 0.036, 0.092, '246, 206, 184', pa);
    drawBlob(120, 0.028, 0.076, '248, 218, 198', pa * 0.88);
    drawBlob(348, 0.036, 0.092, '246, 206, 184', pa);
    drawBlob(349, 0.028, 0.076, '248, 218, 198', pa * 0.88);
    lCtx.filter = 'none';
    lCtx.restore();

    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(this.layerCanvas, 0, 0);
    ctx.restore();

    // Subtle tear-trough arc luminous lift
    lCtx.save();
    lCtx.clearRect(0, 0, w, h);
    setFilter(lCtx, Math.max(2.0, 4.4 * blurUnit));
    lCtx.strokeStyle = `rgba(255, 250, 245, ${clamp(strength * 0.34)})`;
    lCtx.lineCap = 'round';
    lCtx.lineWidth = Math.max(2.2, fw * 0.044);
    for (const arc of [[119, 120, 121], [348, 349, 350]]) {
      lCtx.beginPath();
      traceSmoothOpenPath(lCtx, arc.map((i) => {
        const p = pt(lm, i, w, h);
        return { x: p.x, y: p.y + fw * 0.022 };
      }));
      lCtx.stroke();
    }
    lCtx.filter = 'none';
    lCtx.restore();

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.drawImage(this.layerCanvas, 0, 0);
    ctx.restore();
  }

  _drawNasolabial(ctx, w, h, lm, fw, blurUnit, strength, setFilter) {
    const lCtx = this.layerCtx;
    lCtx.save();
    lCtx.clearRect(0, 0, w, h);
    setFilter(lCtx, Math.max(2.2, 4.8 * blurUnit));
    lCtx.strokeStyle = `rgba(255, 249, 242, ${clamp(strength * 0.40)})`;
    lCtx.lineCap = 'round';
    lCtx.lineWidth = Math.max(2.4, fw * 0.040);
    for (const fold of [[129, 206, 216], [358, 426, 436]]) {
      lCtx.beginPath();
      traceSmoothOpenPath(lCtx, fold.map((i) => pt(lm, i, w, h)));
      lCtx.stroke();
    }
    lCtx.filter = 'none';
    lCtx.restore();

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.drawImage(this.layerCanvas, 0, 0);
    ctx.restore();
  }

  _drawNoseBridge(ctx, w, h, lm, fw, blurUnit, strength, setFilter) {
    const lCtx = this.layerCtx;
    const bridgePts = [168, 6, 197, 195, 5, 4].map((i) => pt(lm, i, w, h));

    // Side shadow along bridge
    lCtx.save();
    lCtx.clearRect(0, 0, w, h);
    setFilter(lCtx, Math.max(2.6, 5.2 * blurUnit));
    lCtx.strokeStyle = `rgba(122, 92, 76, ${clamp(strength * 0.34)})`;
    lCtx.lineCap = 'round';
    lCtx.lineWidth = Math.max(2.2, fw * 0.042);
    const sideOffset = fw * 0.048;
    for (const side of [-1, 1]) {
      lCtx.beginPath();
      traceSmoothOpenPath(lCtx, bridgePts.slice(0, 5).map((p, i) => ({
        x: p.x + side * sideOffset * (i === 0 ? 1.15 : 0.9),
        y: p.y,
      })));
      lCtx.stroke();
    }
    lCtx.filter = 'none';
    lCtx.restore();

    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(this.layerCanvas, 0, 0);
    ctx.restore();

    // Narrow center bridge highlight
    lCtx.save();
    lCtx.clearRect(0, 0, w, h);
    setFilter(lCtx, Math.max(1.8, 3.6 * blurUnit));
    lCtx.strokeStyle = `rgba(255, 252, 248, ${clamp(strength * 0.42)})`;
    lCtx.lineCap = 'round';
    lCtx.lineWidth = Math.max(1.6, fw * 0.022);
    lCtx.beginPath();
    traceSmoothOpenPath(lCtx, bridgePts.slice(0, 5));
    lCtx.stroke();

    const tip = bridgePts[5];
    const tg = lCtx.createRadialGradient(tip.x, tip.y - fw * 0.01, 0, tip.x, tip.y, fw * 0.042);
    tg.addColorStop(0, `rgba(255, 252, 248, ${clamp(strength * 0.46)})`);
    tg.addColorStop(1, 'rgba(255, 252, 248, 0)');
    lCtx.fillStyle = tg;
    lCtx.beginPath();
    lCtx.arc(tip.x, tip.y, fw * 0.042, 0, Math.PI * 2);
    lCtx.fill();
    lCtx.filter = 'none';
    lCtx.restore();

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.drawImage(this.layerCanvas, 0, 0);
    ctx.restore();
  }

  _drawDoubleEyelid(ctx, w, h, lm, fw, blurUnit, strength, setFilter) {
    const lCtx = this.layerCtx;
    const drawCrease = (upperIdx) => {
      const upper = upperIdx.map((i) => pt(lm, i, w, h));
      const inner = upper[0];
      const outer = upper[upper.length - 1];
      const span = Math.hypot(outer.x - inner.x, outer.y - inner.y);
      const midLift = span * (0.145 + strength * 0.042);

      // Build smooth parallel fan crease sitting softly above upper lash line
      const creasePts = upper.map((p, idx) => {
        const t = idx / (upper.length - 1);
        const bell = Math.sin(t * Math.PI);
        return {
          x: p.x,
          y: p.y - midLift * (0.45 + 0.72 * bell),
        };
      });

      // Warm shadow crease line
      lCtx.save();
      lCtx.clearRect(0, 0, w, h);
      setFilter(lCtx, Math.max(0.7, 1.35 * blurUnit));
      lCtx.strokeStyle = `rgba(112, 74, 58, ${clamp(strength * 0.56)})`;
      lCtx.lineCap = 'round';
      lCtx.lineWidth = Math.max(1.0, fw * (0.0055 + strength * 0.0022));
      lCtx.beginPath();
      traceSmoothOpenPath(lCtx, creasePts.slice(1, -1));
      lCtx.stroke();
      lCtx.filter = 'none';
      lCtx.restore();

      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.drawImage(this.layerCanvas, 0, 0);
      ctx.restore();

      // Subtle lid-fold highlight directly beneath crease for authentic skin depth
      lCtx.save();
      lCtx.clearRect(0, 0, w, h);
      setFilter(lCtx, Math.max(0.8, 1.6 * blurUnit));
      lCtx.strokeStyle = `rgba(255, 245, 236, ${clamp(strength * 0.34)})`;
      lCtx.lineCap = 'round';
      lCtx.lineWidth = Math.max(1.0, fw * 0.008);
      lCtx.beginPath();
      traceSmoothOpenPath(lCtx, creasePts.slice(2, -2).map((p) => ({ x: p.x, y: p.y + fw * 0.010 })));
      lCtx.stroke();
      lCtx.filter = 'none';
      lCtx.restore();

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.drawImage(this.layerCanvas, 0, 0);
      ctx.restore();
    };

    drawCrease(SUBJ_RIGHT_EYE_UPPER);
    drawCrease(SUBJ_LEFT_EYE_UPPER);
  }
}
