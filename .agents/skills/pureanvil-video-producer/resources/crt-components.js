/* ==========================================================================
   PureAnvil 2.0 — CRT Lab components (crt-components.js)
   Load BEFORE crt-runtime.js mounts. Each builder receives ctx from
   CRT.mount() and returns update(t, frame). All pure functions of t.

   Scene keys:
     counters:  [{ t, d, x, y, from, to, dur, prefix, suffix, decimals, size, color, label }]
     walls:     [{ t, d, srcs:[...], count, cols, label, scanDur, lockIndex }]
     dataTags:  [{ t, d, x, y, lines:[...], variant:'alert'|'cyan'|'' , typeSpeed }]
     timers:    [{ t, d, x, y, label, startSec, states:[{ t, state:'active'|'idle' }] }]
     bars:      [{ t, d, title, unit, rows:[{ label, value, hl }], warn, max }]
     splits:    [{ t, d, left:{ label, src, variant }, right:{ label, src, variant } }]
     spells:    [{ t, d, kicker, text, sub }]
     outros:    [{ t, d, logo, title, sub }]
   ========================================================================== */
(function () {
  const R = (window.CRT_COMPONENTS = window.CRT_COMPONENTS || {});
  const list = (scene, k) => (scene[k] || []).slice().sort((a, b) => a.t - b.t);
  const fmt = (v, dec) => v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  const show = (n, on) => { n.style.display = on ? '' : 'none'; };

  // 1. Big monospace number ticker ($0 -> $1,500), with digit jitter while rolling
  R.counters = ({ stage, scene, el, ease, inWin, hash, W, H }) => {
    const items = list(scene, 'counters');
    if (!items.length) return null;
    const nodes = items.map((c) => {
      const n = el('div', 'crt-counter', stage);
      if (c.label) el('div', 'crt-counter-label', n, c.label);
      const v = el('div', 'crt-counter-val', n);
      if (c.size) v.style.fontSize = c.size + 'px';
      if (c.color) v.style.color = c.color;
      return { n, v };
    });
    return (t, frame) => items.forEach((c, i) => {
      const { n, v } = nodes[i];
      const on = inWin(t, c);
      show(n, on);
      if (!on) return;
      const k = ease((t - c.t) / (c.dur ?? 0.9));
      let val = (c.from ?? 0) + ((c.to ?? 0) - (c.from ?? 0)) * k;
      if (k < 1) val += (hash(frame, i) - 0.5) * Math.abs(c.to - (c.from ?? 0)) * 0.04 * (1 - k);
      v.textContent = (c.prefix || '') + fmt(Math.max(0, val), c.decimals ?? 0) + (c.suffix || '');
      n.style.left = (c.x ?? W / 2) + 'px';
      n.style.top = (c.y ?? H / 2) + 'px';
      n.classList.toggle('done', k >= 1);
    });
  };

  // 2. Game wall: grid of thumbnails, fast scan bar sweeps, optional lock on one tile
  R.walls = ({ stage, scene, el, inWin, clamp, preload }) => {
    const items = list(scene, 'walls');
    if (!items.length) return null;
    const nodes = items.map((w) => {
      const n = el('div', 'crt-wall', stage);
      const count = w.srcs?.length || w.count || 36;
      n.style.gridTemplateColumns = `repeat(${w.cols || 9}, 1fr)`;
      const tiles = Array.from({ length: count }, (_, i) => {
        const tile = el('div', 'crt-wall-tile', n);
        if (w.srcs?.[i]) { preload(w.srcs[i]); el('img', '', tile).src = w.srcs[i]; }
        else el('span', '', tile, `GAME_${String(i + 1).padStart(2, '0')}`);
        return tile;
      });
      const scan = el('div', 'crt-wall-scan', n);
      const label = w.label ? el('div', 'crt-wall-label', n, w.label) : null;
      return { n, tiles, scan, label };
    });
    return (t) => items.forEach((w, i) => {
      const { n, tiles, scan } = nodes[i];
      const on = inWin(t, w);
      show(n, on);
      if (!on) return;
      const local = t - w.t;
      const p = clamp(local / (w.scanDur ?? 1.6), 0, 1);
      scan.style.top = p * 100 + '%';
      scan.style.opacity = p < 1 ? 1 : 0;
      const lit = Math.floor(p * tiles.length);
      tiles.forEach((tile, k) => {
        tile.classList.toggle('lit', k < lit);
        tile.classList.toggle('locked', p >= 1 && k === w.lockIndex);
      });
    });
  };

  // 3. Live data tag (typed-out multi-line telemetry next to a reticle)
  R.dataTags = ({ stage, scene, el, inWin }) => {
    const items = list(scene, 'dataTags');
    if (!items.length) return null;
    const nodes = items.map((d) => {
      const n = el('div', 'crt-datatag' + (d.variant ? ' ' + d.variant : ''), stage);
      return { n, rows: d.lines.map(() => el('div', 'crt-datatag-row', n)) };
    });
    return (t) => items.forEach((d, i) => {
      const { n, rows } = nodes[i];
      const on = inWin(t, d);
      show(n, on);
      if (!on) return;
      n.style.left = d.x + 'px';
      n.style.top = d.y + 'px';
      let budget = Math.floor((t - d.t) * (d.typeSpeed ?? 60));
      d.lines.forEach((line, k) => {
        const take = Math.max(0, Math.min(line.length, budget));
        budget -= line.length;
        rows[k].textContent = line.slice(0, take) + (take > 0 && take < line.length ? '█' : '');
      });
    });
  };

  // 4. ACTIVE / IDLE // PAUSED play-time timer
  R.timers = ({ stage, scene, el, inWin, pad }) => {
    const items = list(scene, 'timers');
    if (!items.length) return null;
    const nodes = items.map((c) => {
      const n = el('div', 'crt-timer', stage);
      const lab = el('div', 'crt-timer-label', n, c.label || 'PLAYTIME');
      const clock = el('div', 'crt-timer-clock', n);
      const st = el('div', 'crt-timer-state', n);
      return { n, lab, clock, st };
    });
    return (t) => items.forEach((c, i) => {
      const { n, clock, st } = nodes[i];
      const on = inWin(t, c);
      show(n, on);
      if (!on) return;
      n.style.left = c.x + 'px';
      n.style.top = c.y + 'px';
      const states = (c.states || [{ t: c.t, state: 'active' }]).slice().sort((a, b) => a.t - b.t);
      let acc = c.startSec ?? 0, state = 'active';
      for (let k = 0; k < states.length; k++) {
        const s0 = Math.max(states[k].t, c.t);
        if (s0 > t) break;
        const s1 = Math.min(states[k + 1]?.t ?? Infinity, t);
        state = states[k].state;
        if (state === 'active') acc += Math.max(0, s1 - s0);
      }
      const s = Math.floor(acc);
      clock.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
      st.textContent = state === 'active' ? '● ACTIVE' : '‖ IDLE // PAUSED';
      n.classList.toggle('idle', state !== 'active');
    });
  };

  // 5. Horizontal bar distribution with warn tag
  R.bars = ({ stage, scene, el, ease, inWin }) => {
    const items = list(scene, 'bars');
    if (!items.length) return null;
    const nodes = items.map((b) => {
      const n = el('div', 'crt-bars', stage);
      if (b.title) el('div', 'crt-bars-title', n, b.title);
      const rows = b.rows.map((r) => {
        const row = el('div', 'crt-bars-row' + (r.hl ? ' hl' : ''), n);
        el('div', 'crt-bars-label', row, r.label);
        const track = el('div', 'crt-bars-track', row);
        const fill = el('div', 'crt-bars-fill', track);
        const val = el('div', 'crt-bars-val', row);
        return { fill, val };
      });
      const warn = b.warn ? el('div', 'crt-bars-warn', n, b.warn) : null;
      return { n, rows, warn };
    });
    return (t, frame) => items.forEach((b, i) => {
      const { n, rows, warn } = nodes[i];
      const on = inWin(t, b);
      show(n, on);
      if (!on) return;
      const max = b.max ?? Math.max(...b.rows.map((r) => r.value));
      b.rows.forEach((r, k) => {
        const p = ease((t - b.t - k * 0.08) / 0.6);
        rows[k].fill.style.width = (r.value / max) * 100 * p + '%';
        rows[k].val.textContent = (r.value * p).toFixed(r.decimals ?? 1) + (b.unit || '');
      });
      if (warn) {
        const wl = t - b.t - 0.6 - b.rows.length * 0.08;
        warn.style.visibility = wl > 0 ? 'visible' : 'hidden';
        warn.style.opacity = wl > 0 && wl < 0.5 && frame % 4 < 2 ? 0.4 : 1;
      }
    });
  };

  // 6. Dual-monitor split (TEST_A | TEST_B) with forge-orange divider
  R.splits = ({ stage, scene, el, inWin, ease, preload }) => {
    const items = list(scene, 'splits');
    if (!items.length) return null;
    const nodes = items.map((s) => {
      const n = el('div', 'crt-split', stage);
      const side = (cfg) => {
        const m = el('div', 'crt-split-mon' + (cfg.variant ? ' ' + cfg.variant : ''), n);
        if (cfg.src) { preload(cfg.src); el('img', '', m).src = cfg.src; }
        el('div', 'crt-split-tag', m, cfg.label || '');
        return m;
      };
      const L = side(s.left || {});
      const div = el('div', 'crt-split-div', n);
      const Rm = side(s.right || {});
      return { n, L, Rm, div };
    });
    return (t) => items.forEach((s, i) => {
      const { n, div } = nodes[i];
      const on = inWin(t, s);
      show(n, on);
      if (!on) return;
      div.style.transform = `scaleY(${ease((t - s.t) / 0.25)})`;
    });
  };

  // 7. Plain-language spell card (2.0: square, hard border)
  R.spells = ({ stage, scene, el, inWin, ease }) => {
    const items = list(scene, 'spells');
    if (!items.length) return null;
    const nodes = items.map((s) => {
      const n = el('div', 'crt-spell', stage);
      el('div', 'crt-spell-kicker', n, s.kicker || 'SPELL // 白話咒語');
      el('div', 'crt-spell-text', n, s.text);
      if (s.sub) el('div', 'crt-spell-sub', n, s.sub);
      return n;
    });
    return (t) => items.forEach((s, i) => {
      const n = nodes[i];
      const on = inWin(t, s);
      show(n, on);
      if (!on) return;
      const k = ease((t - s.t) / 0.2);
      n.style.transform = `translate(-50%, -50%) scale(${1.08 - 0.08 * k})`;
      n.style.opacity = k;
    });
  };

  // 8. Outro: anvil logo + SIGNAL END on comms bar
  R.outros = ({ stage, scene, el, inWin, ease, A, preload, commsState }) => {
    const items = list(scene, 'outros');
    if (!items.length) return null;
    const nodes = items.map((o) => {
      const n = el('div', 'crt-outro', stage);
      const logo = o.logo ?? `${A}/pureanvil-avatar.png`;
      preload(logo);
      el('img', 'crt-outro-logo', n).src = logo;
      el('div', 'crt-outro-title', n, o.title || 'PUREANVIL // 純AI實測室');
      if (o.sub) el('div', 'crt-outro-sub', n, o.sub);
      return n;
    });
    return (t) => items.forEach((o, i) => {
      const n = nodes[i];
      const on = inWin(t, o);
      show(n, on);
      if (!on) return;
      const k = ease((t - o.t) / 0.35);
      n.style.opacity = k;
      n.querySelector('.crt-outro-logo').style.transform = `scale(${1.6 - 0.6 * k})`;
      if (commsState) commsState.textContent = '■ SIGNAL END';
    });
  };

  // 9. Forge Spark Slime companion (perched on top of Comms Box, reacts to moods or explicit cues)
  const SLIME_STATES = ['idle', 'bounce', 'green_pass', 'amber_think', 'red_alert', 'sleep'];
  R.slimeCompanion = ({ stage, scene, el, A, preload, comms, vertical }) => {
    if (scene.slime === false) return null;
    const cues = Array.isArray(scene.slime) ? scene.slime : [];
    const moods = scene.moods || [];
    SLIME_STATES.forEach((s) => preload(`${A}/slime/${s}.png`));
    const wrap = el('div', 'crt-slime-wrap', stage);
    Object.assign(wrap.style, vertical ? {
      position: 'absolute',
      right: '248px',
      top: '258px',
      width: '96px',
      height: '96px',
      zIndex: '72',
      pointerEvents: 'none',
      display: 'flex',
      alignItems: 'flex-end',
      justifyContent: 'center',
      transformOrigin: '50% 100%',
    } : {
      position: 'absolute',
      right: '98px',
      bottom: '404px',
      width: '104px',
      height: '104px',
      zIndex: '72',
      pointerEvents: 'none',
      display: 'flex',
      alignItems: 'flex-end',
      justifyContent: 'center',
      transformOrigin: '50% 100%',
    });
    const img = el('img', 'crt-slime-img', wrap);
    Object.assign(img.style, {
      maxWidth: '100%',
      maxHeight: '100%',
      imageRendering: 'pixelated',
      filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.65))',
    });
    const moodToSlime = (m) => {
      if (m === 'shock' || m === 'alert_red') return 'red_alert';
      if (m === 'hype' || m === 'laugh' || m === 'thumbs_up' || m === 'stamp') return 'green_pass';
      if (m === 'sus' || m === 'think' || m === 'think_up' || m === 'facepalm' || m === 'glasses_glint') return 'amber_think';
      if (m === 'sip_coffee') return 'sleep';
      return null;
    };
    return (t) => {
      const hidden = comms && (comms.classList.contains('powered-off') || comms.style.display === 'none');
      wrap.style.display = hidden ? 'none' : 'flex';
      if (hidden) return;
      let st = null;
      for (const c of cues) if (c.t <= t && (c.d == null || t < c.t + c.d)) st = c.state;
      if (!st) {
        let m = null;
        for (const e of moods) if (e.t <= t && (e.d == null || t < e.t + e.d)) m = e.mood;
        st = moodToSlime(m) || (Math.floor(t * 1.2) % 5 === 0 ? 'bounce' : 'idle');
      }
      const src = `${A}/slime/${st}.png`;
      if (img.getAttribute('src') !== src) img.src = src;
      // Deterministic gentle squish/hop animation
      const hop = st === 'bounce' || st === 'green_pass' ? Math.abs(Math.sin(t * 9.5)) * 12 : 0;
      const shake = st === 'red_alert' ? Math.sin(t * 42) * 3 : 0;
      const sx = 1 + Math.sin(t * 4.5) * 0.04;
      const sy = 1 - Math.sin(t * 4.5) * 0.04;
      wrap.style.transform = `translate(${shake.toFixed(1)}px, ${(-hop).toFixed(1)}px) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
    };
  };

  // 10. Chunky 8-bit Slime Progress Runner (hops along the timeline progress bar 0% -> 100%)
  R.slimeProgress = ({ stage, scene, el, A, preload, pad, vertical, clamp }) => {
    if (scene.slimeProgress === false) return null;
    const dur = scene.progressTotal || scene.duration || 1;
    const offset = scene.progressOffset || 0;
    const moods = scene.moods || [];
    const acts = ['slime_hop', 'slime_dash', 'slime_celebrate'];
    acts.forEach((a) => { for (let i = 1; i <= 6; i++) preload(`${A}/sprite/${a}/${a}_${pad(i)}.png`); });

    const track = el('div', 'crt-slime-track', stage);
    Object.assign(track.style, vertical ? {
      position: 'absolute', left: '28px', right: '28px', top: '96px', height: '4px',
      background: 'rgba(148,163,184,0.22)', zIndex: '65', pointerEvents: 'none',
    } : {
      position: 'absolute', left: '0', right: '0', bottom: '8px', height: '5px',
      background: 'rgba(148,163,184,0.24)', zIndex: '82', pointerEvents: 'none',
    });
    const fill = el('div', 'crt-slime-fill', track);
    Object.assign(fill.style, {
      position: 'absolute', left: '0', top: '0', bottom: '0', width: '0%',
      background: 'linear-gradient(90deg, #ff6a00, #ffd000)',
      boxShadow: '0 0 10px rgba(255,106,0,0.8)',
    });
    const runner = el('img', 'crt-slime-runner', track);
    Object.assign(runner.style, {
      position: 'absolute', bottom: '4px', left: '0%',
      width: vertical ? '46px' : '58px', height: vertical ? '46px' : '58px',
      transform: 'translateX(-50%)',
      imageRendering: 'pixelated',
      filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.75))',
    });

    return (t) => {
      const p = clamp((offset + t) / dur, 0, 1);
      const pct = (p * 100).toFixed(3) + '%';
      fill.style.width = pct;
      runner.style.left = pct;
      let m = null;
      for (const e of moods) if (e.t <= t && (e.d == null || t < e.t + e.d)) m = e.mood;
      const act = (m === 'alert_red' || m === 'shock') ? 'slime_dash'
        : (m === 'thumbs_up' || m === 'hype' || m === 'laugh' || m === 'stamp') ? 'slime_celebrate'
        : 'slime_hop';
      const fi = (Math.floor(t * 9) % 6) + 1;
      const src = `${A}/sprite/${act}/${act}_${pad(fi)}.png`;
      if (runner.getAttribute('src') !== src) runner.src = src;
    };
  };

  // 11. Chunky 8-bit Stage Actors (blacksmith + 3-color slimes acting across cards/margins)
  // Entry: { t, d, action, x?, y, fromX?, toX?, moveDur?, size=130, fps=8, flipX=false, z=68 }
  R.actors = ({ stage, scene, el, A, preload, pad, inWin, clamp, ease }) => {
    const items = scene.actors || [];
    if (!items.length) return null;
    const seen = new Set();
    items.forEach((a) => {
      if (!seen.has(a.action)) {
        seen.add(a.action);
        for (let i = 1; i <= 6; i++) preload(`${A}/sprite/${a.action}/${a.action}_${pad(i)}.png`);
      }
    });
    const nodes = items.map((a) => {
      const img = el('img', 'crt-actor', stage);
      const sz = a.size ?? 130;
      Object.assign(img.style, {
        position: 'absolute',
        width: sz + 'px',
        height: sz + 'px',
        left: (a.x ?? a.fromX ?? 0) + 'px',
        top: (a.y - sz) + 'px',
        zIndex: String(a.z ?? 68),
        pointerEvents: 'none',
        imageRendering: 'pixelated',
        filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.72))',
        display: 'none',
        transformOrigin: '50% 100%',
      });
      return { a, img, sz };
    });
    return (t) => nodes.forEach(({ a, img, sz }) => {
      const on = inWin(t, a);
      img.style.display = on ? 'block' : 'none';
      if (!on) return;
      const local = t - a.t;
      let cx = a.x ?? a.fromX ?? 0;
      if (a.fromX != null && a.toX != null) {
        const md = a.moveDur ?? a.d;
        const p = clamp(local / Math.max(0.01, md), 0, 1);
        cx = a.fromX + (a.toX - a.fromX) * (a.ease ? ease(p) : p);
      }
      img.style.left = Math.round(cx - sz / 2) + 'px';
      img.style.transform = a.flipX ? 'scaleX(-1)' : 'none';
      const fi = (Math.floor(local * (a.fps ?? 8)) % 6) + 1;
      const src = `${A}/sprite/${a.action}/${a.action}_${pad(fi)}.png`;
      if (img.getAttribute('src') !== src) img.src = src;
    });
  };

  // 12. PureAnvil 2.1 Interactive Blacksmith-Forge Subscribe Outro (blacksmith smashes subscribe button -> ignites + dual slimes celebrate)
  // Entry in scene.subOutro: [{ t, d, smashAt=1.55, endscreen=true (16:9 default), brand?, tagline?, subline?, btnIdle?, btnDone? }]
  // On 16:9 with endscreen!==false, compacts forge card to top band and reserves bottom 3-slot YouTube End Screen safe zones
  // (left 600x338 Best for viewer, center 220x220 Subscribe circle, right 600x338 Latest upload).
  R.subOutro = ({ stage, scene, el, A, preload, pad, inWin, vertical, clamp }) => {
    const items = scene.subOutro || [];
    if (!items.length) return null;
    const useEndscreen = !vertical && items.some((it) => it.endscreen !== false);
    preload(`${A}/pureanvil-avatar.png`);
    ['run', 'smash', 'cheer', 'slime_celebrate', 'slime_green_idle'].forEach((act) => {
      for (let i = 1; i <= 6; i++) preload(`${A}/sprite/${act}/${act}_${pad(i)}.png`);
    });

    const wrap = el('div', 'crt-sub-outro-layer', stage);
    Object.assign(wrap.style, {
      position: 'absolute', inset: '0', zIndex: '74', pointerEvents: 'none', display: 'none',
      fontFamily: "'JetBrains Mono', 'Noto Sans TC', 'PingFang TC', sans-serif",
    });

    const scrim = el('div', 'crt-sub-outro-scrim', wrap);
    Object.assign(scrim.style, {
      position: 'absolute', inset: '0',
      background: 'linear-gradient(to bottom, rgba(8,12,20,0.68) 0%, rgba(8,12,20,0.72) 72%, rgba(6,9,15,0.94) 100%)',
      backdropFilter: 'blur(4px) saturate(0.85)', WebkitBackdropFilter: 'blur(4px) saturate(0.85)',
    });

    const card = el('div', 'crt-sub-outro-card', wrap);
    if (useEndscreen) {
      Object.assign(card.style, {
        position: 'absolute', left: '110px', top: '64px', width: '1700px', height: '306px',
        background: 'rgba(11,14,21,0.94)', border: '3px solid #ff6a00',
        boxShadow: '0 0 0 6px rgba(255,106,0,0.16), 0 22px 60px rgba(0,0,0,0.82)',
        padding: '28px 54px', boxSizing: 'border-box',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '40px',
      });
      card.innerHTML = `
        <div style="display:flex;align-items:center;gap:28px;min-width:0">
          <img src="${A}/pureanvil-avatar.png" style="display:block;width:104px;height:104px;border-radius:20px;border:3px solid #ff6a00;box-shadow:0 8px 24px rgba(0,0,0,0.65);object-fit:cover;flex-shrink:0"/>
          <div style="text-align:left">
            <div style="font-size:16px;font-weight:900;letter-spacing:0.2em;color:#ff6a00;margin-bottom:6px">PUREANVIL // FORGE VERIFIED</div>
            <div class="so-brand" style="font-size:44px;font-weight:900;color:#fff;letter-spacing:0.03em;margin-bottom:6px;line-height:1.1"></div>
            <div class="so-tag" style="font-size:21px;font-weight:700;color:#cbd5e1;line-height:1.4"></div>
          </div>
        </div>
        <div class="so-stage" style="position:relative;display:inline-block;padding-top:34px;margin-right:104px;flex-shrink:0">
          <div class="so-sparks" style="position:absolute;left:50%;top:12px;transform:translateX(-50%);font-size:28px;letter-spacing:14px;opacity:0;pointer-events:none;white-space:nowrap">✦ ⚡ ✦ ⚡ ✦</div>
          <div class="so-btn" style="display:inline-block;min-width:520px;padding:20px 38px;font-size:28px;font-weight:900;letter-spacing:0.03em;border:3px solid #64748b;background:#1e293b;color:#e2e8f0;position:relative;z-index:2;text-align:center"></div>
          <img class="so-hero" style="position:absolute;bottom:6px;width:116px;height:116px;image-rendering:pixelated;z-index:5;filter:drop-shadow(0 6px 10px rgba(0,0,0,0.85))"/>
          <img class="so-slime-l" style="position:absolute;left:-104px;bottom:2px;width:82px;height:82px;image-rendering:pixelated;z-index:4;display:none;filter:drop-shadow(0 6px 10px rgba(0,0,0,0.8))"/>
          <img class="so-slime-r" style="position:absolute;right:-104px;bottom:2px;width:82px;height:82px;image-rendering:pixelated;z-index:4;display:none;filter:drop-shadow(0 6px 10px rgba(0,0,0,0.8))"/>
        </div>
      `;

      // Bottom YouTube End Screen safe-zone slots (1920x1080: left/right >= 100px, bottom >= 180px)
      const slots = el('div', 'crt-endscreen-slots', wrap);
      Object.assign(slots.style, {
        position: 'absolute', left: '110px', top: '430px', width: '1700px', height: '380px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        boxSizing: 'border-box',
      });
      slots.innerHTML = `
        <div style="width:600px;height:338px;border:3px dashed rgba(255,154,60,0.55);background:rgba(11,14,21,0.42);border-radius:14px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;box-shadow:inset 0 0 36px rgba(255,106,0,0.08)">
          <div style="font-size:18px;font-weight:900;letter-spacing:0.18em;color:#ff9a3c">NEXT WATCH</div>
          <div style="font-size:26px;font-weight:800;color:rgba(248,250,252,0.72)">最適合觀眾</div>
          <div style="font-size:15px;color:rgba(148,163,184,0.75);letter-spacing:0.06em">YT STUDIO // 16:9 影片槽</div>
        </div>
        <div style="width:220px;height:220px;border:3px dashed rgba(250,204,21,0.55);background:rgba(11,14,21,0.42);border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;box-shadow:inset 0 0 30px rgba(250,204,21,0.08)">
          <div style="font-size:16px;font-weight:900;letter-spacing:0.16em;color:#fde047">SUBSCRIBE</div>
          <div style="font-size:14px;color:rgba(148,163,184,0.8)">頻道頭像位</div>
        </div>
        <div style="width:600px;height:338px;border:3px dashed rgba(56,189,248,0.55);background:rgba(11,14,21,0.42);border-radius:14px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;box-shadow:inset 0 0 36px rgba(56,189,248,0.08)">
          <div style="font-size:18px;font-weight:900;letter-spacing:0.18em;color:#38bdf8">LATEST</div>
          <div style="font-size:26px;font-weight:800;color:rgba(248,250,252,0.72)">最新上傳影片</div>
          <div style="font-size:15px;color:rgba(148,163,184,0.75);letter-spacing:0.06em">YT STUDIO // 16:9 影片槽</div>
        </div>
      `;
    } else {
      Object.assign(card.style, vertical ? {
        position: 'absolute', left: '54px', top: '480px', width: '972px',
        background: 'rgba(11,14,21,0.96)', border: '3px solid #ff6a00',
        boxShadow: '0 0 0 6px rgba(255,106,0,0.18), 0 28px 70px rgba(0,0,0,0.88)',
        padding: '44px 36px 52px', textAlign: 'center', boxSizing: 'border-box',
      } : {
        position: 'absolute', left: '160px', top: '175px', width: '1220px',
        background: 'rgba(11,14,21,0.96)', border: '3px solid #ff6a00',
        boxShadow: '0 0 0 6px rgba(255,106,0,0.18), 0 28px 70px rgba(0,0,0,0.88)',
        padding: '46px 56px 54px', textAlign: 'center', boxSizing: 'border-box',
      });

      const anvilIcon = `<img src="${A}/pureanvil-avatar.png" style="display:block;width:${vertical ? 92 : 108}px;height:${vertical ? 92 : 108}px;margin:0 auto 18px;border-radius:20px;border:3px solid #ff6a00;box-shadow:0 8px 24px rgba(0,0,0,0.65);object-fit:cover"/>`;

      card.innerHTML = `
        <div style="font-size:${vertical ? 18 : 20}px;font-weight:900;letter-spacing:0.22em;color:#ff6a00;margin-bottom:14px">PUREANVIL // FORGE VERIFIED</div>
        ${anvilIcon}
        <div class="so-brand" style="font-size:${vertical ? 44 : 52}px;font-weight:900;color:#fff;letter-spacing:0.04em;margin-bottom:12px"></div>
        <div class="so-tag" style="font-size:${vertical ? 24 : 26}px;font-weight:700;color:#cbd5e1;line-height:1.5;margin-bottom:36px"></div>
        <div class="so-stage" style="position:relative;display:inline-block;padding-top:34px">
          <div class="so-sparks" style="position:absolute;left:50%;top:18px;transform:translateX(-50%);font-size:32px;letter-spacing:18px;opacity:0;pointer-events:none;white-space:nowrap">✦ ⚡ ✦ ⚡ ✦</div>
          <div class="so-btn" style="display:inline-block;min-width:${vertical ? 540 : 620}px;padding:${vertical ? '22px 34px' : '24px 48px'};font-size:${vertical ? 30 : 34}px;font-weight:900;letter-spacing:0.04em;border:3px solid #64748b;background:#1e293b;color:#e2e8f0;position:relative;z-index:2"></div>
          <img class="so-hero" style="position:absolute;bottom:6px;width:${vertical ? 116 : 132}px;height:${vertical ? 116 : 132}px;image-rendering:pixelated;z-index:5;filter:drop-shadow(0 6px 10px rgba(0,0,0,0.85))"/>
          <img class="so-slime-l" style="position:absolute;left:${vertical ? -92 : -118}px;bottom:2px;width:${vertical ? 82 : 94}px;height:${vertical ? 82 : 94}px;image-rendering:pixelated;z-index:4;display:none;filter:drop-shadow(0 6px 10px rgba(0,0,0,0.8))"/>
          <img class="so-slime-r" style="position:absolute;right:${vertical ? -92 : -118}px;bottom:2px;width:${vertical ? 82 : 94}px;height:${vertical ? 82 : 94}px;image-rendering:pixelated;z-index:4;display:none;filter:drop-shadow(0 6px 10px rgba(0,0,0,0.8))"/>
        </div>
      `;
    }

    const brandEl = card.querySelector('.so-brand');
    const tagEl = card.querySelector('.so-tag');
    const btnEl = card.querySelector('.so-btn');
    const sparksEl = card.querySelector('.so-sparks');
    const heroEl = card.querySelector('.so-hero');
    const slL = card.querySelector('.so-slime-l');
    const slR = card.querySelector('.so-slime-r');

    return (t) => {
      let cur = null;
      for (const it of items) if (inWin(t, it)) { cur = it; break; }
      wrap.style.display = cur ? 'block' : 'none';
      if (!cur) return;

      const local = t - cur.t;
      const smashAt = cur.smashAt ?? 1.55;
      const runEnd = Math.max(0.5, smashAt - 0.55);
      const hit = local >= smashAt;

      brandEl.textContent = cur.brand || 'PureAnvil｜純AI實測室';
      tagEl.innerHTML = cur.tagline || '不吹神話・只看配方與實測<br>專拆神級「純 AI 應用與影片」的硬核競技場 ⚒️';

      // Micro screen-shake right on hammer impact
      if (hit && local - smashAt < 0.28) {
        const decay = 1 - (local - smashAt) / 0.28;
        const sx = Math.sin((local - smashAt) * 95) * 8 * decay;
        const sy = Math.cos((local - smashAt) * 75) * 6 * decay;
        card.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px)`;
      } else {
        card.style.transform = 'none';
      }

      if (!hit) {
        btnEl.textContent = cur.btnIdle || '🔔 訂閱 PureAnvil 追下一支實測';
        btnEl.style.background = '#1e293b';
        btnEl.style.borderColor = '#ff6a00';
        btnEl.style.color = '#f8fafc';
        btnEl.style.boxShadow = '0 10px 26px rgba(0,0,0,0.55)';
        sparksEl.style.opacity = '0';
        slL.style.display = 'none';
        slR.style.display = 'none';

        if (local < runEnd) {
          const p = clamp(local / runEnd, 0, 1);
          const x = -124 + p * 140;
          heroEl.style.left = Math.round(x) + 'px';
          heroEl.style.bottom = '58px';
          const fi = (Math.floor(local * 12) % 6) + 1;
          heroEl.src = `${A}/sprite/run/run_${pad(fi)}.png`;
        } else {
          heroEl.style.left = '16px';
          heroEl.style.bottom = '58px';
          const p = clamp((local - runEnd) / Math.max(0.05, smashAt - runEnd), 0, 1);
          const fi = Math.min(6, Math.floor(p * 6) + 1);
          heroEl.src = `${A}/sprite/smash/smash_${pad(fi)}.png`;
        }
      } else {
        const dt = local - smashAt;
        btnEl.textContent = cur.btnDone || '✅ 已訂閱 PureAnvil・下支實測見！';
        btnEl.style.background = 'linear-gradient(90deg, #ff6a00 0%, #f59e0b 100%)';
        btnEl.style.borderColor = '#fde047';
        btnEl.style.color = '#0b0e15';
        btnEl.style.boxShadow = '0 0 36px rgba(255,106,0,0.85), 0 12px 30px rgba(0,0,0,0.6)';

        sparksEl.style.opacity = dt < 0.7 ? String((1 - dt / 0.7).toFixed(2)) : '0';
        sparksEl.style.transform = `translateX(-50%) translateY(${(-dt * 42).toFixed(1)}px) scale(${(1 + dt * 0.45).toFixed(2)})`;
        sparksEl.style.color = '#fde047';

        // Blacksmith stays locked at the exact smash spot (left: 16px, bottom: 58px) — zero teleport!
        heroEl.style.left = '16px';
        heroEl.style.bottom = '58px';
        const fi = (Math.floor(dt * 8) % 6) + 1;
        heroEl.src = `${A}/sprite/cheer/cheer_${pad(fi)}.png`;

        // Dual slimes bounce & celebrate on both sides!
        slL.style.display = 'block';
        slR.style.display = 'block';
        const hopL = Math.abs(Math.sin(dt * 8.5)) * 18;
        const hopR = Math.abs(Math.sin(dt * 8.5 + 1.4)) * 18;
        slL.style.transform = `translateY(${(-hopL).toFixed(1)}px)`;
        slR.style.transform = `translateY(${(-hopR).toFixed(1)}px) scaleX(-1)`;
        slL.src = `${A}/sprite/slime_celebrate/slime_celebrate_${pad(fi)}.png`;
        slR.src = `${A}/sprite/slime_green_idle/slime_green_idle_${pad(fi)}.png`;
      }
    };
  };
})();
