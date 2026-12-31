/**
 * Foundation Studio Pass + 100% On-Device Skin Tone Analyzer
 * - Pure local cheek pixel sampling -> undertone & depth recommendation (0 upload)
 * - Soft skin smoothing (1/4 downsampled blur preserving real pores & freckles)
 * - 7 Asian foundation / tone-up shades with soft jawline-to-neck feathering (no mask line!)
 * - Targeted peach-neutral tear-trough (淚溝/黑眼圈) & nasolabial (法令紋) brightening concealer
 * - 3 finishes: dewy (水光奶油肌) / satin (微霧緞光肌) / matte (柔霧控油肌)
 */

import { VisualPass } from '../core/visual-pass.js';
import {
  FACE_OVAL,
  OUTER_LIP,
  SUBJ_RIGHT_EYE_UPPER,
  SUBJ_RIGHT_EYE_LOWER,
  SUBJ_LEFT_EYE_UPPER,
  SUBJ_LEFT_EYE_LOWER,
  SUBJ_RIGHT_BROW,
  SUBJ_LEFT_BROW,
  clamp,
  hexToRgba,
  pt,
  traceSmoothClosedPath,
  traceSmoothOpenPath,
} from '../core/canvas-utils.js';
import { getFoundationShadeById } from '../presets.js';

function rgbToHex(r, g, b) {
  const to = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${to(r)}${to(g)}${to(b)}`;
}

/**
 * Pure local cheek skin sampling (avoids eyes, lips, brows, and hair edges).
 * Returns skin undertone/depth description + recommended Asian foundation shadeId.
 * @param {HTMLCanvasElement} sourceCanvas
 * @param {import('../core/types.js').NormalizedLandmark[]} landmarks
 * @returns {import('../core/types.js').SkinAnalysisResult | null}
 */
export function analyzeSkinTone(sourceCanvas, landmarks) {
  if (!sourceCanvas || !landmarks || landmarks.length < 468) return null;
  const w = sourceCanvas.width;
  const h = sourceCanvas.height;
  const ctx = sourceCanvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  // Mid-cheek neutral sample anchors (left & right cheeks + forehead center)
  const anchors = [
    { idx: 50, radius: 10 },
    { idx: 280, radius: 10 },
    { idx: 117, radius: 8 },
    { idx: 346, radius: 8 },
    { idx: 151, radius: 8 }, // lower forehead
  ];

  const samples = [];
  for (const a of anchors) {
    const p = pt(landmarks, a.idx, w, h);
    const x0 = Math.max(0, Math.round(p.x - a.radius));
    const y0 = Math.max(0, Math.round(p.y - a.radius));
    const size = Math.min(a.radius * 2, w - x0, h - y0);
    if (size < 4) continue;
    const data = ctx.getImageData(x0, y0, size, size).data;
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      // Exclude extreme specular glare or dark hair/shadow outliers
      if (lum > 65 && lum < 245) {
        samples.push({ r, g, b, lum });
      }
    }
  }
  if (samples.length < 20) return null;

  // Robust trimmed mean (middle 60% by luminance)
  samples.sort((a, b) => a.lum - b.lum);
  const start = Math.floor(samples.length * 0.2);
  const end = Math.ceil(samples.length * 0.8);
  let sr = 0;
  let sg = 0;
  let sb = 0;
  let count = 0;
  for (let i = start; i < end; i++) {
    sr += samples[i].r;
    sg += samples[i].g;
    sb += samples[i].b;
    count++;
  }
  const r = sr / count;
  const g = sg / count;
  const b = sb / count;
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;

  // Simple perceptual undertone heuristic calibrated for East Asian skin in daylight
  const warmIndex = r - b;         // higher = warmer / golden
  const greenBias = (g - (r + b) * 0.5); // less negative = subtle olive shift

  let depth = 'medium';
  let depthLabel = '自然膚色';
  if (lum >= 188) { depth = 'fair'; depthLabel = '白皙'; }
  else if (lum >= 164) { depth = 'light'; depthLabel = '偏白自然'; }
  else if (lum < 140) { depth = 'tan'; depthLabel = '健康小麥'; }

  let undertone = 'neutral';
  let undertoneLabel = '中性調和';
  if (warmIndex < 28) {
    undertone = 'cool';
    undertoneLabel = '冷調偏粉';
  } else if (greenBias > -16 && warmIndex >= 28 && warmIndex <= 58) {
    undertone = 'olive';
    undertoneLabel = '微橄欖調';
  } else if (warmIndex > 48) {
    undertone = 'warm';
    undertoneLabel = '暖調偏黃';
  }

  let shadeId = 'ivory21N';
  if (depth === 'tan') shadeId = 'sand25W';
  else if (undertone === 'olive') shadeId = 'olive23O';
  else if (depth === 'fair' && undertone === 'cool') shadeId = 'porcelain17C';
  else if (undertone === 'warm' && depth === 'light') shadeId = 'warm21W';
  else if (undertone === 'warm' && depth === 'medium') shadeId = 'warm21W';
  else if (undertone === 'cool') shadeId = 'porcelain17C';
  else shadeId = 'ivory21N';

  const shade = getFoundationShadeById(shadeId);
  return {
    shadeId,
    undertoneLabel,
    depthLabel,
    avgHex: rgbToHex(r, g, b),
    recommendedShadeName: shade ? shade.name : '#21N 自然象牙',
    summary: `${depthLabel}・${undertoneLabel}`,
  };
}

export class FoundationPass extends VisualPass {
  constructor() {
    super('foundation');
  }

  isEnabled(rc) {
    return (
      rc.strengths.base > 0.01 ||
      rc.strengths.coverage > 0.01 ||
      rc.strengths.concealer > 0.01
    );
  }

  apply(rc) {
    const { ctx, srcCanvas, w, h, lm, faceWidth, blurUnit, preset, strengths } = rc;
    const baseCfg = preset.base || {};
    const finish = baseCfg.finish || 'dewy';
    const shade = getFoundationShadeById(baseCfg.shadeId) || getFoundationShadeById('natural');

    // 1. Soft pore-preserving skin smoothing
    const smoothAlpha = clamp((baseCfg.smooth ?? 0.25) * strengths.base, 0, 0.38);
    if (smoothAlpha > 0.02) {
      rc.applyDownsampledBlur(srcCanvas, rc.layerCanvas, 2);
      const sw = rc.smallCanvas.width;
      const sh = rc.smallCanvas.height;
      const sCtx = rc.smallCtx;
      sCtx.save();
      sCtx.clearRect(0, 0, sw, sh);
      rc.setFilter(sCtx, 1.6);
      this.traceFaceSkinMask(sCtx, lm, sw, sh);
      sCtx.fillStyle = '#000';
      sCtx.fill('evenodd');
      sCtx.filter = 'none';
      sCtx.restore();

      const sbCtx = rc.smallBlurCtx;
      sbCtx.save();
      sbCtx.clearRect(0, 0, sw, sh);
      sbCtx.drawImage(rc.smallCanvas, 0, 0);
      sbCtx.globalCompositeOperation = 'source-in';
      sbCtx.drawImage(rc.layerCanvas, 0, 0, sw, sh);
      sbCtx.restore();

      ctx.save();
      ctx.globalAlpha = smoothAlpha;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(rc.smallBlurCanvas, 0, 0, w, h);
      ctx.restore();
    }

    // 2. Foundation shade & tone correction + soft neck transition (prevents white-face mask line)
    const covStrength = strengths.coverage;
    if (covStrength > 0.02) {
      const shadeHex = shade && shade.id !== 'natural' ? shade.hex : (baseCfg.toneTint || '#FFF5EE');
      const isToneUp = shade?.id === 'lavenderToneUp';
      const baseToneWeight = shade?.id === 'natural'
        ? clamp(((baseCfg.toneAlpha ?? 0.08) + (baseCfg.brighten ?? 0.08) * 0.4) * covStrength, 0, 0.24)
        : clamp((isToneUp ? 0.32 : 0.42) * covStrength, 0, isToneUp ? 0.38 : 0.52);

      // Soft-light lift keeps real underlying skin texture & facial depth
      const sw = rc.smallCanvas.width;
      const sh = rc.smallCanvas.height;
      const sCtx = rc.smallCtx;
      sCtx.save();
      sCtx.clearRect(0, 0, sw, sh);
      rc.setFilter(sCtx, 2.8);
      this.traceFaceSkinMask(sCtx, lm, sw, sh);
      sCtx.fillStyle = hexToRgba(shadeHex, baseToneWeight);
      sCtx.fill('evenodd');
      sCtx.filter = 'none';
      sCtx.restore();

      ctx.save();
      ctx.globalCompositeOperation = 'soft-light';
      ctx.drawImage(rc.smallCanvas, 0, 0, w, h);
      ctx.restore();

      // Gentle true-pigment veil for non-natural shades so #17C / #23O / #25W / lavender read clearly
      if (shade && shade.id !== 'natural') {
        const veilAlpha = clamp((isToneUp ? 0.14 : shade.id === 'sand25W' ? 0.22 : 0.16) * covStrength, 0, 0.26);
        sCtx.save();
        sCtx.clearRect(0, 0, sw, sh);
        rc.setFilter(sCtx, 3.0);
        this.traceFaceSkinMask(sCtx, lm, sw, sh);
        sCtx.fillStyle = hexToRgba(shadeHex, veilAlpha);
        sCtx.fill('evenodd');
        sCtx.filter = 'none';
        sCtx.restore();

        ctx.save();
        ctx.globalCompositeOperation = shade.id === 'sand25W' ? 'multiply' : 'source-over';
        ctx.drawImage(rc.smallCanvas, 0, 0, w, h);
        ctx.restore();

        // Anti-mask-line feathered jawline-to-neck blend gradient
        this.drawNeckTransition(ctx, w, h, lm, faceWidth, shadeHex, veilAlpha * 0.72, rc);
      }
    }

    // 3. Targeted under-eye tear-trough (淚溝/黑眼圈) + nasolabial fold (法令紋) concealer
    const concStrength = strengths.concealer;
    if (concStrength > 0.02) {
      this.drawConcealerLayer(ctx, w, h, lm, faceWidth, blurUnit, concStrength, rc);
    }

    // 4. Finish physics: dewy (水光奶油肌) / satin (微霧緞光肌) / matte (柔霧控油肌)
    this.drawFinishLayer(ctx, w, h, lm, faceWidth, baseCfg, finish, strengths.base, rc);
  }

  traceFaceSkinMask(c, lm, w, h) {
    c.beginPath();
    traceSmoothClosedPath(c, FACE_OVAL.map((i) => pt(lm, i, w, h)));
    traceSmoothClosedPath(c, [...SUBJ_RIGHT_EYE_UPPER, ...SUBJ_RIGHT_EYE_LOWER.slice(1, -1)].map((i) => pt(lm, i, w, h)));
    traceSmoothClosedPath(c, [...SUBJ_LEFT_EYE_UPPER, ...SUBJ_LEFT_EYE_LOWER.slice(1, -1)].map((i) => pt(lm, i, w, h)));
    traceSmoothClosedPath(c, SUBJ_RIGHT_BROW.map((i) => pt(lm, i, w, h)));
    traceSmoothClosedPath(c, SUBJ_LEFT_BROW.map((i) => pt(lm, i, w, h)));
    traceSmoothClosedPath(c, OUTER_LIP.map((i) => pt(lm, i, w, h)));
  }

  drawNeckTransition(ctx, w, h, lm, faceWidth, shadeHex, alpha, rc) {
    if (alpha <= 0.02) return;
    const chin = pt(lm, 152, w, h);
    const jawL = pt(lm, 172, w, h);
    const jawR = pt(lm, 397, w, h);
    const topY = Math.min(jawL.y, jawR.y);
    const neckDepth = faceWidth * 0.34;
    const lCtx = rc.layerCtx;

    lCtx.save();
    lCtx.clearRect(0, 0, w, h);
    const grad = lCtx.createLinearGradient(chin.x, topY, chin.x, chin.y + neckDepth);
    grad.addColorStop(0, hexToRgba(shadeHex, alpha * 0.85));
    grad.addColorStop(0.45, hexToRgba(shadeHex, alpha * 0.42));
    grad.addColorStop(1, hexToRgba(shadeHex, 0));
    lCtx.fillStyle = grad;
    rc.setFilter(lCtx, Math.max(4, faceWidth * 0.04));
    lCtx.beginPath();
    lCtx.moveTo(jawL.x - faceWidth * 0.02, jawL.y);
    lCtx.quadraticCurveTo(chin.x, chin.y + faceWidth * 0.02, jawR.x + faceWidth * 0.02, jawR.y);
    lCtx.lineTo(chin.x + faceWidth * 0.24, chin.y + neckDepth);
    lCtx.lineTo(chin.x - faceWidth * 0.24, chin.y + neckDepth);
    lCtx.closePath();
    lCtx.fill();
    lCtx.filter = 'none';
    lCtx.restore();

    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    ctx.drawImage(rc.layerCanvas, 0, 0);
    ctx.restore();
  }

  drawConcealerLayer(ctx, w, h, lm, faceWidth, blurUnit, strength, rc) {
    const lCtx = rc.layerCtx;
    // Pass A: Soft peach-beige neutralizer over blue/purple dark circles
    lCtx.save();
    lCtx.clearRect(0, 0, w, h);
    rc.setFilter(lCtx, Math.max(2.6, 5.2 * blurUnit));

    const drawTrough = (ptsIdx, offsetY, rxScale, col, a) => {
      const p = pt(lm, ptsIdx, w, h);
      const r = faceWidth * rxScale;
      const g = lCtx.createRadialGradient(p.x, p.y + faceWidth * offsetY, 0, p.x, p.y + faceWidth * offsetY, r);
      g.addColorStop(0, hexToRgba(col, clamp(a)));
      g.addColorStop(0.55, hexToRgba(col, clamp(a * 0.45)));
      g.addColorStop(1, hexToRgba(col, 0));
      lCtx.fillStyle = g;
      lCtx.beginPath();
      lCtx.ellipse(p.x, p.y + faceWidth * offsetY, r * 1.35, r * 0.72, 0, 0, Math.PI * 2);
      lCtx.fill();
    };

    const peachAlpha = clamp(0.26 * strength, 0, 0.34);
    drawTrough(119, 0.036, 0.088, '#F6CCB6', peachAlpha);
    drawTrough(120, 0.028, 0.072, '#F7D6C2', peachAlpha * 0.9);
    drawTrough(348, 0.036, 0.088, '#F6CCB6', peachAlpha);
    drawTrough(349, 0.028, 0.072, '#F7D6C2', peachAlpha * 0.9);
    lCtx.filter = 'none';
    lCtx.restore();

    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(rc.layerCanvas, 0, 0);
    ctx.restore();

    // Pass B: Luminous lift inside tear-trough & nasolabial crease shadow lines
    lCtx.save();
    lCtx.clearRect(0, 0, w, h);
    rc.setFilter(lCtx, Math.max(2.0, 4.4 * blurUnit));
    const liftAlpha = clamp(0.22 * strength, 0, 0.32);

    lCtx.strokeStyle = `rgba(255, 249, 243, ${liftAlpha * 0.9})`;
    lCtx.lineCap = 'round';
    lCtx.lineWidth = Math.max(2.2, faceWidth * 0.036);
    // Nasolabial folds (法令紋陰影柔化提亮)
    lCtx.beginPath();
    traceSmoothOpenPath(lCtx, [129, 206, 216].map((i) => pt(lm, i, w, h)));
    lCtx.stroke();
    lCtx.beginPath();
    traceSmoothOpenPath(lCtx, [358, 426, 436].map((i) => pt(lm, i, w, h)));
    lCtx.stroke();
    // Tear-trough brightening arcs
    lCtx.lineWidth = Math.max(2.2, faceWidth * 0.044);
    lCtx.beginPath();
    traceSmoothOpenPath(lCtx, [119, 120, 121].map((i) => {
      const p = pt(lm, i, w, h);
      return { x: p.x, y: p.y + faceWidth * 0.022 };
    }));
    lCtx.stroke();
    lCtx.beginPath();
    traceSmoothOpenPath(lCtx, [348, 349, 350].map((i) => {
      const p = pt(lm, i, w, h);
      return { x: p.x, y: p.y + faceWidth * 0.022 };
    }));
    lCtx.stroke();
    lCtx.filter = 'none';
    lCtx.restore();

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.drawImage(rc.layerCanvas, 0, 0);
    ctx.restore();
  }

  drawFinishLayer(ctx, w, h, lm, faceWidth, baseCfg, finish, baseStrength, rc) {
    if (baseStrength <= 0.01) return;
    const lCtx = rc.layerCtx;

    if (finish === 'matte') {
      // Soft-focus oil-control T-zone dampening (subtle velvet mattifying without grayness)
      lCtx.save();
      lCtx.clearRect(0, 0, w, h);
      const addMatte = (idx, rxScale, a) => {
        const p = pt(lm, idx, w, h);
        const r = faceWidth * rxScale;
        const g = lCtx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
        g.addColorStop(0, `rgba(218, 200, 186, ${clamp(a)})`);
        g.addColorStop(1, 'rgba(218, 200, 186, 0)');
        lCtx.fillStyle = g;
        lCtx.beginPath();
        lCtx.arc(p.x, p.y, r, 0, Math.PI * 2);
        lCtx.fill();
      };
      const ma = clamp(0.18 * baseStrength, 0, 0.24);
      addMatte(151, 0.14, ma);
      addMatte(197, 0.08, ma * 0.85);
      addMatte(4, 0.075, ma * 0.78);
      addMatte(199, 0.09, ma * 0.65);
      lCtx.restore();

      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.drawImage(rc.layerCanvas, 0, 0);
      ctx.restore();
      return;
    }

    // dewy (stronger glass glow) or satin (balanced velvet glow)
    const mult = finish === 'dewy' ? 1.25 : 0.72;
    const hlAlpha = clamp((baseCfg.highlightAlpha ?? 0.22) * mult * baseStrength, 0, 0.44);
    if (hlAlpha <= 0.02) return;

    lCtx.save();
    lCtx.clearRect(0, 0, w, h);
    const addGlow = (idx, rxScale, a) => {
      const p = pt(lm, idx, w, h);
      const r = faceWidth * rxScale;
      const g = lCtx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
      g.addColorStop(0, `rgba(255, 252, 249, ${clamp(a)})`);
      g.addColorStop(0.5, `rgba(255, 248, 245, ${clamp(a * 0.36)})`);
      g.addColorStop(1, 'rgba(255, 248, 245, 0)');
      lCtx.fillStyle = g;
      lCtx.beginPath();
      lCtx.arc(p.x, p.y, r, 0, Math.PI * 2);
      lCtx.fill();
    };
    addGlow(168, 0.052, hlAlpha * 0.62);
    addGlow(197, 0.042, hlAlpha * 0.72);
    addGlow(4, 0.052, hlAlpha * 0.96);
    addGlow(116, 0.092, hlAlpha * 0.56);
    addGlow(345, 0.092, hlAlpha * 0.56);
    if (finish === 'dewy') {
      addGlow(151, 0.085, hlAlpha * 0.32); // forehead creamy sheen
      addGlow(199, 0.06, hlAlpha * 0.28);  // chin center
    }
    lCtx.restore();

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.drawImage(rc.layerCanvas, 0, 0);
    ctx.restore();
  }
}
