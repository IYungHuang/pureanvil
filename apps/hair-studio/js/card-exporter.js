/**
 * PureAnvil Hair & Beard Studio — Barber / Salon Reference Card & 4-Grid Vote Sheet Exporter
 * 100% local Canvas export, zero network upload.
 */
import { HAIR_STYLE_LIST, HAIR_COLORS, BEARD_STYLES } from './hair-presets.js?v=17';

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCover(ctx, img, x, y, w, h) {
  const iw = img.width || img.naturalWidth;
  const ih = img.height || img.naturalHeight;
  const scale = Math.max(w / iw, h / ih);
  const sw = w / scale;
  const sh = h / scale;
  const sx = (iw - sw) * 0.5;
  const sy = (ih - sh) * 0.5;
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

export function exportSalonCard({ originalCanvas, resultCanvas, state, analysis }) {
  const W = 1080;
  const H = 1350;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  // Warm salon paper background
  ctx.fillStyle = '#F7F4EF';
  ctx.fillRect(0, 0, W, H);

  // Header bar
  ctx.fillStyle = '#26221F';
  ctx.fillRect(0, 0, W, 118);

  ctx.fillStyle = '#E5B887';
  ctx.font = '700 22px -apple-system, "PingFang TC", "Noto Sans TC", sans-serif';
  ctx.fillText('PUREANVIL HAIR & BEARD STUDIO', 48, 48);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 36px -apple-system, "PingFang TC", "Noto Sans TC", sans-serif';
  ctx.fillText('美髮／理容造型溝通參考卡', 48, 94);

  const dateStr = new Date().toLocaleDateString('zh-TW');
  ctx.fillStyle = '#C9BEB4';
  ctx.font = '600 22px -apple-system, "PingFang TC", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`本機生成・${dateStr}`, W - 48, 90);
  ctx.textAlign = 'left';

  // Before / After image frames
  const pad = 44;
  const gap = 24;
  const imgW = (W - pad * 2 - gap) / 2;
  const imgH = 620;
  const imgY = 152;

  const frames = [
    { img: originalCanvas, label: 'BEFORE｜原本造型', badgeBg: 'rgba(38,34,31,0.78)' },
    { img: resultCanvas, label: 'AFTER｜期望模擬', badgeBg: 'rgba(184,122,75,0.92)' },
  ];

  frames.forEach((f, idx) => {
    const fx = pad + idx * (imgW + gap);
    ctx.save();
    drawRoundedRect(ctx, fx, imgY, imgW, imgH, 22);
    ctx.clip();
    drawCover(ctx, f.img, fx, imgY, imgW, imgH);
    ctx.restore();

    ctx.strokeStyle = '#DDD3C7';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, fx, imgY, imgW, imgH, 22);
    ctx.stroke();

    // Label pill
    ctx.save();
    drawRoundedRect(ctx, fx + 16, imgY + 16, 238, 42, 21);
    ctx.fillStyle = f.badgeBg;
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 20px -apple-system, "PingFang TC", sans-serif';
    ctx.fillText(f.label, fx + 34, imgY + 44);
    ctx.restore();
  });

  // Info Card
  const cardY = 804;
  const cardH = 446;
  ctx.save();
  drawRoundedRect(ctx, pad, cardY, W - pad * 2, cardH, 24);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#E4DAD0';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  const hairMeta = state.hairId === 'custom-ref'
    ? { id: 'custom-ref', name: '參考照擷取髮型', note: '依個人上傳參考照本機擷取' }
    : (HAIR_STYLE_LIST.find((s) => s.id === state.hairId) || HAIR_STYLE_LIST[0]);
  const colorMeta = HAIR_COLORS.find((cObj) => cObj.id === state.hairColorId) || HAIR_COLORS[0];
  const beardMeta = BEARD_STYLES.find((b) => b.id === state.beardId) || BEARD_STYLES[0];
  const isFemale = state.profileGender === 'female';

  const rows = [
    ['目標髮型', `${hairMeta.name}${hairMeta.id !== 'none' ? `（${hairMeta.note}）` : ''}`],
    ['色度漂退', `${colorMeta.name}｜目標色度 ${colorMeta.level}（${colorMeta.bleach}）${colorMeta.hex ? `・顯色 ${Math.round(state.dyeIntensity * 100)}%` : ''}`],
    isFemale
      ? ['整理偏好', `${state.stylingPref || '好整理自然吹乾'}｜個人髮質：${state.hairTexture || '一般直髮'}`]
      : ['理容設定', `兩側：${state.fadeHeight || '中漸層 Mid Fade'}｜鬍型：${beardMeta.id === 'none' ? '清爽無鬍' : `${beardMeta.name}（濃密${Math.round(state.beardDensity * 100)}%）`}｜髮質：${state.hairTexture || '一般直髮'}`],
    ['臉型參考', analysis ? `${analysis.label}（三庭 ${analysis.metrics.upperPct}:${analysis.metrics.midPct}:${analysis.metrics.lowerPct}）— ${analysis.summary}` : '尚未偵測臉型比例'],
  ];

  let ry = cardY + 56;
  for (const [k, v] of rows) {
    ctx.fillStyle = '#8C7A6B';
    ctx.font = '700 21px -apple-system, "PingFang TC", sans-serif';
    ctx.fillText(k, pad + 34, ry);

    ctx.fillStyle = '#26221F';
    ctx.font = '600 22px -apple-system, "PingFang TC", sans-serif';
    const maxChars = 33;
    if (v.length > maxChars) {
      ctx.fillText(v.slice(0, maxChars), pad + 158, ry);
      ctx.fillText(v.slice(maxChars, maxChars * 2), pad + 158, ry + 32);
      ry += 96;
    } else {
      ctx.fillText(v, pad + 158, ry);
      ry += 78;
    }
  }

  // Salon practical reminder box inside card bottom
  ctx.fillStyle = '#8A6342';
  ctx.font = '700 19px -apple-system, "PingFang TC", sans-serif';
  ctx.fillText('💡 設計師現場備註：此卡為正面輪廓參考，建議另附側面／後腦杓照以確認枕骨層次與推剪高度。', pad + 34, cardY + cardH - 28);

  // Footer
  ctx.fillStyle = '#7D6E62';
  ctx.font = '500 19px -apple-system, "PingFang TC", sans-serif';
  ctx.fillText('100% 本機瀏覽器離線合成・照片不曾上傳至任何伺服器・實際剪染配方依個人底色與髮質評估為準', pad, H - 38);

  return c.toDataURL('image/png');
}

export function exportFourGrid(snapshots) {
  // snapshots: array of up to 4 { canvas, title }
  const W = 1080;
  const H = 1350;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#1E1B18';
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = '#F5EFE6';
  ctx.font = '800 34px -apple-system, "PingFang TC", sans-serif';
  ctx.fillText('哪一顆頭最適合我？幫我投票 👇', 42, 66);

  ctx.fillStyle = '#C9A27B';
  ctx.font = '600 21px -apple-system, "PingFang TC", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('PureAnvil 免費髮型模擬器', W - 42, 64);
  ctx.textAlign = 'left';

  const pad = 32;
  const gap = 20;
  const cellW = (W - pad * 2 - gap) / 2;
  const cellH = (H - 120 - pad - gap) / 2;

  const labels = ['A', 'B', 'C', 'D'];
  snapshots.slice(0, 4).forEach((item, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = pad + col * (cellW + gap);
    const y = 98 + row * (cellH + gap);

    ctx.save();
    drawRoundedRect(ctx, x, y, cellW, cellH, 20);
    ctx.clip();
    drawCover(ctx, item.canvas, x, y, cellW, cellH);
    ctx.restore();

    // Bottom gradient caption
    ctx.save();
    drawRoundedRect(ctx, x + 14, y + cellH - 64, cellW - 28, 48, 14);
    ctx.fillStyle = 'rgba(20, 17, 15, 0.80)';
    ctx.fill();
    ctx.fillStyle = '#E5B887';
    ctx.font = '800 24px -apple-system, "PingFang TC", sans-serif';
    ctx.fillText(`${labels[idx]}.`, x + 30, y + cellH - 31);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 22px -apple-system, "PingFang TC", sans-serif';
    ctx.fillText(item.title, x + 68, y + cellH - 32);
    ctx.restore();
  });

  return c.toDataURL('image/png');
}
