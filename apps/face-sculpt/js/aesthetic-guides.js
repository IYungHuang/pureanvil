/**
 * Aesthetic Proportion & Contour Delta Guide Overlay
 * Drawn strictly on the composite target canvas (never mutating bare/sculpt buffers),
 * so exported Consultation Cards and 4-grid Collages remain 100% clean.
 */

const JAW_INDICES = [
  234, 93, 132, 58, 172, 136, 150, 149, 176, 148, 152,
  377, 400, 378, 379, 365, 397, 288, 361, 323, 454,
];
const NOSE_WING_INDICES = [129, 49, 4, 279, 358];

function tracePath(ctx, pts) {
  if (pts.length < 2) return;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i].x + pts[i + 1].x) * 0.5;
    const my = (pts[i].y + pts[i + 1].y) * 0.5;
    ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
  }
  const last = pts[pts.length - 1];
  ctx.lineTo(last.x, last.y);
}

function drawPill(ctx, text, x, y, fontSize, align = 'left', bg = 'rgba(26, 38, 32, 0.72)') {
  ctx.save();
  ctx.font = `600 ${fontSize}px -apple-system, BlinkMacSystemFont, "PingFang TC", "Noto Sans TC", sans-serif`;
  ctx.textBaseline = 'middle';
  const padX = Math.max(6, fontSize * 0.55);
  const h = fontSize * 1.65;
  const w = ctx.measureText(text).width + padX * 2;
  let rx = x;
  if (align === 'right') rx = x - w;
  else if (align === 'center') rx = x - w * 0.5;
  const ry = y - h * 0.5;
  const r = h * 0.5;

  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(rx + r, ry);
  ctx.arcTo(rx + w, ry, rx + w, ry + h, r);
  ctx.arcTo(rx + w, ry + h, rx, ry + h, r);
  ctx.arcTo(rx, ry + h, rx, ry, r);
  ctx.arcTo(rx, ry, rx + w, ry, r);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.fillText(text, rx + padX, y + 0.5);
  ctx.restore();
}

export function drawAestheticGuides({ ctx, w, h, lm, params, warper }) {
  if (!lm || lm.length < 468 || !warper) return;
  const P = (i) => ({ x: lm[i].x * w, y: lm[i].y * h });

  const faceL = P(234);
  const faceR = P(454);
  const fw = Math.hypot(faceR.x - faceL.x, faceR.y - faceL.y);
  if (fw < 24) return;

  const topPt = P(10);
  const browPt = P(9);
  const noseBasePt = P(2);
  const chinPt = P(152);
  const centerX = (faceL.x + faceR.x) * 0.5;
  const halfSpan = fw * 0.64;
  const lineLeft = Math.max(12, centerX - halfSpan);
  const lineRight = Math.min(w - 12, centerX + halfSpan);
  const cssW = ctx.canvas?.clientWidth || w;
  const uiScale = Math.max(1, Math.min(2.9, w / Math.max(180, cssW)));
  const fontSize = Math.round(11.5 * uiScale);

  ctx.save();

  // 1. Three-Thirds & Midline (三庭與中軸美學輔助線 — subtle dark shadow ensures readability on bright walls)
  ctx.save();
  ctx.shadowColor = 'rgba(18, 28, 24, 0.55)';
  ctx.shadowBlur = 3;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.62)';
  ctx.lineWidth = Math.max(1.1, w * 0.0016);
  ctx.setLineDash([4, 4]);

  // Vertical midline
  ctx.beginPath();
  ctx.moveTo(topPt.x, Math.max(10, topPt.y - fw * 0.14));
  ctx.lineTo(chinPt.x, Math.min(h - 10, chinPt.y + fw * 0.12));
  ctx.stroke();

  // Horizontal three-thirds guide lines
  const hLines = [topPt.y, browPt.y, noseBasePt.y, chinPt.y];
  for (const y of hLines) {
    ctx.beginPath();
    ctx.moveTo(lineLeft, y);
    ctx.lineTo(lineRight, y);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();

  // Crisp labels on the right edge for 上庭 / 中庭 / 下庭
  const labelX = Math.min(w - 8, lineRight + 4);
  drawPill(ctx, '上庭', labelX, (topPt.y + browPt.y) * 0.5, fontSize, 'right');
  drawPill(ctx, '中庭', labelX, (browPt.y + noseBasePt.y) * 0.5, fontSize, 'right');
  drawPill(ctx, '下庭', labelX, (noseBasePt.y + chinPt.y) * 0.5, fontSize, 'right');

  // 2. Before (dashed white) vs After (solid vivid emerald-mint) Jawline Contour Delta
  const origPts = JAW_INDICES.map(P);
  const warpedPts = params ? warper.displacePoints(origPts, lm, w, h, params) : origPts;

  // Original dashed white contour with dark halo
  ctx.save();
  ctx.shadowColor = 'rgba(12, 22, 18, 0.65)';
  ctx.shadowBlur = 4;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.lineWidth = Math.max(1.6, w * 0.0022);
  ctx.setLineDash([5, 4]);
  tracePath(ctx, origPts);
  ctx.stroke();
  ctx.restore();

  // Sculpted solid emerald-mint contour with dark halo
  ctx.save();
  ctx.shadowColor = 'rgba(10, 24, 18, 0.72)';
  ctx.shadowBlur = 5;
  ctx.strokeStyle = '#2EE09A';
  ctx.lineWidth = Math.max(2.3, w * 0.0031);
  ctx.setLineDash([]);
  tracePath(ctx, warpedPts);
  ctx.stroke();
  ctx.restore();

  // 3. Compact legend pill scaled by CSS display ratio so mobile 390px stays >= 11px CSS pixels
  const legendFont = Math.round(11 * uiScale);
  const legendY = h - Math.round(58 * uiScale);
  drawPill(ctx, '虛線 原圖輪廓 ｜ 實線 微調後', Math.round(w * 0.5), legendY, legendFont, 'center');

  ctx.restore();
}
