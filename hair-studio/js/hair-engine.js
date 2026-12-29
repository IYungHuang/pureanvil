/**
 * PureAnvil Hair & Beard Studio — Hair Dye (MediaPipe Hair Segmenter) & Hairstyle Overlay Engine
 * 100% local offline execution.
 */
import { HAIR_COLORS, HAIR_STYLE_LIST } from './hair-presets.js?v=17';

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export class HairEngine {
  constructor() {
    this.spriteCache = new Map();
    this.spriteMetrics = new Map(); // Auto-measured inner temple-to-temple opening of each hair sprite
    this.tintedCache = new Map();
    this.customHair = null; // { canvas, thumbUrl, widthMult, anchorXFrac, anchorYFrac }
    this.sampledHairHex = '#3D342E'; // Auto-sampled natural hair tone from user's original hair (never dead black)
    this.workCanvas = document.createElement('canvas');
    this.workCtx = this.workCanvas.getContext('2d', { willReadFrequently: true });
    this.maskCanvas = document.createElement('canvas');
    this.maskCtx = this.maskCanvas.getContext('2d', { willReadFrequently: true });
    this.dyeCanvas = document.createElement('canvas');
    this.dyeCtx = this.dyeCanvas.getContext('2d', { willReadFrequently: true });
  }

  /**
   * Measure the exact inner face-opening width (left temple inner hair edge -> right temple inner hair edge)
   * and hairline Y of a hair sprite so sideburns lock pixel-accurately onto the user's real pre-auricular temples.
   */
  measureSpriteOpening(styleId, img) {
    if (this.spriteMetrics.has(styleId)) return this.spriteMetrics.get(styleId);
    const sw = 256;
    const sh = 256;
    const c = document.createElement('canvas');
    c.width = sw;
    c.height = sh;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, sw, sh);
    const d = ctx.getImageData(0, 0, sw, sh).data;
    const alphaAt = (x, y) => d[(y * sw + x) * 4 + 3];

    // 1. Find vertical bounds of opaque hair
    let topY = sh, botY = 0;
    for (let y = 0; y < sh; y++) {
      for (let x = 0; x < sw; x++) {
        if (alphaAt(x, y) > 40) {
          if (y < topY) topY = y;
          if (y > botY) botY = y;
        }
      }
    }
    const hairH = Math.max(1, botY - topY);

    // 2. Scan outward from center x=sw/2 at the sideburn/temple band (55%..78% down the hair height for short hair)
    // to measure the true inner cheek/temple opening between the two sideburns.
    const cx = sw >> 1;
    const spans = [];
    for (let frac = 0.56; frac <= 0.78; frac += 0.04) {
      const y = Math.min(sh - 1, Math.max(0, Math.round(topY + hairH * frac)));
      // Only count rows where center is open face void (alpha < 35)
      if (alphaAt(cx, y) >= 35) continue;
      let lx = cx;
      while (lx > 0 && alphaAt(lx, y) < 45) lx--;
      let rx = cx;
      while (rx < sw - 1 && alphaAt(rx, y) < 45) rx++;
      if (lx > 2 && rx < sw - 3 && (rx - lx) > sw * 0.25) {
        spans.push((rx - lx) / sw);
      }
    }
    spans.sort((a, b) => a - b);
    const innerSpanFrac = spans.length ? spans[Math.floor(spans.length * 0.5)] : null;

    // 3. Find center hairline bottom Y (where top crown/bangs meet the open forehead void along x=cx)
    let hairlineY = topY + hairH * 0.35;
    for (let y = Math.round(topY + hairH * 0.12); y < Math.round(topY + hairH * 0.65); y++) {
      if (alphaAt(cx, y) < 35) {
        hairlineY = y;
        break;
      }
    }

    const metrics = {
      innerSpanFrac,
      hairlineFrac: hairlineY / sh,
      topFrac: topY / sh,
      botFrac: botY / sh,
    };
    this.spriteMetrics.set(styleId, metrics);
    return metrics;
  }

  /**
   * Sample the user's true natural hair color from the MediaPipe hair_segmenter mask
   * so built-in hairstyles default to a lifelike warm/cool dark tone matching the photo's lighting
   * instead of flat dead black.
   */
  sampleOriginalHairTone(srcCanvas) {
    if (!this.maskCanvas.width || !srcCanvas.width) return;
    const sw = 128;
    const sh = Math.max(64, Math.round((srcCanvas.height / srcCanvas.width) * sw));
    this.workCanvas.width = sw;
    this.workCanvas.height = sh;
    const wctx = this.workCtx;
    wctx.drawImage(srcCanvas, 0, 0, sw, sh);
    const imgPx = wctx.getImageData(0, 0, sw, sh).data;

    wctx.clearRect(0, 0, sw, sh);
    wctx.drawImage(this.maskCanvas, 0, 0, sw, sh);
    const maskPx = wctx.getImageData(0, 0, sw, sh).data;

    let sr = 0, sg = 0, sb = 0, cnt = 0;
    for (let i = 0; i < imgPx.length; i += 4) {
      if (maskPx[i + 3] > 180) {
        sr += imgPx[i];
        sg += imgPx[i + 1];
        sb += imgPx[i + 2];
        cnt++;
      }
    }
    if (cnt > 40) {
      // Match natural eyebrow/hair depth cleanly without washing out into dusty grey
      const r = Math.min(82, Math.max(30, Math.round((sr / cnt) * 0.96 + 4)));
      const g = Math.min(74, Math.max(26, Math.round((sg / cnt) * 0.96 + 3)));
      const b = Math.min(68, Math.max(24, Math.round((sb / cnt) * 0.96 + 2)));
      this.sampledHairHex = '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
      this.tintedCache.clear();
    }
  }

  /**
   * Extract a reusable transparent hairstyle sprite from any user-uploaded celebrity/reference portrait
   * using local MediaPipe FaceLandmarker + Hair ImageSegmenter.
   */
  extractHairFromReference(refCanvas, refLandmarks, segResult) {
    if (!refLandmarks || !segResult) return null;
    const w = refCanvas.width;
    const h = refCanvas.height;

    // 1. Build hair alpha mask from segmentation result
    let conf = null;
    let mw = 0, mh = 0;
    if (segResult.confidenceMasks && segResult.confidenceMasks.length >= 2) {
      const m = segResult.confidenceMasks[1];
      mw = m.width; mh = m.height;
      conf = m.getAsFloat32Array();
    } else if (segResult.categoryMask) {
      const m = segResult.categoryMask;
      mw = m.width; mh = m.height;
      const cats = m.getAsUint8Array();
      conf = new Float32Array(cats.length);
      for (let i = 0; i < cats.length; i++) conf[i] = cats[i] === 1 ? 1.0 : 0.0;
    }
    if (!conf || !mw || !mh) return null;

    const mCan = document.createElement('canvas');
    mCan.width = mw; mCan.height = mh;
    const mCtx = mCan.getContext('2d');
    const mImg = mCtx.createImageData(mw, mh);
    for (let i = 0; i < conf.length; i++) {
      const c = conf[i];
      const a = c <= 0.22 ? 0 : c >= 0.72 ? 255 : Math.round(((c - 0.22) / 0.50) * 255);
      const o = i * 4;
      mImg.data[o] = 255; mImg.data[o + 1] = 255; mImg.data[o + 2] = 255; mImg.data[o + 3] = a;
    }
    mCtx.putImageData(mImg, 0, 0);

    // 2. Cut out hair onto an upright (roll-corrected) transparent canvas
    const lEye = refLandmarks[33];
    const rEye = refLandmarks[263];
    const lCheek = refLandmarks[234];
    const rCheek = refLandmarks[454];
    const topF = refLandmarks[10];

    const roll = Math.atan2((rEye.y - lEye.y) * h, (rEye.x - lEye.x) * w);
    const faceW = Math.hypot((rCheek.x - lCheek.x) * w, (rCheek.y - lCheek.y) * h);
    const ax = topF.x * w;
    const ay = topF.y * h;

    const rawCan = document.createElement('canvas');
    rawCan.width = w; rawCan.height = h;
    const rawCtx = rawCan.getContext('2d', { willReadFrequently: true });
    rawCtx.save();
    rawCtx.filter = 'blur(1.2px)';
    rawCtx.drawImage(mCan, 0, 0, w, h);
    rawCtx.restore();
    rawCtx.globalCompositeOperation = 'source-in';
    rawCtx.drawImage(refCanvas, 0, 0, w, h);

    // Rotate upright around forehead anchor (ax, ay)
    const upCan = document.createElement('canvas');
    upCan.width = w; upCan.height = h;
    const upCtx = upCan.getContext('2d', { willReadFrequently: true });
    upCtx.translate(ax, ay);
    upCtx.rotate(-roll);
    upCtx.drawImage(rawCan, -ax, -ay);

    // 3. Tight-crop non-transparent hair bounds
    const px = upCtx.getImageData(0, 0, w, h).data;
    let minX = w, minY = h, maxX = 0, maxY = 0, count = 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (px[(y * w + x) * 4 + 3] > 24) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
          count++;
        }
      }
    }
    if (count < 150) return null;

    const pad = 6;
    minX = Math.max(0, minX - pad);
    minY = Math.max(0, minY - pad);
    maxX = Math.min(w - 1, maxX + pad);
    maxY = Math.min(h - 1, maxY + pad);
    const cw = maxX - minX + 1;
    const ch = maxY - minY + 1;

    const outCan = document.createElement('canvas');
    outCan.width = cw; outCan.height = ch;
    outCan.getContext('2d').drawImage(upCan, minX, minY, cw, ch, 0, 0, cw, ch);

    this.customHair = {
      canvas: outCan,
      thumbUrl: outCan.toDataURL('image/png'),
      widthMult: cw / Math.max(1, faceW),
      anchorXFrac: (ax - minX) / cw,
      anchorYFrac: (ay - minY) / ch,
    };
    this.tintedCache.clear();
    return this.customHair;
  }

  async loadSprite(styleId) {
    if (!styleId || styleId === 'none') return null;
    if (this.spriteCache.has(styleId)) return this.spriteCache.get(styleId);
    const meta = HAIR_STYLE_LIST.find((s) => s.id === styleId);
    if (!meta || !meta.file) return null;

    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.crossOrigin = 'anonymous';
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = meta.file;
    });
    this.spriteCache.set(styleId, img);
    return img;
  }

  /**
   * Build a soft-edged hair mask canvas from MediaPipe ImageSegmenter output.
   * MediaPipe hair_segmenter outputs category 1 = hair (or confidenceMasks[1]).
   */
  updateHairMaskFromSegmentation(result, w, h) {
    if (!result) return null;
    let conf = null;
    let mw = 0;
    let mh = 0;

    if (result.confidenceMasks && result.confidenceMasks.length >= 2) {
      const m = result.confidenceMasks[1];
      mw = m.width;
      mh = m.height;
      conf = m.getAsFloat32Array();
    } else if (result.categoryMask) {
      const m = result.categoryMask;
      mw = m.width;
      mh = m.height;
      const cats = m.getAsUint8Array();
      conf = new Float32Array(cats.length);
      for (let i = 0; i < cats.length; i++) conf[i] = cats[i] === 1 ? 1.0 : 0.0;
    }

    if (!conf || !mw || !mh) return null;

    if (this.maskCanvas.width !== mw || this.maskCanvas.height !== mh) {
      this.maskCanvas.width = mw;
      this.maskCanvas.height = mh;
    }
    const imgData = this.maskCtx.createImageData(mw, mh);
    const data = imgData.data;
    for (let i = 0; i < conf.length; i++) {
      // Soft threshold to reduce background bleed while keeping fine hair strands
      const c = conf[i];
      const a = c <= 0.18 ? 0 : c >= 0.72 ? 255 : Math.round(((c - 0.18) / 0.54) * 255);
      const o = i * 4;
      data[o] = 255;
      data[o + 1] = 255;
      data[o + 2] = 255;
      data[o + 3] = a;
    }
    this.maskCtx.putImageData(imgData, 0, 0);
    return this.maskCanvas;
  }

  /**
   * Sample surrounding studio/background color near top-left & top-right of head
   * to softly fade protruding old hair when trying a new hairstyle.
   */
  sampleBackgroundColor(srcCtx, w, h, landmarks) {
    const pts = [
      [Math.round(w * 0.08), Math.round(h * 0.08)],
      [Math.round(w * 0.92), Math.round(h * 0.08)],
      [Math.round(w * 0.10), Math.round(h * 0.25)],
      [Math.round(w * 0.90), Math.round(h * 0.25)],
    ];
    let r = 0, g = 0, b = 0, n = 0;
    for (const [px, py] of pts) {
      const x = Math.max(0, Math.min(w - 1, px));
      const y = Math.max(0, Math.min(h - 1, py));
      const d = srcCtx.getImageData(x, y, 1, 1).data;
      r += d[0]; g += d[1]; b += d[2]; n++;
    }
    return [Math.round(r / n), Math.round(g / n), Math.round(b / n)];
  }

  /**
   * Apply luminance-preserving hair dye directly onto the user's real hair
   * using the MediaPipe hair_segmenter mask.
   */
  applyRealHairDye(ctx, srcCanvas, w, h, colorHex, intensity = 0.72, highlightPreserve = 0.55) {
    if (!colorHex || !this.maskCanvas.width || intensity <= 0.01) return;

    if (this.dyeCanvas.width !== w || this.dyeCanvas.height !== h) {
      this.dyeCanvas.width = w;
      this.dyeCanvas.height = h;
    }
    const dctx = this.dyeCtx;
    dctx.clearRect(0, 0, w, h);

    // Upscale smooth mask onto dyeCanvas alpha channel
    dctx.save();
    dctx.filter = 'blur(1.6px)';
    dctx.drawImage(this.maskCanvas, 0, 0, w, h);
    dctx.restore();
    const maskData = dctx.getImageData(0, 0, w, h).data;
    const srcData = ctx.getImageData(0, 0, w, h);
    const px = srcData.data;

    const [tr, tg, tb] = hexToRgb(colorHex);
    const targetLum = (0.299 * tr + 0.587 * tg + 0.114 * tb) / 255;

    for (let i = 0; i < px.length; i += 4) {
      const ma = maskData[i + 3] / 255;
      // Tighter alpha floor (0.14) eliminates faint background-wall dye spill
      if (ma < 0.14) continue;
      const effMa = Math.min(1, (ma - 0.14) / 0.72);

      const r = px[i];
      const g = px[i + 1];
      const b = px[i + 2];
      const origLum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

      // Stronger realistic salon lift for light shades (8-9 level milk-tea / honey / silver) on dark Asian hair
      const liftFactor = Math.max(0, targetLum - 0.12) * 1.05;
      const shapedLum = Math.min(1.0, origLum * (0.62 + targetLum * 0.72) + liftFactor * (0.48 + origLum * 0.52));

      // Specular sheen preservation
      const spec = Math.max(0, origLum - 0.36) * highlightPreserve * 1.08;

      const baseScale = targetLum > 0.06 ? shapedLum / Math.max(0.22, targetLum) : shapedLum * 2.2;
      const nr = Math.min(255, tr * baseScale * 0.80 + tr * 0.38 + spec * 195);
      const ng = Math.min(255, tg * baseScale * 0.80 + tg * 0.38 + spec * 195);
      const nb = Math.min(255, tb * baseScale * 0.80 + tb * 0.38 + spec * 195);

      const blend = Math.min(0.95, effMa * intensity);
      px[i] = Math.round(r * (1 - blend) + nr * blend);
      px[i + 1] = Math.round(g * (1 - blend) + ng * blend);
      px[i + 2] = Math.round(b * (1 - blend) + nb * blend);
    }

    ctx.putImageData(srcData, 0, 0);
  }

  /**
   * Seamless per-row horizontal background inpainting for protruding old hair:
   * Samples real background colors on both sides of the head at multiple heights to build a
   * smooth vertical+horizontal studio gradient, then cleanly replaces protruding old hair
   * (especially behind ultra-short buzz/crew cuts) with ZERO grey ghost halo.
   */
  fadeProtrudingOldHair(ctx, w, h, landmarks, fadeStrength = 0.35, isUltraShort = false) {
    if (!this.maskCanvas.width || (fadeStrength <= 0.02 && !isUltraShort) || !landmarks) return;

    if (this.workCanvas.width !== w || this.workCanvas.height !== h) {
      this.workCanvas.width = w;
      this.workCanvas.height = h;
    }
    const wctx = this.workCtx;
    wctx.clearRect(0, 0, w, h);

    // Draw dilated hair mask so stray halo strands around crown are completely covered
    wctx.save();
    wctx.filter = `blur(${isUltraShort ? 4.5 : 4.0}px)`;
    wctx.drawImage(this.maskCanvas, 0, 0, w, h);
    if (isUltraShort) {
      // Triple-pass solidifies semi-transparent outer mask edge so 0% dark hair bleeds through
      wctx.drawImage(this.maskCanvas, 0, 0, w, h);
      wctx.drawImage(this.maskCanvas, 0, 0, w, h);
    }
    wctx.restore();

    // Protect the EXACT MediaPipe 478 FACE_OVAL polygon (expanded outward by 6% around forehead & temples)
    // so forehead skin and temple corners are NEVER painted with grey background color!
    const FACE_OVAL = [
      10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288,
      397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136,
      172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109,
    ];
    const fCx = (landmarks[234].x + landmarks[454].x) * 0.5 * w;
    const fCy = (landmarks[10].y + landmarks[152].y) * 0.48 * h;
    const expandX = isUltraShort ? 1.15 : 1.14;
    const expandY = isUltraShort ? 1.13 : 1.12;

    wctx.save();
    wctx.globalCompositeOperation = 'destination-out';
    wctx.filter = `blur(${isUltraShort ? 3.5 : 5}px)`;
    wctx.beginPath();
    FACE_OVAL.forEach((idx, k) => {
      const px = landmarks[idx].x * w;
      const py = landmarks[idx].y * h;
      const ex = fCx + (px - fCx) * expandX;
      const ey = fCy + (py - fCy) * expandY;
      if (k === 0) wctx.moveTo(ex, ey);
      else wctx.lineTo(ex, ey);
    });
    wctx.closePath();
    wctx.fillStyle = 'rgba(0,0,0,1)';
    wctx.fill();
    wctx.restore();

    // Sample vertical gradient of true background from left & right margins at top, mid-head, and ear heights
    const samplePx = (px, py) => {
      const x = Math.max(0, Math.min(w - 1, Math.round(px)));
      const y = Math.max(0, Math.min(h - 1, Math.round(py)));
      const d = ctx.getImageData(x, y, 1, 1).data;
      return [d[0], d[1], d[2]];
    };
    const avgRowBg = (yFrac) => {
      const y = h * yFrac;
      const a = samplePx(w * 0.06, y);
      const b = samplePx(w * 0.94, y);
      return `rgb(${Math.round((a[0] + b[0]) * 0.5)}, ${Math.round((a[1] + b[1]) * 0.5)}, ${Math.round((a[2] + b[2]) * 0.5)})`;
    };

    const bgGrad = wctx.createLinearGradient(0, 0, 0, h * 0.65);
    bgGrad.addColorStop(0.0, avgRowBg(0.05));
    bgGrad.addColorStop(0.45, avgRowBg(0.22));
    bgGrad.addColorStop(1.0, avgRowBg(0.45));

    // Fill protruding old hair at 100% opacity for ultra-short (zero dark bleed!) or user fadeStrength for longer styles
    wctx.save();
    wctx.globalCompositeOperation = 'source-in';
    wctx.globalAlpha = isUltraShort ? 1.0 : Math.min(0.95, fadeStrength * 0.95);
    wctx.fillStyle = bgGrad;
    wctx.fillRect(0, 0, w, h);
    wctx.restore();

    ctx.save();
    ctx.drawImage(this.workCanvas, 0, 0);
    ctx.restore();
  }

  /**
   * Dynamically tint a neutral silver-gray transparent hairstyle sprite to any HAIR_COLORS shade
   * (or auto-sampled natural hair tone) while preserving lifelike strand contrast & silky highlights.
   */
  getTintedSprite(styleId, spriteImg, colorHex, intensity = 0.82) {
    // Never crush to dead black: when "natural", use auto-sampled warm/neutral hair tone
    const effectiveHex = colorHex || this.sampledHairHex || '#3D342E';
    const key = `${styleId}|${effectiveHex}|${Math.round(intensity * 20)}`;
    if (this.tintedCache.has(key)) return this.tintedCache.get(key);

    const sw = spriteImg.naturalWidth || spriteImg.width;
    const sh = spriteImg.naturalHeight || spriteImg.height;
    const c = document.createElement('canvas');
    c.width = sw;
    c.height = sh;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(spriteImg, 0, 0, sw, sh);

    const imgData = ctx.getImageData(0, 0, sw, sh);
    const d = imgData.data;
    const [tr, tg, tb] = hexToRgb(effectiveHex);
    const targetLum = (0.299 * tr + 0.587 * tg + 0.114 * tb) / 255;
    const isLightColor = targetLum > 0.45;

    for (let i = 0; i < d.length; i += 4) {
      const a = d[i + 3];
      if (a < 2) continue;

      // Silver-gray sprite luminance typically lies in [0.28 .. 0.92]
      const g = d[i] / 255;
      // Gentle luminance curve preserves individual hair strands while matching rich natural eyebrow depth
      const shade = isLightColor
        ? Math.pow(g, 0.82) * 1.15
        : (0.14 + Math.pow(g, 1.12) * 1.24);

      // Natural silky studio specular highlight on bright silver strands
      const spec = Math.max(0, g - 0.66) * (isLightColor ? 0.50 : 0.38);

      const nr = Math.min(255, tr * shade + spec * 215);
      const ng = Math.min(255, tg * shade + spec * 210);
      const nb = Math.min(255, tb * shade + spec * 202);

      const mix = colorHex ? Math.min(1, 0.35 + intensity * 0.65) : 0.95;
      d[i] = Math.round(d[i] * (1 - mix) + nr * mix);
      d[i + 1] = Math.round(d[i + 1] * (1 - mix) + ng * mix);
      d[i + 2] = Math.round(d[i + 2] * (1 - mix) + nb * mix);
    }

    ctx.putImageData(imgData, 0, 0);
    if (this.tintedCache.size > 24) {
      const firstKey = this.tintedCache.keys().next().value;
      this.tintedCache.delete(firstKey);
    }
    this.tintedCache.set(key, c);
    return c;
  }

  /**
   * Measure real cranial & facial geometry from MediaPipe 478 landmarks
   * so hairstyles adaptively conform to any user's head width, forehead width,
   * face length, jaw taper, and slight yaw/roll head pose.
   */
  measureCranialGeometry(landmarks, w, h) {
    const pt = (idx) => [landmarks[idx].x * w, landmarks[idx].y * h];
    const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

    const lEye = pt(33), rEye = pt(263);
    const lTemple = pt(127), rTemple = pt(356);
    const lFore = pt(103), rFore = pt(332);
    const lCheek = pt(234), rCheek = pt(454);
    const lJaw = pt(172), rJaw = pt(397);
    const topF = pt(10), browMid = pt(9), noseTip = pt(1), chin = pt(152);

    const roll = Math.atan2(rEye[1] - lEye[1], rEye[0] - lEye[0]);
    const cheekW = dist(lCheek, rCheek);
    const templeW = dist(lTemple, rTemple);
    const foreW = dist(lFore, rFore);
    const jawW = dist(lJaw, rJaw);
    const faceH = dist(topF, chin);
    const upperH = dist(topF, browMid);

    // Estimate subtle horizontal head yaw (-1..+1) from nose offset relative to cheek midpoint
    const midCheekX = (lCheek[0] + rCheek[0]) * 0.5;
    const yaw = Math.max(-0.35, Math.min(0.35, (noseTip[0] - midCheekX) / Math.max(1, cheekW * 0.5)));

    // Normalized proportions relative to an average reference oval face (aspect ~1.28, fore/cheek ~0.82, jaw/cheek ~0.80)
    const aspectRatio = faceH / Math.max(1, cheekW);
    const stretchY = Math.max(0.84, Math.min(1.22, aspectRatio / 1.28));
    const foreScale = Math.max(0.88, Math.min(1.16, (foreW / Math.max(1, cheekW)) / 0.82));
    const templeScale = Math.max(0.90, Math.min(1.15, (templeW / Math.max(1, cheekW)) / 0.96));
    const jawScale = Math.max(0.86, Math.min(1.18, (jawW / Math.max(1, cheekW)) / 0.80));

    return {
      anchorX: topF[0],
      anchorY: topF[1],
      roll,
      yaw,
      cheekW,
      templeW,
      foreW,
      jawW,
      faceH,
      upperH,
      stretchY,
      foreScale,
      templeScale,
      jawScale,
    };
  }

  /**
   * Draw a hairstyle canvas using 28-strip horizontal cranial-adaptive morphing:
   * - Top crown/forehead band adapts to user's real forehead & temple width
   * - Mid cheek band adapts to cheekbone width + slight yaw shift
   * - Lower jaw/ends band adapts to jawline taper & face length
   */
  drawCranialAdaptiveSprite(ctx, src, drawW, drawH, ox, oy, geom, extraOpts = {}) {
    const sw = src.width || src.naturalWidth;
    const sh = src.height || src.naturalHeight;
    const strips = 64; // Ultra-smooth 64-strip warp eliminates any stepped outer silhouette edge
    const srcStep = sh / strips;
    const dstStep = drawH / strips;
    const lowerFlare = extraOpts.lowerFlare || 1.0;
    const skinFadeBottom = !!extraOpts.skinFadeBottom;

    for (let i = 0; i < strips; i++) {
      const t0 = i / strips;
      const tMid = (i + 0.5) / strips;

      let widthFactor = 1.0;
      if (tMid < 0.32) {
        const u = tMid / 0.32;
        widthFactor = geom.foreScale * (1 - u) + geom.templeScale * u;
      } else if (tMid < 0.62) {
        const u = (tMid - 0.32) / 0.30;
        widthFactor = geom.templeScale * (1 - u) + 1.0 * u;
      } else {
        const u = Math.min(1, (tMid - 0.62) / 0.38);
        widthFactor = (1.0 * (1 - u) + geom.jawScale * u) * (1 + (lowerFlare - 1) * u);
      }

      // Realistic barber Skin Fade taper on the lowest 24% of ultra-short sideburns
      let stripAlpha = 1.0;
      if (skinFadeBottom && tMid > 0.74) {
        const fadeU = (tMid - 0.74) / 0.26;
        stripAlpha = Math.max(0.28, 1.0 - fadeU * 0.68);
      }

      const yawShift = -geom.yaw * geom.cheekW * 0.06 * (1 - tMid * 0.6);

      const stripW = drawW * widthFactor;
      const stripX = ox + (drawW - stripW) * 0.5 + yawShift;
      const sy = t0 * sh;
      const dy = oy + t0 * drawH;
      const prevAlpha = ctx.globalAlpha;
      if (stripAlpha < 0.99) ctx.globalAlpha = prevAlpha * stripAlpha;
      ctx.drawImage(src, 0, sy, sw, srcStep + 0.6, stripX, dy, stripW, dstStep + 0.85);
      if (stripAlpha < 0.99) ctx.globalAlpha = prevAlpha;
    }
  }

  /**
   * Automatic Back-Hair Gap Filler:
   * Draws a soft, color-matched under-layer of back hair behind the cheeks, ears, and jawline
   * (strictly clipped outside the real MediaPipe FACE_OVAL skin contour and inside the hairstyle's
   * outer bounds) so narrow white background slivers NEVER peek between the jaw and long hair.
   */
  drawBackHairGapFiller(ctx, w, h, landmarks, geom, effectiveHex, drawW, drawH, oy) {
    const [r, g, b] = hexToRgb(effectiveHex);
    // Slightly darker shadowed tone for realistic behind-the-jaw depth
    const dr = Math.round(r * 0.68);
    const dg = Math.round(g * 0.68);
    const db = Math.round(b * 0.68);

    if (this.workCanvas.width !== w || this.workCanvas.height !== h) {
      this.workCanvas.width = w;
      this.workCanvas.height = h;
    }
    const wctx = this.workCtx;
    wctx.clearRect(0, 0, w, h);

    // 1. Paint soft vertical back-hair volume behind ears & lower cheeks (never extending past outer hair width)
    const lCheek = landmarks[234];
    const rCheek = landmarks[454];
    const lJaw = landmarks[172];
    const rJaw = landmarks[397];
    const chin = landmarks[152];
    const nose = landmarks[1];

    const topFillY = nose.y * h - geom.faceH * 0.08;
    const botFillY = Math.min(h, Math.max(chin.y * h + geom.faceH * 0.22, geom.anchorY + oy + drawH * 0.78));
    const midX = (lCheek.x + rCheek.x) * 0.5 * w;
    const halfSpan = Math.min(drawW * 0.34, geom.cheekW * 0.76);

    wctx.save();
    const grad = wctx.createLinearGradient(0, topFillY, 0, botFillY);
    grad.addColorStop(0.0, `rgba(${dr}, ${dg}, ${db}, 0.0)`);
    grad.addColorStop(0.18, `rgba(${dr}, ${dg}, ${db}, 0.94)`);
    grad.addColorStop(0.78, `rgba(${dr}, ${dg}, ${db}, 0.90)`);
    grad.addColorStop(1.0, `rgba(${dr}, ${dg}, ${db}, 0.0)`);
    wctx.fillStyle = grad;
    wctx.beginPath();
    wctx.moveTo(midX - halfSpan * 0.92, topFillY);
    wctx.quadraticCurveTo(midX - halfSpan * 1.04, (topFillY + botFillY) * 0.52, midX - halfSpan * 0.88, botFillY);
    wctx.lineTo(midX + halfSpan * 0.88, botFillY);
    wctx.quadraticCurveTo(midX + halfSpan * 1.04, (topFillY + botFillY) * 0.52, midX + halfSpan * 0.92, topFillY);
    wctx.closePath();
    wctx.fill();
    wctx.restore();

    // 2. Carve out the EXACT real face skin + neck column so back hair sits strictly BEHIND the jaw & neck
    const FACE_OVAL = [
      10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288,
      397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136,
      172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109,
    ];
    const neckHalfW = Math.hypot((rJaw.x - lJaw.x) * w, (rJaw.y - lJaw.y) * h) * 0.40;
    const chinX = chin.x * w;
    const chinY = chin.y * h;
    const fCx = (landmarks[234].x + landmarks[454].x) * 0.5 * w;
    const fCy = (landmarks[10].y + landmarks[152].y) * 0.5 * h;

    wctx.save();
    wctx.globalCompositeOperation = 'destination-out';
    wctx.filter = 'blur(3.5px)';
    // Carve face oval slightly inset (0.98) so zero 1px bright fringe remains along the jawline
    wctx.beginPath();
    FACE_OVAL.forEach((idx, k) => {
      const px = fCx + (landmarks[idx].x * w - fCx) * 0.98;
      const py = fCy + (landmarks[idx].y * h - fCy) * 0.985;
      if (k === 0) wctx.moveTo(px, py);
      else wctx.lineTo(px, py);
    });
    wctx.closePath();
    wctx.fillStyle = 'rgba(0,0,0,1)';
    wctx.fill();

    // Carve soft curved neck silhouette below chin so neck blends organically into shadowed back hair
    wctx.beginPath();
    wctx.moveTo(chinX - neckHalfW * 0.94, chinY - geom.faceH * 0.08);
    wctx.lineTo(chinX + neckHalfW * 0.94, chinY - geom.faceH * 0.08);
    wctx.quadraticCurveTo(chinX + neckHalfW * 1.02, (chinY + botFillY) * 0.5, chinX + neckHalfW * 1.18, botFillY + 14);
    wctx.lineTo(chinX - neckHalfW * 1.18, botFillY + 14);
    wctx.quadraticCurveTo(chinX - neckHalfW * 1.02, (chinY + botFillY) * 0.5, chinX - neckHalfW * 0.94, chinY - geom.faceH * 0.08);
    wctx.closePath();
    wctx.fill();
    wctx.restore();

    ctx.save();
    ctx.drawImage(this.workCanvas, 0, 0);
    ctx.restore();
  }

  /**
   * Place and blend the selected hairstyle sprite (or user-extracted celebrity hair) onto the face
   * with full cranial-adaptive scaling (anisotropic X/Y fit + 28-strip head-shape morph).
   */
  drawHairstyleOverlay(ctx, w, h, landmarks, state, spriteImg) {
    if (!landmarks || state.hairId === 'none') return;

    const geom = this.measureCranialGeometry(landmarks, w, h);
    const colorObj = HAIR_COLORS.find((c) => c.id === state.hairColorId);

    // Branch A: User-extracted reference photo hair
    if (state.hairId === 'custom-ref' && this.customHair) {
      const ch = this.customHair;
      const drawSrc = colorObj?.hex
        ? this.getTintedSprite('custom-ref', ch.canvas, colorObj.hex, state.dyeIntensity)
        : ch.canvas;
      const drawW = geom.cheekW * ch.widthMult * (state.hairScale || 1.0);
      const drawH = drawW * (ch.canvas.height / ch.canvas.width) * geom.stretchY;
      const ox = -drawW * ch.anchorXFrac;
      const oy = -drawH * ch.anchorYFrac + (state.hairOffsetY || 0) * geom.faceH;

      ctx.save();
      ctx.translate(geom.anchorX, geom.anchorY);
      ctx.rotate(geom.roll);
      ctx.save();
      ctx.globalAlpha = 0.2;
      ctx.filter = 'blur(5px) brightness(0.15)';
      this.drawCranialAdaptiveSprite(ctx, drawSrc, drawW, drawH, ox, oy + geom.faceH * 0.02, geom);
      ctx.restore();
      this.drawCranialAdaptiveSprite(ctx, drawSrc, drawW, drawH, ox, oy, geom);
      ctx.restore();
      return;
    }

    // Branch B: Built-in silver-gray WebP salon hair library
    if (!spriteImg) return;
    const meta = HAIR_STYLE_LIST.find((s) => s.id === state.hairId);
    if (!meta) return;

    const tinted = this.getTintedSprite(state.hairId, spriteImg, colorObj?.hex || null, state.dyeIntensity);
    const metrics = this.measureSpriteOpening(state.hairId, spriteImg);

    // Exact temple-to-temple inner-edge locking for short / ultra-short / pixie styles:
    // Measures the real inner sideburn opening of the sprite and pins it directly to the user's
    // pre-auricular cheek/temple width so sideburns hug the face instead of floating outside the ears.
    const isShortFitted = meta.cat === 'm-ultra' || meta.cat === 'f-short' || meta.id === 'm-pompadour' || meta.id === 'm-comma' || meta.id === 'm-crop';
    const cranialSpanW = geom.templeW * 0.45 + geom.cheekW * 0.55;
    let drawW;
    if (isShortFitted && metrics.innerSpanFrac && metrics.innerSpanFrac > 0.35 && metrics.innerSpanFrac < 0.88) {
      // Pin inner opening directly to real cheek/temple span (tighter fit on f-pixie so no helmet volume)
      const snugFactor = meta.cat === 'm-ultra' ? 0.96 : (meta.id === 'f-pixie' ? 0.95 : (meta.cat === 'f-short' ? 1.02 : 0.99));
      drawW = (cranialSpanW * snugFactor / metrics.innerSpanFrac) * (state.hairScale || 1.0);
    } else {
      drawW = cranialSpanW * (meta.widthMult || 1.5) * (state.hairScale || 1.0);
    }

    const drawH = drawW * (tinted.height / tinted.width) * geom.stretchY;

    // Forehead hairline alignment: use measured sprite hairline when available for ultra-short styles
    const foreAdjust = ((geom.upperH / Math.max(1, geom.faceH)) - 0.23) * 0.32;
    const offsetY = ((meta.yOffset || 0) + foreAdjust + (state.hairOffsetY || 0)) * geom.faceH;
    const topRatio = (meta.cat === 'm-ultra' && metrics.hairlineFrac)
      ? metrics.hairlineFrac
      : (meta.topRatio || 0.42);
    const crownToHairlinePx = drawH * topRatio;
    const ox = -drawW * 0.5;
    const oy = -crownToHairlinePx + offsetY;
    const morphOpts = {
      lowerFlare: meta.lowerFlare || 1.0,
      skinFadeBottom: meta.cat === 'm-ultra',
    };

    // Auto-fill cheek/jawline side gaps strictly for wide female long & bob styles (never tapered male wolf/shaggy)
    const needsBackFill = meta.cat === 'f-long' || meta.id === 'f-airbob' || meta.id === 'f-bluntbob';
    if (needsBackFill) {
      const effectiveHex = colorObj?.hex || this.sampledHairHex || '#3D342E';
      this.drawBackHairGapFiller(ctx, w, h, landmarks, geom, effectiveHex, drawW, drawH, oy);
    }

    ctx.save();
    ctx.translate(geom.anchorX, geom.anchorY);
    ctx.rotate(geom.roll);

    // Subtle soft ambient contact shadow beneath bangs/temples so hair sits naturally on forehead
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.filter = 'blur(4px) brightness(0.22)';
    this.drawCranialAdaptiveSprite(ctx, tinted, drawW, drawH, ox, oy + geom.faceH * 0.018, geom, morphOpts);
    ctx.restore();

    // Main realistic tinted hair layer with 64-strip head-shape morph + optional Skin Fade taper
    this.drawCranialAdaptiveSprite(ctx, tinted, drawW, drawH, ox, oy, geom, morphOpts);
    ctx.restore();
  }
}
