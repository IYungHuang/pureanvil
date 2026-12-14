/* EP.04 nanocodec — 9:16 Shorts scene (1080x1920, safe zone top:170..1360, subs bottom:350) */
(function () {
  const FPS = 30;
  const R = (window.CRT_COMPONENTS = window.CRT_COMPONENTS || {});

  const AB_ROWS = [
    { id: 'c01_me_dia',       dpsnr: '+0.00', dcpu: '-2.4%',   a: 'PASS',   b: 'PASS' },
    { id: 'c02_faster',       dpsnr: '-0.02', dcpu: '-8.4%',   a: 'REJECT', b: 'PASS' },
    { id: 'c03_subme7',       dpsnr: '+0.58', dcpu: '+14.3%',  a: 'PASS',   b: 'PASS' },
    { id: 'c04_umh_ref2',     dpsnr: '+0.95', dcpu: '+46.2%',  a: 'PASS',   b: 'PASS' },
    { id: 'c06_preset_slow',  dpsnr: '+1.07', dcpu: '+131.2%', a: 'PASS',   b: 'REJECT' },
    { id: 'c07_slower_s9',    dpsnr: '+1.12', dcpu: '+152.6%', a: 'PASS',   b: 'REJECT', winA: true },
    { id: 'c08_veryfast',     dpsnr: '-0.07', dcpu: '-31.9%',  a: 'REJECT', b: 'PASS' },
    { id: 'c10_superfast',    dpsnr: '-0.22', dcpu: '-50.9%',  a: 'REJECT', b: 'PASS',   winB: true },
  ];

  R.ep04ShortsPanels = ({ stage, scene, inWin, clamp }) => {
    const panels = scene.ep04ShortsPanels || [];
    if (!panels.length) return null;
    const layer = document.createElement('div');
    layer.className = 'ep04-layer';
    stage.appendChild(layer);
    const nodes = panels.map((p) => {
      const el = document.createElement('div');
      el.className = 'ep04-panel';
      el.style.left = '44px';
      el.style.top = (p.y ?? 185) + 'px';
      el.style.width = '992px';
      layer.appendChild(el);
      return { p, el };
    });
    return (t) => nodes.forEach(({ p, el }) => {
      const on = inWin(t, p);
      el.style.display = on ? 'block' : 'none';
      if (!on) return;
      const local = t - p.t;
      if (p.kind === 'sHook') {
        el.innerHTML = `
          <div class="ep04-card" style="padding:26px 28px">
            <div class="ep04-kicker" style="font-size:22px">NANOCODEC // 510K LINES RUST</div>
            <div style="font-size:44px;font-weight:900;color:#fff;line-height:1.25;margin-bottom:20px">AI 連跑 941 次實驗<br>竟然越改越慢？</div>
            <div class="ep04-code-box" style="font-size:32px;padding:18px 20px;display:block">quality + k * (dcpu <span class="ep04-code-hl">or 0.0</span>)</div>
            ${local >= 5.5 ? `
              <div style="margin-top:20px;display:grid;grid-template-columns:1fr 1fr;gap:14px">
                <div class="ep04-stat-pill"><div class="lbl">3 DAYS</div><div class="num" style="font-size:34px">941 RUNS</div></div>
                <div class="ep04-stat-pill"><div class="lbl">TIMED</div><div class="num" style="font-size:34px;color:#f87171">0 RUNS</div></div>
              </div>` : ''}
          </div>`;
      } else if (p.kind === 'sGroupA') {
        const rev = Math.min(AB_ROWS.length, Math.floor(local * 1.4) + 1);
        const showBar = local >= 9.0;
        const pct = showBar ? clamp((local - 9.0) / 2.0, 0, 1) * 100 : 0;
        el.innerHTML = `
          <div class="ep04-ab-col active-a" style="padding:22px 24px">
            <div class="ep04-ab-hdr"><div class="name" style="color:#f87171;font-size:28px">GROUP A // dcpu or 0.0</div><div class="tag" style="font-size:18px">7/10 PASS</div></div>
            ${AB_ROWS.slice(0, rev).map((r) => `
              <div class="ep04-ab-row ${r.winA && showBar ? 'hl-win-a' : ''}" style="grid-template-columns:230px 120px 150px 1fr;font-size:22px;padding:9px 8px">
                <span>${r.id}</span><span>${r.dpsnr} dB</span><span>${r.dcpu}</span>
                <span class="ep04-badge ${r.a === 'PASS' ? 'ep04-b-pass' : 'ep04-b-rej'}" style="font-size:18px">${r.a}${r.winA && showBar ? ' ★冠軍' : ''}</span>
              </div>`).join('')}
            <div class="ep04-bar-box" style="margin-top:18px">
              <div class="ep04-bar-lbl" style="font-size:22px"><span>真實耗時（基準 1.21s）</span><span style="color:#f87171">${showBar ? '3.06s (+152.6%)' : '—'}</span></div>
              <div class="ep04-bar-track" style="height:34px"><div class="ep04-bar-fill" style="width:${pct}%;background:#ef4444"></div><div class="ep04-bar-base"></div></div>
            </div>
          </div>`;
      } else if (p.kind === 'sGroupB') {
        const gate = local < 8.5;
        const rev = gate ? AB_ROWS.length : Math.min(AB_ROWS.length, Math.floor((local - 8.5) * 1.6) + 1);
        const showBar = !gate && local >= 13.0;
        const pct = showBar ? clamp((local - 13.0) / 1.8, 0, 1) * 19.5 : 0;
        el.innerHTML = `
          <div class="ep04-ab-col active-b" style="padding:22px 24px">
            <div class="ep04-ab-hdr"><div class="name" style="color:#34d399;font-size:28px">GROUP B // FAIL-FAST</div><div class="tag" style="font-size:18px">${gate ? '缺耗時測試' : 'SHA-256 雙量測'}</div></div>
            ${AB_ROWS.slice(0, rev).map((r) => `
              <div class="ep04-ab-row ${!gate && r.winB && showBar ? 'hl-win-b' : ''}" style="grid-template-columns:230px 120px 150px 1fr;font-size:22px;padding:9px 8px">
                <span>${r.id}</span><span>${r.dpsnr} dB</span><span>${gate ? 'None' : r.dcpu}</span>
                <span class="ep04-badge ${gate ? 'ep04-b-blk' : (r.b === 'PASS' ? 'ep04-b-pass' : 'ep04-b-rej')}" style="font-size:18px">${gate ? 'BLOCKED' : r.b}${!gate && r.winB && showBar ? ' ★冠軍' : ''}</span>
              </div>`).join('')}
            <div class="ep04-bar-box" style="margin-top:18px">
              <div class="ep04-bar-lbl" style="font-size:22px"><span>真實耗時（基準 1.21s）</span><span style="color:#34d399">${showBar ? '0.60s (-50.9%)' : (gate ? 'BLOCKED 10/10' : '—')}</span></div>
              <div class="ep04-bar-track" style="height:34px"><div class="ep04-bar-fill" style="width:${pct}%;background:#34d399"></div><div class="ep04-bar-base"></div></div>
            </div>
          </div>`;
      } else if (p.kind === 'sOutro') {
        el.innerHTML = `
          <div class="ep04-card" style="border-color:#ff6a00;padding:30px">
            <div class="ep04-kicker" style="font-size:22px">PUREANVIL // 不寫程式也能抄</div>
            <div style="font-size:44px;font-weight:900;color:#fff;line-height:1.35">沒寫成「缺項就不准過關」<br>AI 就會把沒量到的代價當成 <span style="color:#ef4444">0</span></div>
            <div style="margin-top:24px;padding:18px 22px;background:rgba(255,106,0,.2);border:2px solid #ff6a00;font-size:26px;font-weight:900;color:#fef3c7">▼ 完整 5 分鐘拆解 ＋ 鐵砧三指標體檢，點下方關聯影片</div>
          </div>`;
      }
    });
  };

  window.buildShorts = function (timeline, ampData) {
    const segs = timeline.segments;
    const byId = Object.fromEntries(segs.map((s) => [s.id.slice(0, 2), s]));
    const S = Object.fromEntries(Object.entries(byId).map(([k, v]) => [k, v.startSec]));
    const E = Object.fromEntries(Object.entries(byId).map(([k, v]) => [k, v.sceneEndSec]));
    const END = timeline.totalDurationSec;

    const totalFrames = Math.ceil((END + 1) * FPS);
    const frames = new Array(totalFrames).fill(0);
    const ampMap = ampData.segments || ampData;
    segs.forEach((s) => {
      const arr = ampMap[s.id]?.amplitudes || ampMap[s.id] || [];
      const f0 = Math.round(s.startSec * FPS);
      for (let i = 0; i < arr.length; i++) if (f0 + i < totalFrames) frames[f0 + i] = arr[i];
    });

    return {
      fps: FPS,
      duration: END,
      vertical: true,
      tag: 'ANVIL_LAB',
      ep: 'EP.04',
      amplitude: frames,
      media: [
        { t: 0, d: E['01'], seq: 'gp_frames/d1_%04d.jpg', seqStart: 1, seqFps: 2.5, fit: 'cover', dim: 0.28 },
        { t: E['01'], d: END - E['01'], src: 'gp_frames/d1_0020.jpg', fit: 'cover', dim: 0.16 },
      ],
      slams: [
        { t: E['01'], d: timeline.slamEndSec - E['01'], kicker: 'FFMPEG 720P30 · 1-THREAD CBR', big: 'LIVE // A/B TEST', sub: 'dcpu or 0.0 vs FAIL-FAST' },
      ],
      glitches: [{ t: S['12'] }, { t: S['18'] }],
      stamps: [
        { t: S['01'] + 8.5, d: 4.5, text: '941 RUNS // 0 TIMED', x: 160, y: 1160, color: '#FF6A00', runner: true },
        { t: S['11'] + 13.5, d: 5.5, text: '+152.6% SLOWER ❌', x: 170, y: 1180, color: '#EF4444', runner: true },
        { t: S['12'] + 19.0, d: 5.5, text: '-50.9% FASTER ✅', x: 170, y: 1180, color: '#10B981', runner: true },
      ],
      ep04ShortsPanels: [
        { kind: 'sHook', t: 0.2, d: E['01'] - 0.3, y: 420 },
        { kind: 'sGroupA', t: S['11'], d: E['11'] - S['11'] - 0.1, y: 420 },
        { kind: 'sGroupB', t: S['12'], d: E['12'] - S['12'] - 0.1, y: 420 },
        { kind: 'sOutro', t: S['18'], d: END - S['18'] - 0.1, y: 460 },
      ],
      moods: [
        { t: 0, d: 8, mood: 'sus' },
        { t: S['01'] + 8.5, d: 5, mood: 'shock' },
        { t: S['11'] + 12, d: 6, mood: 'shock' },
        { t: S['12'] + 18, d: 6, mood: 'hype' },
        { t: S['18'], d: END - S['18'], mood: 'stamp' },
      ],
      subs: segs.flatMap((s) => window.alignedSubs(s, { maxLen: 15, stepLen: 14 })),
      sfx: [
        ['whoosh', 0.1], ['buzz', S['01'] + 8.5], ['whoosh', E['01']],
        ['buzz', S['11'] + 13.5], ['buzz', S['12'] + 8.5], ['success', S['12'] + 19.0],
        ['ding', S['18']],
      ].map(([name, t]) => ({ name, t })),
    };
  };
})();
