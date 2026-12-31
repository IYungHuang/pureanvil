/**
 * 漫畫拳擊 Comic Boxing.
 * - 🥊 gloves sit on both fists, cuff toward the wrist, and are ALWAYS drawn last (topmost).
 * - Punch = a deliberate, fast jab or swing. Small or slow hand movement is ignored.
 *   A motion burst only counts when a fist that was already accelerating drops out of tracking.
 * - Every landed punch visibly travels from the glove into the coach.
 */
import { Effects } from './effects.js?v=16';
import { emojiSprite, wordSprite, speedLinesSprite, ringSprite, prewarmBoxing, gloveSprite, blobSprite, burstSprite, lumpSprite } from './sprites.js?v=16';

const WORDS = ['碰！', '砰！', '啪！', 'BAM!', 'POW!', 'WHAM!', 'ドン!', '咚！'];
const ZONES = [
  { id: 'cheekL', lm: 205, r: 0.5, eye: false },
  { id: 'cheekR', lm: 425, r: 0.5, eye: false },
  { id: 'eyeL', lm: 468, r: 0.46, eye: true },
  { id: 'eyeR', lm: 473, r: 0.46, eye: true },
  { id: 'nose', lm: 4, r: 0.34, eye: false },
  { id: 'jaw', lm: 199, r: 0.48, eye: false },
  { id: 'brow', lm: 9, r: 0.45, eye: false },
];
const COACH = '阿鐵教練';
const COACH_WINDUP = ['阿鐵壓低身子…', '阿鐵握緊了拳頭！', '小心！右鉤拳來了！', '阿鐵盯著你的下巴…'];
const BLOCKED_LINES = ['被他擋住了！', '他護住臉了！', '打在拳套上！'];
const ROUND_MS = 60000;
const COACH_RATE = 1.2;                 // coach attacks per unit time, relative to the base pacing
const HOLD_MS = 450;                    // keep a glove alive through short dropouts
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const lerp = (a, b, t) => a + (b - a) * t;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const ease = (t) => t * t * (3 - 2 * t);

export class Boxing {
  constructor(io, solo, seed, W, H) {
    this.io = io;
    this.solo = solo;
    this.W = W; this.H = H;
    this.hp = 100;
    this.themHp = 100;
    this.t0 = performance.now() + 3000;
    this.lastCd = -1;
    this.ended = false;
    this.swell = Object.fromEntries(ZONES.map((z) => [z.id, 0]));
    this.impacts = [];
    this.whooshes = [];
    this.outHits = [];            // instant local feedback of my own punches (overlay)
    this.shakeUntil = 0;
    this.flashUntil = 0;
    this.gloves = [];
    this.guarding = false;
    this.lastPunchAt = 0;
    this.koAt = 0;
    this.coachHurt = 0;
    this.strike = null;           // coach's incoming glove {start,end,tx,ty,fired}
    this.botNext = this.t0 + 4000 / COACH_RATE;
    this.botWarned = false;
    let a = seed >>> 0;
    this.rand = () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; };
    this.U = Math.min(W, H * 1.2);  // layout unit that survives portrait frames
    this.bulgeCan = document.createElement('canvas');
    this.bulgeCan.width = 128 * ZONES.length; this.bulgeCan.height = 128;
    this.bctx = this.bulgeCan.getContext('2d');
    this.mask = blobSprite('mask', [[0, '#000'], [0.4, '#000'], [1, 'rgba(0,0,0,0)']]);
    this.bruiseEye = blobSprite('bruiseEye', [[0, 'rgba(120,60,130,0.15)'], [0.32, 'rgba(115,55,135,0.62)'], [0.55, 'rgba(140,65,140,0.55)'], [0.8, 'rgba(200,100,120,0.25)'], [1, 'rgba(200,110,90,0)']]);
    this.bruiseSkin = blobSprite('bruiseSkin', [[0, 'rgba(150,70,140,0.6)'], [0.35, 'rgba(195,80,120,0.55)'], [0.65, 'rgba(235,105,110,0.35)'], [1, 'rgba(240,110,100,0)']]);
    this.lump = lumpSprite();
    prewarmBoxing(W, H);
    this.ring = ringSprite(W, H);
    this.lines = speedLinesSprite(W, H);
    this.glove = gloveSprite('red');
    this.foeGlove = gloveSprite('blue');
    this.lastSample = null;
    this.lastNow = performance.now();
    this.combo = 0;
    this.coachSide = 1;
    this.coachKick = 0;
    this.noHandsSince = 0;
    this.themName = solo ? COACH : io.themName();
    this.io.hud({ hp: { me: 100, them: 100 }, center: '第 1 回合', themName: this.themName });
  }

  get wantsHand() { return true; }

  onMessage(m) {
    if (m.t === 'punch') this.#receivePunch(m.x, m.y, m.power, performance.now());
    else if (m.t === 'hp') { this.themHp = m.v; this.io.hud({ hp: { them: m.v } }); if (m.v <= 0) this.#finish(); }
    else if (m.t === 'hitack') this.io.toast(m.blocked ? `🛡️ ${pick(BLOCKED_LINES)}` : `💥 ${pick(['正中臉頰！', '打中了！', '漂亮的一拳！'])}`, 800);
  }

  // ============ BEFORE AR props: shake, swelling warp, ring ============
  pre(ctx, face, W, H, now) {
    const dt = Math.min(100, now - this.lastNow); this.lastNow = now;
    if (face) {
      const p = Effects.pose(face.lm, W, H);
      const act = [];
      for (const z of ZONES) {
        const m = this.swell[z.id];
        if (m < 0.02) continue;
        const c = p.P(z.lm), pull = z.id.startsWith('cheek') ? 0.15 : 0; // keep cheek marks inside the face outline
        act.push({ x: lerp(c.x, p.nose.x, pull), y: c.y, r: p.eyeDist * z.r * (0.95 + m * 0.2), m, eye: z.eye });
      }
      if (act.length) {
        this.#bulges(ctx, act, W);
        for (const a of act) this.#bruise(ctx, a.x, a.y, a.r, a.m, a.eye);
      }
    }
    // Marks build up through the round and fade once it is over.
    const fade = dt * (this.done ? 0.00025 : 0.00004);
    for (const k in this.swell) this.swell[k] = Math.max(0, this.swell[k] - fade);
    if (!this.done) ctx.drawImage(this.ring, 0, 0);
  }

  /** Camera shake, applied by the caller while drawing the video (no full-frame copy). */
  shake(now) {
    if (now >= this.shakeUntil) return null;
    const k = (this.shakeUntil - now) / 260;
    return { x: (Math.random() - 0.5) * this.W * 0.05 * k, y: (Math.random() - 0.5) * this.H * 0.05 * k };
  }

  /** All swellings share one atlas sampled from the camera, avoiding read-backs of the main canvas. */
  #bulges(ctx, act, W) {
    const cam = this.io.cam(), b = this.bctx, kx = cam.videoWidth / W, ky = cam.videoHeight / this.H;
    b.globalCompositeOperation = 'source-over';
    b.clearRect(0, 0, 128 * act.length, 128);
    act.forEach(({ x, y, r, m }, i) => {
      b.setTransform(-1, 0, 0, 1, i * 128 + 128, 0);
      const s = r / (1 + m * 0.5);
      b.drawImage(cam, (W - x - s) * kx, (y - s) * ky, s * 2 * kx, s * 2 * ky, 0, 0, 128, 128);
    });
    b.setTransform(1, 0, 0, 1, 0, 0);
    b.globalCompositeOperation = 'destination-in';
    if (!this.maskRow) {
      this.maskRow = document.createElement('canvas');
      this.maskRow.width = this.bulgeCan.width; this.maskRow.height = 128;
      const g = this.maskRow.getContext('2d');
      for (let i = 0; i < ZONES.length; i++) g.drawImage(this.mask, i * 128, 0);
    }
    b.drawImage(this.maskRow, 0, 0);
    act.forEach(({ x, y, r }, i) => ctx.drawImage(this.bulgeCan, i * 128, 0, 128, 128, x - r, y - r, r * 2, r * 2));
  }

  #bruise(ctx, x, y, r, m, eye) {
    const a = Math.min(0.9, m * 1.1);
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = a;
    const q = r * (eye ? 0.78 : 0.72);
    ctx.drawImage(eye ? this.bruiseEye : this.bruiseSkin, x - q, y - q, q * 2, q * 2);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = a * (eye ? 0.3 : 0.6);
    ctx.drawImage(this.lump, x - q, y - q, q * 2, q * 2);
    ctx.globalAlpha = 1;
  }

  // ============ AFTER props: effects, then gloves LAST ============
  frame(ctx, face, hands, W, H, now) {
    const p = face ? Effects.pose(face.lm, W, H) : null;
    const dt = clamp(now - (this.frameAt || now), 0, 100); this.frameAt = now;
    this.#trackHands(hands, W, H, now, dt, p);

    const left = this.t0 - now;
    if (left > 0) {
      const n = Math.ceil(left / 1000);
      if (n !== this.lastCd) {
        this.lastCd = n;
        this.io.countdown(String(n), n === 3 ? `對手：${this.themName}` : this.solo ? `朝${COACH}揮拳・雙拳護臉格擋` : '握拳朝鏡頭揮出・雙拳護臉格擋', false);
        this.io.sfx('tick');
      }
      if (this.solo) this.#drawCoach(ctx, W, H, now);
      this.#drawGloves(ctx, now);
      return;
    }
    if (this.lastCd !== 0) {
      this.lastCd = 0;
      this.io.countdown('開打！', '🔔 第 1 回合', true);
      this.io.sfx('bell');
      setTimeout(() => this.io.countdown(null), 900);
    }
    const el = now - this.t0;
    if (!this.ended) {
      const remain = Math.max(0, Math.ceil((ROUND_MS - el) / 1000));
      if (remain !== this.remain) { this.remain = remain; this.io.hud({ center: `第 1 回合　${Math.floor(remain / 60)}:${String(remain % 60).padStart(2, '0')}`, urgent: remain <= 10 }); }
      if (el >= ROUND_MS) this.#finish();
    }

    this.guarding = this.#isGuard(p, now);
    this.facePose = p;
    if (!this.ended && hands.burst && hands !== this.burstSeen) { this.burstSeen = hands; this.#motionPunch(hands.burst, W, H, now); }
    this.#drawDamageDecor(ctx, p, now);
    if (this.solo) { if (!this.ended) this.#coachLogic(p, W, H, now); this.#drawCoach(ctx, W, H, now); }
    this.#drawImpacts(ctx, W, H, now);
    if (this.solo) this.#drawStrike(ctx, W, now);
    this.#drawWhooshes(ctx, W, now);
    if (this.guarding && p) this.#drawGuard(ctx, p, now);
    if (now < this.flashUntil) {
      ctx.save();
      ctx.globalAlpha = ((this.flashUntil - now) / 140) * 0.35;
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    if (this.koAt) this.#drawKO(ctx, W, H, now);
    if (!this.ended) this.#drawHint(ctx, W, H, now);
    this.#drawGloves(ctx, now);       // TOPMOST
  }

  after(ctx, face, W, H, now) {
    this.#drawDamageDecor(ctx, face ? Effects.pose(face.lm, W, H) : null, now);
    return Object.values(this.swell).some((v) => v > 0.02);
  }

  // ============ hands → gloves ============
  #measure(lm, W, H) {
    const X = (i) => (1 - lm[i].x) * W, Y = (i) => lm[i].y * H;
    // Centre of the fist mass (knuckles + curled fingers), so the glove body covers the hand.
    let x = 0, y = 0;
    const ids = [2, 5, 6, 9, 10, 13, 14, 17, 18];
    for (const i of ids) { x += X(i); y += Y(i); }
    x /= ids.length; y /= ids.length;
    const kx = (X(5) + X(9) + X(13) + X(17)) / 4, ky = (Y(5) + Y(9) + Y(13) + Y(17)) / 4;
    const dx = kx - X(0), dy = ky - Y(0);
    const len = Math.hypot(dx, dy);
    const span = Math.hypot(X(5) - X(17), Y(5) - Y(17));
    // Palm length in px, robust to foreshortening when metric landmarks exist.
    const palm = lm.scale ? lm.scale * H * 0.09 : Math.max(len, span * 1.3);
    return { x, y, palm, ang: Math.atan2(dx, -dy), conf: clamp((len / Math.max(1, palm) - 0.35) / 0.4, 0, 1) };
  }

  #trackHands(hands, W, H, now, dt, p) {
    const fresh = hands !== this.lastSample || hands.t === undefined;
    if (fresh) {
      this.lastSample = hands;
      const t = hands.t ?? now;
      const ms = hands.slice(0, 2).map((lm) => this.#measure(lm, W, H)).sort((a, b) => a.x - b.x);
      const live = this.gloves.filter((g) => t - g.seen < 700).sort((a, b) => a.tx - b.tx);
      const pairs = [];
      if (ms.length === 2 && live.length === 2) pairs.push([ms[0], live[0]], [ms[1], live[1]]);
      else {
        const free = [...live];
        for (const m of ms) {
          let best = -1, bd = Infinity;
          free.forEach((g, i) => { const d = Math.hypot(g.tx - m.x, g.ty - m.y); if (d < bd) { bd = d; best = i; } });
          pairs.push([m, best >= 0 ? free.splice(best, 1)[0] : null]);
        }
      }
      const mid = p ? p.nose.x : W / 2;
      for (const [m, g0] of pairs) {
        let g = g0;
        const lost = g ? t - g.seen : 0;
        if (!g) {
          g = { x: m.x, y: m.y, tx: m.x, ty: m.y, a: 0, ta: 0, palm: m.palm, tp: m.palm, side: m.x < mid ? -1 : 1, hist: [], cool: t + 350, pop: 0, seen: t, lunge: null, charge: 0 };
          g.a = g.ta = this.#angle(m, g.side);
          this.gloves.push(g);
        } else if (lost > HOLD_MS) { g.x = m.x; g.y = m.y; }
        if (ms.length === 2) g.side = m === ms[0] ? -1 : 1;
        g.tx = m.x; g.ty = m.y; g.tp = m.palm; g.ta = this.#angle(m, g.side); g.seen = t; g.at = now;
        g.hist.push({ t, x: m.x, y: m.y, palm: m.palm });
        while (g.hist.length > 2 && t - g.hist[0].t > 450) g.hist.shift();
        if (!this.ended && now >= this.t0) this.#detect(g, t, now);
      }
      this.gloves = this.gloves.filter((g) => t - g.seen < 700);
    }
    const k = 1 - Math.exp(-dt / 28), ks = 1 - Math.exp(-dt / 90);
    for (const g of this.gloves) {
      g.x = lerp(g.x, g.tx, k); g.y = lerp(g.y, g.ty, k);
      g.palm = lerp(g.palm, g.tp, ks);
      g.a += wrap(g.ta - g.a) * ks;
    }
  }

  /** Follow the forearm when it is clearly visible; settle into a natural guard when the fist points at the lens. */
  #angle(m, side) {
    const rest = -side * 0.22;
    const off = wrap(m.ang - rest);
    const trust = m.conf * clamp(1.6 - Math.abs(off) * 0.6, 0, 1);
    return rest + clamp(off * trust, -1.2, 1.2);
  }

  #gloveSize(g) { return clamp(g.palm * 2.7, this.U * 0.2, this.U * 0.55); }

  /** thumb: +1 draws the thumb on the right of the glove. */
  #gloveDraw(ctx, spr, x, y, size, rot, thumb, alpha = 1, squash = 0) {
    const flip = (thumb > 0) !== spr.thumbRight;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale((flip ? -1 : 1) * (1 + squash), 1 - squash);
    const d = size * 1.19;
    ctx.drawImage(spr, -d / 2, -d / 2, d, d);
    ctx.restore();
  }

  #alpha(g, now) { return clamp(1 - (now - g.at - HOLD_MS + 150) / 150, 0, 1); }

  #drawGloves(ctx, now) {
    for (const g of this.gloves) {
      const al = this.#alpha(g, now);
      if (al <= 0) continue;
      let x = g.x, y = g.y, rot = g.a, sq = 0;
      const pop = now < g.pop ? 1 + ((g.pop - now) / 200) * 0.25 : 1;
      if (g.lunge) {
        const e = (now - g.lunge.t) / 260;
        if (e >= 1) g.lunge = null;
        else {
          // Snap out to the target, then ease back onto the hand.
          const k = e < 0.3 ? ease(e / 0.3) : 1 - ease((e - 0.3) / 0.7);
          const L = g.lunge;
          x = lerp(x, L.x, k * 0.7); y = lerp(y, L.y, k * 0.7);
          rot += wrap(clamp(Math.atan2(L.x - g.x, -(L.y - g.y)), -1.5, 1.5) - rot) * k;
          sq = e > 0.25 && e < 0.5 ? 0.12 : 0;
        }
      }
      this.#gloveDraw(ctx, this.glove, x, y, this.#gloveSize(g) * pop, rot, g.side, al, sq); // thumb outward, as a raised fist looks in a mirror
    }
  }

  /** Gloves + instant hit feedback drawn over the (big) remote video in a call. */
  drawOverlay(octx, Wt, Ht, now) {
    const U = Math.min(Wt, Ht * 1.2);
    const map = (x, y) => [clamp(x / this.W, 0.08, 0.92) * Wt, clamp(y / this.H, 0.15, 0.9) * Ht];
    this.outHits = this.outHits.filter((h) => now - h.born < 600);
    for (const h of this.outHits) {
      const k = (now - h.born) / 600;
      // Pull impacts toward the middle of the partner's picture.
      const [mx, my] = map(h.x, h.y);
      const x = lerp(mx, Wt / 2, 0.55), y = lerp(my, Ht * 0.45, 0.55);
      octx.globalAlpha = 1 - Math.max(0, (k - 0.4) / 0.6);
      this.#starburst(octx, x, y, U * (0.13 + h.power * 0.05) * Math.min(1, k / 0.15), h.rot, false);
      this.#word(octx, wordSprite(h.word, '#ff3b3b'), x + U * 0.08, y - U * 0.14 - k * U * 0.04, U * 0.15, h.rot - 0.15, 0, Wt);
      octx.globalAlpha = 1;
    }
    for (const g of this.gloves) {
      const al = this.#alpha(g, now);
      if (al <= 0) continue;
      const [x, y] = map(g.x, g.y);
      const pop = now < g.pop ? 1 + ((g.pop - now) / 200) * 0.35 : 1;
      this.#gloveDraw(octx, this.glove, x, y, (this.#gloveSize(g) / this.U) * U * pop, g.a, g.side, al);
    }
  }

  // ============ punch detection (runs once per detector sample) ============
  #detect(g, t, now) {
    const h = g.hist;
    if (h.length < 2) return;
    const last = h[h.length - 1], prev = h[h.length - 2];
    if (t < g.cool) { g.hist = [last]; return; }
    const gap = last.t - prev.t;
    const unit = Math.max(this.U * 0.06, prev.palm);
    const step = Math.hypot(last.x - prev.x, last.y - prev.y) / unit;
    const speed = step / Math.max(0.033, gap / 1000);
    let minPalm = last.palm, far = 0, ref = prev;
    for (let i = 0; i < h.length - 1; i++) {
      const q = h[i];
      // Only the last ~0.3 s counts, so a slow drift never adds up to a punch.
      if (q !== prev && last.t - q.t > 350) continue;
      if (last.t - q.t > 600) continue;
      if (q.palm < minPalm) minPalm = q.palm;
      const d = Math.hypot(last.x - q.x, last.y - q.y) / Math.max(this.U * 0.06, q.palm);
      if (d > far) { far = d; ref = q; }
    }
    const grow = last.palm / Math.max(1, minPalm);
    const mx = last.x - ref.x, my = last.y - ref.y;
    // Pulling the fist back (shrinking, dropping, or reversing the last punch) is recovery.
    const back = last.palm < ref.palm * 0.93 || my > unit * 0.6
      || (g.dir && t - g.cool < 600 && mx * g.dir.x + my * g.dir.y < 0);
    const c = this.solo ? this.#coachPos() : null;
    const jab = grow > 1.2 && last.palm > prev.palm * 1.02;
    const swing = !back && far > 1.6 && speed > 8;
    const mix = !back && grow > 1.13 && far > 1.0 && speed > 5;
    const touch = !back && c && Math.hypot(last.x - c.x, last.y - c.y) < c.s * 0.5 + g.palm * 0.5 && far > 1.0 && speed > 7;
    if (!back && (grow > 1.1 || speed > 6)) g.charge = t;
    if (!(jab || swing || mix || touch)) return;
    const power = clamp(0.35 + (grow - 1.15) * 1.5 + far * 0.12, 0.35, 1);
    g.dir = { x: mx, y: my };
    g.cool = t + 600; g.hist = [last]; g.pop = now + 200; g.charge = 0;
    this.#throw(g, last.x, last.y, power, now);
  }

  motionOpts() {
    const p = this.facePose, { W, H } = this;
    return { face: p ? { x: p.nose.x / W, y: p.nose.y / H, rx: (p.eyeDist * 0.75) / W, ry: (p.faceH * 0.6) / H } : null };
  }

  #motionPunch(m, W, H, now) {
    if (now - this.lastPunchAt < 900) return;
    // Only a fist that was mid-acceleration and has just been lost to motion blur.
    const g = this.gloves.find((q) => now - q.at > 60 && now - q.at < 400 && q.charge && q.seen - q.charge < 200 && now > q.cool);
    if (!g) return;
    g.cool = now + 600; g.pop = now + 200; g.charge = 0; g.hist = g.hist.slice(-1);
    this.#throw(g, m.x * W, m.y * H, clamp(0.4 + m.energy * 2, 0.4, 0.8), now);
  }

  #throw(g, x, y, power, now) {
    this.combo = now - this.lastPunchAt < 1600 ? this.combo + 1 : 1;
    this.lastPunchAt = now;
    const rot = (Math.random() - 0.5) * 0.5;
    navigator.vibrate?.(18);
    if (this.solo) {
      const c = this.#coachPos();
      if (g && now - g.at < HOLD_MS) g.lunge = { t: now, x: c.x, y: c.y };
      else this.whooshes.push({ sx: x, sy: y, x: c.x, y: c.y, born: now, side: x < c.x ? -1 : 1 });
      this.#hitCoach(power, now + 70, x < c.x ? 1 : -1);
    } else {
      this.outHits.push({ x, y, born: now, power, rot, word: pick(WORDS) });
      this.io.sfx('punch');
      this.io.send({ t: 'punch', x: x / this.W, y: y / this.H, power });
    }
  }

  #isGuard(p, now) {
    if (!p || now - this.lastPunchAt < 400) return false;
    const gs = this.gloves.filter((g) => now - g.at < 250);
    return gs.length === 2 && gs.every((g) => Math.hypot(g.x - p.nose.x, g.y - p.nose.y) < p.faceH * 0.8);
  }

  // ============ being hit ============
  #receivePunch(nx, ny, power, now) {
    if (this.ended || now < this.t0) return;
    const blocked = this.guarding;
    const dmg = blocked ? Math.round(2 + power * 2) : Math.round(7 + power * 9);
    this.hp = Math.max(0, this.hp - dmg);
    this.io.hud({ hp: { me: this.hp } });
    this.io.send({ t: 'hp', v: this.hp });
    this.io.send({ t: 'hitack', blocked });
    const face = this.io.face();
    const { W, H } = this.io.size();
    let hit = { x: nx * W, y: ny * H, zone: null };
    if (face) {
      const p = Effects.pose(face.lm, W, H);
      let best = Infinity;
      for (const z of ZONES) {
        const c = p.P(z.lm);
        const d = Math.hypot(c.x - nx * W, c.y - ny * H) * (z.id === 'nose' ? 1.4 : 1);
        if (d < best) { best = d; hit = { x: c.x, y: c.y, zone: z.id }; }
      }
    }
    if (!blocked && hit.zone) this.swell[hit.zone] = Math.min(1, this.swell[hit.zone] + 0.38 + power * 0.22);
    this.impacts.push({ ...hit, born: now, power, blocked, word: blocked ? '擋！' : pick(WORDS), rot: (Math.random() - 0.5) * 0.5 });
    this.shakeUntil = now + (blocked ? 120 : 260);
    if (!blocked) this.flashUntil = now + 140;
    this.io.sfx(blocked ? 'block' : 'punch');
    if (!blocked) { this.io.sfx('crowd'); navigator.vibrate?.(60); this.combo = 0; }
    if (this.hp <= 0) { this.koAt = now; this.#finish(); }
  }

  // ============ solo: visible coach 阿鐵 ============
  /** Keep the coach inside the part of the frame that is actually visible after object-fit: cover. */
  #view() { return this.io.view?.() || { x: 0, y: 0, w: this.W, h: this.H }; }

  #coachPos() {
    const v = this.#view();
    const s = Math.min(v.w * 0.3, v.h * 0.34);
    const portrait = v.w < v.h * 0.9;
    return portrait
      ? { x: v.x + v.w * 0.5 + this.coachSide * v.w * 0.2, y: v.y + v.h * 0.2 + s * 0.5, s: s * 1.25 }
      : { x: v.x + v.w / 2 + this.coachSide * (v.w / 2 - s * 0.85), y: v.y + Math.max(v.h * 0.38, v.h * 0.12 + s * 0.8), s };
  }

  #hitCoach(power, now, dir) {
    const dmg = Math.round(5 + power * 6);
    this.themHp = Math.max(0, this.themHp - dmg);
    this.io.hud({ hp: { them: this.themHp } });
    this.io.sfx('punch'); this.io.sfx('crowd');
    this.coachHurt = now; this.coachKick = dir;
    // Landing a clean hit interrupts the coach's wind-up.
    if (this.strike || this.botWarned) { this.strike = null; this.botWarned = false; this.botNext = now + (2200 + this.rand() * 1500) / COACH_RATE; }
    const c = this.#coachPos();
    this.impacts.push({ x: c.x, y: c.y, born: now, power, blocked: false, word: pick(WORDS), rot: (Math.random() - 0.5) * 0.5, noLines: true, small: true });
    if (this.themHp <= 0) { this.koAt = now; this.#finish(); }
  }

  #coachLogic(p, W, H, now) {
    if (!this.botWarned && now > this.botNext - 1200) { this.botWarned = true; this.io.toast(`⚠️ ${pick(COACH_WINDUP)} 雙拳護臉！`, 1100); }
    if (!this.strike && now > this.botNext - 450) {
      const z = ZONES[Math.floor(this.rand() * 4)];
      const t = p ? p.P(z.lm) : { x: W / 2, y: H / 2 };
      const c = this.#coachPos();
      this.strike = { start: now, end: Math.max(this.botNext, now + 400), sx: c.x, sy: c.y, tx: t.x, ty: t.y, power: 0.3 + this.rand() * 0.5 };
    }
    if (this.strike && now >= this.strike.end) {
      const st = this.strike;
      this.strike = null; this.botWarned = false;
      this.botNext = now + (3000 + this.rand() * 2000) / COACH_RATE;
      this.#receivePunch(st.tx / W, st.ty / H, st.power, now);
    }
  }

  #drawCoach(ctx, W, H, now) {
    const c = this.#coachPos();
    const e = (now - this.coachHurt) / 1000;
    const hit = e >= 0 && e < 0.6 ? Math.exp(-e * 7) * Math.cos(e * 22) : 0;
    const hurt = e >= 0 && e < 0.3;
    const bob = Math.sin(now / 260) * c.s * 0.03;
    const windup = this.strike ? 1 : (this.botWarned ? 0.5 : 0);
    const face = this.themHp <= 0 ? '😵' : hurt ? '😣' : this.themHp < 30 ? '🤕' : this.themHp < 60 ? '😣' : (windup ? '😤' : '😠');
    const s = c.s * (1 + windup * 0.08);
    const jit = windup === 0.5 ? Math.sin(now / 25) * s * 0.02 : 0;
    ctx.save();
    ctx.translate(c.x + this.coachKick * hit * s * 0.22 + jit, c.y + bob);
    ctx.rotate(this.coachKick * hit * 0.4 + Math.sin(now / 400) * 0.04);
    ctx.scale(1 + hit * 0.15, 1 - hit * 0.15);
    if (windup) {
      ctx.globalAlpha = 0.8;
      ctx.drawImage(blobSprite('warn', [[0.5, 'rgba(255,50,40,0.9)'], [1, 'rgba(255,50,40,0)']]), -s * 0.75, -s * 0.75, s * 1.5, s * 1.5);
      ctx.globalAlpha = 1;
    }
    ctx.drawImage(emojiSprite(face, 256), -s / 2, -s / 2, s, s);
    ctx.restore();
    const g = c.s * 0.62, gy = c.y + bob + c.s * (0.3 - windup * 0.2);
    this.#gloveDraw(ctx, this.foeGlove, c.x - c.s * 0.5, gy, g, 0.3, -1);
    if (!this.strike) this.#gloveDraw(ctx, this.foeGlove, c.x + c.s * 0.5, gy, g, -0.3, 1);
    const v = this.#view();
    if (windup) this.#word(ctx, wordSprite('!', '#ff3b3b', 120), c.x, c.y - c.s * 0.62, c.s * 0.5, 0, v.x, v.x + v.w);
    else this.#word(ctx, wordSprite(COACH, '#ffe08a', 64), c.x, c.y - c.s * 0.6, c.s * 0.24, 0, v.x, v.x + v.w);
    if (this.combo >= 2 && now - this.lastPunchAt < 1600) {
      this.#word(ctx, wordSprite(`${Math.min(this.combo, 20)} 連擊`, '#ffb13c', 72), c.x, c.y + c.s * 0.8, c.s * 0.3, -0.06, v.x, v.x + v.w);
    }
  }

  #drawStrike(ctx, W, now) {
    const st = this.strike;
    if (!st) return;
    const k = ease(clamp((now - st.start) / (st.end - st.start), 0, 1));
    const x = lerp(st.sx, st.tx, k), y = lerp(st.sy, st.ty, k);
    const size = lerp(this.U * 0.16, this.U * 0.5, k);
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const tk = Math.max(0, k - 0.3 - i * 0.05), o = (i - 1.5) * 12;
      ctx.moveTo(lerp(st.sx, st.tx, tk), lerp(st.sy, st.ty, tk) + o); ctx.lineTo(x, y + o);
    }
    ctx.stroke();
    this.#gloveDraw(ctx, this.foeGlove, x, y, size, Math.atan2(st.tx - st.sx, -(st.ty - st.sy)), 1);
  }

  #drawHint(ctx, W, H, now) {
    const any = this.gloves.some((g) => now - g.at < HOLD_MS) || now - this.lastPunchAt < 1500;
    if (any) { this.noHandsSince = 0; return; }
    if (!this.noHandsSince) this.noHandsSince = now;
    if (now - this.noHandsSince < 1200) return;
    const v = this.#view();
    this.#word(ctx, wordSprite('把雙拳舉進畫面', '#7fc8ff', 72), v.x + v.w / 2, v.y + v.h * 0.74, Math.min(v.w * 0.055, v.h * 0.045), 0, v.x, v.x + v.w);
  }

  // ============ drawing helpers ============
  #drawGuard(ctx, p, now) {
    ctx.save();
    ctx.strokeStyle = 'rgba(130,205,255,0.9)';
    ctx.lineWidth = 5;
    ctx.globalAlpha = 0.55 + Math.sin(now / 90) * 0.2;
    ctx.beginPath(); ctx.ellipse(p.nose.x, p.nose.y, p.faceH * 0.62, p.faceH * 0.78, p.angle, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  /** A flying glove for punches whose fist was not being tracked. */
  #drawWhooshes(ctx, W, now) {
    this.whooshes = this.whooshes.filter((w) => now - w.born < 260);
    for (const w of this.whooshes) {
      const k = (now - w.born) / 260, m = ease(Math.min(1, k / 0.35));
      this.#gloveDraw(ctx, this.glove, lerp(w.sx, w.x, m * 0.85), lerp(w.sy, w.y, m * 0.85), this.U * 0.34,
        Math.atan2(w.x - w.sx, -(w.y - w.sy)), w.side, 1 - Math.max(0, k - 0.5) * 2);
    }
  }

  #word(ctx, spr, x, y, th, rot, x0, x1) {
    let tw = th * spr.width / spr.height;
    const max = (x1 - x0) * 0.95;
    if (tw > max) { th *= max / tw; tw = max; }
    ctx.save();
    ctx.translate(clamp(x, x0 + tw / 2, x1 - tw / 2), y);
    if (rot) ctx.rotate(rot);
    ctx.drawImage(spr, -tw / 2, -th / 2, tw, th);
    ctx.restore();
  }

  #drawImpacts(ctx, W, H, now) {
    const life = 700;
    this.impacts = this.impacts.filter((q) => now - q.born < life);
    const v = this.#view(), U = Math.min(this.U, v.w * 1.1);
    for (const q of this.impacts) {
      const k = (now - q.born) / life;
      if (k < 0) continue;
      const pop = k < 0.12 ? k / 0.12 : 1;
      if (!q.blocked && !q.noLines && k < 0.45) {
        ctx.globalAlpha = (1 - k / 0.45) * 0.8;
        ctx.drawImage(this.lines, q.x - W, q.y - H);
      }
      const a = 1 - Math.max(0, (k - 0.5) / 0.5);
      ctx.globalAlpha = a * (q.small ? 0.75 : 1);
      this.#starburst(ctx, q.x, q.y, U * (q.blocked ? 0.09 : (q.small ? 0.1 : 0.12) + q.power * 0.05) * pop, q.rot, q.blocked);
      ctx.globalAlpha = a;
      const spr = wordSprite(q.word, q.blocked ? '#7fc8ff' : '#ff3b3b');
      const th = U * (0.12 + q.power * 0.04) * (k < 0.12 ? 1.5 - pop * 0.5 : 1);
      this.#word(ctx, spr, q.x + (q.small ? -this.coachSide * U * 0.12 : U * 0.08), Math.max(v.y + v.h * 0.2, q.y - U * 0.15 - k * U * 0.04), th, q.rot - 0.15, v.x, v.x + v.w);
      ctx.globalAlpha = 1;
    }
  }

  #starburst(ctx, x, y, r, rot, blocked) {
    if (r <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.drawImage(burstSprite(blocked), -r, -r, r * 2, r * 2);
    ctx.restore();
  }

  #drawDamageDecor(ctx, p, now) {
    if (!p) return;
    const S = p.eyeDist * 0.55;
    const put = (e, x, y, rot = 0, size = S) => {
      ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot);
      ctx.drawImage(emojiSprite(e), -size / 2, -size / 2, size, size);
      ctx.restore();
    };
    if (this.swell.cheekL > 0.8) put('🩹', p.P(205).x, p.P(205).y, p.angle - 0.5);
    if (this.swell.cheekR > 0.8) put('🩹', p.P(425).x, p.P(425).y, p.angle + 0.5);
    if (this.swell.brow > 0.8) put('🩹', p.P(9).x + p.eyeDist * 0.3, p.P(9).y - p.eyeDist * 0.15, p.angle + 0.6);
    const total = Object.values(this.swell).reduce((a, b) => a + b, 0);
    if (total > 2.6 || this.hp < 35) {
      for (let i = 0; i < 3; i++) {
        const a = now / 380 + (i / 3) * Math.PI * 2;
        put('💫', p.top.x + Math.cos(a) * p.eyeDist * 0.9, p.top.y - p.eyeDist * 0.25 + Math.sin(a) * p.eyeDist * 0.22);
      }
    }
    if (this.hp < 60) put('💦', p.P(127).x - p.eyeDist * 0.15, p.P(127).y - p.eyeDist * 0.4 + Math.sin(now / 200) * 4);
  }

  #drawKO(ctx, W, H, now) {
    const k = Math.min(1, (now - this.koAt) / 500);
    ctx.save();
    ctx.globalAlpha = 0.35 * k; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
    const spr = wordSprite('K.O.', '#ff3b3b', 220);
    const th = this.U * 0.3 * (1.6 - k * 0.6), tw = th * spr.width / spr.height;
    ctx.translate(W / 2, H * 0.42); ctx.rotate(-0.12);
    ctx.drawImage(spr, -tw / 2, -th / 2, tw, th);
    ctx.restore();
  }

  #finish() {
    if (this.ended) return;
    this.ended = true;
    this.io.sfx('bell');
    const who = this.themName;
    setTimeout(() => {
      let r;
      if (this.hp <= 0) r = { emoji: '😵', title: '你被擊倒了！', sub: '臉都腫成包子了 🥟 喘口氣，再上擂台討回來！', win: false };
      else if (this.themHp <= 0) r = { emoji: '🏆', title: 'K.O. 勝利！', sub: `${who}被你打到眼冒金星 💫 全場起立鼓掌！`, win: true };
      else if (this.hp > this.themHp) r = { emoji: '🥊', title: '裁判舉起你的手！', sub: '鐘聲響起，你撐得比較久，漂亮！', win: true };
      else if (this.hp < this.themHp) r = { emoji: '😝', title: `${who}贏了這回合`, sub: '鐘聲響起…下回合記得雙拳護臉！', win: false };
      else r = { emoji: '🤝', title: '勢均力敵！', sub: '兩邊都撐到最後，再打一回合！', win: true };
      this.io.result({ ...r, me: null, them: null, boxing: true });
      this.io.sfx('win');
      this.done = true;
      this.io.done();
    }, this.koAt ? 1800 : 900);
  }
}
