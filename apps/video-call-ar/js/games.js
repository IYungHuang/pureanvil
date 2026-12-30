/**
 * Two synced mini games for couples & families (v2 refined visuals):
 *  - catch: open your mouth to catch falling hearts (30s, combo multiplier)
 *  - rps:   hand-gesture rock-paper-scissors, best of 3
 * Canvas draws only face-anchored game objects (partner sees them too);
 * countdown / reveal / result live in local DOM overlays via io callbacks.
 */
import { Effects } from './effects.js?v=10';
import { classifyGesture } from './tracker.js?v=10';
import { Boxing } from './boxing.js?v=10';

const EMOJI = { rock: '✊', paper: '🖐️', scissors: '✌️', none: '❓' };
const NAME = { rock: '石頭', paper: '布', scissors: '剪刀', none: '沒出拳' };
const HAND_LINKS = [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];
const ITEMS = {
  heart: { e: '💗', pts: 1, glow: 'rgba(255,92,138,0.9)' },
  star: { e: '⭐', pts: 3, glow: 'rgba(255,210,90,0.95)' },
  chili: { e: '🌶️', pts: -2, glow: 'rgba(255,60,40,0.9)' },
};

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function emoji(ctx, e, x, y, size, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  if (rot) ctx.rotate(rot);
  ctx.font = `${Math.round(size)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(e, 0, 0);
  ctx.restore();
}

export class Games {
  /**
   * io: send, hud({me,them,center,urgent,bump}), countdown(big|null, sub, word), reveal(data|null),
   *     result({emoji,title,me,them,sub,win}), toast, sfx, needHand, onEnd
   */
  constructor(io) {
    this.io = io;
    this.active = null;
    this.solo = false;
    this.lastGame = null;
  }

  get wantsHand() { return this.active?.id === 'rps' || this.active?.id === 'boxing'; }

  async start(id, { seed, solo }) {
    this.solo = solo;
    this.lastGame = id;
    if (id === 'rps' || id === 'boxing') await this.io.needHand();
    const now = performance.now();
    if (id === 'boxing') {
      const { W, H } = this.io.size();
      const box = new Boxing({ ...this.io, done: () => { this.active = null; this.after = box; this.io.onEnd(); } }, solo, seed, W, H);
      this.after = null;
      this.active = { id, box };
      return;
    }
    if (id === 'catch') {
      this.active = { id, rand: rng(seed), t0: now + 3200, dur: 30000, items: [], nextSpawn: 0, me: 0, them: 0, combo: 0, ended: false, fx: [], lastCd: -1 };
    } else {
      this.active = { id, round: 1, me: 0, them: 0, phase: 'count', t0: now + 900, picks: {}, samples: [], ended: false, aiRand: rng(seed), lastCd: -1 };
    }
    this.io.hud({ me: 0, them: 0, center: id === 'catch' ? '😮 張嘴接愛心' : '✊ 手勢猜拳' });
  }

  stop() {
    this.active = null;
    this.io.countdown(null);
    this.io.reveal(null);
  }

  onMessage(msg) {
    const g = this.active;
    if (!g) return;
    if (g.id === 'boxing') { g.box.onMessage(msg); return; }
    if (msg.t === 'score' && g.id === 'catch') {
      if (msg.v !== g.them) { g.them = msg.v; this.io.hud({ them: g.them, bump: 'them' }); }
    } else if (msg.t === 'rps' && g.id === 'rps' && msg.round === g.round) {
      g.picks.them = msg.pick ?? 'none';
      this.#tryResolve(performance.now());
    }
  }

  pre(ctx, face, W, H, now) {
    if (this.active?.id === 'boxing') this.active.box.pre(ctx, face, W, H, now);
    else if (this.after) this.after.pre(ctx, face, W, H, now);
  }

  frame(ctx, face, hands, W, H, now) {
    const g = this.active;
    if (!g) { if (this.after && !this.after.after(ctx, face, W, H, now)) this.after = null; return; }
    if (g.id === 'boxing') g.box.frame(ctx, face, hands || [], W, H, now);
    else if (g.id === 'catch') this.#catchFrame(ctx, face, W, H, now);
    else this.#rpsFrame(ctx, hands?.[0] || null, W, H, now);
  }

  // ======================= Catch (face) =======================
  #catchFrame(ctx, face, W, H, now) {
    const g = this.active;
    const left = g.t0 - now;
    if (left > 0) {
      const n = Math.ceil(left / 1000);
      if (n !== g.lastCd) { g.lastCd = n; this.io.countdown(String(n), '張大嘴巴接住愛心 💗', false); this.io.sfx('tick'); }
      return;
    }
    if (g.lastCd !== 0) { g.lastCd = 0; this.io.countdown('開始！', '⭐ +3　💗 +1　🌶️ −2', true); this.io.sfx('go'); setTimeout(() => this.active === g && this.io.countdown(null), 750); }

    const el = now - g.t0;
    if (el >= g.dur) { if (!g.ended) this.#endCatch(); return; }
    const remain = Math.ceil((g.dur - el) / 1000);
    this.io.hud({ center: `⏱ ${remain}s${g.combo >= 3 ? `　🔥x${Math.min(3, 1 + Math.floor(g.combo / 3))}` : ''}`, urgent: remain <= 5 });

    // spawn (deterministic, ramps up)
    while (g.nextSpawn <= el) {
      const r = g.rand();
      const kind = r < 0.14 ? 'star' : r < 0.3 ? 'chili' : 'heart';
      const speedUp = 1 + el / g.dur * 0.6;
      g.items.push({ kind, x: 0.12 + g.rand() * 0.76, born: g.nextSpawn, speed: (0.28 + g.rand() * 0.14) * speedUp, spin: (g.rand() - 0.5) * 2, done: false });
      g.nextSpawn += (560 - el / g.dur * 200) + g.rand() * 220;
    }

    let mouth = null; let open = 0; let reach = W * 0.08;
    if (face) {
      const p = Effects.pose(face.lm, W, H);
      mouth = p.mouth; open = face.bs.jawOpen || 0; reach = p.eyeDist * 0.95;
      // catch zone
      const active = open > 0.28;
      const pulse = 1 + Math.sin(now / 120) * 0.06;
      ctx.save();
      ctx.lineWidth = Math.max(3, W * 0.006);
      ctx.strokeStyle = active ? 'rgba(255,92,138,0.95)' : 'rgba(255,255,255,0.35)';
      ctx.shadowColor = active ? 'rgba(255,92,138,0.9)' : 'transparent';
      ctx.shadowBlur = active ? 22 : 0;
      ctx.setLineDash(active ? [] : [8, 8]);
      ctx.beginPath(); ctx.arc(mouth.x, mouth.y, reach * 0.78 * (active ? pulse : 1), 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      if (!active && el < 6000) {
        ctx.save();
        ctx.font = `900 ${Math.round(W * 0.034)}px -apple-system, "PingFang TC", sans-serif`;
        ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 5;
        const ty = mouth.y + reach * 1.25;
        ctx.strokeText('張嘴！', mouth.x, ty); ctx.fillText('張嘴！', mouth.x, ty);
        ctx.restore();
      }
    }

    const size = W * 0.078;
    for (const it of g.items) {
      if (it.done) continue;
      const t = (el - it.born) / 1000;
      const y = t * it.speed * H - size;
      const x = it.x * W + Math.sin(t * 2.4 + it.spin * 3) * W * 0.015;
      if (y > H + size) { it.done = true; if (it.kind !== 'chili') g.combo = 0; continue; }
      if (mouth && open > 0.28 && Math.hypot(x - mouth.x, y - mouth.y) < reach) {
        it.done = true;
        const base = ITEMS[it.kind].pts;
        let pts = base;
        if (base > 0) { g.combo++; pts = base * Math.min(3, 1 + Math.floor(g.combo / 3)); } else { g.combo = 0; }
        g.me = Math.max(0, g.me + pts);
        this.#burst(g, x, y, it.kind, pts, now);
        this.io.hud({ me: g.me, bump: 'me' });
        this.io.send({ t: 'score', v: g.me });
        this.io.sfx(pts > 0 ? (pts >= 3 ? 'star' : 'good') : 'bad');
        continue;
      }
      ctx.save();
      ctx.shadowColor = ITEMS[it.kind].glow;
      ctx.shadowBlur = 18;
      emoji(ctx, ITEMS[it.kind].e, x, y, size, Math.sin(t * 3 + it.spin) * 0.35);
      ctx.restore();
    }
    this.#drawFx(ctx, g, W, now);
  }

  #burst(g, x, y, kind, pts, now) {
    const color = kind === 'chili' ? '#ff4a3a' : kind === 'star' ? '#ffd35a' : '#ff6fa0';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      g.fx.push({ type: 'spark', x, y, vx: Math.cos(a) * 4.2, vy: Math.sin(a) * 4.2, color, born: now, life: 520 });
    }
    g.fx.push({ type: 'ring', x, y, color, born: now, life: 420 });
    g.fx.push({ type: 'text', x, y, txt: pts > 0 ? `+${pts}` : `${pts}`, color: pts > 0 ? '#ffe066' : '#ff5a5a', born: now, life: 800 });
  }

  #drawFx(ctx, g, W, now) {
    g.fx = g.fx.filter((q) => now - q.born < q.life);
    for (const q of g.fx) {
      const k = (now - q.born) / q.life;
      ctx.save();
      ctx.globalAlpha = 1 - k;
      if (q.type === 'spark') {
        q.x += q.vx; q.y += q.vy; q.vx *= 0.92; q.vy *= 0.92;
        ctx.fillStyle = q.color;
        ctx.beginPath(); ctx.arc(q.x, q.y, W * 0.007 * (1 - k * 0.5), 0, Math.PI * 2); ctx.fill();
      } else if (q.type === 'ring') {
        ctx.strokeStyle = q.color; ctx.lineWidth = W * 0.006 * (1 - k);
        ctx.beginPath(); ctx.arc(q.x, q.y, W * 0.02 + k * W * 0.07, 0, Math.PI * 2); ctx.stroke();
      } else {
        const s = k < 0.2 ? 0.6 + k * 3 : 1.2 - (k - 0.2) * 0.25;
        ctx.font = `900 ${Math.round(W * 0.062 * s)}px -apple-system, "SF Pro Rounded", sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(0,0,0,0.65)'; ctx.fillStyle = q.color;
        const yy = q.y - k * W * 0.09;
        ctx.strokeText(q.txt, q.x, yy); ctx.fillText(q.txt, q.x, yy);
      }
      ctx.restore();
    }
  }

  #endCatch() {
    const g = this.active;
    g.ended = true;
    this.io.hud({ center: '⏱ 結算中…', urgent: false });
    this.io.send({ t: 'score', v: g.me });
    setTimeout(() => {
      if (this.active !== g) return;
      this.active = null;
      if (this.solo) this.io.result({ emoji: '🎉', title: `接到 ${g.me} 分！`, me: g.me, them: null, sub: '邀請家人一起比比看誰的嘴巴最大 😆', win: true });
      else if (g.me > g.them) this.io.result({ emoji: '🏆', title: '你贏了！', me: g.me, them: g.them, sub: '大嘴巴冠軍就是你 💗', win: true });
      else if (g.me < g.them) this.io.result({ emoji: '😝', title: '對方贏了！', me: g.me, them: g.them, sub: '不服？再來一局討回來！', win: false });
      else this.io.result({ emoji: '🤝', title: '平手！', me: g.me, them: g.them, sub: '默契滿分，再比一場分勝負', win: true });
      this.io.sfx('win');
      this.io.onEnd();
    }, 1100);
  }

  // ======================= RPS (hand) =======================
  #rpsFrame(ctx, handLm, W, H, now) {
    const g = this.active;
    const gesture = classifyGesture(handLm);
    if (handLm) this.#drawHand(ctx, handLm, gesture, W, H);

    const t = now - g.t0;
    if (g.phase === 'count') {
      if (t < 0) {
        if (g.lastCd !== -2) { g.lastCd = -2; this.io.countdown(`第 ${g.round} 局`, '把手舉到鏡頭前 ✋', true); }
        return;
      }
      const words = ['剪刀', '石頭', '布！'];
      const idx = Math.floor(t / 750);
      if (idx < 3) {
        if (idx !== g.lastCd) { g.lastCd = idx; this.io.countdown(words[idx], `第 ${g.round} 局`, true); this.io.sfx('tick'); }
      } else {
        g.phase = 'capture'; g.captureEnd = now + 650; g.samples = [];
        this.io.countdown('出拳！', null, true);
        this.io.sfx('go');
      }
    } else if (g.phase === 'capture') {
      if (gesture) g.samples.push(gesture);
      if (now >= g.captureEnd) {
        const counts = {};
        for (const s of g.samples) counts[s] = (counts[s] || 0) + 1;
        const pick = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'none';
        g.picks.me = pick;
        g.phase = 'wait';
        this.io.countdown(null);
        this.io.send({ t: 'rps', round: g.round, pick });
        if (this.solo) g.picks.them = ['rock', 'paper', 'scissors'][Math.floor(g.aiRand() * 3)];
        this.io.hud({ center: this.solo ? '🤖 電腦出拳中…' : '⏳ 等對方出拳…' });
        this.#tryResolve(now);
      }
    } else if (g.phase === 'show' && now >= g.nextAt) {
      this.#nextRound(now);
    }
  }

  #drawHand(ctx, lm, gesture, W, H) {
    const P = (i) => [(1 - lm[i].x) * W, lm[i].y * H];
    ctx.save();
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, '#ff5c8a'); grad.addColorStop(1, '#ffc65c');
    ctx.strokeStyle = grad; ctx.lineWidth = Math.max(3, W * 0.006); ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(255,120,140,0.7)'; ctx.shadowBlur = 10;
    ctx.beginPath();
    for (const [a, b] of HAND_LINKS) { const pa = P(a), pb = P(b); ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pb[0], pb[1]); }
    ctx.stroke();
    ctx.shadowBlur = 0; ctx.fillStyle = '#fff';
    for (let i = 0; i < 21; i++) { const p = P(i); ctx.beginPath(); ctx.arc(p[0], p[1], Math.max(2.5, W * 0.0045), 0, Math.PI * 2); ctx.fill(); }
    if (gesture) {
      const c = P(9);
      const bx = c[0], by = c[1] - W * 0.17;
      ctx.fillStyle = 'rgba(20,12,24,0.8)';
      ctx.beginPath(); ctx.roundRect(bx - W * 0.085, by - W * 0.05, W * 0.17, W * 0.1, W * 0.05); ctx.fill();
      emoji(ctx, EMOJI[gesture], bx - W * 0.04, by, W * 0.055);
      ctx.font = `900 ${Math.round(W * 0.03)}px -apple-system, "PingFang TC", sans-serif`;
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(NAME[gesture], bx + W * 0.03, by);
    }
    ctx.restore();
  }

  #tryResolve(now) {
    const g = this.active;
    if (!g || g.phase !== 'wait' || !g.picks.me || !g.picks.them) return;
    const a = g.picks.me, b = g.picks.them;
    const beats = { rock: 'scissors', scissors: 'paper', paper: 'rock' };
    let res;
    if (a === b) res = 0;
    else if (a === 'none') res = -1;
    else if (b === 'none') res = 1;
    else res = beats[a] === b ? 1 : -1;
    if (res > 0) g.me++; else if (res < 0) g.them++;
    this.io.hud({ me: g.me, them: g.them, center: `第 ${g.round} 局`, bump: res > 0 ? 'me' : res < 0 ? 'them' : undefined });
    this.io.reveal({
      me: EMOJI[a], meName: NAME[a], them: EMOJI[b], themName: NAME[b], res,
      text: res > 0 ? '這局你贏！🎉' : res < 0 ? `${this.solo ? '電腦' : '對方'}贏這局 😝` : '平手！再一次',
    });
    this.io.sfx(res > 0 ? 'good' : res < 0 ? 'bad' : 'tick');
    g.phase = 'show';
    g.nextAt = now + 2300;
  }

  #nextRound(now) {
    const g = this.active;
    this.io.reveal(null);
    if (g.me >= 2 || g.them >= 2) {
      this.active = null;
      const win = g.me > g.them;
      const who = this.solo ? '電腦' : '對方';
      this.io.result(win
        ? { emoji: '🏆', title: '猜拳大賽冠軍！', me: g.me, them: g.them, sub: '手速與運氣都是你的 ✌️', win: true }
        : { emoji: '😝', title: `${who}贏了！`, me: g.me, them: g.them, sub: '三戰兩勝不夠？再來一場！', win: false });
      this.io.sfx('win');
      this.io.onEnd();
      return;
    }
    g.round++;
    g.phase = 'count';
    g.picks = {};
    g.lastCd = -1;
    g.t0 = now + 900;
  }
}
