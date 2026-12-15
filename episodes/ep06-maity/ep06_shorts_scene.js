/* EP.06 Maity — 9:16 Shorts scene (1080x1920, safe zone top:175..1350, subs bottom:360) */
(function () {
  const FPS = 30;
  const R = (window.CRT_COMPONENTS = window.CRT_COMPONENTS || {});

  R.ep06ShortsPanels = ({ stage, scene, inWin }) => {
    const panels = scene.ep06ShortsPanels || [];
    if (!panels.length) return null;
    const layer = document.createElement('div');
    layer.className = 'ep06-layer';
    stage.appendChild(layer);
    const scrim = document.createElement('div');
    scrim.className = 'ep06-scrim';
    layer.appendChild(scrim);
    const nodes = panels.map((p) => {
      const el = document.createElement('div');
      el.className = 'ep06-panel';
      el.style.left = '44px';
      el.style.top = (p.y ?? 185) + 'px';
      el.style.width = '992px';
      layer.appendChild(el);
      return { p, el };
    });

    return (t) => {
      let anyOn = false;
      nodes.forEach(({ p, el }) => {
        const on = inWin(t, p);
        if (on) anyOn = true;
        el.style.display = on ? 'block' : 'none';
        if (!on) return;
      const local = t - p.t;

      if (p.kind === 'sHook') {
        el.innerHTML = `
          <div class="ep06-card" style="padding:28px 30px">
            <div class="ep06-kicker" style="font-size:22px">MAITY // 24/7 AI SOFTWARE FACTORY</div>
            <div style="font-size:48px;font-weight:900;color:#fff;line-height:1.25;margin-bottom:20px">AI 自寫 60 萬行程式<br>0 回滾？最狠的是這招</div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
              <div class="ep06-stat hot"><div class="lbl">LIVE BOARD</div><div class="num" style="font-size:34px">24 AGENTS</div></div>
              <div class="ep06-stat cyan"><div class="lbl">KEY RULE</div><div class="num" style="font-size:34px;color:#38bdf8">跨廠商互審</div></div>
            </div>
          </div>`;
      } else if (p.kind === 'sAB') {
        const showB = local >= 6.8;
        const showSum = local >= 13.0;
        el.innerHTML = `
          <div style="display:flex;flex-direction:column;gap:16px">
            <div class="ep06-ab-col a" style="padding:20px 24px">
              <div class="ep06-ab-hdr"><div class="name" style="color:#38bdf8;font-size:26px">GROUP A // Gemini 4 Neon 自審</div><div class="meta" style="font-size:18px">20.6s · 3 洞</div></div>
              <div style="font-size:22px;color:#e2e8f0;line-height:1.5">
                • 併發與交易漏洞<br>
                • 信任前端金額 / userId<br>
                • <span style="color:#38bdf8;font-weight:900">NaN / Infinity 數值繞過（獨家抓到）</span>
              </div>
            </div>
            <div class="ep06-ab-col b" style="padding:20px 24px;opacity:${showB ? 1 : 0.25}">
              <div class="ep06-ab-hdr"><div class="name" style="color:#34d399;font-size:26px">GROUP B // Claude Opus 跨審</div><div class="meta" style="background:#065f46;color:#ecfdf5;font-size:18px">6.8s · 6 洞</div></div>
              <div style="font-size:22px;color:#e2e8f0;line-height:1.5">
                • 競態超用 / 缺交易 / IDOR / 金額竄改<br>
                • <span style="color:#ffd000;font-weight:900">多抓 #1：無每人限領＆冪等鍵（重複兌換）</span><br>
                • <span style="color:#ff6a00;font-weight:900">多抓 #2：404/410/409 暴力枚舉券碼</span>
              </div>
            </div>
            ${showSum ? `
              <div style="padding:18px 22px;background:rgba(16,185,129,.22);border:2px solid #10b981;font-size:26px;font-weight:900;color:#ecfdf5;text-align:center">
                兩家互補盲區 ➔ 直接湊齊 7 個不重複地雷 ✅
              </div>` : ''}
          </div>`;
      } else if (p.kind === 'sOutro') {
        el.innerHTML = `
          <div class="ep06-card" style="border-color:#ff6a00;padding:30px">
            <div class="ep06-kicker" style="font-size:22px">PUREANVIL // 不寫扣也能抄</div>
            <div style="font-size:44px;font-weight:900;color:#fff;line-height:1.35">寫扣・寫企劃都一樣：<br><span style="color:#ffd000">A 模型初稿 ➔ B 模型挑錯</span></div>
            <div style="margin-top:24px;padding:18px 22px;background:rgba(255,106,0,.22);border:2px solid #ff6a00;font-size:26px;font-weight:900;color:#fef3c7">▼ 完整 5 分鐘 Maity 驗貨 ＋ 鐵砧三指標體檢，點下方關聯影片</div>
          </div>`;
      }
      });
      scrim.style.display = anyOn ? 'block' : 'none';
    };
  };

  window.buildShorts = function (timeline, ampData) {
    const segs = timeline.segments;
    const byId = Object.fromEntries(segs.map((s) => [s.id.split('_')[0], s]));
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
      ep: 'EP.06',
      slime: true,
      amplitude: frames,
      media: [
        { t: 0, d: E['09'], src: 'media_drop/maity_live.png', fit: 'cover', dim: 0.25 },
        { t: E['09'], d: END - E['09'], src: 'media_drop/maity_github.png', fit: 'cover', dim: 0.14 },
      ],
      glitches: [{ t: S['10'] }, { t: S['11'] }],
      ep06ShortsPanels: [
        { kind: 'sHook', t: 0.2, d: E['09'] - 0.3, y: 450 },
        { kind: 'sAB', t: S['10'], d: E['10'] - S['10'] - 0.1, y: 430 },
        { kind: 'sOutro', t: S['11'], d: END - S['11'], y: 470 },
      ],
      moods: [
        { t: 0, d: 5, mood: 'glasses_glint' },
        { t: S['10'], d: 6, mood: 'sip_coffee' },
        { t: S['10'] + 7.0, d: 6, mood: 'alert_red' },
        { t: S['11'], d: 6, mood: 'thumbs_up' },
      ],
      subs: segs.flatMap((s) => window.alignedSubs(s, { maxChars: 13 })),
      sfx: [
        { name: 'whoosh', t: 0.1 },
        { name: 'whoosh', t: S['10'] },
        { name: 'buzz', t: S['10'] + 6.8 },
        { name: 'success', t: S['10'] + 13.0 },
        { name: 'whoosh', t: S['11'] },
        { name: 'ding', t: END - 1.5 },
      ],
    };
  };
})();
