/* EP.08 Wrapped for Claude Code — 9:16 Shorts (2.1 CRT + Shallow DOF + Chunky 8-bit Actors) */
(function () {
  const FPS = 30;
  const R = (window.CRT_COMPONENTS = window.CRT_COMPONENTS || {});

  R.ep08ShortsPanels = ({ stage, scene, inWin }) => {
    const panels = scene.ep08ShortsPanels || [];
    if (!panels.length) return null;
    const layer = document.createElement('div');
    layer.className = 'ep08-layer';
    stage.appendChild(layer);
    const scrim = document.createElement('div');
    scrim.className = 'ep08-scrim';
    layer.appendChild(scrim);
    const nodes = panels.map((p) => {
      const el = document.createElement('div');
      el.className = 'ep08-panel';
      el.style.left = '44px';
      el.style.top = (p.y ?? 430) + 'px';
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
            <div class="ep08-card" style="padding:28px 30px">
              <div class="ep08-kicker" style="font-size:22px">WRAPPED FOR CLAUDE CODE</div>
              <div style="font-size:48px;font-weight:900;color:#fff;line-height:1.25;margin-bottom:18px">掃你整個本機對話紀錄<br>真的不會偷傳伺服器？</div>
              <div class="ep08-cmd" style="font-size:28px;padding:12px 18px;margin-bottom:0">$ npx wrapped-for-claude</div>
            </div>`;
        } else if (p.kind === 'sAB') {
          const showB = local >= 6.5;
          el.innerHTML = `
            <div style="display:flex;flex-direction:column;gap:16px">
              <div class="ep08-term bad" style="padding:20px 24px">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
                  <span style="color:#f87171;font-weight:900;font-size:26px">GROUP A // ?cc= 問號參數</span>
                  <span style="background:#7f1d1d;color:#fecaca;padding:4px 12px;font-weight:900;font-size:18px">216 bytes 全外洩 ❌</span>
                </div>
                <div style="font-size:20px;color:#e2e8f0">GET /wrapped?cc=eyJ5ZWFyIjoyMDI2...<br>直接寫進後端日誌與第三方分析！</div>
              </div>
              <div class="ep08-term good" style="padding:20px 24px;opacity:${showB ? 1 : 0.25}">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
                  <span style="color:#34d399;font-weight:900;font-size:26px">GROUP B // #cc= 井字號</span>
                  <span style="background:#065f46;color:#ecfdf5;padding:4px 12px;font-weight:900;font-size:18px">0 bytes 外洩 ✅</span>
                </div>
                <div style="font-size:20px;color:#e2e8f0">伺服器只收到 GET /wrapped（8 bytes）<br>瀏覽器照樣讀回 216 bytes 畫完整卡片！</div>
              </div>
            </div>`;
        } else if (p.kind === 'sOutro') {
          el.innerHTML = `
            <div class="ep08-card" style="border-color:#ff6a00;padding:30px">
              <div class="ep08-kicker" style="font-size:22px">⚠️ 30 天清檔陷阱提醒</div>
              <div style="font-size:42px;font-weight:900;color:#fff;line-height:1.35">Claude Code 預設 <span style="color:#f87171">30 天</span><br>自動刪掉詳細對話日誌！</div>
              <div style="margin-top:22px;padding:18px 22px;background:rgba(255,106,0,.22);border:2px solid #ff6a00;font-size:26px;font-weight:900;color:#fef3c7">▼ 完整 5 分鐘隱私實測 ＋ 365 天設定教學，點下方關聯影片</div>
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
      ep: 'EP.08',
      amplitude: frames,
      media: [
        { t: 0, d: E['10'], src: 'media_drop/wrapped_demo.png', fit: 'cover' },
        { t: E['10'], d: END - E['10'], src: 'media_drop/wrapped_github.png', fit: 'cover' },
      ],
      glitches: [{ t: S['11'] }, { t: S['12'] }],
      ep08ShortsPanels: [
        { kind: 'sHook', t: 0.2, d: E['10'] - 0.3, y: 450 },
        { kind: 'sAB', t: S['11'], d: E['11'] - S['11'] - 0.1, y: 430 },
        { kind: 'sOutro', t: S['12'], d: END - S['12'], y: 460 },
      ],
      actors: [
        { t: 0.3, d: E['10'] - 0.4, action: 'inspect', fromX: -60, toX: 165, moveDur: 1.6, y: 455, size: 120 },
        { t: S['11'] + 0.3, d: 6.2, action: 'sit_coffee', x: 140, y: 440, size: 112, fps: 5 },
        { t: S['11'] + 6.5, d: E['11'] - (S['11'] + 6.5) - 0.1, action: 'cheer', x: 150, y: 1260, size: 132, fps: 9 },
        { t: S['11'] + 6.5, d: E['11'] - (S['11'] + 6.5) - 0.1, action: 'slime_celebrate', x: 265, y: 1265, size: 92, fps: 9 },
        { t: S['12'] + 0.2, d: 3.5, action: 'panic', fromX: 960, toX: -90, flipX: true, y: 1260, size: 130, fps: 10 },
      ],
      moods: [
        { t: 0, d: 5, mood: 'glasses_glint' },
        { t: S['11'], d: 6.5, mood: 'sip_coffee' },
        { t: S['11'] + 6.5, d: 7, mood: 'laugh' },
        { t: S['12'], d: 7, mood: 'alert_red' },
      ],
      subs: segs.flatMap((s) => window.alignedSubs(s, { maxChars: 13 })),
      sfx: [
        { name: 'whoosh', t: 0.1 },
        { name: 'whoosh', t: S['11'] },
        { name: 'buzz', t: S['11'] + 2.0 },
        { name: 'success', t: S['11'] + 6.5 },
        { name: 'whoosh', t: S['12'] },
        { name: 'buzz', t: S['12'] + 0.3 },
      ],
    };
  };
})();
