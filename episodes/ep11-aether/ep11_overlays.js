// EP.11 AETHER custom 2.1 CRT overlay panels
(function (g) {
  const R = (g.CRT_COMPONENTS = g.CRT_COMPONENTS || {});

  R.ep11Panels = ({ stage, scene }) => {
    const list = scene.ep11Panels || [];
    if (!list.length) return null;
    const layer = document.createElement('div');
    layer.className = 'ep11-layer';
    const scrim = document.createElement('div');
    scrim.className = 'ep11-scrim';
    layer.appendChild(scrim);

    const els = list.map((p) => {
      const el = document.createElement('div');
      el.className = 'ep11-panel';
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
            <div class="ep11-card">
              <div class="ep11-kicker">SOLO PARALLEL CLAUDE CODE // 6 MONTHS BUILD</div>
              <div class="ep11-h1">《AETHER》— 免費即時 3D 行星觀測站（earthactivity.com）</div>
              <div class="ep11-grid-3">
                <div class="ep11-stat cyan"><div class="lbl">即時科學源</div><div class="num">USGS + NOAA</div><div class="sub">地震／極光／海嘯／太陽耀斑</div></div>
                <div class="ep11-stat amber"><div class="lbl">24H 全球野火</div><div class="num">39,633 筆</div><div class="sub">即時衛星偵測同步跳動</div></div>
                <div class="ep11-stat green"><div class="lbl">免費版門檻</div><div class="num">$0 免登入</div><div class="sub">免帳號直開 Live Earth</div></div>
              </div>
            </div>`;
        } else if (p.kind === 'governance') {
          const s1 = local >= 2.0, s2 = local >= 10.0, s3 = local >= 18.0;
          const key = `${s1}${s2}${s3}`;
          if (item.lastKey === key) continue;
          item.lastKey = key;
          el.innerHTML = `
            <div class="ep11-card">
              <div class="ep11-kicker">STRONG ACCEPT #1 // 明確停止條件 ＋ 模組邊界切分</div>
              <div class="ep11-h1">一人平行多開半年不互撞的核心紀律</div>
              <div class="ep11-grid-3">
                <div class="ep11-step ${s1 ? 'on' : ''}"><div class="t">1. 單模組單視窗</div><div class="d">地震歸地震、極光歸極光，不讓五個工讀生擠同一間廚房搶鍋子。</div></div>
                <div class="ep11-step ${s2 ? 'on' : ''}"><div class="t">2. 明確停止條件</div><div class="d">開工前寫死「接哪個真 API、怎麼算驗收完工」，達標前不准收工。</div></div>
                <div class="ep11-step ${s3 ? 'on' : ''}"><div class="t">3. 禁止越界修改</div><div class="d">鎖死邊界契約，改極光儀表絕不碰地震模組，半年零連環炸檔。</div></div>
              </div>
            </div>`;
        } else if (p.kind === 'routing') {
          const s1 = local >= 2.0, s2 = local >= 10.0;
          const key = `${s1}${s2}`;
          if (item.lastKey === key) continue;
          item.lastKey = key;
          el.innerHTML = `
            <div class="ep11-card">
              <div class="ep11-kicker">STRONG ACCEPT #2 // 模型分流 ＋ 高解析視覺參考圖</div>
              <div class="ep11-h1">總建築師畫藍圖、快模型搬磚、色碼錨點鎖質感</div>
              <div class="ep11-grid-2">
                <div class="ep11-step ${s1 ? 'on' : ''}">
                  <div class="t">🔀 依難度分流模型</div>
                  <div class="d">系統架構與 3D 視覺交給旗艦模型；重複性氣象資料串接分流給快模型，省時又省額度。</div>
                </div>
                <div class="ep11-step ${s2 ? 'on' : ''}">
                  <div class="t">🎨 4K/8K 視覺錨點</div>
                  <div class="d">拒用「做科幻一點」這種玄學形容詞，直接給高解析參考圖與色碼規格鎖死天文台質感。</div>
                </div>
              </div>
              <div class="ep11-pill">💡 關鍵不在叫 AI 猜美感，而是給它看得見的標準答案</div>
            </div>`;
        } else if (p.kind === 'critique') {
          const c1 = local >= 3.0, c2 = local >= 13.0, c3 = local >= 23.0;
          const key = `${c1}${c2}${c3}`;
          if (item.lastKey === key) continue;
          item.lastKey = key;
          el.innerHTML = `
            <div class="ep11-card" style="border-color:#ef4444">
              <div class="ep11-kicker" style="color:#f87171">REALITY CHECK // 實話批評：3 個一定要看清的現實面</div>
              <div class="ep11-grid-3">
                <div class="ep11-step ${c1 ? 'on' : ''}" style="${c1 ? 'border-color:#ef4444;background:rgba(239,68,68,0.12)' : ''}">
                  <div class="t">1. 閉源商業產品</div>
                  <div class="d">無公開 GitHub Repo，外界只能驗證網站完成度，看不到真實多開 Commit 紀錄。</div>
                </div>
                <div class="ep11-step ${c2 ? 'on' : ''}" style="${c2 ? 'border-color:#facc15;background:rgba(250,204,21,0.12)' : ''}">
                  <div class="t">2. 亮點功能在 Pro</div>
                  <div class="d">預告片最吸睛的 Pixel Earth、3D 海底與 1800–2200 天象儀為 $5.99/月付費方案。</div>
                </div>
                <div class="ep11-step ${c3 ? 'on' : ''}" style="${c3 ? 'border-color:#f87171;background:rgba(239,68,68,0.12)' : ''}">
                  <div class="t">3. 單人維運公開源</div>
                  <div class="d">仰賴 USGS / NOAA 免費官方 API，一旦改版或斷線全靠一人救火。</div>
                </div>
              </div>
            </div>`;
        } else if (p.kind === 'anvilAudit') {
          const r1 = local >= 2.5, r2 = local >= 13.0, r3 = local >= 23.0;
          const key = `${r1}${r2}${r3}`;
          if (item.lastKey === key) continue;
          item.lastKey = key;
          el.innerHTML = `
            <div class="ep11-card">
              <div class="ep11-kicker">PUREANVIL 3-METRIC AUDIT // 鐵砧三指標紅黃綠燈體檢</div>
              <div class="ep11-audit-row yellow ${r1 ? 'on' : ''}">
                <div class="ep11-audit-badge" style="color:#facc15">🟡 半可控</div>
                <div class="ep11-audit-title">重現度</div>
                <div class="ep11-audit-desc">網站閉源看不到原始碼，但「停止條件＋分流模型＋視覺錨點」三招方法論具體可照抄</div>
              </div>
              <div class="ep11-audit-row green ${r2 ? 'on' : ''}">
                <div class="ep11-audit-badge" style="color:#34d399">🟢 可複用</div>
                <div class="ep11-audit-title">可控度</div>
                <div class="ep11-audit-desc">獨立儀表模組切分，改極光絕不弄壞地震，這才是多開 AI 半年不崩盤的真正核心</div>
              </div>
              <div class="ep11-audit-row green ${r3 ? 'on' : ''}">
                <div class="ep11-audit-badge" style="color:#34d399">🟢 可複用</div>
                <div class="ep11-audit-title">長久度</div>
                <div class="ep11-audit-desc">完全不綁定單一模型脾氣，只要規格契約在，明年換任何新 AI 都能無痛沿用</div>
              </div>
            </div>`;
        } else if (p.kind === 'abGroupA') {
          if (item.lastKey === 'abA') continue;
          item.lastKey = 'abA';
          el.innerHTML = `
            <div class="ep11-card" style="border-color:#ef4444">
              <div class="ep11-kicker" style="color:#f87171">CLAUDE CODE A/B TEST // GROUP A：一句話盲抽（實機截圖）</div>
              <div class="ep11-shot-wrap">
                <div class="ep11-shot-frame">
                  <img src="ab/screenshot_a.png"/>
                  <div class="ep11-shot-badge">❌ 正中央 60% 地球直接變黑洞！</div>
                </div>
                <div class="ep11-stat red" style="display:flex;flex-direction:column;justify-content:center;gap:12px">
                  <div class="lbl" style="color:#fca5a5">實測診斷結果</div>
                  <div style="font-size:21px;font-weight:900;color:#fff">• 中央主視覺：全黑消失 ❌</div>
                  <div style="font-size:19px;color:#fecaca">• 未鎖定渲染與離線依賴，主地球直接空白</div>
                  <div style="font-size:19px;color:#fecaca">• 偷塞寫死假資料陣列（Mock Array: true）</div>
                  <div style="font-size:18px;color:#fde047;margin-top:6px">Prompt：只說「做一個很酷的科幻地震儀表板」</div>
                </div>
              </div>
            </div>`;
        } else if (p.kind === 'abGroupB') {
          if (item.lastKey === 'abB') continue;
          item.lastKey = 'abB';
          el.innerHTML = `
            <div class="ep11-card" style="border-color:#10b981">
              <div class="ep11-kicker" style="color:#34d399">CLAUDE CODE A/B TEST // GROUP B：AETHER 治理三法（實機截圖）</div>
              <div class="ep11-shot-wrap">
                <div class="ep11-shot-frame good">
                  <img src="ab/screenshot_b.png"/>
                  <div class="ep11-shot-badge good">✅ 225 筆真實 USGS 即時震央＋零黑屏！</div>
                </div>
                <div class="ep11-stat green" style="display:flex;flex-direction:column;justify-content:center;gap:12px">
                  <div class="lbl" style="color:#6ee7b7">實測診斷結果（同顆模型單發）</div>
                  <div style="font-size:21px;font-weight:900;color:#fff">• 即時地震：225 筆真資料 ✅</div>
                  <div style="font-size:19px;color:#a7f3d0">• 最大強震：M 5.3 Ossora, Russia</div>
                  <div style="font-size:19px;color:#a7f3d0">• Mock Array: false（嚴禁假資料）</div>
                  <div style="font-size:18px;color:#fde047;margin-top:6px">• 鎖深空色碼＋震級篩選＋點擊檢視深度</div>
                </div>
              </div>
            </div>`;
        } else if (p.kind === 'takeaways') {
          const t1 = local >= 4.0, t2 = local >= 10.0, t3 = local >= 16.0, box = local >= 22.0;
          const key = `${t1}${t2}${t3}${box}`;
          if (item.lastKey === key) continue;
          item.lastKey = key;
          el.innerHTML = `
            <div class="ep11-card">
              <div class="ep11-kicker">TAKEAWAYS // 不寫扣也能抄：3 步防黑洞規格公式</div>
              <div class="ep11-grid-2">
                <div>
                  <div class="ep11-step ${t1 ? 'on' : ''}" style="margin-bottom:10px"><div class="t">1. 鎖定真實資料源</div><div class="d">明文禁止 AI 編造假數據，斷線必須顯示錯誤狀態。</div></div>
                  <div class="ep11-step ${t2 ? 'on' : ''}" style="margin-bottom:10px"><div class="t">2. 給清楚視覺錨點</div><div class="d">附參考圖或明確底色與版面比例，別只說做漂亮一點。</div></div>
                  <div class="ep11-step ${t3 ? 'on' : ''}"><div class="t">3. 先寫明停止條件</div><div class="d">開工前寫死驗收功能清單，達標才算完工。</div></div>
                </div>
                <div class="ep11-stat cyan" style="opacity:${box ? 1 : 0.25};display:flex;flex-direction:column;justify-content:center">
                  <div class="lbl" style="color:#38bdf8;font-size:19px">📋 ChatGPT / Claude / Gemini 通用</div>
                  <div style="font-size:24px;font-weight:900;color:#fff;margin-top:14px;line-height:1.65">
                    ① 綁真實資料・禁假數據<br>
                    ② 給視覺參考・鎖色碼<br>
                    ③ 寫驗收清單・再動工
                  </div>
                  <div style="margin-top:14px;color:#fde047;font-size:20px;font-weight:900">⚡ 同顆模型，品質直接翻倍！</div>
                </div>
              </div>
            </div>`;
        } else if (p.kind === 'shortsAB') {
          if (item.lastKey === 'shAB') continue;
          item.lastKey = 'shAB';
          el.innerHTML = `
            <div class="ep11-sh-split">
              <div class="ep11-sh-box bad">
                <img src="ab/screenshot_a.png"/>
                <div class="ep11-sh-tag" style="color:#f87171">GROUP A｜一句話盲抽：地球變黑洞 ❌</div>
              </div>
              <div class="ep11-sh-box good">
                <img src="ab/screenshot_b.png"/>
                <div class="ep11-sh-tag" style="color:#34d399">GROUP B｜治理三法：225 筆即時震央 ✅</div>
              </div>
            </div>`;
        }
      }
      scrim.style.display = needScrim ? 'block' : 'none';
    };
  };
})(window);
