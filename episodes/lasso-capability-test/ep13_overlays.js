// EP.13 Lasso custom 2.1 CRT overlay panels (progressive highlights <= 7.5s)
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
          const step = local < 6 ? 1 : local < 13 ? 2 : 3;
          const key = 'hero_' + step;
          if (item.lastKey === key) continue;
          item.lastKey = key;
          el.innerHTML =
            '<div class="ep12-card">' +
              '<div class="ep12-kicker">CLAUDE + D3.JS + TOPOJSON // SHOW HN #50904236</div>' +
              '<div class="ep12-h1">《Lasso》— 732KB 單頁地球儀穩塞 194 道全球地理題</div>' +
              '<div class="ep12-grid-3">' +
                '<div class="ep12-stat amber" style="' + (step>=1?'box-shadow:0 0 0 2px #f2b544':'opacity:.45') + '"><div class="lbl">離線預計算題庫</div><div class="num">194 題 / 69 資料源</div><div class="sub">194/194 題鎖死 best 與中心經緯度</div></div>' +
                '<div class="ep12-stat cyan" style="' + (step>=2?'box-shadow:0 0 0 2px #38bdf8':'opacity:.45') + '"><div class="lbl">單頁純靜態前端</div><div class="num">732 KB HTML</div><div class="sub">自託管 D3 + TopoJSON・零 Cookie</div></div>' +
                '<div class="ep12-stat green" style="' + (step>=3?'box-shadow:0 0 0 2px #34d399':'opacity:.45') + '"><div class="lbl">獨立球面數學覆核</div><div class="num">64 / 958 精準命中</div><div class="sub">Smithsonian 火山題 Haversine 0 誤差</div></div>' +
              '</div>' +
            '</div>';
        } else if (p.kind === 'heroCardSh') {
          const step = local < 4.5 ? 1 : local < 9 ? 2 : 3;
          const key = 'heroSh_' + step;
          if (item.lastKey === key) continue;
          item.lastKey = key;
          el.innerHTML =
            '<div class="ep12-card" style="padding:34px 36px">' +
              '<div class="ep12-kicker" style="font-size:22px">CLAUDE + D3.JS // SHOW HN 實測拆解</div>' +
              '<div style="font-size:50px;font-weight:900;line-height:1.22;color:#fff;margin-bottom:22px">' +
                '《Lasso》地球套索<br><span style="color:#f2b544">為什麼 AI 寫它不翻車？</span>' +
              '</div>' +
              '<div class="ep12-grid-3" style="gap:14px">' +
                '<div class="ep12-stat amber"><div class="lbl" style="font-size:19px">一句話盲抽</div><div class="num" style="font-size:30px;color:#f87171">偏 8,082 km</div><div class="sub" style="font-size:18px">黑畫面＋6 錯</div></div>' +
                '<div class="ep12-stat cyan"><div class="lbl" style="font-size:19px">Lasso 題庫</div><div class="num" style="font-size:30px">194 題</div><div class="sub" style="font-size:18px">732 KB 靜態</div></div>' +
                '<div class="ep12-stat green"><div class="lbl" style="font-size:19px">預計算驗證</div><div class="num" style="font-size:30px;color:#34d399">64 / 958</div><div class="sub" style="font-size:18px">0 錯誤過關</div></div>' +
              '</div>' +
            '</div>';
        } else if (p.kind === 'precompute') {
          const s1 = local >= 1.5, s2 = local >= 9.0, s3 = local >= 16.5, s4 = local >= 23.0;
          const key = '' + s1 + s2 + s3 + s4;
          if (item.lastKey === key) continue;
          item.lastKey = key;
          el.innerHTML =
            '<div class="ep12-card">' +
              '<div class="ep12-kicker">STRONG ACCEPT #1 // 公開資料集 ＋ 離線預計算標準答案</div>' +
              '<div class="ep12-h1">不讓 AI 臨場硬背座標：把 194 題最佳解全部離線算死</div>' +
              '<div class="ep12-grid-3">' +
                '<div class="ep12-step ' + (s1?'on':'') + '"><div class="t">1. 69 個真實公開資料源</div><div class="d">Smithsonian 火山、Natural Earth 1:10m、NASA 隕石、WRI 電廠、GBIF 等，完全不靠模型記憶編造。</div></div>' +
                '<div class="ep12-step ' + (s2?'on':'') + '"><div class="t">2. 194/194 題預寫最佳解</div><div class="d">首頁 749,568 bytes 內嵌每題 best 與 centre 經緯度，瀏覽器點擊秒算分數不卡頓。</div></div>' +
                '<div class="ep12-step ' + (s3?'on':'') + '"><div class="t">3. 實測 Haversine 覆核</div><div class="d">拿 p/volcanoes.json（946 筆／權重 958）自算堪察加 [54.7, 156.5] 500km 內＝剛好 64 座！</div></div>' +
              '</div>' +
              '<div class="ep12-pill" style="' + (s4?'border-color:#34d399;color:#a7f3d0':'') + '">🧭 核心心法：AI 很會寫工具，但真實世界座標與最佳解必須交給公開資料＋程式預計算！</div>' +
            '</div>';
        } else if (p.kind === 'arch') {
          const s1 = local >= 1.5, s2 = local >= 9.5, s3 = local >= 18.0, s4 = local >= 25.0;
          const key = '' + s1 + s2 + s3 + s4;
          if (item.lastKey === key) continue;
          item.lastKey = key;
          el.innerHTML =
            '<div class="ep12-card">' +
              '<div class="ep12-kicker">STRONG ACCEPT #2 // 極簡靜態架構 ＋ POPCORR 題目體檢</div>' +
              '<div class="ep12-h1">自託管 D3 地球儀按需載入，還用相關係數過濾「偽地理題」</div>' +
              '<div class="ep12-grid-3">' +
                '<div class="ep12-step ' + (s1?'on':'') + '"><div class="t">1. 零框架自託管前端</div><div class="d">僅載入 lib/d3.min.js 與 topojson.min.js，用 geoOrthographic 畫 3D 地球，無登入、零 Cookie。</div></div>' +
                '<div class="ep12-step ' + (s2?'on':'') + '"><div class="t">2. 按需拉取靜態 JSON</div><div class="d">點哪題才載入 p/&lt;id&gt;.json（16KB~118KB），整站丟 Cloudflare Pages 幾乎零流量壓力。</div></div>' +
                '<div class="ep12-step ' + (s3?'on':'') + '"><div class="t">3. 隱藏欄位 popcorr 體檢</div><div class="d">每題先算與人口密度相關係數（火山題 -0.23），主動避開「每題答案都在人多處」的 xkcd 陷阱。</div></div>' +
              '</div>' +
              '<div class="ep12-pill" style="' + (s4?'border-color:#38bdf8;color:#bae6fd':'') + '">🌍 亮點細節：連「題目好不好玩」都先用 popcorr 量化過濾，這才是工程級 AI 協作。</div>' +
            '</div>';
        } else if (p.kind === 'critique') {
          const s1 = local >= 1.5, s2 = local >= 10.0, s3 = local >= 19.0;
          const key = '' + s1 + s2 + s3;
          if (item.lastKey === key) continue;
          item.lastKey = key;
          el.innerHTML =
            '<div class="ep12-card" style="border-color:rgba(248,113,113,0.55)">' +
              '<div class="ep12-kicker" style="color:#f87171">REALITY CHECK // 實務代價：參考前要先看清的 3 件事</div>' +
              '<div class="ep12-grid-3">' +
                '<div class="ep12-step ' + (s1?'on':'') + '" style="border-color:rgba(248,113,113,0.5)"><div class="t">1. 科普卡覆蓋率 48 / 194</div><div class="d">目前僅 48 題附 Why There 科普卡與維基連結，剩餘 146 題待補，內容審查仍是瓶頸。</div></div>' +
                '<div class="ep12-step ' + (s2?'on':'') + '" style="border-color:rgba(251,191,36,0.5)"><div class="t">2. 非絕對零後端</div><div class="d">核心遊玩純靜態，但原始碼含 /api/idea（投稿）與 /api/shape（匿名分布）兩個輕量端點。</div></div>' +
                '<div class="ep12-step ' + (s3?'on':'') + '" style="border-color:rgba(248,113,113,0.5)"><div class="t">3. 離線清資料腳本未開源</div><div class="d">無公開 GitHub Repo，外部可驗證成品數字，但無法一鍵重現作者的資料清洗與預計算管線。</div></div>' +
              '</div>' +
            '</div>';
        } else if (p.kind === 'anvilAudit') {
          const s1 = local >= 1.5, s2 = local >= 9.0, s3 = local >= 16.5;
          const key = '' + s1 + s2 + s3;
          if (item.lastKey === key) continue;
          item.lastKey = key;
          el.innerHTML =
            '<div class="ep12-card">' +
              '<div class="ep12-kicker">PUREANVIL 3-METRIC AUDIT // 鐵砧三指標紅黃綠燈體檢</div>' +
              '<div style="display:flex;flex-direction:column;gap:14px;margin-top:12px">' +
                '<div class="ep12-step ' + (s1?'on':'') + '" style="display:flex;align-items:center;gap:22px;border-color:#fbbf24"><span style="background:#78350f;color:#fde68a;padding:8px 18px;border-radius:8px;font-weight:800;min-width:130px;text-align:center">🟡 黃燈</span><div><div class="t" style="margin:0">重現度（Reproducibility）</div><div class="d">前端成品與靜態 JSON 100% 透明可驗，但離線清資料腳本未開源，照抄需自建管線。</div></div></div>' +
                '<div class="ep12-step ' + (s2?'on':'') + '" style="display:flex;align-items:center;gap:22px;border-color:#34d399"><span style="background:#064e3b;color:#a7f3d0;padding:8px 18px;border-radius:8px;font-weight:800;min-width:130px;text-align:center">🟢 綠燈</span><div><div class="t" style="margin:0">可控度（Controllability）</div><div class="d">公開資料集＋確定性離線預計算＋Haversine 覆核，徹底封殺 AI 臨場編座標。</div></div></div>' +
                '<div class="ep12-step ' + (s3?'on':'') + '" style="display:flex;align-items:center;gap:22px;border-color:#34d399"><span style="background:#064e3b;color:#a7f3d0;padding:8px 18px;border-radius:8px;font-weight:800;min-width:130px;text-align:center">🟢 綠燈</span><div><div class="t" style="margin:0">長久度（Longevity）</div><div class="d">純靜態 HTML/JSON＋自託管 D3，不綁特定模型或付費後端，明年換模型照樣能跑。</div></div></div>' +
              '</div>' +
            '</div>';
        } else if (p.kind === 'abGroupA') {
          const step = local < 7 ? 1 : local < 15 ? 2 : local < 23 ? 3 : 4;
          const key = 'abA_' + step;
          if (item.lastKey === key) continue;
          item.lastKey = key;
          el.innerHTML =
            '<div class="ep12-card" style="border-color:rgba(248,113,113,0.75);padding:26px 32px">' +
              '<div class="ep12-kicker" style="color:#f87171">REAL A/B TEST — GROUP A // 一句話盲抽（無資料集・無驗證）</div>' +
              '<div style="display:grid;grid-template-columns:1.15fr 0.85fr;gap:24px;align-items:start">' +
                '<div style="border:2px solid #ef4444;border-radius:12px;overflow:hidden"><img src="media_drop/screenshot_a.png" style="width:100%;display:block"></div>' +
                '<div style="display:flex;flex-direction:column;gap:12px">' +
                  '<div class="ep12-step ' + (step>=1?'on':'') + '" style="border-color:#ef4444"><div class="t" style="color:#fca5a5">❌ 1. 截斷黑畫面（29,821 字元）</div><div class="d">硬背座標爆字數，&lt;/script&gt; 未閉合、頁首漏出 &#96;&#96;&#96;html。</div></div>' +
                  '<div class="ep12-step ' + (step>=2?'on':'') + '" style="border-color:#ef4444"><div class="t" style="color:#fca5a5">❌ 2. 座標僅 161 / 958（16.8%）</div><div class="d">全球火山漏掉超過八成。</div></div>' +
                  '<div class="ep12-step ' + (step>=3?'on':'') + '" style="border-color:#ef4444"><div class="t" style="color:#fca5a5">❌ 3. 冠軍算偏 8,082 公里</div><div class="d">宣稱印尼爪哇 46 座（真實 Smithsonian 資料僅 32 座）。</div></div>' +
                  '<div class="ep12-step ' + (step>=4?'on':'') + '" style="border-color:#ef4444"><div class="t" style="color:#fca5a5">❌ 4. 自相矛盾：46 vs 3（共 6 錯）</div><div class="d">驗它自己的陣列其實只框到 3 座！</div></div>' +
                '</div>' +
              '</div>' +
            '</div>';
        } else if (p.kind === 'abGroupB') {
          const step = local < 7 ? 1 : local < 15 ? 2 : local < 23 ? 3 : 4;
          const key = 'abB_' + step;
          if (item.lastKey === key) continue;
          item.lastKey = key;
          el.innerHTML =
            '<div class="ep12-card" style="border-color:rgba(52,211,153,0.75);padding:26px 32px">' +
              '<div class="ep12-kicker" style="color:#34d399">REAL A/B TEST — GROUP B // 真實資料集 ＋ 離線預計算 ＋ 球面驗證</div>' +
              '<div style="display:grid;grid-template-columns:1.15fr 0.85fr;gap:24px;align-items:start">' +
                '<div style="border:2px solid #10b981;border-radius:12px;overflow:hidden"><img src="media_drop/screenshot_b.png" style="width:100%;display:block"></div>' +
                '<div style="display:flex;flex-direction:column;gap:12px">' +
                  '<div class="ep12-step ' + (step>=1?'on':'') + '" style="border-color:#10b981"><div class="t" style="color:#6ee7b7">✅ 1. 禁止 AI 編造座標</div><div class="d">直接注入 Smithsonian 真實 946 筆資料（總權重 958）。</div></div>' +
                  '<div class="ep12-step ' + (step>=2?'on':'') + '" style="border-color:#10b981"><div class="t" style="color:#6ee7b7">✅ 2. 確定性離線預計算</div><div class="d">腳本遍歷全點並精修，精準鎖定堪察加 64 座。</div></div>' +
                  '<div class="ep12-step ' + (step>=3?'on':'') + '" style="border-color:#10b981"><div class="t" style="color:#6ee7b7">✅ 3. 載入即時 Haversine 覆核</div><div class="d">右上角綠燈亮出 VERIFIED: 64 / 958 (Kamchatka)。</div></div>' +
                  '<div class="ep12-step ' + (step>=4?'on':'') + '" style="border-color:#10b981"><div class="t" style="color:#6ee7b7">✅ 4. 同模型 0 錯誤一次過關</div><div class="d">差別不在換模型，而在把資料與算術交回程式驗證！</div></div>' +
                '</div>' +
              '</div>' +
            '</div>';
        } else if (p.kind === 'shortsAB') {
          const focus = local < 12 ? 'A' : 'B';
          const key = 'shAB_' + focus;
          if (item.lastKey === key) continue;
          item.lastKey = key;
          el.innerHTML =
            '<div style="display:flex;flex-direction:column;gap:22px">' +
              '<div style="background:rgba(15,10,14,0.95);border:3px solid ' + (focus==='A'?'#ef4444':'rgba(239,68,68,0.4)') + ';border-radius:16px;padding:18px;opacity:' + (focus==='A'?'1':'0.68') + '">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">' +
                  '<span style="background:#dc2626;color:#fff;font-weight:900;font-size:24px;padding:6px 16px;border-radius:8px">GROUP A｜一句話盲抽：6 錯 ❌</span>' +
                  '<span style="color:#fca5a5;font-size:22px;font-weight:700">偏 8,082 km・自算僅 3 座</span>' +
                '</div>' +
                '<img src="media_drop/screenshot_a.png" style="width:100%;height:390px;object-fit:cover;border-radius:10px;display:block">' +
              '</div>' +
              '<div style="background:rgba(8,20,18,0.95);border:3px solid ' + (focus==='B'?'#10b981':'rgba(16,185,129,0.4)') + ';border-radius:16px;padding:18px;opacity:' + (focus==='B'?'1':'0.68') + '">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">' +
                  '<span style="background:#059669;color:#fff;font-weight:900;font-size:24px;padding:6px 16px;border-radius:8px">GROUP B｜公開資料＋預計算：0 錯 ✅</span>' +
                  '<span style="color:#6ee7b7;font-size:22px;font-weight:700">堪察加 64 / 958 命中</span>' +
                '</div>' +
                '<img src="media_drop/screenshot_b.png" style="width:100%;height:390px;object-fit:cover;border-radius:10px;display:block">' +
              '</div>' +
            '</div>';
        } else if (p.kind === 'takeaways') {
          const fast = p.d < 18; const s1 = local >= (fast?0.5:1.2), s2 = local >= (fast?3.5:7.5), s3 = local >= (fast?6.5:14.0), s4 = local >= (fast?9.0:20.5);
          const key = '' + s1 + s2 + s3 + s4;
          if (item.lastKey === key) continue;
          item.lastKey = key;
          el.innerHTML =
            '<div class="ep12-card">' +
              '<div class="ep12-kicker">TAKEAWAYS // 把 AI 下限鎖死的 3 個實戰原則</div>' +
              '<div class="ep12-grid-3">' +
                '<div class="ep12-step ' + (s1?'on':'') + '"><div class="t">1. 真實數字永遠餵公開資料</div><div class="d">座標、排行、數據集不要叫 AI 靠記憶硬背，直接綁定真實 JSON/CSV。</div></div>' +
                '<div class="ep12-step ' + (s2?'on':'') + '"><div class="t">2. 標準答案離線預計算</div><div class="d">最耗算力或最怕算錯的答案先用程式算好寫死成靜態檔，前端秒讀零誤差。</div></div>' +
                '<div class="ep12-step ' + (s3?'on':'') + '"><div class="t">3. 上線前必掛獨立驗證腳本</div><div class="d">用確定性公式幫你抓出 46 vs 3 這種自相矛盾，沒過紅燈不准交付。</div></div>' +
              '</div>' +
              '<div class="ep12-pill" style="' + (s4?'border-color:#f2b544;color:#fef08a':'') + '">💬 你平常叫 AI 處理資料時，最常在哪一步被它悄悄算錯？留言跟我說，下集直接實測！</div>' +
            '</div>';
        }
      }
      scrim.style.opacity = needScrim ? '1' : '0';
    };
  };
})(window);
