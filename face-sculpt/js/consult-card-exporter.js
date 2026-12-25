/**
 * Nurse-Reviewed「審美溝通參考卡」Exporter (1200 × 1580 PNG)
 * - Strictly complies with Taiwan Medical Care Act guidelines:
 *   NO "術前／術後", NO brand/procedure names, NO dosage claims.
 * - Uses "原圖參考" vs "審美方向模擬", Top-3 priority summary, preference tag,
 *   clinic consultation checklist, and full compliance disclaimer.
 */

import { roundRect } from '../../makeup-ar/js/core/canvas-utils.js';

export function drawFaceAwareCover(ctx, src, landmarks, dx, dy, dw, dh) {
  const sr = src.width / src.height;
  const dr = dw / dh;
  let sw = src.width;
  let sh = src.height;
  if (sr > dr) {
    sw = src.height * dr;
  } else {
    sh = src.width / dr;
  }
  let sx = (src.width - sw) / 2;
  let sy = (src.height - sh) / 2;

  if (landmarks && landmarks.length >= 468) {
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (let i = 0; i < 468; i++) {
      const px = landmarks[i].x * src.width;
      const py = landmarks[i].y * src.height;
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    const faceW = maxX - minX;
    const faceH = maxY - minY;
    const cx = (minX + maxX) * 0.5;
    const cy = (minY + maxY) * 0.47;
    // Zoom cleanly on wide 16:9 webcam captures so the face isn't tiny in portrait/square cards
    const wantH = Math.max(faceH * 2.35, (faceW * 2.15) / dr, Math.min(src.width, src.height) * 0.48);
    if (wantH < sh) {
      sh = wantH;
      sw = sh * dr;
    }
    sx = Math.max(0, Math.min(src.width - sw, cx - sw * 0.5));
    sy = Math.max(0, Math.min(src.height - sh, cy - sh * 0.5));
  }
  ctx.drawImage(src, sx, sy, sw, sh, dx, dy, dw, dh);
}

export function exportConsultCard({
  bareCanvas,
  sculptCanvas,
  topConcerns,
  preference,
  landmarks = null,
}) {
  const W = 1200;
  const H = 1580;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  // Pearl-white subtle clinic backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#F7FAF7');
  bg.addColorStop(1, '#EEF3EE');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Header
  ctx.fillStyle = '#4E7A66';
  roundRect(ctx, 410, 44, 380, 44, 22);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 22px -apple-system, BlinkMacSystemFont, "PingFang TC", "Noto Sans TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PureAnvil 審美溝通參考卡', W / 2, 66);

  ctx.fillStyle = '#23312A';
  ctx.font = '800 44px -apple-system, BlinkMacSystemFont, "PingFang TC", "Noto Sans TC", sans-serif';
  ctx.fillText('個人臉部微調方向紀錄', W / 2, 134);

  ctx.fillStyle = '#5B6E64';
  ctx.font = '600 24px -apple-system, BlinkMacSystemFont, "PingFang TC", "Noto Sans TC", sans-serif';
  ctx.fillText(`偏好風格：${preference}`, W / 2, 182);

  // Side-by-side comparison photos (strictly "原圖參考" vs "審美方向模擬")
  const padX = 56;
  const gap = 28;
  const imgW = (W - padX * 2 - gap) / 2;
  const imgH = 710;
  const imgY = 224;

  const drawTile = (src, x, label, tagBg) => {
    ctx.save();
    roundRect(ctx, x, imgY, imgW, imgH, 24);
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = 'rgba(35, 49, 42, 0.12)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 8;
    ctx.fill();
    ctx.restore();

    ctx.save();
    roundRect(ctx, x, imgY, imgW, imgH, 24);
    ctx.clip();
    drawFaceAwareCover(ctx, src, landmarks, x, imgY, imgW, imgH);
    ctx.restore();

    ctx.save();
    roundRect(ctx, x, imgY, imgW, imgH, 24);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#D5DFD8';
    ctx.stroke();
    ctx.restore();

    // Label pill
    ctx.fillStyle = tagBg;
    roundRect(ctx, x + 22, imgY + 22, 188, 46, 23);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 22px -apple-system, BlinkMacSystemFont, "PingFang TC", "Noto Sans TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + 116, imgY + 45);
  };

  drawTile(bareCanvas, padX, '原圖參考', 'rgba(35, 49, 42, 0.72)');
  drawTile(sculptCanvas, padX + imgW + gap, '審美方向模擬', '#4E7A66');

  // Top-3 priority summary card
  const boxY = 972;
  const boxH = 212;
  ctx.save();
  roundRect(ctx, padX, boxY, W - padX * 2, boxH, 24);
  ctx.fillStyle = '#FFFFFF';
  ctx.shadowColor = 'rgba(35, 49, 42, 0.08)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 4;
  ctx.fill();
  ctx.strokeStyle = '#DCE5DE';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#4E7A66';
  ctx.font = '800 24px -apple-system, BlinkMacSystemFont, "PingFang TC", "Noto Sans TC", sans-serif';
  ctx.fillText('優先關注部位（依調整幅度排序）', padX + 36, boxY + 46);

  if (!topConcerns.length) {
    ctx.fillStyle = '#5B6E64';
    ctx.font = '600 25px -apple-system, BlinkMacSystemFont, "PingFang TC", "Noto Sans TC", sans-serif';
    ctx.fillText('目前尚未調整幅度，可於滑桿微調後重新匯出。', padX + 36, boxY + 118);
  } else {
    topConcerns.forEach((item, idx) => {
      const y = boxY + 96 + idx * 44;
      const chipColor = item.level === '明顯' ? '#C06B63' : item.level === '適中' ? '#C28A38' : '#4E7A66';
      ctx.fillStyle = '#23312A';
      ctx.font = '700 26px -apple-system, BlinkMacSystemFont, "PingFang TC", "Noto Sans TC", sans-serif';
      ctx.fillText(`${idx + 1}. ${item.label}`, padX + 36, y);

      ctx.fillStyle = chipColor;
      roundRect(ctx, W - padX - 246, y - 18, 210, 36, 18);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.font = '700 20px -apple-system, BlinkMacSystemFont, "PingFang TC", "Noto Sans TC", sans-serif';
      ctx.fillText(`${item.level}參考 (${Math.abs(item.val)}%)`, W - padX - 141, y);
      ctx.textAlign = 'left';
    });
  }

  // Consultation question checklist box
  const qY = 1212;
  const qH = 176;
  ctx.save();
  roundRect(ctx, padX, qY, W - padX * 2, qH, 24);
  ctx.fillStyle = '#E8F0EB';
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#2D4D3F';
  ctx.font = '800 24px -apple-system, BlinkMacSystemFont, "PingFang TC", "Noto Sans TC", sans-serif';
  ctx.fillText('面診可詢問醫師的小抄', padX + 36, qY + 46);

  ctx.fillStyle = '#364A40';
  ctx.font = '600 23px -apple-system, BlinkMacSystemFont, "PingFang TC", "Noto Sans TC", sans-serif';
  ctx.fillText('• 我的骨骼與皮膚條件，適合朝這個自然方向調整嗎？', padX + 36, qY + 94);
  ctx.fillText('• 若優先處理第 1–2 項，預估的修復期與維持時間為何？', padX + 36, qY + 136);

  // Full Taiwan Medical Care Act compliance disclaimer
  ctx.textAlign = 'center';
  ctx.fillStyle = '#6A7A72';
  ctx.font = '600 19px -apple-system, BlinkMacSystemFont, "PingFang TC", "Noto Sans TC", sans-serif';
  ctx.fillText('本圖僅為個人審美偏好與視覺溝通參考，非醫療診斷、療程建議或實際效果保證；', W / 2, 1442);
  ctx.fillText('實際條件評估與風險請諮詢合格醫療院所之專科醫師。', W / 2, 1474);

  ctx.fillStyle = '#4E7A66';
  ctx.font = '700 20px -apple-system, BlinkMacSystemFont, "PingFang TC", "Noto Sans TC", sans-serif';
  ctx.fillText('Made by PureAnvil 免費視覺工具箱・$0 免註冊・素顏零上傳', W / 2, 1528);

  return c;
}
