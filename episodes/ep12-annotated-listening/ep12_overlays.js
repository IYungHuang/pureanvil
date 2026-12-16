// EP.12 Annotated Listening custom 2.1 CRT overlay panels
(function (g) {
  const R = (g.CRT_COMPONENTS = g.CRT_COMPONENTS || {});

  R.ep12Panels = ({ stage, scene }) => {
    const list = scene.ep12Panels || [];
    if (!list.length) return null;
    const layer = document.createElement('div');
    layer.className = 'ep12-layer';
    const scrim = document.createElement('div');
    scrim.className = 'ep12-scrim';
    layer.appendChild(scrim);

    const els = list.map((p) => {
      const el = document.createElement('div');
      el.className = 'ep12-panel';
      if (p.left != null) el.style.left = p.left + 'px';
      if (p.top != null) el.style.top = p.top + 'px';
      if (p.width != null) el.style.width = p.width + 'px';
      if (p.height != null) el.style.height = p.height + 'px';
      layer.appendChild(el);
      return { p, el, lastKey: '' };
    });
    stage.appendChild(layer);

    return (t) => {
      let needScrim = false;
      for (const item of els) {
        const { p, el } = item;
        const on = t >= p.t && t < p.t + p.d;
        el.style.display = on ? 'block' : 'none';
        if (!on) continue;
        if (!p.noScrim) needScrim = true;
        const local = t - p.t;

        if (p.kind === 'heroCard') {
          if (item.lastKey === 'hero') continue;
          item.lastKey = 'hero';
          el.innerHTML = `
            <div class="ep12-card">
              <div class="ep12-kicker">CLAUDE OPUS 5.5 + DEEPSEEK + T3 CODE // 28 COMMITS OPEN SOURCE</div>
              <div class="ep12-h1">《Annotated Listening》— 總譜同步交響樂即時亮燈導聆</div>
              <div class="ep12-grid-3">
                <div class="ep12-stat amber"><div class="lbl">即時座位亮燈</div><div class="num">21 Cues / 6 章</div><div class="sub">主旋律亮金燈・伴奏亮暖藍</div></div>
                <div class="ep12-stat cyan"><div class="lbl">編譯安檢門</div><div class="num">90 行 build.py</div><div class="sub">攔截 AI 亂編樂器與時間軸幻覺</div></div>
                <div class="ep12-stat green"><div class="lbl">純靜態架構</div><div class="num">$0 零框架</div><div class="sub">免登入開源・離線 Demo 時鐘</div></div>
              </div>
            </div>`;
        } else if (p.kind === 'heroCardSh') {
          if (item.lastKey === 'heroSh') continue;
          item.lastKey = 'heroSh';
          el.innerHTML = `
            <div class="ep12-card" style="padding:34px 36px">
              <div class="ep12-kicker" style="font-size:22px">CLAUDE OPUS 5.5 ＋ DEEPSEEK // 28 COMMITS 開源</div>
              <div style="font-size:52px;font-weight:900;line-height:1.22;color:#fff;margin-bottom:22px">
                《Annotated Listening》<br><span style="color:#f2b544">交響樂即時亮燈導聆</span>
              </div>
              <div class="ep12-grid-3" style="gap:14px">
                <div class="ep12-stat amber"><div class="lbl" style="font-size:19px">即時座位亮燈</div><div class="num" style="font-size:30px">21 Cues</div><div class="sub" style="font-size:18px">6 章節</div></div>
                <div class="ep12-stat cyan"><div class="lbl" style="font-size:19px">編譯安檢門</div><div class="num" style="font-size:30px">90 行</div><div class="sub" style="font-size:18px">build.py</div></div>
                <div class="ep12-stat green"><div class="lbl" style="font-size:19px">純靜態架構</div><div class="num" style="font-size:30px">$0</div><div class="sub" style="font-size:18px">零框架</div></div>
              </div>
            </div>`;
        } else if (p.kind === 'guardrail') {
          const s1 = local >= 2.5, s2 = local >= 15.0, s3 = local >= 28.0;
          const key = `${s1}${s2}${s3}`;
          if (item.lastKey === key) continue;
          item.lastKey = key;
          el.innerHTML = `
            <div class="ep12-card">
              <div class="ep12-kicker">STRONG ACCEPT #1 // 90 行 build.py 確定性編譯安檢門</div>
              <div class="ep12-h1">不靠祈禱式提示詞：把總譜紅線寫死成舞台總監安檢門</div>
              <div class="ep12-grid-3">
                <div class="ep12-step ${s1 ? 'on' : ''}"><div class="t">1. 自動抽 HTML 白名單</div><div class="d">用 Regex 直接抓 index.html 裡的 14 個 data-seat，AI 拼錯一個座位名直接報錯拒收。</div></div>
                <div class="ep12-step ${s2 ? 'on' : ''}"><div class="t">2. 鎖死樂理休止紅線</div><div class="d">N2（360.9s）後大提琴與低音提琴 tacet al fine，只要 AI 敢寫回台上立刻紅燈攔截！</div></div>
                <div class="ep12-step ${s3 ? 'on' : ''}"><div class="t">3. 時間軸嚴絲合縫</div><div class="d">強制檢查 end &gt; start 與 6 個章節無縫銜接，有半秒重疊或漏秒就不准編譯出刊。</div></div>
              </div>
              <div class="ep12-pill">🛡️ 生活類比：劇本寫再感人，只要把領便當退場的演員又寫回台上，安檢門直接擋人！</div>
            </div>`;
        } else if (p.kind === 'sync') {
          const s1 = local >= 2.5, s2 = local >= 18.0;
          const key = `${s1}${s2}`;
          if (item.lastKey === key) continue;
          item.lastKey = key;
          el.innerHTML = `
            <div class="ep12-card">
              <div class="ep12-kicker">STRONG ACCEPT #2 // ffmpeg 翻頁定錨 ＋ CSS Subgrid 零跳動排版</div>
              <div class="ep12-h1">不讓 AI 硬猜幾分幾秒：用排練記號做語意導航</div>
              <div class="ep12-grid-2">
                <div class="ep12-step ${s1 ? 'on' : ''}">
                  <div class="t">📍 32 次翻頁 ➔ 語意記號 A–P</div>
                  <div class="d">ffmpeg 偵測總譜翻頁內插座標表 score-map.json；文稿只寫「從 H 到 I」，換指揮家重跑座標全篇自動對齊！</div>
                </div>
                <div class="ep12-step ${s2 ? 'on' : ''}">
                  <div class="t">📐 合規字幕帶 ＋ 零版面跳動</div>
                  <div class="d">遵守 YouTube 禁遮蓋規範把字幕停在影片下方，再用 CSS Subgrid 預量最高字幕鎖死高度，不坐海盜船。</div>
                </div>
              </div>
              <div class="ep12-pill">🧭 就像導航寫「下個紅綠燈左轉」，而不是寫死「三分鐘後左轉」</div>
            </div>`;
        } else if (p.kind === 'critique') {
          const c1 = local >= 3.0, c2 = local >= 16.0, c3 = local >= 29.0;
          const key = `${c1}${c2}${c3}`;
          if (item.lastKey === key) continue;
          item.lastKey = key;
          el.innerHTML = `
            <div class="ep12-card" style="border-color:#ef4444">
              <div class="ep12-kicker" style="color:#f87171">REALITY CHECK // 實話批評：3 個很現實的代價</div>
              <div class="ep12-grid-3">
                <div class="ep12-step ${c1 ? 'on' : ''}" style="${c1 ? 'border-color:#ef4444;background:rgba(239,68,68,0.12)' : ''}">
                  <div class="t">1. 自由速度慢半拍</div>
                  <div class="d">翻頁內插假設同頁等速（±2s），遇尾聲 53 秒停同頁且自由放慢時落點較鬆。</div>
                </div>
                <div class="ep12-step ${c2 ? 'on' : ''}" style="${c2 ? 'border-color:#facc15;background:rgba(250,204,21,0.12)' : ''}">
                  <div class="t">2. 換曲仍是半手工</div>
                  <div class="d">擴充下一首《天方夜譚》仍須找總譜影片、對排練記號並重寫該曲專屬紅線。</div>
                </div>
                <div class="ep12-step ${c3 ? 'on' : ''}" style="${c3 ? 'border-color:#ef4444;background:rgba(239,68,68,0.12)' : ''}">
                  <div class="t">3. 座位合併＋外部依賴</div>
                  <div class="d">英國管併入 Oboes、大鑼併入 Timpani；原 YouTube 影片若下架只能退回無聲時鐘。</div>
                </div>
              </div>
            </div>`;
        } else if (p.kind === 'anvilAudit') {
          const r1 = local >= 2.0, r2 = local >= 14.0, r3 = local >= 24.0;
          const key = `${r1}${r2}${r3}`;
          if (item.lastKey === key) continue;
          item.lastKey = key;
          el.innerHTML = `
            <div class="ep12-card">
              <div class="ep12-kicker">PUREANVIL 3-METRIC AUDIT // 鐵砧三指標紅黃綠燈體檢</div>
              <div class="ep12-audit-row green ${r1 ? 'on' : ''}">
                <div class="ep12-audit-badge" style="color:#34d399">🟢 可複用</div>
                <div class="ep12-audit-title">重現度</div>
                <div class="ep12-audit-desc">28 個 commit 完整開源、純靜態零框架，單行指令重編，離線雙擊也有 Demo 時鐘兜底</div>
              </div>
              <div class="ep12-audit-row green ${r2 ? 'on' : ''}">
                <div class="ep12-audit-badge" style="color:#34d399">🟢 可複用</div>
                <div class="ep12-audit-title">可控度</div>
                <div class="ep12-audit-desc">時間座標、導聆文稿與編譯驗證徹底拆開，改台詞或微調偏移絕不弄壞前端座位圖</div>
              </div>
              <div class="ep12-audit-row yellow ${r3 ? 'on' : ''}">
                <div class="ep12-audit-badge" style="color:#facc15">🟡 半可控</div>
                <div class="ep12-audit-title">長久度</div>
                <div class="ep12-audit-desc">語意錨點＋確定性護欄跨模型通用；唯外部綁死單一 YouTube 影片且換曲仍須人工建譜表</div>
              </div>
            </div>`;
        } else if (p.kind === 'abGroupA') {
          if (item.lastKey === 'abA') continue;
          item.lastKey = 'abA';
          el.innerHTML = `
            <div class="ep12-card" style="border-color:#ef4444">
              <div class="ep12-kicker" style="color:#f87171">CLAUDE CODE A/B TEST // GROUP A：一句話盲抽（無護欄實測）</div>
              <div class="ep12-shot-wrap">
                <div class="ep12-shot-frame">
                  <img src="ab/screenshot_a.png"/>
                  <div class="ep12-shot-badge">❌ 7 個紅燈錯誤：幽靈大提琴還在拉！</div>
                </div>
                <div class="ep12-stat red" style="display:flex;flex-direction:column;justify-content:center;gap:12px">
                  <div class="lbl" style="color:#fca5a5">本機 Claude Code 實測抓包</div>
                  <div style="font-size:21px;font-weight:900;color:#fff">• 驗證結果：7 個錯誤 ❌</div>
                  <div style="font-size:18px;color:#fecaca">• 高潮猜慢 35.5s・章節漂移 61.6s</div>
                  <div style="font-size:18px;color:#fecaca">• 360.9s 後 6 次召喚幽靈低音弦樂</div>
                  <div style="font-size:18px;color:#fde047;margin-top:4px">• 自造不存在座位 "tuba" 導致啞火</div>
                </div>
              </div>
            </div>`;
        } else if (p.kind === 'abGroupB') {
          if (item.lastKey === 'abB') continue;
          item.lastKey = 'abB';
          el.innerHTML = `
            <div class="ep12-card" style="border-color:#10b981">
              <div class="ep12-kicker" style="color:#34d399">CLAUDE CODE A/B TEST // GROUP B：90 行安檢門＋語意記號</div>
              <div class="ep12-shot-wrap">
                <div class="ep12-shot-frame good">
                  <img src="ab/screenshot_b.png"/>
                  <div class="ep12-shot-badge good">✅ 0 錯誤綠燈過關・360.9s 準時熄燈！</div>
                </div>
                <div class="ep12-stat green" style="display:flex;flex-direction:column;justify-content:center;gap:12px">
                  <div class="lbl" style="color:#6ee7b7">同顆模型套三招（build_check.py）</div>
                  <div style="font-size:21px;font-weight:900;color:#fff">• 驗證結果：0 個錯誤 ✅</div>
                  <div style="font-size:18px;color:#a7f3d0">• 6 段時間軸誤差 0.0s 嚴絲合縫</div>
                  <div style="font-size:18px;color:#a7f3d0">• 0 次幽靈大提琴（準時 TACET）</div>
                  <div style="font-size:18px;color:#fde047;margin-top:4px">• 英國管／大鑼 100% 命中白名單</div>
                </div>
              </div>
            </div>`;
        } else if (p.kind === 'takeaways') {
          const t1 = local >= 4.0, t2 = local >= 12.0, t3 = local >= 20.0, box = local >= 26.0;
          const key = `${t1}${t2}${t3}${box}`;
          if (item.lastKey === key) continue;
          item.lastKey = key;
          el.innerHTML = `
            <div class="ep12-card">
              <div class="ep12-kicker">TAKEAWAYS // 不寫扣也能抄：防抽卡 3 步安檢公式</div>
              <div class="ep12-grid-2">
                <div>
                  <div class="ep12-step ${t1 ? 'on' : ''}" style="margin-bottom:10px"><div class="t">1. 先鎖參考範例與名詞表</div><div class="d">給定固定欄位與合法清單，不准 AI 自己造詞瞎編。</div></div>
                  <div class="ep12-step ${t2 ? 'on' : ''}" style="margin-bottom:10px"><div class="t">2. 寫死白紙黑字禁止紅線</div><div class="d">把絕對不能犯的規則明文列出，不靠口頭祈禱。</div></div>
                  <div class="ep12-step ${t3 ? 'on' : ''}"><div class="t">3. 加一道分步驗收檢查</div><div class="d">交件前用腳本或檢查表逐條核對，過關才准上線。</div></div>
                </div>
                <div class="ep12-stat amber" style="opacity:${box ? 1 : 0.25};display:flex;flex-direction:column;justify-content:center">
                  <div class="lbl" style="color:#f2b544;font-size:19px">📋 ChatGPT / Claude / Gemini 通用</div>
                  <div style="font-size:24px;font-weight:900;color:#fff;margin-top:14px;line-height:1.65">
                    ① 鎖名詞表・禁自造詞<br>
                    ② 寫禁止線・鎖邊界<br>
                    ③ 逐條驗收・才交件
                  </div>
                  <div style="margin-top:14px;color:#34d399;font-size:20px;font-weight:900">🛡️ 同顆 AI，幻覺直接歸零！</div>
                </div>
              </div>
            </div>`;
        } else if (p.kind === 'shortsAB') {
          if (item.lastKey === 'shAB') continue;
          item.lastKey = 'shAB';
          el.innerHTML = `
            <div class="ep12-sh-split">
              <div class="ep12-sh-box bad">
                <img src="ab/screenshot_a.png"/>
                <div class="ep12-sh-tag" style="color:#f87171">GROUP A｜盲抽 7 錯：幽靈大提琴＋漂移 61s ❌</div>
              </div>
              <div class="ep12-sh-box good">
                <img src="ab/screenshot_b.png"/>
                <div class="ep12-sh-tag" style="color:#34d399">GROUP B｜90 行安檢門：0 錯誤準時熄燈 ✅</div>
              </div>
            </div>`;
        }
      }
      scrim.style.display = needScrim ? 'block' : 'none';
    };
  };
})(window);
