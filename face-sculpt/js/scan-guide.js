/**
 * Boutique Clinic Face Alignment Reticle & 2-Step Guided 3D Scan Overlay
 * Evaluates centering, face distance, roll, and yaw in real time so captures
 * have crisp resolution and true geometric depth for Google GNM Head v4 fitting.
 */

export function evaluateScanPose(lm, w, h, targetStep = 'front', yawDeg = 0) {
  if (!lm || lm.length < 468) {
    return { ready: false, hint: '請將臉部移入橢圓框內', progress: 0 };
  }
  const lx = lm[234].x;
  const rx = lm[454].x;
  const ty = lm[10].y;
  const by = lm[152].y;
  const cx = (lx + rx) * 0.5;
  const cy = (ty + by) * 0.5;
  const fw = Math.hypot((rx - lx) * w, (lm[454].y - lm[234].y) * h) / w;

  // Roll angle from eye outer corners
  const rollRad = Math.atan2((lm[263].y - lm[33].y) * h, (lm[263].x - lm[33].x) * w);
  const rollDeg = Math.abs((rollRad * 180) / Math.PI);
  const absYaw = Math.abs(yawDeg);

  if (fw < 0.24) return { ready: false, hint: '請再靠近鏡頭一點', progress: 0.25 };
  if (fw > 0.66) return { ready: false, hint: '稍微退後一點，讓整張臉在框內', progress: 0.35 };
  if (Math.abs(cx - 0.5) > 0.13 || Math.abs(cy - 0.47) > 0.14) {
    return { ready: false, hint: '請將臉部對準中央橢圓框', progress: 0.45 };
  }
  if (rollDeg > 11) return { ready: false, hint: '頭部請稍微擺正', progress: 0.6 };

  if (targetStep === 'front') {
    if (absYaw > 10) {
      return { ready: false, hint: '請面向正前方（勿轉頭）', progress: 0.72 };
    }
    return { ready: true, hint: '正臉位置剛好！準備擷取', progress: 1.0 };
  }

  // targetStep === 'side': guide user to 32°–62° oblique-profile for real Z-depth triangulation
  if (absYaw < 28) {
    return { ready: false, hint: `請慢慢向左或向右轉頭至 45°（目前 ${absYaw}°）`, progress: Math.min(0.85, absYaw / 35) };
  }
  if (absYaw > 66) {
    return { ready: false, hint: `轉太過去了，稍微轉回 45° 角度（目前 ${absYaw}°）`, progress: 0.75 };
  }
  return {
    ready: true,
    hint: `側臉角度剛好（${yawDeg > 0 ? '右' : '左'} ${absYaw}°）！擷取真實立體深度`,
    progress: 1.0,
  };
}

export function drawScanReticle({ ctx, w, h, step = 'front', status, holdProgress = 0 }) {
  const cx = w * 0.5;
  const cy = h * 0.46;
  const rx = Math.min(w * 0.30, h * 0.24);
  const ry = rx * 1.32;
  const ready = Boolean(status?.ready);

  ctx.save();

  // Subtle dark clinic vignette outside the oval so the target framing is unmistakable
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2, true);
  ctx.fillStyle = 'rgba(18, 28, 24, 0.36)';
  ctx.fill('evenodd');
  ctx.restore();

  // Base oval ring
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.strokeStyle = ready ? '#2EE09A' : 'rgba(255, 255, 255, 0.82)';
  ctx.lineWidth = ready ? Math.max(3.2, w * 0.0055) : Math.max(2.0, w * 0.0032);
  ctx.setLineDash(ready ? [] : [8, 6]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Auto-hold progress arc around the oval when user is in guided 2-step scan
  if (ready && holdProgress > 0.01) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx + 6, ry + 6, 0, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * Math.min(1, holdProgress));
    ctx.strokeStyle = '#6CF5BD';
    ctx.lineWidth = Math.max(4.0, w * 0.007);
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  // Subtle crosshair ticks (eye level + midline) for intuitive alignment
  ctx.strokeStyle = ready ? 'rgba(46, 224, 154, 0.45)' : 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 1.2;
  const tick = rx * 0.14;
  ctx.beginPath();
  // Midline top/bottom ticks
  ctx.moveTo(cx, cy - ry + 6); ctx.lineTo(cx, cy - ry + 6 + tick);
  ctx.moveTo(cx, cy + ry - 6); ctx.lineTo(cx, cy + ry - 6 - tick);
  // Eye-line left/right ticks
  const eyeY = cy - ry * 0.06;
  ctx.moveTo(cx - rx + 6, eyeY); ctx.lineTo(cx - rx + 6 + tick, eyeY);
  ctx.moveTo(cx + rx - 6, eyeY); ctx.lineTo(cx + rx - 6 - tick, eyeY);
  ctx.stroke();

  // Step indicator pill above the oval
  const fontSize = Math.max(12, Math.min(17, Math.round(w * 0.022)));
  ctx.font = `700 ${fontSize}px -apple-system, BlinkMacSystemFont, "PingFang TC", "Noto Sans TC", sans-serif`;
  const stepLabel = step === 'side' ? '步驟 2/2：慢慢側轉 45° 讀取鼻樑與下巴深度' : '步驟 1/2：正臉對準橢圓框';
  const hint = status?.hint || stepLabel;
  const padX = 14;
  const tw = ctx.measureText(hint).width + padX * 2;
  const th = fontSize * 1.9;
  const tx = (w - tw) * 0.5;
  const ty = Math.min(h - Math.max(108, h * 0.14) - th, cy + ry + Math.max(14, h * 0.022));

  ctx.fillStyle = ready ? 'rgba(20, 92, 66, 0.90)' : 'rgba(20, 30, 26, 0.80)';
  ctx.beginPath();
  ctx.roundRect?.(tx, ty, tw, th, th * 0.5);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.textBaseline = 'middle';
  ctx.fillText(hint, tx + padX, ty + th * 0.5 + 0.5);

  ctx.restore();
}
