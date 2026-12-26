/**
 * Shared MediaPipe 478-point landmark indices, math, drawing & cross-browser blur helpers.
 */

export const FACE_OVAL = [
  10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288,
  397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136,
  172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109,
];

export const OUTER_LIP = [
  61, 146, 91, 181, 84, 17, 314, 405, 321, 375,
  291, 409, 270, 269, 267, 0, 37, 39, 40, 185,
];

export const INNER_LIP = [
  78, 95, 88, 178, 87, 14, 317, 402, 318, 324,
  308, 415, 310, 311, 312, 13, 82, 81, 80, 191,
];

// Subject's RIGHT eye (viewer's LEFT when non-mirrored)
export const SUBJ_RIGHT_EYE_UPPER = [133, 173, 157, 158, 159, 160, 161, 246, 33];
export const SUBJ_RIGHT_EYE_LOWER = [33, 7, 163, 144, 145, 153, 154, 155, 133];
export const SUBJ_RIGHT_BROW = [70, 63, 105, 66, 107, 55, 65, 52, 53, 46];
export const SUBJ_RIGHT_IRIS_CENTER = 468;
export const SUBJ_RIGHT_IRIS_RING = [469, 470, 471, 472];

// Subject's LEFT eye (viewer's RIGHT when non-mirrored)
export const SUBJ_LEFT_EYE_UPPER = [362, 398, 384, 385, 386, 387, 388, 466, 263];
export const SUBJ_LEFT_EYE_LOWER = [263, 249, 390, 373, 374, 380, 381, 382, 362];
export const SUBJ_LEFT_BROW = [300, 293, 334, 296, 336, 285, 295, 282, 283, 276];
export const SUBJ_LEFT_IRIS_CENTER = 473;
export const SUBJ_LEFT_IRIS_RING = [474, 475, 476, 477];

export const CHEEK_HOLLOW_A = [127, 234, 93, 132, 58, 172, 136];
export const CHEEK_HOLLOW_B = [356, 454, 323, 361, 288, 397, 365];

export function clamp(v, lo = 0, hi = 1) {
  return Math.max(lo, Math.min(hi, v));
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function rand() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hexToRgba(hex, alpha = 1) {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r}, ${g}, ${b}, ${clamp(alpha)})`;
}

export function pt(landmarks, idx, w, h) {
  const p = landmarks[idx];
  return { x: p.x * w, y: p.y * h };
}

export function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function traceSmoothClosedPath(ctx, points) {
  if (!points.length) return;
  const n = points.length;
  const mid = (a, b) => ({ x: (a.x + b.x) * 0.5, y: (a.y + b.y) * 0.5 });
  const firstMid = mid(points[n - 1], points[0]);
  ctx.moveTo(firstMid.x, firstMid.y);
  for (let i = 0; i < n; i++) {
    const curr = points[i];
    const next = points[(i + 1) % n];
    const m = mid(curr, next);
    ctx.quadraticCurveTo(curr.x, curr.y, m.x, m.y);
  }
  ctx.closePath();
}

export function traceSmoothOpenPath(ctx, points) {
  if (points.length < 2) return;
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length - 1; i++) {
    const xc = (points[i].x + points[i + 1].x) * 0.5;
    const yc = (points[i].y + points[i + 1].y) * 0.5;
    ctx.quadraticCurveTo(points[i].x, points[i].y, xc, yc);
  }
  const last = points[points.length - 1];
  ctx.lineTo(last.x, last.y);
}

export function getBlendshapeScore(blendshapes, name) {
  if (!blendshapes?.categories) return 0;
  const item = blendshapes.categories.find((c) => c.categoryName === name);
  return item ? item.score : 0;
}

export function sampleCurve(points, t) {
  const scaled = clamp(t, 0, 1) * (points.length - 1);
  const i0 = Math.floor(scaled);
  const i1 = Math.min(points.length - 1, i0 + 1);
  const f = scaled - i0;
  return {
    x: points[i0].x * (1 - f) + points[i1].x * f,
    y: points[i0].y * (1 - f) + points[i1].y * f,
  };
}

export function roundRect(ctx, x, y, w, h, r, topOnly = false, bottomAlso = true) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  if (topOnly && !bottomAlso) {
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
  } else {
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  }
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function detectCtxFilterSupport() {
  try {
    const c = document.createElement('canvas').getContext('2d');
    return typeof c?.filter === 'string';
  } catch {
    return false;
  }
}

/**
 * Exact-tracked 1/4 downsampled blur helper (works even on iOS < 17 without ctx.filter,
 * and tracks srcW/srcH per pass so images never shift/stretch into the forehead).
 */
export function applyDownsampledBlur({
  srcCanvas,
  targetCanvas,
  smallCanvas,
  smallCtx,
  smallBlurCanvas,
  smallBlurCtx,
  supportsCtxFilter,
  passes = 2,
}) {
  const sw = smallCanvas.width;
  const sh = smallCanvas.height;

  smallCtx.save();
  smallCtx.clearRect(0, 0, sw, sh);
  smallCtx.imageSmoothingEnabled = true;
  smallCtx.imageSmoothingQuality = 'high';
  smallCtx.drawImage(srcCanvas, 0, 0, sw, sh);
  smallCtx.restore();

  let src = smallCanvas;
  let srcW = sw;
  let srcH = sh;
  let dst = smallBlurCanvas;
  let dstCtx = smallBlurCtx;

  for (let i = 0; i < passes; i++) {
    const factor = i % 2 === 0 ? 0.65 : 1;
    const mw = Math.max(1, Math.round(sw * factor));
    const mh = Math.max(1, Math.round(sh * factor));
    dstCtx.save();
    dstCtx.clearRect(0, 0, sw, sh);
    dstCtx.imageSmoothingEnabled = true;
    dstCtx.imageSmoothingQuality = 'high';
    dstCtx.filter = supportsCtxFilter && i === 0 ? 'blur(1.2px)' : 'none';
    dstCtx.drawImage(src, 0, 0, srcW, srcH, 0, 0, mw, mh);
    dstCtx.filter = 'none';
    dstCtx.restore();

    const tmp = src;
    src = dst;
    dst = tmp;
    srcW = mw;
    srcH = mh;
    dstCtx = src === smallCanvas ? smallBlurCtx : smallCtx;
  }

  const tCtx = targetCanvas.getContext('2d');
  tCtx.save();
  tCtx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
  tCtx.imageSmoothingEnabled = true;
  tCtx.imageSmoothingQuality = 'high';
  tCtx.drawImage(src, 0, 0, srcW, srcH, 0, 0, targetCanvas.width, targetCanvas.height);
  tCtx.restore();
}
