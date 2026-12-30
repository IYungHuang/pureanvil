/**
 * Pre-rendered sprite cache ("預熱貼圖"): emoji, comic words, vector boxing gloves,
 * manga speed lines and the boxing-ring overlay are rasterised ONCE to offscreen canvases,
 * so each video frame only does cheap drawImage() calls instead of re-shaping text/paths.
 */
const cache = new Map();
const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';

function make(w, h) {
  const c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h });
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
 * Vector comic boxing glove. Sprite frame: knuckles point UP (-y), cuff toward +y (wrist),
 * thumb on +x side. Anchor (knuckle centre) is at (0.5, 0.42) of the sprite.
 */
export const GLOVE_ANCHOR = { x: 0.5, y: 0.42 };
export function gloveSprite(color = 'red', px = 256) {
  const key = `g:${color}:${px}`;
  if (cache.has(key)) return cache.get(key);
  const c = make(px, px);
  const g = c.getContext('2d');
  const S = px;
  const pal = color === 'blue'
    ? ['#7cc4ff', '#2a74e0', '#123f91']
    : ['#ff8a7a', '#e8261f', '#8f0d12'];
  g.translate(S / 2, S / 2);
  g.lineJoin = 'round';
  const outline = S * 0.035;

  // cuff
  g.beginPath();
  g.roundRect(-S * 0.24, S * 0.12, S * 0.48, S * 0.34, S * 0.08);
  const cg = g.createLinearGradient(-S * 0.24, 0, S * 0.24, 0);
  cg.addColorStop(0, '#d9d2c6'); cg.addColorStop(0.45, '#fffaf0'); cg.addColorStop(1, '#bdb4a6');
  g.fillStyle = cg; g.fill();
  g.lineWidth = outline; g.strokeStyle = '#151012'; g.stroke();
  g.strokeStyle = 'rgba(40,30,30,0.55)'; g.lineWidth = S * 0.014;
  for (let i = 0; i < 4; i++) {
    const y = S * (0.19 + i * 0.065);
    g.beginPath(); g.moveTo(-S * 0.07, y); g.lineTo(S * 0.07, y + S * 0.03); g.moveTo(S * 0.07, y); g.lineTo(-S * 0.07, y + S * 0.03); g.stroke();
  }

  // main fist body
  const body = new Path2D();
  body.moveTo(-S * 0.27, S * 0.16);
  body.bezierCurveTo(-S * 0.42, S * 0.0, -S * 0.4, -S * 0.3, -S * 0.18, -S * 0.36);
  body.bezierCurveTo(-S * 0.02, -S * 0.42, S * 0.24, -S * 0.4, S * 0.33, -S * 0.22);
  body.bezierCurveTo(S * 0.4, -S * 0.06, S * 0.36, S * 0.1, S * 0.25, S * 0.17);
  body.closePath();
  const bg = g.createRadialGradient(-S * 0.12, -S * 0.22, S * 0.04, 0, -S * 0.08, S * 0.46);
  bg.addColorStop(0, pal[0]); bg.addColorStop(0.45, pal[1]); bg.addColorStop(1, pal[2]);
  g.fillStyle = bg; g.fill(body);
  g.lineWidth = outline; g.strokeStyle = '#151012'; g.stroke(body);

  // thumb (+x side)
  const th = new Path2D();
  th.moveTo(S * 0.2, S * 0.14);
  th.bezierCurveTo(S * 0.42, S * 0.1, S * 0.46, -S * 0.12, S * 0.3, -S * 0.14);
  th.bezierCurveTo(S * 0.2, -S * 0.15, S * 0.12, -S * 0.02, S * 0.12, S * 0.06);
  th.closePath();
  const tg = g.createLinearGradient(S * 0.12, -S * 0.14, S * 0.44, S * 0.14);
  tg.addColorStop(0, pal[1]); tg.addColorStop(1, pal[2]);
  g.fillStyle = tg; g.fill(th);
  g.lineWidth = outline * 0.85; g.stroke(th);

  // knuckle crease + highlights
  g.strokeStyle = 'rgba(30,5,8,0.5)'; g.lineWidth = S * 0.02;
  g.beginPath(); g.moveTo(-S * 0.26, -S * 0.08); g.quadraticCurveTo(-S * 0.02, -S * 0.02, S * 0.16, -S * 0.1); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.55)';
  g.beginPath(); g.ellipse(-S * 0.14, -S * 0.27, S * 0.11, S * 0.045, -0.35, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.25)';
  g.beginPath(); g.ellipse(S * 0.14, -S * 0.3, S * 0.05, S * 0.025, 0.3, 0, Math.PI * 2); g.fill();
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
  ['💫', '💦', '🩹', '✨', '⭐'].forEach((e) => emojiSprite(e));
  emojiSprite('🥊', 256); emojiSprite('😠'); emojiSprite('😣'); emojiSprite('🤕'); emojiSprite('😵'); emojiSprite('😤');
  ['碰！', '砰！', '啪！', 'BAM!', 'POW!', 'WHAM!', 'ドン!', '咚！'].forEach((w) => wordSprite(w, '#ff3b3b'));
  wordSprite('擋！', '#7fc8ff'); wordSprite('咻！', '#ffffff', 110); wordSprite('K.O.', '#ff3b3b', 220);
  speedLinesSprite(W, H); ringSprite(W, H);
}
