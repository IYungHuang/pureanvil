/**
 * 漫畫拳擊 Comic Boxing.
 * - Emoji 🥊 gloves follow both fists and are ALWAYS drawn last (topmost).
 * - Punch = fist rushing toward the camera OR a fast swing. Detection is independent of "guard",
 *   so a punch thrown in front of your own face is never swallowed.
 * - Instant local feedback on detection (burst + word + sound + haptics); solo mode has a visible coach.
 * - Performance: sprites pre-rasterised (sprites.js), scratch canvases allocated once.
 */
import { Effects } from './effects.js?v=10';
import { emojiSprite, wordSprite, speedLinesSprite, ringSprite, prewarmBoxing } from './sprites.js?v=10';

const WORDS = ['碰！', '砰！', '啪！', 'BAM!', 'POW!', 'WHAM!', 'ドン!', '咚！'];
const ZONES = [
  { id: 'cheekL', lm: 205, r: 0.55, eye: false },
  { id: 'cheekR', lm: 425, r: 0.55, eye: false },
  { id: 'eyeL', lm: 159, r: 0.4, eye: true },
  { id: 'eyeR', lm: 386, r: 0.4, eye: true },
  { id: 'nose', lm: 4, r: 0.34, eye: false },
  { id: 'jaw', lm: 199, r: 0.48, eye: false },
  { id: 'brow', lm: 9, r: 0.45, eye: false },
];
const COACH = '阿鐵教練';
const COACH_WINDUP = ['阿鐵壓低身子…', '阿鐵握緊了拳頭！', '小心！右鉤拳來了！', '阿鐵盯著你的下巴…'];
const COACH_OUCH = ['阿鐵：唔！好拳！', '阿鐵退了半步！', '阿鐵：再來啊！', '漂亮的直拳！', '觀眾一陣歡呼！'];
const BLOCKED_LINES = ['被他擋住了！', '他護住臉了！', '打在拳套上！'];
const ROUND_MS = 60000;
const GLOVE_TILT = -0.62;               // 🥊 emoji natural pose: fist points up-left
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
    this.t0 = performance.now() + 3400;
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
    this.botNext = this.t0 + 2800;
    this.botWarned = false;
    let a = seed >>> 0;
    this.rand = () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; };
    this.frameCopy = document.createElement('canvas');
    this.frameCopy.width = W; this.frameCopy.height = H;
    this.fctx = this.frameCopy.getContext('2d');
    this.bulgeCan = document.createElement('canvas');
    this.bulgeCan.width = this.bulgeCan.height = 512;
    this.bctx = this.bulgeCan.getContext('2d');
    prewarmBoxing(W, H);
    this.ring = ringSprite(W, H);
    this.lines = speedLinesSprite(W, H);
    this.glove = emojiSprite('🥊', 256);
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
    if (now < this.shakeUntil) {
      const k = (this.shakeUntil - now) / 260;
      this.fctx.drawImage(ctx.canvas, 0, 0);
      ctx.drawImage(this.frameCopy, (Math.random() - 0.5) * W * 0.05 * k, (Math.random() - 0.5) * H * 0.05 * k);
    }
    if (face) {
      const p = Effects.pose(face.lm, W, H);
      for (const z of ZONES) {
        const m = this.swell[z.id];
        if (m < 0.02) continue;
        const c = p.P(z.lm);
        const r = Math.min(255, p.eyeDist * z.r * (1 + m * 0.35));
        this.#bulge(ctx, c.x, c.y, r, m);
        this.#bruise(ctx, c.x, c.y, r, m, z.eye);
      }
    }
    for (const k in this.swell) this.swell[k] = Math.max(0, this.swell[k] - 0.0025);
    if (!this.ended || this.koAt) ctx.drawImage(this.ring, 0, 0);
  }

  #bulge(ctx, x, y, r, m) {
    const d = Math.ceil(r * 2);
    const src = r / (1 + m * 0.55);
    const b = this.bctx;
    b.globalCompositeOperation = 'copy';
    b.drawImage(ctx.canvas, x - src, y - src, src * 2, src * 2, 0, 0, d, d);
    b.globalCompositeOperation = 'destination-in';
    const g = b.createRadialGradient(r, r, r * 0.45, r, r, r);
    g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
    b.fillStyle = g; b.fillRect(0, 0, d, d);
    b.globalCompositeOperation = 'source-over';
    ctx.drawImage(this.bulgeCan, 0, 0, d, d, x - r, y - r, d, d);
  }

  #bruise(ctx, x, y, r, m, eye) {
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 0.9);
    if (eye) {
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.35, `rgba(120,50,110,${0.6 * m})`);
      g.addColorStop(0.7, `rgba(70,30,90,${0.55 * m})`);
      g.addColorStop(1, 'rgba(255,255,255,0)');
    } else {
      g.addColorStop(0, `rgba(230,70,90,${0.6 * m})`);
      g.addColorStop(0.55, `rgba(150,60,140,${0.38 * m})`);
      g.addColorStop(1, 'rgba(255,255,255,0)');
    }
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.restore();
    if (m > 0.35) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.5, (m - 0.35) * 1.2);
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.ellipse(x - r * 0.25, y - r * 0.3, r * 0.18, r * 0.09, -0.6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  // ============ AFTER props: effects, then gloves LAST ============
  frame(ctx, face, hands, W, H, now) {
    const p = face ? Effects.pose(face.lm, W, H) : null;
    this.#trackHands(hands, W, H, now);

    const left = this.t0 - now;
    if (left > 0) {
      const n = Math.ceil(left / 1000);
      if (n !== this.lastCd) {
        this.lastCd = n;
        this.io.countdown(String(n), n === 3 ? `對手：${this.themName}` : '握拳朝鏡頭揮出・雙拳護臉擋住攻擊', false);
        this.io.sfx('tick');
      }
      if (this.solo) this.#drawCoach(ctx, W, H, now);
      this.#drawGloves(ctx, now, 1);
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
      this.io.hud({ center: `第 1 回合　${Math.floor(remain / 60)}:${String(remain % 60).padStart(2, '0')}`, urgent: remain <= 10 });
      if (el >= ROUND_MS) this.#finish();
    }

    this.guarding = this.#isGuard(p, now);
    if (!this.ended) this.#detectPunches(W, H, now);
    if (this.solo) { if (!this.ended) this.#coachLogic(p, W, H, now); this.#drawCoach(ctx, W, H, now); this.#drawStrike(ctx, W, now); }
    this.#drawWhooshes(ctx, W, now);
    this.#drawImpacts(ctx, W, H, now);
    this.#drawDamageDecor(ctx, p, now);
    if (this.guarding && p) this.#drawGuard(ctx, p, now);
    if (now < this.flashUntil) {
      ctx.save();
      ctx.globalAlpha = ((this.flashUntil - now) / 140) * 0.55;
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    if (this.koAt) this.#drawKO(ctx, W, H, now);
    this.#drawGloves(ctx, now, 1);       // TOPMOST
  }

  after(ctx, face, W, H, now) {
    this.#drawDamageDecor(ctx, face ? Effects.pose(face.lm, W, H) : null, now);
    return Object.values(this.swell).some((v) => v > 0.02);
  }

  // ============ hands → gloves ============
  #trackHands(hands, W, H, now) {
    const seen = new Set();
    for (const lm of hands.slice(0, 2)) {
      let minX = 1, maxX = 0, minY = 1, maxY = 0;
      for (const q of lm) { if (q.x < minX) minX = q.x; if (q.x > maxX) maxX = q.x; if (q.y < minY) minY = q.y; if (q.y > maxY) maxY = q.y; }
      const diag = Math.hypot((maxX - minX) * W, (maxY - minY) * H);
      const P = (i) => ({ x: (1 - lm[i].x) * W, y: lm[i].y * H });
      const wrist = P(0), i5 = P(5), m9 = P(9), p17 = P(17);
      const palm = Math.hypot(m9.x - wrist.x, m9.y - wrist.y);
      const span = Math.hypot(i5.x - p17.x, i5.y - p17.y);
      const x = (i5.x + m9.x + P(13).x + p17.x) / 4;
      const y = (i5.y + m9.y + P(13).y + p17.y) / 4;
      const ang = Math.atan2(m9.x - wrist.x, -(m9.y - wrist.y));
      const s = Math.max(70, Math.max(palm, span * 1.15) * 2.25);
      // Mirrored canvas: lm[0].x > 0.5 is LEFT side of screen -> flip 🥊 so fist points right (toward center);
      // lm[0].x < 0.5 is RIGHT side of screen -> unflipped 🥊 points left (toward center).
      const flip = lm[0].x > 0.5;
      let best = null, bd = Infinity;
      for (const gv of this.gloves) {
        if (seen.has(gv)) continue;
        const d = Math.hypot(gv.x - x, gv.y - y);
        if (d < bd) { bd = d; best = gv; }
      }
      if (!best || bd > W * 0.45) {
        best = { x, y, a: ang, s, flip, hist: [], cool: 0, pop: 0, born: now, seen: now };
        this.gloves.push(best);
      }
      best.x = lerp(best.x, x, 0.75); best.y = lerp(best.y, y, 0.75);
      best.a += Math.atan2(Math.sin(ang - best.a), Math.cos(ang - best.a)) * 0.6;
      best.s = lerp(best.s, s, 0.6); best.flip = flip; best.seen = now;
      best.hist.push({ t: now, diag, cx: x, cy: y });
      while (best.hist.length && now - best.hist[0].t > 320) best.hist.shift();
      seen.add(best);
    }
    this.gloves = this.gloves.filter((gv) => now - gv.seen < 260);
  }

  #gloveDraw(ctx, gv, x, y, size, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    const rot = Math.max(-1.1, Math.min(1.1, gv.a)) * 0.75;
    if (gv.flip) {
      ctx.scale(-1, 1);
      ctx.rotate(-rot + GLOVE_TILT);
    } else {
      ctx.rotate(rot + GLOVE_TILT);
    }
    ctx.drawImage(this.glove, -size / 2, -size / 2, size, size);
    ctx.restore();
  }

  #drawGloves(ctx, now, k) {
    for (const gv of this.gloves) {
      const fade = Math.max(0, 1 - (now - gv.seen) / 220);
      const pop = now < gv.pop ? 1 + ((gv.pop - now) / 180) * 0.35 : 1;
      this.#gloveDraw(ctx, gv, gv.x, gv.y, gv.s * pop * k, fade);
    }
  }

  /** Gloves + instant hit feedback drawn over the (big) remote video in a call. */
  drawOverlay(octx, Wt, Ht, now) {
    const sc = Math.max(Wt / this.W, Ht / this.H);
    const ox = (Wt - this.W * sc) / 2, oy = (Ht - this.H * sc) / 2;
    this.outHits = this.outHits.filter((h) => now - h.born < 600);
    for (const h of this.outHits) {
      const k = (now - h.born) / 600;
      const x = h.x * sc + ox, y = h.y * sc + oy;
      octx.save();
      octx.globalAlpha = 1 - Math.max(0, (k - 0.4) / 0.6);
      this.#starburst(octx, x, y, Wt * (0.11 + h.power * 0.05) * (k < 0.15 ? k / 0.15 : 1), h.rot, false);
      const spr = wordSprite(h.word, '#ff3b3b');
      const th = Wt * 0.13, tw = th * spr.width / spr.height;
      octx.translate(x + Wt * 0.08, y - Wt * 0.12 - k * Wt * 0.04); octx.rotate(h.rot - 0.15);
      octx.drawImage(spr, -tw / 2, -th / 2, tw, th);
      octx.restore();
    }
    for (const gv of this.gloves) {
      const fade = Math.max(0, 1 - (now - gv.seen) / 220);
      const pop = now < gv.pop ? 1 + ((gv.pop - now) / 180) * 0.35 : 1;
      this.#gloveDraw(octx, gv, gv.x * sc + ox, gv.y * sc + oy, gv.s * sc * 1.25 * pop, fade);
    }
  }

  // ============ punch detection (responsive jab + swing + direct coach hit) ============
  #detectPunches(W, H, now) {
    const coach = this.solo ? this.#coachPos() : null;
    for (const gv of this.gloves) {
      const h = gv.hist;
      if (now < gv.cool || h.length < 2) continue;
      const first = h[0], last = h[h.length - 1];
      if (last.t - first.t < 25) continue;
      // Compare against smallest recent palm size so quick jabs trigger even at lower FPS
      let minDiag = first.diag;
      for (let i = 1; i < h.length - 1; i++) if (h[i].diag < minDiag) minDiag = h[i].diag;
      const grow = last.diag / Math.max(1, minDiag);
      const move = Math.hypot((last.cx - first.cx) / W, (last.cy - first.cy) / H);
      const touchCoach = coach && Math.hypot(gv.x - coach.x, gv.y - coach.y) < coach.s * 0.85 && move > 0.02;
      if (touchCoach || grow > 1.09 || move > 0.055 || (grow > 1.04 && move > 0.032)) {
        const power = Math.max(0.35, Math.min(1, (grow - 1) * 2.5 + move * 3.5));
        gv.cool = now + 260; gv.hist = []; gv.pop = now + 180;
        this.lastPunchAt = now;
        const rot = (Math.random() - 0.5) * 0.5;
        this.whooshes.push({ x: gv.x, y: gv.y, born: now, power });
        this.outHits.push({ x: gv.x, y: gv.y, born: now, power, rot, word: pick(WORDS) });
        this.io.sfx('whoosh');
        navigator.vibrate?.(18);
        if (this.solo) this.#hitCoach(power, now);
        else this.io.send({ t: 'punch', x: last.cx / W, y: last.cy / H, power });
      }
    }
  }

  #isGuard(p, now) {
    if (!p || this.gloves.length < 2 || now - this.lastPunchAt < 380) return false;
    return this.gloves.slice(0, 2).every((gv) => {
      const still = gv.hist.length < 2 || Math.hypot((gv.hist[gv.hist.length - 1].cx - gv.hist[0].cx) / this.W, (gv.hist[gv.hist.length - 1].cy - gv.hist[0].cy) / this.H) < 0.03;
      return still && Math.hypot(gv.x - p.nose.x, gv.y - p.nose.y) < p.faceH * 0.75;
    });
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
    if (!blocked && hit.zone) this.swell[hit.zone] = Math.min(1, this.swell[hit.zone] + 0.22 + power * 0.25);
    this.impacts.push({ ...hit, born: now, power, blocked, word: blocked ? '擋！' : pick(WORDS), rot: (Math.random() - 0.5) * 0.5 });
    this.shakeUntil = now + (blocked ? 120 : 260);
    if (!blocked) this.flashUntil = now + 140;
    this.io.sfx(blocked ? 'block' : 'punch');
    if (!blocked) { this.io.sfx('crowd'); navigator.vibrate?.(60); }
    if (this.hp <= 0) { this.koAt = now; this.#finish(); }
  }

  // ============ solo: visible coach 阿鐵 ============
  #coachPos() { return { x: this.W * 0.76, y: this.H * 0.30, s: this.W * 0.29 }; }

  #hitCoach(power, now) {
    const dmg = Math.round(8 + power * 10);
    this.themHp = Math.max(0, this.themHp - dmg);
    this.io.hud({ hp: { them: this.themHp } });
    this.io.sfx('punch'); this.io.sfx('crowd');
    this.coachHurt = now;
    const c = this.#coachPos();
    this.impacts.push({ x: c.x, y: c.y, born: now, power, blocked: false, word: pick(WORDS), rot: (Math.random() - 0.5) * 0.5, noLines: true });
    if (Math.random() < 0.5) this.io.toast(pick(COACH_OUCH), 800);
    if (this.themHp <= 0) { this.koAt = 0; this.#finish(); }
  }

  #coachLogic(p, W, H, now) {
    if (!this.botWarned && now > this.botNext - 1100) { this.botWarned = true; this.io.toast(`⚠️ ${pick(COACH_WINDUP)}`, 1000); }
    if (!this.strike && now > this.botNext - 320) {
      const z = ZONES[Math.floor(this.rand() * 4)];
      const t = p ? p.P(z.lm) : { x: W / 2, y: H / 2 };
      const c = this.#coachPos();
      this.strike = { start: now, end: this.botNext, sx: c.x, sy: c.y, tx: t.x, ty: t.y, power: 0.3 + this.rand() * 0.5 };
    }
    if (this.strike && now >= this.strike.end) {
      const st = this.strike;
      this.strike = null; this.botWarned = false;
      this.botNext = now + 2300 + this.rand() * 1800;
      this.#receivePunch(st.tx / W, st.ty / H, st.power, now);
    }
  }

  #drawCoach(ctx, W, H, now) {
    const c = this.#coachPos();
    const hurt = now - this.coachHurt < 280;
    const shake = hurt ? (Math.random() - 0.5) * W * 0.03 : 0;
    const bob = Math.sin(now / 260) * H * 0.008;
    const windup = this.strike ? 1 : (this.botWarned ? 0.5 : 0);
    const face = this.themHp <= 0 ? '😵' : this.themHp < 30 ? '🤕' : this.themHp < 60 ? '😣' : (windup ? '😤' : '😠');
    const s = c.s * (1 + windup * 0.06);
    ctx.save();
    ctx.translate(c.x + shake, c.y + bob);
    ctx.rotate(hurt ? 0.18 : Math.sin(now / 400) * 0.03);
    ctx.drawImage(emojiSprite(face, 256), -s / 2, -s / 2, s, s);
    const g = c.s * 0.46;
    ctx.drawImage(this.glove, -s * 0.62 - g / 2, s * 0.28 - g / 2 - windup * s * 0.1, g, g);
    ctx.scale(-1, 1);
    ctx.drawImage(this.glove, -s * 0.62 - g / 2, s * 0.28 - g / 2 - windup * s * 0.1, g, g);
    ctx.restore();
    const nameSpr = wordSprite(COACH, '#ffe08a', 64);
    const th = H * 0.055, tw = th * nameSpr.width / nameSpr.height;
    ctx.drawImage(nameSpr, c.x - tw / 2, c.y + c.s * 0.52, tw, th);
    if (windup === 1) ctx.drawImage(wordSprite('!', '#ff3b3b', 120), c.x + c.s * 0.28, c.y - c.s * 0.68, c.s * 0.3, c.s * 0.4);
  }

  #drawStrike(ctx, W, now) {
    const st = this.strike;
    if (!st) return;
    const k = ease(Math.min(1, (now - st.start) / (st.end - st.start)));
    const x = lerp(st.sx, st.tx, k), y = lerp(st.sy, st.ty, k);
    const size = lerp(W * 0.12, W * 0.36, k);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(st.ty - st.sy, st.tx - st.sx) + Math.PI * 0.75 + GLOVE_TILT);
    ctx.globalAlpha = 0.95;
    ctx.drawImage(this.glove, -size / 2, -size / 2, size, size);
    ctx.restore();
    // motion streaks
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const tk = Math.max(0, k - 0.12 - i * 0.05);
      ctx.globalAlpha = 0.5 - i * 0.1;
      ctx.beginPath(); ctx.moveTo(lerp(st.sx, st.tx, tk), lerp(st.sy, st.ty, tk) + (i - 1.5) * 10); ctx.lineTo(x, y + (i - 1.5) * 10); ctx.stroke();
    }
    ctx.restore();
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

  #drawWhooshes(ctx, W, now) {
    this.whooshes = this.whooshes.filter((w) => now - w.born < 320);
    const word = wordSprite('咻！', '#ffffff', 110);
    for (const w of this.whooshes) {
      const k = (now - w.born) / 320;
      ctx.save();
      ctx.globalAlpha = 1 - k;
      ctx.strokeStyle = '#fff'; ctx.lineCap = 'round';
      ctx.lineWidth = 3 + w.power * 4;
      ctx.beginPath();
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        const r1 = W * (0.07 + k * 0.08), r2 = r1 + W * (0.05 + w.power * 0.06);
        ctx.moveTo(w.x + Math.cos(a) * r1, w.y + Math.sin(a) * r1);
        ctx.lineTo(w.x + Math.cos(a) * r2, w.y + Math.sin(a) * r2);
      }
      ctx.stroke();
      const th = W * 0.1, tw = th * word.width / word.height;
      ctx.drawImage(word, w.x - tw / 2, w.y - W * 0.2, tw, th);
      ctx.restore();
    }
  }

  #drawImpacts(ctx, W, H, now) {
    this.impacts = this.impacts.filter((q) => now - q.born < 900);
    for (const q of this.impacts) {
      const k = (now - q.born) / 900;
      const pop = k < 0.12 ? k / 0.12 : 1;
      ctx.save();
      if (!q.blocked && !q.noLines && k < 0.45) {
        ctx.globalAlpha = (1 - k / 0.45) * 0.9;
        ctx.drawImage(this.lines, q.x - W, q.y - H);
      }
      ctx.globalAlpha = 1 - Math.max(0, (k - 0.5) / 0.5);
      this.#starburst(ctx, q.x, q.y, W * (q.blocked ? 0.09 : 0.13 + q.power * 0.06) * pop, q.rot, q.blocked);
      const spr = wordSprite(q.word, q.blocked ? '#7fc8ff' : '#ff3b3b');
      const th = W * (0.15 + q.power * 0.05) * (k < 0.12 ? 1.6 - pop * 0.6 : 1);
      const tw = th * spr.width / spr.height;
      ctx.translate(q.x + W * 0.1, q.y - W * 0.13 - k * W * 0.04);
      ctx.rotate(q.rot - 0.15);
      ctx.drawImage(spr, -tw / 2, -th / 2, tw, th);
      ctx.restore();
    }
  }

  #starburst(ctx, x, y, r, rot, blocked) {
    const spike = (rIn, rOut, n, rr) => {
      ctx.beginPath();
      for (let i = 0; i < n * 2; i++) {
        const a = rr + (i / (n * 2)) * Math.PI * 2;
        const rad = i % 2 ? rIn : rOut * (0.85 + ((i * 37) % 7) / 25);
        ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
      }
      ctx.closePath();
    };
    spike(r * 0.55, r, 12, rot);
    ctx.fillStyle = blocked ? '#9fd8ff' : '#ffe14d'; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = '#111'; ctx.stroke();
    spike(r * 0.3, r * 0.6, 10, -rot);
    ctx.fillStyle = blocked ? '#fff' : '#ff5a3c'; ctx.fill();
  }

  #drawDamageDecor(ctx, p, now) {
    if (!p) return;
    const S = p.eyeDist * 0.55;
    const put = (e, x, y, rot = 0, size = S) => {
      ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot);
      ctx.drawImage(emojiSprite(e), -size / 2, -size / 2, size, size);
      ctx.restore();
    };
    if (this.swell.cheekL > 0.6) put('🩹', p.P(205).x, p.P(205).y, p.angle - 0.5);
    if (this.swell.cheekR > 0.6) put('🩹', p.P(425).x, p.P(425).y, p.angle + 0.5);
    if (this.swell.brow > 0.55) put('🩹', p.P(9).x + p.eyeDist * 0.3, p.P(9).y - p.eyeDist * 0.15, p.angle + 0.6);
    const total = Object.values(this.swell).reduce((a, b) => a + b, 0);
    if (total > 1.6 || this.hp < 35) {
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
    const th = W * 0.3 * (1.6 - k * 0.6), tw = th * spr.width / spr.height;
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
      this.io.done();
    }, this.koAt ? 1800 : 900);
  }
}
