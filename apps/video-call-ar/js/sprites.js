/**
 * Pre-rendered sprite cache ("預熱貼圖"): emoji, comic words, vector boxing gloves,
 * manga speed lines and the boxing-ring overlay are rasterised ONCE to offscreen canvases,
 * so each video frame only does cheap drawImage() calls instead of re-shaping text/paths.
 */
const cache = new Map();
const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';

function make(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

/** Emoji sprite at a fixed base resolution (scaled with drawImage). */
export function emojiSprite(e, px = 128) {
  const key = `e:${e}:${px}`;
  if (cache.has(key)) return cache.get(key);
  const c = make(px, px);
  const g = c.getContext('2d');
  g.font = `${Math.round(px * 0.86)}px ${EMOJI_FONT}`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(e, px / 2, px / 2 + px * 0.04);
  cache.set(key, c);
  return c;
}

/** Bold comic onomatopoeia with black + white double outline. */
export function wordSprite(word, fill, px = 160) {
  const key = `w:${word}:${fill}:${px}`;
  if (cache.has(key)) return cache.get(key);
  const font = `900 ${px}px "Arial Black","PingFang TC","Noto Sans TC",sans-serif`;
  const probe = make(4, 4).getContext('2d');
  probe.font = font;
  const tw = Math.ceil(probe.measureText(word).width + px * 0.6);
  const th = Math.ceil(px * 1.5);
  const c = make(tw, th);
  const g = c.getContext('2d');
  g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = px * 0.24; g.strokeStyle = '#111'; g.strokeText(word, tw / 2, th / 2);
  g.lineWidth = px * 0.09; g.strokeStyle = '#fff'; g.strokeText(word, tw / 2, th / 2);
  const grad = g.createLinearGradient(0, th * 0.2, 0, th * 0.8);
  grad.addColorStop(0, '#fff6a8'); grad.addColorStop(0.35, fill); grad.addColorStop(1, fill);
  g.fillStyle = grad; g.fillText(word, tw / 2, th / 2);
  cache.set(key, c);
  return c;
}

/**
 * 🥊 emoji glove, normalised for any platform's emoji font: the cuff→fist axis is measured from the
 * pixels, then baked so the fist points straight up with its centre at the sprite centre.
 * `thumbRight` says which side the thumb sits on after normalising.
 */
export function gloveSprite(color = 'red', px = 256) {
  const key = `g:${color}:${px}`;
  if (cache.has(key)) return cache.get(key);
  const N = 192;
  const src = make(N, N);
  const sg = src.getContext('2d', { willReadFrequently: true });
  sg.font = `${Math.round(N * 0.72)}px ${EMOJI_FONT}`;
  sg.textAlign = 'center'; sg.textBaseline = 'middle';
  sg.fillText('🥊', N / 2, N / 2);
  const d = sg.getImageData(0, 0, N, N).data;
  let rx = 0, ry = 0, rn = 0, cx = 0, cy = 0, cn = 0;
  const isRed = (i) => d[i] > 90 && d[i] > d[i + 1] * 1.5 && d[i] > d[i + 2] * 1.3;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = (y * N + x) * 4;
    if (d[i + 3] < 200) continue;
    if (isRed(i)) { rx += x; ry += y; rn++; } else if (Math.min(d[i], d[i + 1], d[i + 2]) > 120) { cx += x; cy += y; cn++; }
  }
  let ang = Math.PI / 4, thumbRight = false, R = N * 0.24;
  if (rn > 200 && cn > 20) {
    rx /= rn; ry /= rn; cx /= cn; cy /= cn;
    // rotation that turns the cuff→body vector to point up
    ang = -Math.atan2(rx - cx, -(ry - cy));
    R = Math.sqrt(rn / Math.PI);
    const co = Math.cos(ang), si = Math.sin(ang);
    // The thumb bulges on the lower half of the body.
    let lo = 0, hi = 0;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = (y * N + x) * 4;
      if (d[i + 3] < 200 || !isRed(i)) continue;
      const u = (x - rx) * co - (y - ry) * si, v = (x - rx) * si + (y - ry) * co;
      if (v > -R * 0.1 && v < R * 0.8) { if (u < lo) lo = u; if (u > hi) hi = u; }
    }
    thumbRight = hi > -lo;
  } else { rx = ry = N / 2; }
  const c = make(px, px);
  const g = c.getContext('2d');
  const k = (px * 0.21) / R;
  g.imageSmoothingQuality = 'high';
  g.translate(px / 2, px / 2); g.rotate(ang); g.scale(k, k);
  g.drawImage(src, -rx, -ry);
  if (color === 'blue') {
    g.setTransform(1, 0, 0, 1, 0, 0);
    const im = g.getImageData(0, 0, px, px), q = im.data;
    for (let i = 0; i < q.length; i += 4) {
      if (q[i] > q[i + 1] * 1.25) { const r = q[i], gg = q[i + 1], b = q[i + 2]; q[i] = b * 0.8; q[i + 1] = Math.min(255, gg + (r - gg) * 0.35); q[i + 2] = r; }
    }
    g.putImageData(im, 0, 0);
  }
  c.thumbRight = thumbRight;
  cache.set(key, c);
  return c;
}

/** Soft radial blob, cached; draw with globalAlpha instead of building gradients per frame. */
export function blobSprite(name, stops, px = 128) {
  const key = `b:${name}`;
  if (cache.has(key)) return cache.get(key);
  const c = make(px, px), g = c.getContext('2d'), r = px / 2;
  const gr = g.createRadialGradient(r, r, 0, r, r, r);
  for (const [o, col] of stops) gr.addColorStop(o, col);
  g.fillStyle = gr; g.fillRect(0, 0, px, px);
  cache.set(key, c);
  return c;
}

/** Shading that makes a flat patch of skin read as a swollen lump: lit top-left, shadowed lower rim. */
export function lumpSprite(px = 128) {
  if (cache.has('lump')) return cache.get('lump');
  const c = make(px, px), g = c.getContext('2d'), r = px / 2;
  const sh = g.createRadialGradient(r * 0.8, r * 0.75, r * 0.45, r, r, r * 0.95);
  sh.addColorStop(0, 'rgba(90,20,30,0)'); sh.addColorStop(0.7, 'rgba(90,20,30,0.5)'); sh.addColorStop(1, 'rgba(90,20,30,0)');
  g.fillStyle = sh; g.fillRect(0, 0, px, px);
  g.globalCompositeOperation = 'destination-out';
  const cut = g.createLinearGradient(r * 0.4, r * 0.4, r * 1.3, r * 1.3);
  cut.addColorStop(0, '#000'); cut.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = cut; g.fillRect(0, 0, px, px);
  g.globalCompositeOperation = 'source-over';
  g.translate(r * 0.72, r * 0.66); g.rotate(-0.6); g.scale(1, 0.6);
  const hi = g.createRadialGradient(0, 0, 0, 0, 0, r * 0.3);
  hi.addColorStop(0, 'rgba(255,255,255,0.75)'); hi.addColorStop(0.4, 'rgba(255,240,240,0.4)'); hi.addColorStop(1, 'rgba(255,240,240,0)');
  g.fillStyle = hi; g.fillRect(-r, -r, px, px);
  cache.set('lump', c);
  return c;
}

/** Emoji with a baked glow (replaces per-frame shadowBlur). Sprite is 1.8x the glyph size. */
export function glowEmoji(e, glow, px = 96) {
  const key = `ge:${e}:${glow}`;
  if (cache.has(key)) return cache.get(key);
  const S = Math.round(px * 1.8), c = make(S, S), g = c.getContext('2d');
  g.font = `${px}px ${EMOJI_FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = glow; g.shadowBlur = px * 0.3;
  g.fillText(e, S / 2, S / 2 + px * 0.05);
  cache.set(key, c);
  return c;
}

/** Comic impact star. */
export function burstSprite(blocked, px = 256) {
  const key = `burst:${blocked}`;
  if (cache.has(key)) return cache.get(key);
  const c = make(px, px), g = c.getContext('2d'), r = px * 0.47, m = px / 2;
  const spike = (rIn, rOut, n, rr) => {
    g.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const a = rr + (i / (n * 2)) * Math.PI * 2;
      const rad = i % 2 ? rIn : rOut * (0.85 + ((i * 37) % 7) / 25);
      g.lineTo(m + Math.cos(a) * rad, m + Math.sin(a) * rad);
    }
    g.closePath();
  };
  g.lineJoin = 'round';
  spike(r * 0.55, r, 12, 0);
  g.fillStyle = blocked ? '#9fd8ff' : '#ffe14d'; g.fill();
  g.lineWidth = px * 0.025; g.strokeStyle = '#111'; g.stroke();
  spike(r * 0.3, r * 0.6, 10, 0.3);
  g.fillStyle = blocked ? '#fff' : '#ff5a3c'; g.fill();
  cache.set(key, c);
  return c;
}

/** Manga concentration lines, centred, 2W x 2H so it can be positioned on any impact point. */
export function speedLinesSprite(W, H) {
  const key = `s:${W}x${H}`;
  if (cache.has(key)) return cache.get(key);
  const c = make(W * 2, H * 2);
  const g = c.getContext('2d');
  const cx = W, cy = H, R = Math.hypot(W, H) * 1.1;
  g.fillStyle = '#0d0b0c';
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2 + Math.sin(i * 12.9898) * 0.04;
    const inner = W * (0.22 + (Math.abs(Math.sin(i * 78.233)) * 0.16));
    const w = 0.008 + Math.abs(Math.sin(i * 3.7)) * 0.014;
    g.beginPath();
    g.moveTo(cx + Math.cos(a - w) * R, cy + Math.sin(a - w) * R);
    g.lineTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
    g.lineTo(cx + Math.cos(a + w) * R, cy + Math.sin(a + w) * R);
    g.fill();
  }
  cache.set(key, c);
  return c;
}

/** Boxing ring framing: corner posts, three ropes along the bottom, spotlight vignette. */
export function ringSprite(W, H) {
  const key = `r:${W}x${H}`;
  if (cache.has(key)) return cache.get(key);
  const c = make(W, H);
  const g = c.getContext('2d');
  const vg = g.createRadialGradient(W / 2, H * 0.38, Math.min(W, H) * 0.32, W / 2, H * 0.45, Math.max(W, H) * 0.78);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(8,4,12,0.62)');
  g.fillStyle = vg; g.fillRect(0, 0, W, H);
  // spotlight cone
  const sg = g.createLinearGradient(0, 0, 0, H * 0.5);
  sg.addColorStop(0, 'rgba(255,245,210,0.16)'); sg.addColorStop(1, 'rgba(255,245,210,0)');
  g.fillStyle = sg;
  g.beginPath(); g.moveTo(W * 0.4, 0); g.lineTo(W * 0.6, 0); g.lineTo(W * 0.9, H * 0.5); g.lineTo(W * 0.1, H * 0.5); g.closePath(); g.fill();
  // ropes
  const colors = ['#e8262f', '#f4f1ea', '#2a63d6'];
  const postW = W * 0.035;
  colors.forEach((col, i) => {
    const y = H * (0.8 + i * 0.065);
    const sag = H * 0.018;
    g.lineCap = 'round';
    g.lineWidth = H * 0.022; g.strokeStyle = 'rgba(0,0,0,0.45)';
    g.beginPath(); g.moveTo(0, y + 3); g.quadraticCurveTo(W / 2, y + sag + 3, W, y + 3); g.stroke();
    g.lineWidth = H * 0.016; g.strokeStyle = col;
    g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(W / 2, y + sag, W, y); g.stroke();
    g.lineWidth = H * 0.004; g.strokeStyle = 'rgba(255,255,255,0.55)';
    g.beginPath(); g.moveTo(0, y - H * 0.004); g.quadraticCurveTo(W / 2, y + sag - H * 0.004, W, y - H * 0.004); g.stroke();
  });
  for (const x of [0, W - postW]) {
    const pg = g.createLinearGradient(x, 0, x + postW, 0);
    pg.addColorStop(0, '#5a5f6b'); pg.addColorStop(0.5, '#d6dae2'); pg.addColorStop(1, '#4a4f59');
    g.fillStyle = pg;
    g.fillRect(x, H * 0.74, postW, H * 0.26);
    g.fillStyle = '#e8262f';
    g.fillRect(x - 2, H * 0.74, postW + 4, H * 0.03);
  }
  cache.set(key, c);
  return c;
}

/** Warm all boxing textures for the given frame size (call during countdown / idle). */
export function prewarmBoxing(W, H) {
  ['💫', '💦', '🩹'].forEach((e) => emojiSprite(e));
  gloveSprite('red'); gloveSprite('blue'); burstSprite(true); burstSprite(false);
  ['😠', '😣', '🤕', '😵', '😤'].forEach((e) => emojiSprite(e, 256));
  wordSprite('阿鐵教練', '#ffe08a', 64); wordSprite('!', '#ff3b3b', 120);
  ['碰！', '砰！', '啪！', 'BAM!', 'POW!', 'WHAM!', 'ドン!', '咚！'].forEach((w) => wordSprite(w, '#ff3b3b'));
  wordSprite('擋！', '#7fc8ff'); wordSprite('K.O.', '#ff3b3b', 220);
  speedLinesSprite(W, H); ringSprite(W, H);
}
