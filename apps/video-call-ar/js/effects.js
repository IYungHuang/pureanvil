/**
 * AR effects: Three.js 3D props (props3d.js) + expression-triggered particles (pre-rasterised emoji sprites).
 * Mirrored selfie canvas space: X = (1 - x) * W.
 */
import { emojiSprite, blobSprite } from './sprites.js?v=16';

export const FX_LIST = [
  { id: 'none', e: '🙂', label: '原貌' },
  { id: 'cat', e: '🐱', label: '貓耳' },
  { id: 'bunny', e: '🐰', label: '兔耳' },
  { id: 'dog', e: '🐶', label: '小狗' },
  { id: 'crown', e: '👑', label: '皇冠' },
  { id: 'flower', e: '🌸', label: '花圈' },
  { id: 'shades', e: '😎', label: '墨鏡' },
  { id: 'hearteyes', e: '😍', label: '愛心眼' },
];

export class Effects {
  constructor() {
    this.fx = 'cat';
    this.particles = [];
    this.lastBlink = 0;
    this.lastHeart = 0;
    this.p3d = null;
  }

  /** Create + warm the WebGL layer (shader compile & texture upload) before the call starts. */
  async init(W, H) {
    try {
      const { Props3D } = await import('./props3d.js?v=16');
      this.p3d = new Props3D(W, H);
    } catch (e) {
      console.warn('3D props unavailable, continuing without props:', e);
      this.p3d = null;
    }
    ['💗', '💖', '💕', '❤️', '✨'].forEach((e) => emojiSprite(e));
  }

  /** Head pose helpers in mirrored canvas space (roll from the chin→forehead axis: never flips 180°). */
  static pose(lm, W, H) {
    const P = (i) => ({ x: (1 - lm[i].x) * W, y: lm[i].y * H });
    const eyeL = P(33), eyeR = P(263);
    const top = P(10), chin = P(152), nose = P(1);
    const angle = Math.atan2(top.x - chin.x, -(top.y - chin.y));
    const eyeDist = Math.hypot(eyeR.x - eyeL.x, eyeR.y - eyeL.y);
    const faceH = Math.hypot(chin.x - top.x, chin.y - top.y);
    const mouth = { x: (P(13).x + P(14).x) / 2, y: (P(13).y + P(14).y) / 2 };
    return { P, eyeL, eyeR, top, chin, nose, angle, eyeDist, faceH, mouth };
  }

  draw(ctx, face, W, H, now) {
    if (face) {
      const p = Effects.pose(face.lm, W, H);
      this.#triggers(ctx, face.bs, p, now);
      if (this.fx !== 'none') this.p3d?.render(ctx, face, this.fx, now);
    }
    this.#particles(ctx, now);
  }

  #triggers(ctx, bs, p, now) {
    const smile = ((bs.mouthSmileLeft || 0) + (bs.mouthSmileRight || 0)) / 2;
    if (smile > 0.45) {
      const a = Math.min(0.55, (smile - 0.45) * 1.6);
      const spr = blobSprite('blush', [[0, 'rgba(255,90,130,1)'], [1, 'rgba(255,90,130,0)']]);
      const r = p.eyeDist * 0.32;
      ctx.globalAlpha = a;
      for (const i of [50, 280]) { const c = p.P(i); ctx.drawImage(spr, c.x - r, c.y - r, r * 2, r * 2); }
      ctx.globalAlpha = 1;
    }
    const jaw = bs.jawOpen || 0;
    if (jaw > 0.42 && now - this.lastHeart > 110) {
      this.lastHeart = now;
      this.particles.push({
        e: ['💗', '💖', '💕', '❤️'][Math.floor(Math.random() * 4)],
        x: p.mouth.x, y: p.mouth.y, vx: (Math.random() - 0.5) * 3, vy: -2.5 - Math.random() * 2,
        size: p.eyeDist * (0.35 + Math.random() * 0.25), born: now, life: 1400,
      });
    }
    const blink = Math.min(bs.eyeBlinkLeft || 0, bs.eyeBlinkRight || 0);
    if (blink > 0.55 && now - this.lastBlink > 450) {
      this.lastBlink = now;
      for (const eye of [p.eyeL, p.eyeR]) {
        for (let k = 0; k < 3; k++) {
          this.particles.push({
            e: '✨', x: eye.x + (Math.random() - 0.5) * p.eyeDist * 0.6, y: eye.y - p.eyeDist * 0.2,
            vx: (Math.random() - 0.5) * 2.4, vy: -1.2 - Math.random() * 1.4,
            size: p.eyeDist * 0.22, born: now, life: 900,
          });
        }
      }
    }
  }

  #particles(ctx, now) {
    const f = Math.min(3, (now - (this.lastT || now)) / 16.7); this.lastT = now;
    if (!this.particles.length) return;
    this.particles = this.particles.filter((q) => now - q.born < q.life);
    for (const q of this.particles) {
      q.x += q.vx * f; q.y += q.vy * f; q.vy += 0.03 * f;
      const k = 1 - (now - q.born) / q.life;
      const s = q.size * (0.7 + 0.3 * k);
      ctx.globalAlpha = Math.max(0, k);
      ctx.drawImage(emojiSprite(q.e), q.x - s / 2, q.y - s / 2, s, s);
    }
    ctx.globalAlpha = 1;
  }
}
