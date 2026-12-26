/**
 * 6-Layer Optical Eye Pass
 * - 3 brow styles (softMist / feathered / archedBold), strictly clipped to brow shape
 * - Luminous clipped contact lenses (soft-light + screen glow + catchlight + limbal ring)
 * - 4 eyeshadow modes (wash / smokey / cutCrease / cool-safe dualTone) + aegyo-sal crease
 * - Lower-lid enlargement (linked seamlessly to lower lashes)
 * - 3-point deterministic diamond shimmer (center lid / tear duct / aegyo-sal)
 * - 4 mirror-invariant eyeliner styles (tightline / puppy / smokedFlat / catFox + innerFlick / colored)
 * - 3 lash styles (natural / solid tapered idolCluster + lower / foxWing + lower)
 */

import { VisualPass } from '../core/visual-pass.js';
import {
  SUBJ_RIGHT_EYE_UPPER,
  SUBJ_RIGHT_EYE_LOWER,
  SUBJ_RIGHT_BROW,
  SUBJ_RIGHT_IRIS_CENTER,
  SUBJ_RIGHT_IRIS_RING,
  SUBJ_LEFT_EYE_UPPER,
  SUBJ_LEFT_EYE_LOWER,
  SUBJ_LEFT_BROW,
  SUBJ_LEFT_IRIS_CENTER,
  SUBJ_LEFT_IRIS_RING,
  clamp,
  dist,
  hexToRgba,
  mulberry32,
  pt,
  sampleCurve,
  traceSmoothClosedPath,
  traceSmoothOpenPath,
} from '../core/canvas-utils.js';

export class EyePass extends VisualPass {
  constructor() {
    super('eye');
  }

  isEnabled(rc) {
    return rc.strengths.eye > 0.01 || rc.strengths.lens > 0.01 || rc.strengths.brow > 0.01;
  }

  apply(rc) {
    const { preset, strengths } = rc;
    const eyes = [
      { upper: SUBJ_RIGHT_EYE_UPPER, lower: SUBJ_RIGHT_EYE_LOWER, brow: SUBJ_RIGHT_BROW, iris: SUBJ_RIGHT_IRIS_CENTER, ring: SUBJ_RIGHT_IRIS_RING, open: strengths.openSubjRight, seed: 101 },
      { upper: SUBJ_LEFT_EYE_UPPER, lower: SUBJ_LEFT_EYE_LOWER, brow: SUBJ_LEFT_BROW, iris: SUBJ_LEFT_IRIS_CENTER, ring: SUBJ_LEFT_IRIS_RING, open: strengths.openSubjLeft, seed: 202 },
    ];

    if (strengths.brow > 0.01 && preset.brows) {
      this.drawBrow(rc, SUBJ_RIGHT_BROW, 701);
      this.drawBrow(rc, SUBJ_LEFT_BROW, 702);
    }

    if (strengths.lens > 0.01 && preset.lens) {
      for (const eye of eyes) {
        this.drawLens(rc, eye.upper, eye.lower, eye.iris, eye.ring, strengths.lens * eye.open);
      }
    }

    if (strengths.eye > 0.01) {
      for (const eye of eyes) {
        const es = strengths.eye * eye.open;
        if (preset.eyeshadow) {
          this.drawEyeshadow(rc, eye.upper, eye.lower, eye.brow, es);
        }
        const effectiveLower = (preset.eyeshadow?.lowerDrop?.strength ?? 0) > 0.05
          ? this.drawLowerDrop(rc, eye.lower, es)
          : eye.lower.map((i) => pt(rc.lm, i, rc.w, rc.h));

        if (preset.eyeshadow?.shimmer?.enabled) {
          this.drawShimmer(rc, eye.upper, eye.lower, eye.brow, es, eye.seed);
        }
        if (preset.eyeliner) {
          this.drawEyeliner(rc, eye.upper, es);
        }
        if (preset.lashes) {
          this.drawLashes(rc, eye.upper, effectiveLower, es);
        }
      }
    }
  }

  drawBrow(rc, browIdx, seed) {
    const { ctx, w, h, lm, faceWidth, blurUnit, preset, strengths } = rc;
    const cfg = preset.brows;
    const style = cfg.style || 'softMist';
    const strength = strengths.brow;
    const noseTop = pt(lm, 168, w, h);
    const pts = browIdx.map((i) => pt(lm, i, w, h));

    let headPt = pts[0];
    let tailPt = pts[0];
    let archPt = pts[0];
    for (const p of pts) {
      if (Math.abs(p.x - noseTop.x) < Math.abs(headPt.x - noseTop.x)) headPt = p;
      if (Math.abs(p.x - noseTop.x) > Math.abs(tailPt.x - noseTop.x)) tailPt = p;
      if (p.y < archPt.y) archPt = p;
    }

    const lCtx = rc.layerCtx;
    lCtx.save();
    lCtx.clearRect(0, 0, w, h);

    const g = lCtx.createLinearGradient(headPt.x, headPt.y, tailPt.x, tailPt.y);
    const baseAlpha = clamp(cfg.alpha * strength * (style === 'feathered' ? 0.52 : style === 'archedBold' ? 1.05 : 0.9), 0, 0.58);
    g.addColorStop(0, hexToRgba(cfg.color, baseAlpha * 0.55));
    g.addColorStop(0.32, hexToRgba(cfg.color, baseAlpha * 0.92));
    g.addColorStop(1, hexToRgba(cfg.color, baseAlpha));

    rc.setFilter(lCtx, Math.max(0.9, (style === 'archedBold' ? 1.1 : 1.7) * blurUnit));
    lCtx.fillStyle = g;
    lCtx.beginPath();
    const clipPoly = pts.map((p) => {
      const isArch = style === 'archedBold' && Math.abs(p.x - archPt.x) < faceWidth * 0.06;
      return { x: p.x, y: isArch ? p.y - faceWidth * 0.008 : p.y };
    });
    traceSmoothClosedPath(lCtx, clipPoly);
    lCtx.fill();

    // Clipped hair strokes -> zero stray antennas extending past brow tail
    if (style === 'feathered' || style === 'archedBold') {
      const rand = mulberry32(seed);
      const dirX = tailPt.x >= headPt.x ? 1 : -1;
      const strokes = style === 'feathered' ? 20 : 12;
      lCtx.save();
      lCtx.beginPath();
      traceSmoothClosedPath(lCtx, clipPoly);
      lCtx.clip();

      rc.setFilter(lCtx, Math.max(0.35, 0.6 * blurUnit));
      lCtx.lineCap = 'round';
      for (let i = 0; i < strokes; i++) {
        const t = 0.04 + (i / (strokes - 1)) * 0.9;
        const bx = headPt.x + (tailPt.x - headPt.x) * t;
        const by = headPt.y + (tailPt.y - headPt.y) * t - Math.sin(t * Math.PI) * faceWidth * 0.018 + (rand() - 0.5) * faceWidth * 0.009;
        const taperTail = 1 - Math.max(0, t - 0.55) * 0.9;
        const len = faceWidth * (style === 'feathered' ? (0.02 + rand() * 0.01) : (0.016 + rand() * 0.008)) * taperTail;
        const angle = t < 0.25 ? -1.18 : t < 0.65 ? -0.58 : -0.18;
        lCtx.strokeStyle = hexToRgba(cfg.color, clamp(cfg.alpha * strength * (0.45 + rand() * 0.35), 0, 0.52));
        lCtx.lineWidth = Math.max(0.65, faceWidth * 0.0038);
        lCtx.beginPath();
        lCtx.moveTo(bx, by + faceWidth * 0.004);
        lCtx.lineTo(bx + dirX * Math.cos(angle) * len, by + Math.sin(angle) * len);
        lCtx.stroke();
      }
      lCtx.restore();
    }

    lCtx.filter = 'none';
    lCtx.restore();

    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(rc.layerCanvas, 0, 0);
    ctx.restore();
  }

  drawLens(rc, upperIdx, lowerIdx, centerIdx, ringIdx, strength) {
    const { ctx, w, h, lm, blurUnit, preset } = rc;
    const cfg = preset.lens;
    const center = pt(lm, centerIdx, w, h);
    const ringPts = ringIdx.map((i) => pt(lm, i, w, h));
    const avgRadius = ringPts.reduce((acc, p) => acc + dist(center, p), 0) / ringPts.length;
    const radius = avgRadius * (cfg.radiusScale ?? 1.03);
    if (radius < 1.5) return;

    const aperture = [
      ...upperIdx.map((i) => pt(lm, i, w, h)),
      ...lowerIdx.slice(1, -1).map((i) => pt(lm, i, w, h)),
    ];
    const clipToEye = (c) => {
      c.beginPath();
      traceSmoothClosedPath(c, aperture);
      c.clip();
    };

    const lCtx = rc.layerCtx;
    lCtx.save();
    lCtx.clearRect(0, 0, w, h);
    clipToEye(lCtx);
    const gTint = lCtx.createRadialGradient(center.x, center.y, radius * 0.26, center.x, center.y, radius * 0.96);
    gTint.addColorStop(0, hexToRgba(cfg.color, 0));
    gTint.addColorStop(0.36, hexToRgba(cfg.color, clamp(cfg.alpha * strength * 0.95, 0, 0.85)));
    gTint.addColorStop(0.76, hexToRgba(cfg.midColor || cfg.color, clamp(cfg.alpha * strength * 0.82, 0, 0.78)));
    gTint.addColorStop(1, hexToRgba(cfg.color, 0));
    lCtx.fillStyle = gTint;
    lCtx.beginPath();
    lCtx.arc(center.x, center.y, radius, 0, Math.PI * 2);
    lCtx.fill();
    lCtx.restore();

    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    ctx.drawImage(rc.layerCanvas, 0, 0);
    ctx.restore();

    lCtx.save();
    lCtx.clearRect(0, 0, w, h);
    clipToEye(lCtx);
    const gGlow = lCtx.createRadialGradient(center.x, center.y + radius * 0.14, radius * 0.26, center.x, center.y + radius * 0.14, radius * 0.84);
    gGlow.addColorStop(0, hexToRgba(cfg.color, 0));
    gGlow.addColorStop(0.55, hexToRgba(cfg.color, clamp(cfg.alpha * strength * 0.38, 0, 0.38)));
    gGlow.addColorStop(1, hexToRgba(cfg.color, 0));
    lCtx.fillStyle = gGlow;
    lCtx.beginPath();
    lCtx.arc(center.x, center.y, radius * 0.96, 0, Math.PI * 2);
    lCtx.fill();

    lCtx.fillStyle = `rgba(255, 253, 250, ${clamp(0.45 * strength, 0, 0.48)})`;
    lCtx.beginPath();
    lCtx.arc(center.x - radius * 0.28, center.y - radius * 0.24, Math.max(1.1, radius * 0.12), 0, Math.PI * 2);
    lCtx.fill();
    lCtx.restore();

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.drawImage(rc.layerCanvas, 0, 0);
    ctx.restore();

    lCtx.save();
    lCtx.clearRect(0, 0, w, h);
    clipToEye(lCtx);
    const gRim = lCtx.createRadialGradient(center.x, center.y, radius * 0.62, center.x, center.y, radius * 1.04);
    gRim.addColorStop(0, hexToRgba(cfg.rimColor || cfg.color, 0));
    gRim.addColorStop(0.68, hexToRgba(cfg.rimColor || cfg.color, clamp(cfg.alpha * strength * 0.84, 0, 0.75)));
    gRim.addColorStop(1, hexToRgba(cfg.rimColor || cfg.color, 0));
    rc.setFilter(lCtx, Math.max(0.4, 0.7 * blurUnit));
    lCtx.fillStyle = gRim;
    lCtx.beginPath();
    lCtx.arc(center.x, center.y, radius * 1.06, 0, Math.PI * 2);
    lCtx.fill();
    lCtx.filter = 'none';
    lCtx.restore();

    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(rc.layerCanvas, 0, 0);
    ctx.restore();
  }

  drawEyeshadow(rc, upperIdx, lowerIdx, browIdx, strength) {
    const { ctx, w, h, lm, faceWidth, blurUnit, preset } = rc;
    const cfg = preset.eyeshadow;
    const mode = cfg.mode || 'wash';
    const upper = upperIdx.map((i) => pt(lm, i, w, h));
    const lower = lowerIdx.map((i) => pt(lm, i, w, h));
    const inner = upper[0];
    const outer = upper[upper.length - 1];
    const eyeMid = upper[Math.floor(upper.length / 2)];
    const browPts = browIdx.map((i) => pt(lm, i, w, h));
    const browMidY = browPts.reduce((acc, p) => acc + p.y, 0) / browPts.length;
    const lidHeight = Math.max(faceWidth * 0.032, Math.min(faceWidth * 0.095, Math.abs(eyeMid.y - browMidY) * 0.64));
    const outDirX = outer.x >= inner.x ? 1 : -1;

    const fullUpperPoly = [
      ...upper,
      ...upper.slice().reverse().map((p, idx, arr) => {
        const t = idx / Math.max(1, arr.length - 1);
        return { x: p.x, y: p.y - lidHeight * (0.62 + 0.8 * Math.sin(t * Math.PI)) };
      }),
    ];

    const lCtx = rc.layerCtx;

    if (cfg.coolSafe) {
      lCtx.save();
      lCtx.clearRect(0, 0, w, h);
      rc.setFilter(lCtx, Math.max(2, 4.4 * blurUnit));
      const g = lCtx.createLinearGradient(eyeMid.x, eyeMid.y + lidHeight * 0.05, eyeMid.x, eyeMid.y - lidHeight * 1.28);
      g.addColorStop(0, hexToRgba(cfg.baseColor, clamp(cfg.baseAlpha * strength, 0, 0.72)));
      g.addColorStop(0.65, hexToRgba(cfg.baseColor, clamp(cfg.baseAlpha * strength * 0.55, 0, 0.45)));
      g.addColorStop(1, hexToRgba(cfg.baseColor, 0));
      lCtx.fillStyle = g;
      lCtx.beginPath();
      traceSmoothClosedPath(lCtx, fullUpperPoly);
      lCtx.fill();
      lCtx.filter = 'none';
      lCtx.restore();

      ctx.save();
      ctx.globalCompositeOperation = 'soft-light';
      ctx.globalAlpha = 0.78;
      ctx.drawImage(rc.layerCanvas, 0, 0);
      ctx.restore();

      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 0.28;
      ctx.drawImage(rc.layerCanvas, 0, 0);
      ctx.restore();
    } else {
      lCtx.save();
      lCtx.clearRect(0, 0, w, h);
      rc.setFilter(lCtx, Math.max(2, 4.4 * blurUnit));
      const g = lCtx.createLinearGradient(eyeMid.x, eyeMid.y + lidHeight * 0.08, eyeMid.x, eyeMid.y - lidHeight * 1.28);
      g.addColorStop(0, hexToRgba(cfg.creaseColor, clamp((cfg.creaseAlpha * 0.65 + cfg.baseAlpha * 0.5) * strength, 0, 0.68)));
      g.addColorStop(0.45, hexToRgba(cfg.baseColor, clamp(cfg.baseAlpha * strength, 0, 0.54)));
      g.addColorStop(1, hexToRgba(cfg.baseColor, 0));
      lCtx.fillStyle = g;
      lCtx.beginPath();
      traceSmoothClosedPath(lCtx, fullUpperPoly);
      lCtx.fill();
      lCtx.filter = 'none';
      lCtx.restore();

      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.drawImage(rc.layerCanvas, 0, 0);
      ctx.restore();
    }

    if (mode === 'smokey') {
      lCtx.save();
      lCtx.clearRect(0, 0, w, h);
      rc.setFilter(lCtx, Math.max(2, 4.2 * blurUnit));
      const smokeTip = { x: outer.x + outDirX * faceWidth * 0.068, y: outer.y - lidHeight * 0.72 };
      const upperMid = upper[Math.floor(upper.length * 0.45)];
      lCtx.fillStyle = hexToRgba(cfg.creaseColor, clamp(cfg.creaseAlpha * strength, 0, 0.68));
      lCtx.beginPath();
      traceSmoothClosedPath(lCtx, [upperMid, outer, smokeTip, { x: eyeMid.x, y: eyeMid.y - lidHeight * 0.95 }]);
      lCtx.fill();
      lCtx.strokeStyle = hexToRgba(cfg.creaseColor, clamp(cfg.lowerAlpha * strength, 0, 0.48));
      lCtx.lineWidth = Math.max(2.6, faceWidth * 0.028);
      lCtx.lineCap = 'round';
      lCtx.beginPath();
      traceSmoothOpenPath(lCtx, lower.slice(0, 7).map((p) => ({ x: p.x, y: p.y + faceWidth * 0.01 })));
      lCtx.stroke();
      lCtx.filter = 'none';
      lCtx.restore();

      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.drawImage(rc.layerCanvas, 0, 0);
      ctx.restore();
    } else if (mode === 'cutCrease') {
      lCtx.save();
      lCtx.clearRect(0, 0, w, h);
      rc.setFilter(lCtx, Math.max(1.8, 2.8 * blurUnit));
      const socketCurve = upper.map((p, idx) => {
        const t = idx / Math.max(1, upper.length - 1);
        return { x: p.x, y: p.y - lidHeight * (0.58 + 0.34 * Math.sin(t * Math.PI)) };
      });
      lCtx.strokeStyle = hexToRgba(cfg.creaseColor, clamp(cfg.creaseAlpha * strength, 0, 0.66));
      lCtx.lineWidth = Math.max(2.4, faceWidth * 0.026);
      lCtx.lineCap = 'round';
      lCtx.beginPath();
      traceSmoothOpenPath(lCtx, socketCurve);
      lCtx.stroke();

      const oTip = { x: outer.x + outDirX * faceWidth * 0.056, y: outer.y - lidHeight * 0.56 };
      lCtx.fillStyle = hexToRgba(cfg.creaseColor, clamp(cfg.creaseAlpha * 0.85 * strength, 0, 0.56));
      lCtx.beginPath();
      traceSmoothClosedPath(lCtx, [upper[5], outer, oTip, socketCurve[6]]);
      lCtx.fill();
      lCtx.filter = 'none';
      lCtx.restore();

      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.drawImage(rc.layerCanvas, 0, 0);
      ctx.restore();

      const cutPoly = [
        ...upper.slice(0, 6),
        ...upper.slice(0, 6).reverse().map((p, idx, arr) => {
          const t = 1 - idx / Math.max(1, arr.length - 1);
          return { x: p.x, y: p.y - lidHeight * (0.36 + 0.24 * Math.sin(t * Math.PI * 0.8)) };
        }),
      ];
      lCtx.save();
      lCtx.clearRect(0, 0, w, h);
      rc.setFilter(lCtx, Math.max(1.0, 1.8 * blurUnit));
      lCtx.fillStyle = hexToRgba(cfg.cutColor || '#F5E1CB', clamp(0.68 * strength, 0, 0.68));
      lCtx.beginPath();
      traceSmoothClosedPath(lCtx, cutPoly);
      lCtx.fill();
      lCtx.filter = 'none';
      lCtx.restore();

      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 0.26;
      ctx.drawImage(rc.layerCanvas, 0, 0);
      ctx.restore();

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = 0.34;
      ctx.drawImage(rc.layerCanvas, 0, 0);
      ctx.restore();
    } else if (mode === 'dualTone') {
      const outerR = Math.max(8, faceWidth * 0.11);
      const center = { x: outer.x - outDirX * faceWidth * 0.015, y: outer.y - lidHeight * 0.28 };
      lCtx.save();
      lCtx.clearRect(0, 0, w, h);
      rc.setFilter(lCtx, Math.max(2, 4.0 * blurUnit));
      const g = lCtx.createRadialGradient(center.x, center.y, 0, center.x, center.y, outerR);
      g.addColorStop(0, hexToRgba(cfg.secondColor || cfg.creaseColor, clamp(0.72 * strength, 0, 0.72)));
      g.addColorStop(0.6, hexToRgba(cfg.secondColor || cfg.creaseColor, clamp(0.36 * strength, 0, 0.38)));
      g.addColorStop(1, hexToRgba(cfg.secondColor || cfg.creaseColor, 0));
      lCtx.fillStyle = g;
      lCtx.beginPath();
      lCtx.arc(center.x, center.y, outerR, 0, Math.PI * 2);
      lCtx.fill();
      lCtx.filter = 'none';
      lCtx.restore();

      ctx.save();
      ctx.globalCompositeOperation = cfg.coolSafe ? 'soft-light' : 'multiply';
      ctx.globalAlpha = cfg.coolSafe ? 0.9 : 0.72;
      ctx.drawImage(rc.layerCanvas, 0, 0);
      ctx.restore();

      if (cfg.coolSafe) {
        ctx.save();
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 0.22;
        ctx.drawImage(rc.layerCanvas, 0, 0);
        ctx.restore();
      }
    } else {
      const outerR = Math.max(6, faceWidth * 0.088);
      lCtx.save();
      lCtx.clearRect(0, 0, w, h);
      rc.setFilter(lCtx, Math.max(2, 4.0 * blurUnit));
      const g = lCtx.createRadialGradient(outer.x, outer.y - lidHeight * 0.16, 0, outer.x, outer.y - lidHeight * 0.16, outerR);
      g.addColorStop(0, hexToRgba(cfg.creaseColor, clamp(cfg.creaseAlpha * 0.75 * strength, 0, 0.52)));
      g.addColorStop(1, hexToRgba(cfg.creaseColor, 0));
      lCtx.fillStyle = g;
      lCtx.beginPath();
      lCtx.arc(outer.x, outer.y - lidHeight * 0.16, outerR, 0, Math.PI * 2);
      lCtx.fill();
      lCtx.filter = 'none';
      lCtx.restore();

      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.drawImage(rc.layerCanvas, 0, 0);
      ctx.restore();
    }

    if (mode !== 'smokey' && (cfg.lowerAlpha ?? 0) > 0.02) {
      lCtx.save();
      lCtx.clearRect(0, 0, w, h);
      rc.setFilter(lCtx, Math.max(1.5, 3.0 * blurUnit));
      lCtx.strokeStyle = hexToRgba(cfg.coolSafe ? cfg.secondColor || cfg.creaseColor : cfg.creaseColor, clamp(cfg.lowerAlpha * strength, 0, 0.36));
      lCtx.lineWidth = Math.max(2, faceWidth * 0.022);
      lCtx.lineCap = 'round';
      lCtx.beginPath();
      traceSmoothOpenPath(lCtx, lower.slice(0, 5).map((p) => ({ x: p.x, y: p.y + faceWidth * 0.009 })));
      lCtx.stroke();
      lCtx.filter = 'none';
      lCtx.restore();

      ctx.save();
      ctx.globalCompositeOperation = cfg.coolSafe ? 'soft-light' : 'multiply';
      ctx.drawImage(rc.layerCanvas, 0, 0);
      ctx.restore();
    }

    if ((cfg.aegyoSal ?? 0) > 0.04) {
      const aStrength = clamp(cfg.aegyoSal * strength, 0, 0.62);
      lCtx.save();
      lCtx.clearRect(0, 0, w, h);
      rc.setFilter(lCtx, Math.max(1.4, 2.8 * blurUnit));
      lCtx.strokeStyle = `rgba(255, 250, 246, ${aStrength})`;
      lCtx.lineWidth = Math.max(2.4, faceWidth * 0.022);
      lCtx.lineCap = 'round';
      lCtx.beginPath();
      traceSmoothOpenPath(lCtx, lower.slice(2, 7).map((p) => ({ x: p.x, y: p.y + faceWidth * 0.017 })));
      lCtx.stroke();
      lCtx.filter = 'none';
      lCtx.restore();

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.drawImage(rc.layerCanvas, 0, 0);
      ctx.restore();

      const creaseAlpha = clamp((cfg.aegyoShadow ?? aStrength * 0.5) * strength, 0, 0.36);
      if (creaseAlpha > 0.02) {
        lCtx.save();
        lCtx.clearRect(0, 0, w, h);
        rc.setFilter(lCtx, Math.max(1.0, 2.0 * blurUnit));
        lCtx.strokeStyle = hexToRgba('#786058', creaseAlpha);
        lCtx.lineWidth = Math.max(1.1, faceWidth * 0.0085);
        lCtx.lineCap = 'round';
        lCtx.beginPath();
        traceSmoothOpenPath(
          lCtx,
          lower.slice(2, 7).map((p, idx) => ({
            x: p.x,
            y: p.y + faceWidth * (0.032 + (idx >= 1 && idx <= 3 ? 0.005 : 0)),
          }))
        );
        lCtx.stroke();
        lCtx.filter = 'none';
        lCtx.restore();

        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        ctx.drawImage(rc.layerCanvas, 0, 0);
        ctx.restore();
      }
    }
  }

  drawLowerDrop(rc, lowerIdx, strength) {
    const { ctx, w, h, lm, faceWidth, blurUnit, preset } = rc;
    const cfg = preset.eyeshadow.lowerDrop;
    const lower = lowerIdx.map((i) => pt(lm, i, w, h));
    const outer = lower[0];
    const inner = lower[lower.length - 1];
    const outDirX = outer.x >= inner.x ? 1 : -1;
    const dropStr = clamp((cfg.strength ?? 0) * strength, 0, 1);

    const shifted = lower.map((p, idx) => {
      if (idx > 4) return { ...p };
      const weight = 1 - idx / 4.5;
      return {
        x: p.x + outDirX * faceWidth * 0.009 * weight * dropStr,
        y: p.y + faceWidth * 0.019 * weight * dropStr,
      };
    });

    const lCtx = rc.layerCtx;
    lCtx.save();
    lCtx.clearRect(0, 0, w, h);
    rc.setFilter(lCtx, Math.max(0.8, 1.5 * blurUnit));
    lCtx.fillStyle = `rgba(255, 250, 246, ${clamp((cfg.innerGlow ?? 0.26) * dropStr, 0, 0.36)})`;
    lCtx.beginPath();
    traceSmoothClosedPath(lCtx, [...lower.slice(0, 5), ...shifted.slice(0, 5).reverse()]);
    lCtx.fill();
    lCtx.filter = 'none';
    lCtx.restore();

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.drawImage(rc.layerCanvas, 0, 0);
    ctx.restore();

    lCtx.save();
    lCtx.clearRect(0, 0, w, h);
    rc.setFilter(lCtx, Math.max(0.9, 1.5 * blurUnit));
    lCtx.strokeStyle = hexToRgba(cfg.color || '#5A4440', clamp(0.46 * dropStr, 0, 0.52));
    lCtx.lineWidth = Math.max(1.2, faceWidth * 0.0095);
    lCtx.lineCap = 'round';
    lCtx.beginPath();
    traceSmoothOpenPath(lCtx, shifted.slice(0, 5));
    lCtx.stroke();
    lCtx.filter = 'none';
    lCtx.restore();

    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(rc.layerCanvas, 0, 0);
    ctx.restore();

    return shifted;
  }

  drawShimmer(rc, upperIdx, lowerIdx, browIdx, strength, seed) {
    const { ctx, w, h, lm, faceWidth, preset } = rc;
    const cfg = preset.eyeshadow.shimmer;
    const upper = upperIdx.map((i) => pt(lm, i, w, h));
    const lower = lowerIdx.map((i) => pt(lm, i, w, h));
    const inner = upper[0];
    const eyeMid = upper[Math.floor(upper.length / 2)];
    const browPts = browIdx.map((i) => pt(lm, i, w, h));
    const browMidY = browPts.reduce((acc, p) => acc + p.y, 0) / browPts.length;
    const lidHeight = Math.max(faceWidth * 0.032, Math.min(faceWidth * 0.095, Math.abs(eyeMid.y - browMidY) * 0.64));
    const rand = mulberry32(seed);

    const drawStar = (c, x, y, size, color, alpha) => {
      c.save();
      c.fillStyle = hexToRgba(color, alpha);
      c.beginPath();
      c.moveTo(x, y - size);
      c.quadraticCurveTo(x + size * 0.14, y - size * 0.14, x + size, y);
      c.quadraticCurveTo(x + size * 0.14, y + size * 0.14, x, y + size);
      c.quadraticCurveTo(x - size * 0.14, y + size * 0.14, x - size, y);
      c.quadraticCurveTo(x - size * 0.14, y - size * 0.14, x, y - size);
      c.closePath();
      c.fill();
      c.restore();
    };

    const sAlpha = clamp((cfg.alpha ?? 0.65) * strength, 0, 0.92);
    const lCtx = rc.layerCtx;
    lCtx.save();
    lCtx.clearRect(0, 0, w, h);

    const cx = eyeMid.x;
    const cy = eyeMid.y - lidHeight * 0.3;
    const rx = faceWidth * 0.072;
    const ry = lidHeight * 0.42;
    lCtx.save();
    lCtx.translate(cx, cy);
    lCtx.scale(1, ry / Math.max(1, rx));
    const g = lCtx.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, hexToRgba(cfg.glowColor || '#FFFFFF', sAlpha * 0.56));
    g.addColorStop(0.55, hexToRgba(cfg.glowColor || '#FFFFFF', sAlpha * 0.24));
    g.addColorStop(1, hexToRgba(cfg.glowColor || '#FFFFFF', 0));
    lCtx.fillStyle = g;
    lCtx.beginPath();
    lCtx.arc(0, 0, rx, 0, Math.PI * 2);
    lCtx.fill();
    lCtx.restore();

    const icAlpha = clamp((cfg.innerCornerAlpha ?? 0.5) * strength, 0, 0.78);
    if (icAlpha > 0.05) {
      const ir = faceWidth * 0.036;
      const gIn = lCtx.createRadialGradient(inner.x, inner.y + faceWidth * 0.004, 0, inner.x, inner.y + faceWidth * 0.004, ir);
      gIn.addColorStop(0, hexToRgba(cfg.sparkleColor || '#FFFFFF', icAlpha * 0.78));
      gIn.addColorStop(0.5, hexToRgba(cfg.glowColor || '#FFFFFF', icAlpha * 0.3));
      gIn.addColorStop(1, hexToRgba(cfg.glowColor || '#FFFFFF', 0));
      lCtx.fillStyle = gIn;
      lCtx.beginPath();
      lCtx.arc(inner.x, inner.y + faceWidth * 0.004, ir, 0, Math.PI * 2);
      lCtx.fill();
    }

    const count = cfg.density ?? 14;
    for (let i = 0; i < count; i++) {
      const gx = cx + (rand() - 0.5) * faceWidth * 0.11;
      const gy = cy + (rand() - 0.5) * lidHeight * 0.56;
      const gr = faceWidth * (0.0018 + rand() * 0.003);
      const ga = sAlpha * (0.45 + rand() * 0.5);
      if (i < 4) drawStar(lCtx, gx, gy, gr * 2.8, cfg.sparkleColor || '#FFFFFF', ga * 0.92);
      else {
        lCtx.fillStyle = hexToRgba(cfg.sparkleColor || '#FFFFFF', ga);
        lCtx.beginPath();
        lCtx.arc(gx, gy, gr, 0, Math.PI * 2);
        lCtx.fill();
      }
    }

    const agAlpha = clamp((cfg.aegyoGlitter ?? 0.5) * strength, 0, 0.85);
    if (agAlpha > 0.06) {
      for (let i = 0; i < 6; i++) {
        const p = sampleCurve(lower, 0.3 + rand() * 0.42);
        const gy = p.y + faceWidth * (0.014 + rand() * 0.008);
        const gr = faceWidth * (0.0018 + rand() * 0.0024);
        if (i === 0) drawStar(lCtx, p.x, gy, gr * 2.6, cfg.sparkleColor || '#FFFFFF', agAlpha * 0.9);
        else {
          lCtx.fillStyle = hexToRgba(cfg.sparkleColor || '#FFFFFF', agAlpha * (0.5 + rand() * 0.45));
          lCtx.beginPath();
          lCtx.arc(p.x, gy, gr, 0, Math.PI * 2);
          lCtx.fill();
        }
      }
    }
    lCtx.restore();

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.drawImage(rc.layerCanvas, 0, 0);
    ctx.restore();
  }

  drawEyeliner(rc, upperIdx, strength) {
    const { ctx, w, h, lm, faceWidth, blurUnit, preset } = rc;
    const cfg = preset.eyeliner;
    const style = cfg.style || 'smokedFlat';
    const upper = upperIdx.map((i) => pt(lm, i, w, h));
    const inner = upper[0];
    const outer = upper[upper.length - 1];
    const prev = upper[upper.length - 2];

    const spanX = outer.x - inner.x;
    const spanY = outer.y - inner.y;
    const eyeLen = Math.max(1, Math.hypot(spanX, spanY));
    const outDirX = spanX / eyeLen;
    const outDirY = spanY / eyeLen;

    const wingLen = faceWidth * (cfg.wingScale ?? 0.024);
    let liftY = -wingLen * 0.14;
    if (style === 'puppy') liftY = wingLen * 0.24;
    else if (style === 'catFox') liftY = -wingLen * 0.36;
    else if (style === 'colored') liftY = -wingLen * 0.22;
    else if (style === 'tightline') liftY = wingLen * 0.02;

    const wingTip = {
      x: outer.x + outDirX * wingLen * (style === 'tightline' ? 0.65 : 0.96),
      y: outer.y + outDirY * wingLen * 0.2 + liftY,
    };

    const drawPass = (composite, alphaScale) => {
      const lCtx = rc.layerCtx;
      lCtx.save();
      lCtx.clearRect(0, 0, w, h);
      const soft = Math.max(style === 'catFox' ? 1.15 : 0.6, cfg.softness ?? 1.3);
      rc.setFilter(lCtx, Math.max(0.6, soft * blurUnit));
      lCtx.lineCap = 'round';
      lCtx.lineJoin = 'round';
      const baseWidth = Math.max(1.2, faceWidth * (cfg.widthScale ?? 0.012));

      for (let i = 1; i < upper.length; i++) {
        const t = i / (upper.length - 1);
        lCtx.lineWidth = baseWidth * (0.45 + 0.78 * Math.sin(Math.min(1, t * 1.1) * Math.PI * 0.5));
        lCtx.strokeStyle = hexToRgba(cfg.color, clamp(cfg.alpha * strength * alphaScale, 0, 0.88));
        lCtx.beginPath();
        lCtx.moveTo(upper[i - 1].x, upper[i - 1].y - baseWidth * 0.2);
        lCtx.lineTo(upper[i].x, upper[i].y - baseWidth * 0.2);
        lCtx.stroke();
      }

      const steps = 4;
      for (let s = 0; s < steps; s++) {
        const t0 = s / steps;
        const t1 = (s + 1) / steps;
        const p0 = { x: outer.x + (wingTip.x - outer.x) * t0, y: outer.y - baseWidth * 0.2 + (wingTip.y - (outer.y - baseWidth * 0.2)) * t0 };
        const p1 = { x: outer.x + (wingTip.x - outer.x) * t1, y: outer.y - baseWidth * 0.2 + (wingTip.y - (outer.y - baseWidth * 0.2)) * t1 };
        lCtx.lineWidth = Math.max(0.55, baseWidth * (1.06 - t0 * 0.88));
        lCtx.strokeStyle = hexToRgba(cfg.color, clamp(cfg.alpha * strength * alphaScale * (1 - t0 * 0.45), 0, 0.85));
        lCtx.beginPath();
        lCtx.moveTo(p0.x, p0.y);
        lCtx.lineTo(p1.x, p1.y);
        lCtx.stroke();
      }

      if (cfg.innerFlick) {
        const flickLen = faceWidth * 0.015;
        lCtx.lineWidth = Math.max(0.65, baseWidth * 0.52);
        lCtx.strokeStyle = hexToRgba(cfg.color, clamp(cfg.alpha * strength * alphaScale * 0.82, 0, 0.78));
        lCtx.beginPath();
        lCtx.moveTo(inner.x, inner.y);
        lCtx.lineTo(inner.x - outDirX * flickLen, inner.y + flickLen * 0.24);
        lCtx.stroke();
      }

      if (style !== 'tightline') {
        lCtx.fillStyle = hexToRgba(cfg.color, clamp(cfg.alpha * strength * alphaScale * 0.24, 0, 0.28));
        lCtx.beginPath();
        traceSmoothClosedPath(lCtx, [prev, outer, wingTip]);
        lCtx.fill();
      }

      lCtx.filter = 'none';
      lCtx.restore();

      ctx.save();
      ctx.globalCompositeOperation = composite;
      ctx.drawImage(rc.layerCanvas, 0, 0);
      ctx.restore();
    };

    if (style === 'colored') {
      drawPass('multiply', 0.62);
      drawPass('soft-light', 0.54);
      drawPass('source-over', 0.34);
    } else {
      drawPass('multiply', 1.0);
    }
  }

  drawLashes(rc, upperIdx, lowerPts, strength) {
    const { ctx, w, h, lm, faceWidth, blurUnit, preset } = rc;
    const cfg = preset.lashes;
    const style = cfg.style || 'natural';
    const upper = upperIdx.map((i) => pt(lm, i, w, h));
    const inner = upper[0];
    const outer = upper[upper.length - 1];
    const outSignX = outer.x >= inner.x ? 1 : -1;

    const lCtx = rc.layerCtx;
    lCtx.save();
    lCtx.clearRect(0, 0, w, h);
    rc.setFilter(lCtx, Math.max(0.28, 0.48 * blurUnit));
    lCtx.lineCap = 'round';

    lCtx.strokeStyle = hexToRgba(cfg.color, clamp(cfg.alpha * strength * 0.72, 0, 0.72));
    lCtx.lineWidth = Math.max(1.0, faceWidth * 0.0085);
    lCtx.beginPath();
    traceSmoothOpenPath(lCtx, upper.slice(1));
    lCtx.stroke();

    if (style === 'idolCluster') {
      const clusters = Math.max(7, cfg.density ?? 8);
      const baseLen = faceWidth * (cfg.lengthScale ?? 0.034) * 0.8;
      for (let i = 0; i < 14; i++) {
        const u = i / 13;
        const base = sampleCurve(upper, 0.14 + u * 0.8);
        const flen = baseLen * (0.48 + 0.25 * Math.sin(u * Math.PI));
        const fsplay = (u - 0.34) * 0.52 * outSignX;
        lCtx.strokeStyle = hexToRgba(cfg.color, clamp(cfg.alpha * strength * 0.45, 0, 0.48));
        lCtx.lineWidth = Math.max(0.6, faceWidth * 0.0034);
        lCtx.beginPath();
        lCtx.moveTo(base.x, base.y + faceWidth * 0.001);
        lCtx.quadraticCurveTo(base.x + fsplay * flen * 0.4, base.y - flen * 0.55, base.x + fsplay * flen, base.y - flen * 0.9);
        lCtx.stroke();
      }
      for (let i = 0; i < clusters; i++) {
        const u = i / Math.max(1, clusters - 1);
        const t = 0.16 + u * 0.77;
        const centerBase = sampleCurve(upper, t);
        const bLeft = sampleCurve(upper, Math.max(0.08, t - 0.022));
        const bRight = sampleCurve(upper, Math.min(0.98, t + 0.022));
        const roundBoost = 0.68 + 0.38 * Math.sin(u * Math.PI) + u * ((cfg.outerBoost ?? 1.18) - 1) * 0.38;
        const len = baseLen * roundBoost;
        const fanX = (u - 0.36) * 0.6 * outSignX;
        const tip = { x: centerBase.x + fanX * len, y: centerBase.y - len * 0.92 };
        lCtx.fillStyle = hexToRgba(cfg.color, clamp(cfg.alpha * strength * 0.82, 0, 0.78));
        lCtx.beginPath();
        lCtx.moveTo(bLeft.x, bLeft.y + faceWidth * 0.001);
        lCtx.quadraticCurveTo((bLeft.x + tip.x) * 0.5 + fanX * len * 0.06, bLeft.y - len * 0.44, tip.x, tip.y);
        lCtx.quadraticCurveTo((bRight.x + tip.x) * 0.5 + fanX * len * 0.06, bRight.y - len * 0.44, bRight.x, bRight.y + faceWidth * 0.001);
        lCtx.closePath();
        lCtx.fill();
      }
      if (cfg.lowerLashes !== false) {
        const lowCount = 6;
        const lowLen = faceWidth * 0.014;
        for (let i = 0; i < lowCount; i++) {
          const u = i / (lowCount - 1);
          const base = sampleCurve(lowerPts, 0.14 + u * 0.56);
          const splay = (0.42 - u * 0.52) * outSignX;
          lCtx.strokeStyle = hexToRgba(cfg.color, clamp(cfg.alpha * strength * 0.48, 0, 0.48));
          lCtx.lineWidth = Math.max(0.55, faceWidth * 0.003);
          lCtx.beginPath();
          lCtx.moveTo(base.x, base.y + faceWidth * 0.001);
          lCtx.quadraticCurveTo(base.x + splay * lowLen * 0.22, base.y + lowLen * 0.48, base.x + splay * lowLen * 0.6, base.y + lowLen * (0.92 - u * 0.22));
          lCtx.stroke();
        }
      }
    } else if (style === 'foxWing') {
      const count = cfg.density ?? 18;
      const baseLen = faceWidth * (cfg.lengthScale ?? 0.038);
      for (let i = 0; i < count; i++) {
        const u = i / Math.max(1, count - 1);
        const base = sampleCurve(upper, 0.18 + u * 0.81);
        const sweep = u < 0.35 ? 0.45 + u * 0.8 : 0.72 + Math.pow((u - 0.35) / 0.65, 1.15) * ((cfg.outerBoost ?? 1.7) - 0.72);
        const len = baseLen * sweep;
        const splay = (0.1 + u * 0.95) * outSignX;
        lCtx.strokeStyle = hexToRgba(cfg.color, clamp(cfg.alpha * strength * (0.45 + u * 0.5), 0, 0.88));
        lCtx.lineWidth = Math.max(0.75, faceWidth * (0.004 + u * 0.0032));
        lCtx.beginPath();
        lCtx.moveTo(base.x, base.y);
        lCtx.quadraticCurveTo(base.x + splay * len * 0.38, base.y - len * 0.48, base.x + splay * len * 0.88, base.y - len * (0.82 - u * 0.32));
        lCtx.stroke();
      }
      if (cfg.lowerLashes !== false) {
        const lowLen = faceWidth * 0.015;
        for (let i = 0; i < 4; i++) {
          const u = i / 3;
          const base = sampleCurve(lowerPts, 0.06 + u * 0.3);
          lCtx.strokeStyle = hexToRgba(cfg.color, clamp(cfg.alpha * strength * 0.48, 0, 0.46));
          lCtx.lineWidth = Math.max(0.55, faceWidth * 0.0028);
          lCtx.beginPath();
          lCtx.moveTo(base.x, base.y);
          lCtx.lineTo(base.x + outSignX * lowLen * 0.65, base.y + lowLen * 0.82);
          lCtx.stroke();
        }
      }
    } else {
      const count = cfg.density ?? 12;
      const baseLen = faceWidth * (cfg.lengthScale ?? 0.026);
      const outerBoost = cfg.outerBoost ?? 1.22;
      for (let i = 0; i < count; i++) {
        const u = i / Math.max(1, count - 1);
        const base = sampleCurve(upper, 0.2 + u * 0.79);
        const len = baseLen * (0.62 + 0.38 * Math.sin(u * Math.PI * 0.85) + u * (outerBoost - 1) * 0.8);
        const splay = (u - 0.32) * 0.65 * outSignX;
        lCtx.strokeStyle = hexToRgba(cfg.color, clamp(cfg.alpha * strength * (0.48 + 0.38 * u), 0, 0.74));
        lCtx.lineWidth = Math.max(0.7, faceWidth * (0.0044 + 0.002 * u));
        lCtx.beginPath();
        lCtx.moveTo(base.x, base.y + faceWidth * 0.001);
        lCtx.quadraticCurveTo(base.x + splay * len * 0.5, base.y - len * 0.55, base.x + splay * len * 1.05, base.y - len * (0.86 - u * 0.2));
        lCtx.stroke();
      }
    }

    lCtx.filter = 'none';
    lCtx.restore();

    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(rc.layerCanvas, 0, 0);
    ctx.restore();
  }
}
