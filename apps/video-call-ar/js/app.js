/**
 * PureAnvil Free AR Video Call — app controller (v2 refined UI).
 * Local camera -> on-device MediaPipe -> AR props + face-anchored game objects on canvas
 * -> canvas.captureStream() + mic sent peer-to-peer. Game HUD/countdown/results are local DOM overlays.
 */
import { Tracker } from './tracker.js?v=10';
import { Effects, FX_LIST } from './effects.js?v=10';
import { Call } from './call.js?v=10';
import { Games } from './games.js?v=10';
import { line } from './line.js?v=10';

const $ = (id) => document.getElementById(id);
const els = {
  lobby: $('lobby'), call: $('call'), stage: $('stage'),
  status: $('statusPill'), statusText: $('statusText'), timer: $('callTimer'),
  createBtn: $('createBtn'), soloBtn: $('soloBtn'), joinBtn: $('joinBtn'), joinInput: $('joinInput'),
  remoteVideo: $('remoteVideo'), shareBox: $('shareBox'), roomCode: $('roomCode'),
  shareBtn: $('shareBtn'), copyBtn: $('copyBtn'), shareHint: $('shareHint'), soloNote: $('soloNote'),
  canvas: $('localCanvas'), cam: $('camVideo'), loading: $('loading'), loadingText: $('loadingText'),
  hud: $('gameHud'), scoreMe: $('scoreMe'), scoreThem: $('scoreThem'), meLabel: $('meLabel'), themLabel: $('themLabel'), center: $('gameCenter'),
  countdown: $('countdown'), reveal: $('reveal'), result: $('result'), confetti: $('confetti'),
  toast: $('toast'), fxRow: $('fxRow'), micBtn: $('micBtn'), swapBtn: $('swapBtn'), hangBtn: $('hangBtn'),
};
const ctx = els.canvas.getContext('2d');

const state = { mode: null, camStream: null, running: false, toastTimer: 0, lastHandAt: 0, hand: null, face: null, callStart: 0, timerId: 0 };
const tracker = new Tracker();
const fx = new Effects();
const call = new Call();
let audioCtx = null;

// ---------- SFX ----------
function sfx(kind) {
  try {
    audioCtx = audioCtx || new AudioContext();
    const t = audioCtx.currentTime;
    const notes = {
      good: [[880, 0, 0.1], [1320, 0.06, 0.12]],
      punch: [[140, 0, 0.18], [90, 0.02, 0.22]],
      block: [[1200, 0, 0.05], [900, 0.03, 0.08]],
      whoosh: [[400, 0, 0.06]],
      bell: [[1568, 0, 0.5], [1568, 0.22, 0.5], [1568, 0.44, 0.7]],
      star: [[988, 0, 0.08], [1319, 0.06, 0.08], [1760, 0.12, 0.16]],
      bad: [[220, 0, 0.22]],
      tick: [[660, 0, 0.07]],
      go: [[784, 0, 0.09], [1175, 0.08, 0.16]],
      win: [[523, 0, 0.14], [659, 0.12, 0.14], [784, 0.24, 0.14], [1046, 0.36, 0.32]],
    }[kind] || [[500, 0, 0.1]];
    if (kind === 'crowd') {
      state.noise = state.noise || (() => {
        const b = audioCtx.createBuffer(1, audioCtx.sampleRate * 0.8, audioCtx.sampleRate);
        const d = b.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((i / d.length) * Math.PI);
        return b;
      })();
      const src = audioCtx.createBufferSource(); src.buffer = state.noise;
      const bp = audioCtx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 0.6;
      const g = audioCtx.createGain(); g.gain.value = 0.08;
      src.connect(bp).connect(g).connect(audioCtx.destination); src.start();
      return;
    }
    for (const [f, at, d] of notes) {
      const o = audioCtx.createOscillator(); const g = audioCtx.createGain();
      o.type = kind === 'bad' || kind === 'punch' ? 'sawtooth' : kind === 'block' ? 'square' : kind === 'bell' ? 'sine' : 'triangle';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + at);
      g.gain.exponentialRampToValueAtTime(0.14, t + at + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + at + d);
      o.connect(g).connect(audioCtx.destination);
      o.start(t + at); o.stop(t + at + d + 0.02);
    }
  } catch {}
}

function toast(html, ms = 2400) {
  els.toast.innerHTML = html;
  els.toast.hidden = false;
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => { els.toast.hidden = true; }, ms);
}

function setStatus(text, s) { els.statusText.textContent = text; els.status.dataset.state = s; }

function bump(el) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }

function confetti() {
  els.confetti.innerHTML = '';
  const colors = ['#ff5c8a', '#ffc65c', '#5ee0a0', '#7ab8ff', '#ff9a6b', '#fff'];
  for (let i = 0; i < 70; i++) {
    const c = document.createElement('i');
    c.style.left = `${Math.random() * 100}%`;
    c.style.background = colors[i % colors.length];
    c.style.setProperty('--dx', `${(Math.random() - 0.5) * 160}px`);
    c.style.setProperty('--rot', `${Math.random() * 900 - 450}deg`);
    c.style.animationDuration = `${1.8 + Math.random() * 1.6}s`;
    c.style.animationDelay = `${Math.random() * 0.4}s`;
    els.confetti.appendChild(c);
  }
}

// ---------- Games wiring ----------
const games = new Games({
  send: (m) => call.send(m),
  hud: ({ me, them, center, urgent, bump: who, hp, themName }) => {
    els.hud.hidden = false;
    if (themName) els.themLabel.textContent = themName;
    if (hp) {
      els.hud.classList.add('hp-mode');
      if (hp.me !== undefined) { els.scoreMe.textContent = hp.me; els.hud.style.setProperty('--hp-me', hp.me / 100); bump(els.scoreMe); }
      if (hp.them !== undefined) { els.scoreThem.textContent = hp.them; els.hud.style.setProperty('--hp-them', hp.them / 100); bump(els.scoreThem); }
    } else if (me !== undefined || them !== undefined) {
      els.hud.classList.remove('hp-mode');
    }
    if (me !== undefined) els.scoreMe.textContent = me;
    if (them !== undefined) els.scoreThem.textContent = them;
    if (center !== undefined && els.center.textContent !== center) els.center.textContent = center;
    if (urgent !== undefined) els.center.classList.toggle('urgent', urgent);
    if (who === 'me') bump(els.scoreMe);
    if (who === 'them') bump(els.scoreThem);
  },
  countdown: (big, sub, word) => {
    if (!big) { els.countdown.hidden = true; els.countdown.innerHTML = ''; return; }
    els.countdown.innerHTML = `<div class="cd-big${word ? ' word' : ''}">${big}</div>${sub ? `<div class="cd-sub">${sub}</div>` : ''}`;
    els.countdown.hidden = false;
  },
  reveal: (d) => {
    if (!d) { els.reveal.hidden = true; return; }
    $('rvMe').textContent = d.me; $('rvMeName').textContent = d.meName;
    $('rvThem').textContent = d.them; $('rvThemName').textContent = d.themName;
    $('rvThemWho').textContent = state.mode === 'solo' ? '電腦' : els.themLabel.textContent;
    $('rvResult').textContent = d.text;
    const [cMe, cThem] = els.reveal.querySelectorAll('.rv-card');
    cMe.className = `rv-card me ${d.res > 0 ? 'win' : d.res < 0 ? 'lose' : ''}`;
    cThem.className = `rv-card them ${d.res < 0 ? 'win' : d.res > 0 ? 'lose' : ''}`;
    els.reveal.hidden = true; void els.reveal.offsetWidth; els.reveal.hidden = false;
  },
  result: ({ emoji, title, me, them, sub, win, unit, boxing }) => {
    document.querySelector('.result-score').hidden = Boolean(boxing);
    els.hud.hidden = true;
    $('resultEmoji').textContent = emoji;
    $('resultTitle').textContent = title;
    $('resultMe').textContent = me;
    $('resultThem').textContent = them ?? '';
    $('resultThem').previousElementSibling.hidden = them === null;
    $('resultThem').hidden = them === null;
    $('resultSub').textContent = unit ? `${sub}（剩餘血量 ${me} : ${them}）` : sub;
    if (win) confetti(); else els.confetti.innerHTML = '';
    els.result.hidden = false;
  },
  toast,
  sfx,
  face: () => state.face,
  themName: () => els.themLabel.textContent,
  size: () => ({ W: els.canvas.width, H: els.canvas.height }),
  needHand: async () => {
    if (!tracker.hand) {
      games.io.countdown('🥊', '幫你戴上拳套…', false);
      await tracker.warmHand(els.cam);
      games.io.countdown(null);
    }
  },
  onEnd: () => setGameButtons(true),
});

function setGameButtons(enabled) {
  document.querySelectorAll('.game-card').forEach((b) => { b.disabled = !enabled; });
  els.call.classList.toggle('playing', !enabled);
}

// ---------- FX picker ----------
for (const f of FX_LIST) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'fx';
  b.dataset.fx = f.id;
  b.setAttribute('aria-pressed', String(fx.fx === f.id));
  b.innerHTML = `<span class="ring">${f.e}</span><small>${f.label}</small>`;
  b.addEventListener('click', () => {
    fx.fx = f.id;
    els.fxRow.querySelectorAll('.fx').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.fx === f.id)));
  });
  els.fxRow.appendChild(b);
}

// ---------- Segmented tabs ----------
const seg = document.querySelector('.seg');
seg.addEventListener('click', (e) => {
  const t = e.target.closest('.seg-btn');
  if (!t) return;
  seg.dataset.active = t.dataset.tab;
  seg.querySelectorAll('.seg-btn').forEach((x) => x.setAttribute('aria-selected', String(x === t)));
  $('pane-fx').hidden = t.dataset.tab !== 'fx';
  $('pane-games').hidden = t.dataset.tab !== 'games';
  if (t.dataset.tab === 'games') warmGames();
});

// Pre-warm hand model + boxing textures as soon as the player browses games (no stall at start)
let warmed = false;
function warmGames() {
  if (warmed || !state.running) return;
  warmed = true;
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 200));
  idle(async () => {
    try {
      const { prewarmBoxing } = await import('./sprites.js?v=10');
      prewarmBoxing(els.canvas.width, els.canvas.height);
      await tracker.warmHand(els.cam);
    } catch (e) { console.warn('warm failed', e); }
  });
}

// ---------- Camera + render loop ----------
function setLoad(text, pct) {
  els.loadingText.textContent = text;
  const bar = $('loadingBar');
  if (bar && typeof pct === 'number') bar.style.width = `${pct}%`;
}

async function startCamera(withAudio) {
  els.loading.hidden = false;
  document.querySelector('.spinner').hidden = false;
  $('loadingBarWrap').hidden = false;
  setLoad('喚醒鏡頭中…', 18);
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
    audio: withAudio ? { echoCancellation: true, noiseSuppression: true } : false,
  });
  state.camStream = stream;
  els.cam.srcObject = stream;
  await els.cam.play();
  els.canvas.width = els.cam.videoWidth || 640;
  els.canvas.height = els.cam.videoHeight || 480;
  if (!tracker.face) {
    setLoad('調整焦距與柔光…', 52);
    await tracker.init();
  }
  setLoad('幫可愛道具打上聚光燈…', 84);
  await fx.init(els.canvas.width, els.canvas.height);
  setLoad('準備就緒！', 100);
  els.loading.hidden = true;
  state.running = true;
  requestAnimationFrame(loop);
  const out = els.canvas.captureStream(30);
  for (const tr of stream.getAudioTracks()) out.addTrack(tr);
  return out;
}

function loop(now) {
  if (!state.running) return;
  const W = els.canvas.width, H = els.canvas.height;
  ctx.save();
  ctx.translate(W, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(els.cam, 0, 0, W, H);
  ctx.restore();
  // Time-throttled ML inference: keeps 60fps canvas rendering smooth without starving main thread!
  if (games.wantsHand && tracker.hand) {
    if (now - (state.lastHandAt || 0) >= 50) {
      state.lastHandAt = now;
      state.hand = tracker.detectHands(els.cam);
    }
    if (!state.face || now - (state.lastFaceAt || 0) >= 160) {
      state.lastFaceAt = now;
      state.face = tracker.detectFace(els.cam) || state.face;
    }
  } else {
    if (!state.face || now - (state.lastFaceAt || 0) >= 33) {
      state.lastFaceAt = now;
      state.face = tracker.detectFace(els.cam);
    }
    state.hand = null;
  }
  if (window.__fakeHands) state.hand = window.__fakeHands; // test hook (automated QA only)
  games.pre(ctx, state.face, W, H, now);
  if (games.active?.id !== 'boxing') fx.draw(ctx, state.face, W, H, now);
  games.frame(ctx, state.face, state.hand, W, H, now);
  drawGloveLayer(now);
  requestAnimationFrame(loop);
}

// Gloves + instant hit feedback over the BIG remote video (so you punch "at" your partner's face)
const gloveLayer = $('gloveLayer');
const glctx = gloveLayer.getContext('2d');
let glDirty = false;
function drawGloveLayer(now) {
  const box = games.active?.id === 'boxing' ? games.active.box : null;
  const wantOverlay = box && state.mode !== 'solo' && !els.stage.classList.contains('big-local') && !els.stage.classList.contains('swapped');
  if (!wantOverlay) {
    if (glDirty) { glctx.clearRect(0, 0, gloveLayer.width, gloveLayer.height); glDirty = false; }
    return;
  }
  const r = els.stage.getBoundingClientRect();
  const w = Math.round(r.width), h = Math.round(r.height);
  if (gloveLayer.width !== w || gloveLayer.height !== h) { gloveLayer.width = w; gloveLayer.height = h; }
  glctx.clearRect(0, 0, w, h);
  box.drawOverlay(glctx, w, h, now);
  glDirty = true;
}

// ---------- Modes ----------
function enterCall(mode) {
  state.mode = mode;
  els.lobby.hidden = true;
  els.call.hidden = false;
  els.stage.classList.toggle('solo', mode === 'solo');
  els.soloNote.hidden = mode !== 'solo';
  els.status.hidden = mode === 'solo';
  els.themLabel.textContent = mode === 'solo' ? '電腦' : '對方';
  els.micBtn.hidden = mode === 'solo';
  els.swapBtn.hidden = mode === 'solo';
  if (line.profile) els.meLabel.textContent = line.profile.displayName;
}

async function goSolo() {
  enterCall('solo');
  try { await startCamera(false); toast('✨ 試試張嘴、眨眼、微笑，或切到「一起玩」', 3200); }
  catch (e) { camFail(e); }
}

async function goHost() {
  enterCall('host');
  els.stage.classList.add('big-local');
  try {
    const out = await startCamera(true);
    setStatus('建立房間中', 'wait');
    const code = await call.host(out);
    els.roomCode.textContent = code;
    els.shareBox.hidden = false;
    setStatus('等待加入', 'wait');
  } catch (e) { camFail(e); }
}

async function goJoin(code) {
  if (!/^\d{6}$/.test(code)) { els.joinInput.focus(); els.joinInput.setCustomValidity('請輸入 6 位數房號'); els.joinInput.reportValidity(); return; }
  enterCall('guest');
  els.stage.classList.add('big-local');
  try {
    const out = await startCamera(true);
    setStatus('連線中', 'wait');
    await call.join(out, code);
  } catch (e) { camFail(e); }
}

function camFail(e) {
  console.error(e);
  els.loading.hidden = false;
  els.loadingText.textContent = e?.name === 'NotAllowedError'
    ? '需要允許相機與麥克風權限。請到瀏覽器網址列左側的權限設定開啟後重新整理。'
    : e?.type === 'peer-unavailable'
      ? '找不到這個房號，請確認對方的房間還開著，或請對方重新傳一次邀請。'
      : '無法開始：' + (e?.message || e?.type || e);
  document.querySelector('.spinner').hidden = true;
  $('loadingBarWrap').hidden = true;
}

function startTimer() {
  state.callStart = Date.now();
  els.timer.hidden = false;
  clearInterval(state.timerId);
  state.timerId = setInterval(() => {
    const s = Math.floor((Date.now() - state.callStart) / 1000);
    els.timer.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }, 1000);
}

// ---------- Call events ----------
call.addEventListener('remote', (e) => {
  els.remoteVideo.srcObject = e.detail;
  els.remoteVideo.play().catch(() => {});
  els.shareBox.hidden = true;
  els.stage.classList.remove('big-local');
  setStatus('通話中', 'live');
  startTimer();
  sfx('go');
  toast('💞 接通了！試試張嘴噴愛心，或到「一起玩」開局', 3200);
});
call.addEventListener('dataopen', () => {
  if (line.profile) call.send({ t: 'hello', name: line.profile.displayName });
});
call.addEventListener('message', (e) => {
  const m = e.detail;
  if (m.t === 'hello') { els.themLabel.textContent = String(m.name || '對方').slice(0, 10); toast(`💞 ${String(m.name).slice(0, 12)} 已加入`, 2200); return; }
  if (m.t === 'start') { launch(m.game, m.seed, false); return; }
  games.onMessage(m);
});
call.addEventListener('closed', () => {
  if (state.mode === 'solo') return;
  setStatus('對方已離開', 'idle');
  clearInterval(state.timerId);
  toast('👋 通話已結束', 2600);
  games.stop();
  els.hud.hidden = true;
  els.remoteVideo.srcObject = null;
  els.stage.classList.add('big-local');
  setGameButtons(true);
});
call.addEventListener('error', (e) => {
  if (e.detail?.type === 'peer-unavailable') camFail(e.detail);
});

// ---------- Games ----------
async function launch(game, seed, initiator) {
  if (games.active) return;
  els.result.hidden = true;
  if (state.mode === 'solo') els.themLabel.textContent = '電腦';
  setGameButtons(false);
  if (initiator && state.mode !== 'solo') call.send({ t: 'start', game, seed });
  await games.start(game, { seed, solo: state.mode === 'solo' });
}

document.querySelectorAll('.game-card').forEach((b) => b.addEventListener('click', () => {
  if (state.mode !== 'solo' && !call.connected) { toast('等對方加入後就能一起玩 💞'); return; }
  launch(b.dataset.game, Math.floor(Math.random() * 1e9), true);
}));
$('againBtn').addEventListener('click', () => {
  if (state.mode !== 'solo' && !call.connected) { els.result.hidden = true; return; }
  launch(games.lastGame || 'catch', Math.floor(Math.random() * 1e9), true);
});
$('closeResultBtn').addEventListener('click', () => { els.result.hidden = true; });

// ---------- Buttons ----------
els.soloBtn.addEventListener('click', goSolo);
els.createBtn.addEventListener('click', goHost);
els.joinBtn.addEventListener('click', () => goJoin(els.joinInput.value.trim()));
els.joinInput.addEventListener('input', () => {
  els.joinInput.value = els.joinInput.value.replace(/\D/g, '').slice(0, 6);
  els.joinInput.setCustomValidity('');
});
els.joinInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') goJoin(els.joinInput.value.trim()); });

els.shareBtn.addEventListener('click', async () => {
  if (line.canShare) {
    try {
      const sent = await line.invite(call.code);
      els.shareHint.textContent = sent ? '✅ 已用 LINE 送出邀請' : '已取消，可以再按一次';
      return;
    } catch (e) { console.warn(e); }
  }
  const url = line.inviteUrl(call.code);
  const text = `💞 來跟我視訊！點開就能一起戴特效玩遊戲（房號 ${call.code}）`;
  try {
    if (navigator.share) await navigator.share({ title: 'PureAnvil AR 視訊通話', text, url });
    else { await navigator.clipboard.writeText(`${text}\n${url}`); els.shareHint.textContent = '✅ 已複製邀請連結，貼給對方吧！'; }
  } catch {}
});
els.copyBtn.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(call.code); toast('✅ 已複製房號 ' + call.code, 1800); } catch {}
});

els.micBtn.addEventListener('click', () => {
  const on = els.micBtn.getAttribute('aria-pressed') !== 'true';
  els.micBtn.setAttribute('aria-pressed', String(on));
  els.micBtn.querySelector('use').setAttribute('href', on ? '#i-mic' : '#i-mic-off');
  state.camStream?.getAudioTracks().forEach((t) => { t.enabled = on; });
  toast(on ? '🎙️ 麥克風已開啟' : '🔇 已靜音', 1400);
});
els.swapBtn.addEventListener('click', () => els.stage.classList.toggle('swapped'));
els.hangBtn.addEventListener('click', () => {
  call.hangup();
  state.running = false;
  state.camStream?.getTracks().forEach((t) => t.stop());
  location.href = location.pathname;
});

// ---------- Deep link (after optional LIFF init, which restores ?room from liff.state) ----------
await line.init();
if (line.canShare) els.shareBtn.querySelector('span').textContent = '用 LINE 邀請家人';
const room = new URLSearchParams(location.search).get('room');
if (room && /^\d{6}$/.test(room)) {
  els.lobby.classList.add('invited');
  els.joinInput.value = room;
  els.joinBtn.textContent = '📞 加入通話';
  els.joinBtn.classList.add('primary');
  $('joinLabel').textContent = '有人邀請你視訊 💌';
  $('heroTitle').innerHTML = '有人想跟你<br><span class="grad">視訊一起玩！</span>';
  $('heroSub').textContent = '按下「加入通話」並允許相機，影像只會直接傳給對方。';
  $('lobbyActions').hidden = true;
}
window.__vcReady = true;

if ('serviceWorker' in navigator && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
