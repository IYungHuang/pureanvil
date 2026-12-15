/* ==========================================================================
   PureAnvil 2.0 — CRT Lab deterministic runtime (crt-runtime.js)
   Pair with crt-lab.css. Every visual is a pure function of t, so
   render_engine.mjs can call window.setTime(t) frame by frame with zero drift.

   Usage (inside a stage page):
     <div class="crt-stage" id="stage"></div>
     <script src="/skill-res/crt-runtime.js"></script>
     <script>
       CRT.mount(document.getElementById('stage'), {
         fps: 30, duration: 30, tag: 'ANVIL_LAB', ep: 'EP.09',
         amplitude: [...per-frame 0..1...],          // from extract_amplitude.mjs
         assets: '/project-assets',                    // host/ + sprite/ live here
         media:   [{ t, d, src, zoom: { from:1, to:1.35, at:0.5, focus:[60,40] } },
                   { t, d, seq: '/gp/gp_%04d.jpg', seqFps: 30, seqStart: 1 }],
         moods:   [{ t, d, mood: 'shock' }],           // hype/sus/shock/stamp/think/think_up; idle/talk/talk2/blink auto
         subs:    [{ t, d, html: '字幕 <span class="hl">重點</span>' }],
         slams:   [{ t, d, kicker, big, sub }],        // 0.2s noise in, black full-screen type
         reticles:[{ t, d, x, y, w, h, label, variant: 'alert'|'cyan' }],
         stamps:  [{ t, d, text, variant: 'accept'|'warn'|'cyan', x, y, runner: true }],
         screenings:[{ t, d }],                         // comms CRT power-off, HUD dims
         glitches:[{ t }],                              // 0.2s channel-switch flash
       });
     </script>
   ========================================================================== */
(function () {
  const MOODS = ['idle', 'talk', 'hype', 'sus', 'shock', 'stamp', 'think', 'blink', 'talk2', 'think_up', 'blink_up', 'talk2_up', 'glasses_glint', 'facepalm', 'sip_coffee', 'alert_red', 'laugh', 'thumbs_up'];
  const ACTIONS = ['walk', 'run', 'jump', 'dodge', 'slide', 'smash', 'inspect', 'panic', 'cheer', 'sit_coffee', 'idle_breathe', 'nap', 'slime_hop', 'slime_dash', 'slime_celebrate', 'slime_idle', 'slime_nap', 'slime_red_idle', 'slime_red_nap', 'slime_green_idle', 'slime_green_nap', 'slime_yellow_idle', 'slime_yellow_nap'];
  const NOISE_DUR = 0.2;
  const OFF_DUR = 0.35;   // CRT power-off / power-on animation length
  const RUN_IN = 0.9;     // runner timing before stamp lands
  const JUMP = 0.25;
  const SMASH = 0.3;

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = (x) => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
  const inWin = (t, e) => t >= e.t && t < e.t + (e.d ?? Infinity);
  const el = (tag, cls, parent, html) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    if (parent) parent.appendChild(n);
    return n;
  };
  const pad = (n, w = 2) => String(n).padStart(w, '0');
  // Deterministic hash noise (no Math.random: frames must be reproducible)
  const hash = (a, b) => {
    let h = (a * 374761393 + b * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  function preload(urls) {
    return Promise.all(urls.map((u) => new Promise((r) => {
      const i = new Image();
      i.onload = i.onerror = () => r();
      i.src = u;
    })));
  }

  function mount(stage, scene) {
    const fps = scene.fps || 30;
    const A = scene.assets || '/project-assets';
    const amp = scene.amplitude || [];
    const vertical = stage.classList.contains('vertical');
    const W = vertical ? 1080 : 1920;
    const H = vertical ? 1920 : 1080;
    const list = (k) => (scene[k] || []).slice().sort((a, b) => a.t - b.t);
    const moods = list('moods');
    const media = list('media');
    const subs = list('subs');
    const slams = list('slams');
    const reticles = list('reticles');
    const stamps = list('stamps');
    const screenings = list('screenings');
    const glitches = list('glitches');

    // ---------- DOM ----------
    const viewport = el('div', 'crt-viewport', stage);
    const mediaEls = media.map((m) => {
      const img = el('img', 'media-layer', viewport);
      img.style.position = 'absolute';
      // optional placement: box {x,y,w,h} (px), fit (object-fit), pos (object-position)
      if (m.box) {
        Object.assign(img.style, { left: m.box.x + 'px', top: m.box.y + 'px', width: m.box.w + 'px', height: m.box.h + 'px' });
      } else {
        img.style.inset = '0';
      }
      if (m.fit) img.style.objectFit = m.fit;
      if (m.pos) img.style.objectPosition = m.pos;
      img.style.visibility = 'hidden';
      if (m.src) img.src = m.src;
      return img;
    });

    const retEls = reticles.map((r) => {
      const n = el('div', 'crt-reticle' + (r.variant ? ' ' + r.variant : ''), stage);
      if (r.label) el('div', 'crt-reticle-label', n, r.label);
      n.style.display = 'none';
      return n;
    });

    const slamEl = el('div', 'crt-slam', stage);
    const slamKicker = el('div', 'crt-slam-kicker', slamEl);
    const slamBig = el('div', 'crt-slam-big', slamEl);
    const slamSub = el('div', 'crt-slam-sub', slamEl);
    slamEl.style.display = 'none';

    const noise = el('canvas', 'crt-noise', stage);
    noise.width = 240; noise.height = Math.round(240 * H / W);
    const nctx = noise.getContext('2d');
    const nimg = nctx.createImageData(noise.width, noise.height);

    const stampEls = stamps.map((s) => {
      const n = el('div', 'crt-stamp' + (s.variant ? ' ' + s.variant : ''), stage, s.text);
      n.style.display = 'none';
      return n;
    });

    const runner = el('img', 'crt-runner', stage);
    runner.style.display = 'none';
    const sparks = el('div', 'crt-sparks', stage);

    const hudTL = el('div', 'crt-hud-tl', stage,
      `<span class="tag-accent">${scene.tag || 'ANVIL_LAB'}</span><span>// ${scene.ep || ''}</span>`);
    const hudTR = el('div', 'crt-hud-tr', stage, '<span class="crt-rec-dot"></span><span class="tc">REC 00:00:00:00</span>');
    const tcEl = hudTR.querySelector('.tc');
    const recDot = hudTR.querySelector('.crt-rec-dot');

    const comms = el('div', 'crt-comms', stage);
    const commsBar = el('div', 'crt-comms-bar', comms,
      `<span>COMMS // ${scene.callsign || 'ANVIL_01'}</span><span class="st">● LIVE</span>`);
    const commsState = commsBar.querySelector('.st');
    const screen = el('div', 'crt-comms-screen', comms);
    const sprite = el('img', 'crt-comms-sprite', screen);
    const offLine = el('div', 'crt-comms-off', screen);
    const vu = el('div', 'crt-comms-vu', comms);
    const vuBars = Array.from({ length: 12 }, () => el('div', 'crt-vu-bar', vu));

    const subWrap = el('div', 'crt-sub-wrap', stage);
    const subPill = el('div', 'crt-sub-pill', subWrap);
    subWrap.style.display = 'none';

    // Pluggable components (crt-components.js registers into window.CRT_COMPONENTS)
    const extraUrls = [];
    const ctx = { stage, scene, el, ease, clamp, hash, pad, inWin, fps, W, H, vertical, A,
      comms: null, commsState: null, preload: (u) => extraUrls.push(u) };
    const builders = Object.values(window.CRT_COMPONENTS || {});
    const flash = el('div', 'crt-glitch-flash', stage);
    el('div', 'crt-scanlines', stage);
    el('div', 'crt-vignette', stage);

    const hostUrl = (m) => `${A}/host/${m}.png`;
    const frameUrl = (a, i) => `${A}/sprite/${a}/${a}_${pad(i + 1)}.png`;
    ctx.comms = comms; ctx.commsState = commsState;
    const updaters = builders.map((b) => b(ctx)).filter(Boolean);
    const ready = preload([
      ...extraUrls,
      ...MOODS.map(hostUrl),
      ...ACTIONS.flatMap((a) => [0, 1, 2, 3, 4, 5].map((i) => frameUrl(a, i))),
      ...media.filter((m) => m.src).map((m) => m.src),
    ]);

    // ---------- helpers ----------
    const ampAt = (t) => amp[Math.floor(t * fps)] ?? 0;
    function moodAt(t) {
      let m = null;
      for (const e of moods) if (e.t <= t && (e.d == null || t < e.t + e.d)) m = e.mood;
      const f = Math.floor(t * fps);
      const blinking = f % 105 < 4; // ~3.5s cycle, 4-frame blink
      // goggles-up moods: blink with goggles-up face
      if (m === 'sus' || m === 'think_up') return blinking && m === 'sus' ? 'blink_up' : m;
      if (m && m !== 'talk' && m !== 'idle') return m;
      // 3-shape mouth flap (closed / half / open), 2-frame cadence
      const a = ampAt(t);
      if (a < 0.12) return blinking ? 'blink' : 'idle';
      const step = Math.floor(f / 2) % 4;
      if (a > 0.45) return step % 2 === 0 ? 'talk' : 'talk2';
      return ['talk2', 'idle', 'talk', 'idle'][step];
    }
    function paintNoise(frame, strength) {
      const d = nimg.data;
      for (let i = 0, p = 0; i < d.length; i += 4, p++) {
        const v = hash(p, frame) * 255 * strength;
        const band = hash(Math.floor(p / noise.width / 6), frame + 7) > 0.85 ? 90 : 0;
        d[i] = v + band; d[i + 1] = v; d[i + 2] = v + band * 0.4; d[i + 3] = 255;
      }
      nctx.putImageData(nimg, 0, 0);
    }
    function seqSrc(m, t) {
      const n = Math.floor((t - m.t) * (m.seqFps || fps)) + (m.seqStart ?? 1);
      return m.seq.replace(/%0(\d)d/, (_, w) => pad(n, Number(w)));
    }

    // ---------- per-frame ----------
    async function setTime(t) {
      await ready;
      const frame = Math.round(t * fps);

      // timecode HH:MM:SS:FF
      const s = Math.floor(t);
      tcEl.textContent = `REC ${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}:${pad(frame % fps)}`;
      recDot.style.opacity = Math.floor(t * 2) % 2 === 0 ? 1 : 0.15;

      // media + snap zoom
      media.forEach((m, i) => {
        const on = inWin(t, m);
        const img = mediaEls[i];
        img.style.visibility = on ? 'visible' : 'hidden';
        if (!on) return;
        if (m.seq) {
          const src = seqSrc(m, t);
          if (img.getAttribute('src') !== src) img.src = src;
        }
        let scale = 1;
        if (m.zoom) {
          const z = m.zoom;
          const local = t - m.t - (z.at ?? 0);
          scale = local < 0 ? (z.from ?? 1) : (z.from ?? 1) + ((z.to ?? 1.3) - (z.from ?? 1)) * ease(local / (z.dur ?? 0.18));
          const [fx, fy] = z.focus || [50, 50];
          img.style.transformOrigin = `${fx}% ${fy}%`;
        }
        img.style.transform = `scale(${scale})`;
      });
      if (media.some((m) => m.seq && inWin(t, m))) {
        await Promise.all(mediaEls.map((img) => img.decode ? img.decode().catch(() => {}) : null));
      }

      // reticles: snap in (overshoot shrink) then hold
      reticles.forEach((r, i) => {
        const n = retEls[i];
        if (!inWin(t, r)) { n.style.display = 'none'; return; }
        const k = ease((t - r.t) / 0.15);
        const grow = (1 - k) * 60;
        n.style.display = 'block';
        n.style.left = r.x - grow + 'px';
        n.style.top = r.y - grow + 'px';
        n.style.width = r.w + grow * 2 + 'px';
        n.style.height = r.h + grow * 2 + 'px';
        n.style.opacity = r.variant === 'alert' && Math.floor((t - r.t) * 8) % 2 ? 0.55 : 1;
      });

      // slams: 0.2s noise, then black full-screen type
      const slam = slams.find((e) => inWin(t, e));
      let noiseStrength = 0;
      if (slam) {
        const local = t - slam.t;
        slamEl.style.display = local >= NOISE_DUR ? 'flex' : 'none';
        slamKicker.innerHTML = slam.kicker || '';
        slamBig.innerHTML = slam.big || '';
        slamSub.innerHTML = slam.sub || '';
        if (local < NOISE_DUR) noiseStrength = 1;
        const jitter = local < NOISE_DUR + 0.1 ? (hash(frame, 3) - 0.5) * 24 : 0;
        slamBig.style.transform = `translateX(${jitter}px)`;
      } else {
        slamEl.style.display = 'none';
      }
      for (const g of glitches) if (t >= g.t && t < g.t + NOISE_DUR) noiseStrength = Math.max(noiseStrength, 0.6);
      noise.style.display = noiseStrength ? 'block' : 'none';
      if (noiseStrength) paintNoise(frame, noiseStrength);
      flash.style.opacity = noiseStrength ? (frame % 2 ? 0.9 : 0.4) : 0;

      // screening: comms CRT power-off / power-on, HUD dims
      const scr = screenings.find((e) => t >= e.t - 0.01 && t < e.t + e.d + OFF_DUR);
      let crt = 1; // 1 = on, 0 = fully off
      if (scr) {
        const into = t - scr.t;
        const out = t - (scr.t + scr.d);
        crt = out >= 0 ? ease(out / OFF_DUR) : 1 - ease(into / OFF_DUR);
      }
      comms.classList.toggle('powered-off', crt < 0.02);
      sprite.style.transform = `scale(${0.02 + crt * 0.98}, ${crt < 0.5 ? Math.max(0.004, crt * 2 * 0.06) : 0.06 + (crt - 0.5) * 2 * 0.94})`;
      sprite.style.filter = crt < 1 ? `brightness(${1 + (1 - crt) * 3})` : '';
      offLine.style.opacity = crt < 1 ? String(1 - crt) : '0';
      commsState.textContent = crt < 0.02 ? '○ SCREENING' : '● LIVE';
      hudTL.style.opacity = hudTR.style.opacity = scr && crt < 0.5 ? 0.35 : 1;
      subWrap.style.visibility = scr && crt < 0.5 ? 'hidden' : 'visible';

      // host sprite + mood border + VU
      const mood = moodAt(t);
      const src = hostUrl(mood);
      if (sprite.getAttribute('src') !== src) sprite.src = src;
      comms.className = 'crt-comms mood-' + mood + (crt < 0.02 ? ' powered-off' : '');
      if (mood === 'shock' && Math.floor(t * 6) % 2) comms.classList.add('blink');
      const a = crt < 0.02 ? 0 : ampAt(t);
      vuBars.forEach((b, i) => {
        const shape = 0.55 + 0.45 * hash(i, Math.floor(t * fps / 2));
        b.style.height = Math.max(3, Math.round(a * shape * 18)) + 'px';
        b.style.opacity = a > 0.05 ? 1 : 0.3;
      });

      // subtitles
      const sub = subs.find((e) => inWin(t, e));
      subWrap.style.display = sub ? 'flex' : 'none';
      if (sub && subPill.innerHTML !== sub.html) subPill.innerHTML = sub.html;

      // stamps (+ optional 8-bit runner that runs in, jumps, smashes the stamp down)
      let runnerShown = false;
      stamps.forEach((st, i) => {
        const n = stampEls[i];
        const local = t - st.t;
        const x = st.x ?? W / 2 - 220;
        const y = st.y ?? H / 2 - 60;
        if (local >= 0 && local < (st.d ?? 2)) {
          const k = ease(local / 0.12);
          n.style.display = 'block';
          n.style.left = x + 'px';
          n.style.top = y + 'px';
          n.style.transform = `rotate(-6deg) scale(${2.4 - 1.4 * k})`;
          n.style.opacity = String(Math.min(1, local / 0.06));
        } else {
          n.style.display = 'none';
        }
        if (!st.runner) return;
        const start = st.t - RUN_IN - JUMP - SMASH * 0.5;
        const end = st.t + 0.5;
        if (t < start || t >= end) return;
        runnerShown = true;
        const size = vertical ? 280 : 260;
        const groundY = y + 70 - size;
        const targetX = x - size * 0.55;
        let action, idx, rx, ry = groundY;
        const r = t - start;
        if (r < RUN_IN) {
          action = 'run'; idx = Math.floor(r * 14) % 6;
          rx = -size + (targetX + size) * (r / RUN_IN);
        } else if (r < RUN_IN + JUMP) {
          const j = (r - RUN_IN) / JUMP;
          action = 'jump'; idx = Math.min(5, Math.floor(j * 6));
          rx = targetX; ry = groundY - Math.sin(j * Math.PI) * 90;
        } else {
          const sm = (r - RUN_IN - JUMP) / SMASH;
          action = 'smash'; idx = Math.min(5, Math.floor(sm * 6));
          rx = targetX;
        }
        const src2 = frameUrl(action, idx);
        if (runner.getAttribute('src') !== src2) runner.src = src2;
        runner.style.left = rx + 'px';
        runner.style.top = ry + 'px';
        runner.style.width = runner.style.height = size + 'px';
        // impact sparks + screen shake on landing frame
        const hit = local >= 0 && local < 0.18;
        sparks.style.display = hit ? 'block' : 'none';
        if (hit) {
          sparks.style.left = x - 20 + 'px';
          sparks.style.top = y + 30 + 'px';
          sparks.style.transform = `scale(${1 + local * 4})`;
          sparks.style.opacity = String(1 - local / 0.18);
        }
        stage.style.transform = hit ? `translate(${(hash(frame, 11) - 0.5) * 14}px, ${(hash(frame, 12) - 0.5) * 14}px)` : '';
      });
      runner.style.display = runnerShown ? 'block' : 'none';
      if (!runnerShown) { sparks.style.display = 'none'; stage.style.transform = ''; }
      for (const u of updaters) u(t, frame);
    }

    window.setTime = setTime;
    return { setTime, ready };
  }

  window.CRT = { mount, MOODS, ACTIONS };
})();
