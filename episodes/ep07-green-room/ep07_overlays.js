// EP.07 GREEN ROOM custom CRT overlay renderer (2.1 CRT + Fullscreen Film Screening Windows)
(function (g) {
  g.CRT_COMPONENTS = g.CRT_COMPONENTS || {};
  const R = g.CRT_COMPONENTS;

  function pad4(n) { return String(n).padStart(4, '0'); }

  R.ep07Panels = ({ stage, scene }) => {
      const list = scene.ep07Panels || [];
      if (!list.length) return null;
      const layer = document.createElement('div');
      layer.className = 'ep07-layer';
      const scrim = document.createElement('div');
      scrim.className = 'ep07-scrim';
      layer.appendChild(scrim);

      const els = list.map((p) => {
        const el = document.createElement('div');
        el.className = 'ep07-panel';
        if (p.fullscreen) {
          el.style.inset = '0';
          el.style.zIndex = '30';
        } else {
          if (p.left != null) el.style.left = p.left + 'px';
          if (p.top != null) el.style.top = p.top + 'px';
          if (p.width != null) el.style.width = p.width + 'px';
          if (p.height != null) el.style.height = p.height + 'px';
        }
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
          if (!p.noScrim && !p.fullscreen) needScrim = true;
          const local = t - p.t;

          if (p.kind === 'screening') {
            const idx = Math.min(p.totalFrames, Math.max(1, Math.floor(local * 30) + 1));
            const pct = Math.min(100, Math.max(0, (local / p.d) * 100));
            const src = `${p.framesDir}/f_${pad4(idx)}.jpg`;
            if (!el.firstChild) {
              el.innerHTML = `
                <div class="ep07-screen-wrap">
                  <img class="ep07-screen-img" src="${src}">
                  <div class="ep07-screen-badge ${p.good ? 'good' : ''}">${p.badge}</div>
                  <div class="ep07-screen-bar-bg"><div class="ep07-screen-bar ${p.good ? 'good' : ''}" style="width:${pct}%"></div></div>
                </div>`;
            } else {
              const img = el.querySelector('.ep07-screen-img');
              if (img && img.getAttribute('src') !== src) img.src = src;
              const bar = el.querySelector('.ep07-screen-bar');
              if (bar) bar.style.width = `${pct.toFixed(2)}%`;
            }
          } else if (p.kind === 'shortsSplit') {
            const phaseB = local >= 3.0;
            const idxA = Math.min(195, Math.max(1, Math.floor(local * 30) + 1));
            const idxB = Math.min(270, Math.max(1, Math.floor((local + 2.5) * 30) + 1));
            const srcA = `frames_a/f_${pad4(idxA)}.jpg`;
            const srcB = `frames_b/f_${pad4(idxB)}.jpg`;
            if (!el.firstChild) {
              el.innerHTML = `
                <div class="ep07-sh-split">
                  <div class="ep07-sh-box ${!phaseB ? 'active-bad' : ''}" id="sh-box-a">
                    <img id="sh-img-a" src="${srcA}">
                    <div class="ep07-sh-tag" style="color:#f87171">GROUP A｜正面硬拍大場面 ❌</div>
                  </div>
                  <div class="ep07-sh-box ${phaseB ? 'active-good' : ''}" id="sh-box-b">
                    <img id="sh-img-b" src="${srcB}">
                    <div class="ep07-sh-tag" style="color:#34d399">GROUP B｜鎖單景＋牆外原音 ✅</div>
                  </div>
                </div>`;
            } else {
              const imgA = el.querySelector('#sh-img-a');
              const imgB = el.querySelector('#sh-img-b');
              if (imgA) imgA.src = srcA;
              if (imgB) imgB.src = srcB;
              const boxA = el.querySelector('#sh-box-a');
              const boxB = el.querySelector('#sh-box-b');
              if (boxA) boxA.className = `ep07-sh-box ${!phaseB ? 'active-bad' : ''}`;
              if (boxB) boxB.className = `ep07-sh-box ${phaseB ? 'active-good' : ''}`;
            }
          } else if (p.kind === 'heroCard') {
            const key = 'hero';
            if (item.lastKey === key) continue;
            item.lastKey = key;
            el.innerHTML = `
              <div class="ep07-card">
                <div class="ep07-kicker">HIGGSFIELD RUN:TIME HACKATHON // $500,000 PRIZE POOL</div>
                <div class="ep07-h1">《GREEN ROOM》— 48 小時單人參賽片（83 秒）</div>
                <div class="ep07-grid-3">
                  <div class="ep07-stat green"><div class="lbl">神秘題目</div><div class="num">GREEN</div><div class="sub">劇院後台休息室雙關</div></div>
                  <div class="ep07-stat hot"><div class="lbl">攝影機移動</div><div class="num">0 cm</div><div class="sub">全程鎖死墨綠後台</div></div>
                  <div class="ep07-stat amber"><div class="lbl">大場面畫面</div><div class="num">0 幀</div><div class="sub">爆炸／獅子／直升機全在牆外</div></div>
                </div>
              </div>`;
          } else if (p.kind === 'plateChain') {
            const s1 = local >= 2.0, s2 = local >= 11.0, s3 = local >= 19.0;
            const key = `${s1}${s2}${s3}`;
            if (item.lastKey === key) continue;
            item.lastKey = key;
            el.innerHTML = `
              <div class="ep07-card">
                <div class="ep07-kicker">STRONG ACCEPT #1 // 單一空景底圖 ＋ 尾幀接龍</div>
                <div class="ep07-h1">把多段短片焊成「零漂移固定機位」的三步鎖定</div>
                <div class="ep07-grid-3">
                  <div class="ep07-step ${s1 ? 'on' : ''}"><div class="t">1. 單一房間空景</div><div class="d">進 Seedance 2.0 前先鎖死一張墨綠後台空景底圖（Room Plate）與角色設定表。</div></div>
                  <div class="ep07-step ${s2 ? 'on' : ''}"><div class="t">2. 尾幀接龍 Chaining</div><div class="d">每顆新鏡頭都拿「上一顆的最後一幀」當首幀往下接，牆壁紋理與門框完全對齊。</div></div>
                  <div class="ep07-step ${s3 ? 'on' : ''}"><div class="t">3. 白話類比</div><div class="d">就像用同一張描圖紙一張接一張臨摹，徹底杜絕 AI 空間瞬移穿幫。</div></div>
                </div>
              </div>`;
          } else if (p.kind === 'offscreenAudio') {
            const s1 = local >= 2.0, s2 = local >= 10.0;
            const key = `${s1}${s2}`;
            if (item.lastKey === key) continue;
            item.lastKey = key;
            el.innerHTML = `
              <div class="ep07-card">
                <div class="ep07-kicker">STRONG ACCEPT #2 // 牆外影音同源原生音效</div>
                <div class="ep07-h1">AI 最會畫崩的大場面，一幀都別畫——全趕到牆外！</div>
                <div class="ep07-grid-2">
                  <div class="ep07-step ${s1 ? 'on' : ''}">
                    <div class="t">🎭 輪番推門出場（鏡頭不動）</div>
                    <div class="d">特技騎士 ➔ 魔術師 ➔ 歌劇名伶 ➔ 最後兩手空空的啞劇演員。</div>
                  </div>
                  <div class="ep07-step ${s2 ? 'on' : ''}">
                    <div class="t">🔊 牆外原生悶響腦補大片</div>
                    <div class="d">大爆炸、獅子怒吼、百人合唱、直升機全靠模型影音同源生成，觀眾大腦自己補完一千萬美金預算！</div>
                  </div>
                </div>
                <div class="ep07-pill">💡 廣播劇 × 黑色喜劇：省算力、零穿幫、電影感反而翻倍</div>
              </div>`;
          } else if (p.kind === 'critique') {
            const c1 = local >= 3.0, c2 = local >= 13.0, c3 = local >= 23.0;
            const key = `${c1}${c2}${c3}`;
            if (item.lastKey === key) continue;
            item.lastKey = key;
            el.innerHTML = `
              <div class="ep07-card" style="border-color:#ef4444">
                <div class="ep07-kicker" style="color:#f87171">REALITY CHECK // 實話批評：這套做法的 3 個現實邊界</div>
                <div class="ep07-grid-3">
                  <div class="ep07-step ${c1 ? 'on' : ''}" style="${c1 ? 'border-color:#ef4444;background:rgba(239,68,68,0.12)' : ''}">
                    <div class="t">1. 尾幀接龍影印衰減</div>
                    <div class="d">連串超過 5–6 段後，背景紋理與角色臉部細節仍會逐漸糊化。</div>
                  </div>
                  <div class="ep07-step ${c2 ? 'on' : ''}" style="${c2 ? 'border-color:#facc15;background:rgba(250,204,21,0.12)' : ''}">
                    <div class="t">2. 極度吃劇本與節奏</div>
                    <div class="d">少了炫技特效遮醜，點子若不夠尖銳，秒變無聊監視器畫面。</div>
                  </div>
                  <div class="ep07-step ${c3 ? 'on' : ''}" style="${c3 ? 'border-color:#f87171;background:rgba(239,68,68,0.12)' : ''}">
                    <div class="t">3. 題材受限單景寓言</div>
                    <div class="d">適合黑色喜劇或概念短片，動作長片仍躲不掉正面對決。</div>
                  </div>
                </div>
              </div>`;
          } else if (p.kind === 'anvilAudit') {
            const r1 = local >= 2.5, r2 = local >= 13.5, r3 = local >= 24.5;
            const key = `${r1}${r2}${r3}`;
            if (item.lastKey === key) continue;
            item.lastKey = key;
            el.innerHTML = `
              <div class="ep07-card">
                <div class="ep07-kicker">PUREANVIL 3-METRIC AUDIT // 鐵砧三指標紅黃綠燈體檢</div>
                <div class="ep07-audit-row yellow ${r1 ? 'on' : ''}">
                  <div class="ep07-audit-badge" style="color:#facc15">🟡 半可控</div>
                  <div class="ep07-audit-title">重現度</div>
                  <div class="ep07-audit-desc">空景底圖＋角色表＋尾幀接龍配方完全透明，48H 單人可跑；但每段接龍與原生音效仍須抽卡挑片</div>
                </div>
                <div class="ep07-audit-row yellow ${r2 ? 'on' : ''}">
                  <div class="ep07-audit-badge" style="color:#facc15">🟡 半可控</div>
                  <div class="ep07-audit-title">可控度</div>
                  <div class="ep07-audit-desc">空間被鎖死、換牆外聲景比改大場面特效容易 10 倍；但細微角色表演仍難精準微調</div>
                </div>
                <div class="ep07-audit-row green ${r3 ? 'on' : ''}">
                  <div class="ep07-audit-badge" style="color:#34d399">🟢 可複用</div>
                  <div class="ep07-audit-title">長久度</div>
                  <div class="ep07-audit-desc">「單景錨點＋牆外聲景」是百年電影省錢神技，完全不綁定模型，明年換任何新模型照樣封神</div>
                </div>
              </div>`;
          } else if (p.kind === 'abIntroA') {
            const key = 'abA';
            if (item.lastKey === key) continue;
            item.lastKey = key;
            el.innerHTML = `
              <div class="ep07-card" style="border-color:#ef4444">
                <div class="ep07-kicker" style="color:#f87171">A/B REAL TEST // GROUP A：新手正面硬拍史詩大場面</div>
                <div class="ep07-h1">摩托車衝火圈 ＋ 大爆炸 ＋ 獅子 ＋ 直升機 ＋ 滿場觀眾</div>
                <div class="ep07-grid-2">
                  <div class="ep07-stat red"><div class="lbl">生成策略</div><div class="num">正面全畫</div><div class="sub">純文字一次塞爆所有奇觀元素</div></div>
                  <div class="ep07-stat hot"><div class="lbl">即將進入</div><div class="num">6.5 秒原音窗</div><div class="sub">頻道底樂歸零，親眼看原畫原音</div></div>
                </div>
              </div>`;
          } else if (p.kind === 'abIntroB') {
            const key = 'abB';
            if (item.lastKey === key) continue;
            item.lastKey = key;
            el.innerHTML = `
              <div class="ep07-card" style="border-color:#10b981">
                <div class="ep07-kicker" style="color:#34d399">A/B REAL TEST // GROUP B：GREEN ROOM 鎖單景＋牆外原音</div>
                <div class="ep07-h1">鎖死墨綠後台首幀 ➔ 推門出場 ➔ 牆外爆炸悶響＋門縫噴灰</div>
                <div class="ep07-grid-2">
                  <div class="ep07-stat green"><div class="lbl">生成策略</div><div class="num">首幀鎖定</div><div class="sub">固定機位不動，大場面交給牆外原生音效</div></div>
                  <div class="ep07-stat amber"><div class="lbl">即將進入</div><div class="num">9.0 秒原音窗</div><div class="sub">頻道底樂歸零，感受電影感差距</div></div>
                </div>
              </div>`;
          } else if (p.kind === 'takeaways') {
            const t1 = local >= 4.0, t2 = local >= 10.0, t3 = local >= 16.0, box = local >= 22.0;
            const key = `${t1}${t2}${t3}${box}`;
            if (item.lastKey === key) continue;
            item.lastKey = key;
            el.innerHTML = `
              <div class="ep07-card">
                <div class="ep07-kicker">TAKEAWAYS // 反奇觀 3 條心法 ＋ 免費工具 3 步防抽卡公式</div>
                <div class="ep07-grid-2">
                  <div>
                    <div class="ep07-step ${t1 ? 'on' : ''}" style="margin-bottom:10px"><div class="t">1. 先鎖固定空景底圖</div><div class="d">與其鏡頭亂飛，先定一張空景當舞台錨點。</div></div>
                    <div class="ep07-step ${t2 ? 'on' : ''}" style="margin-bottom:10px"><div class="t">2. 尾幀接龍防漂移</div><div class="d">用上一顆最後一幀當首幀，多段長鏡零瞬移。</div></div>
                    <div class="ep07-step ${t3 ? 'on' : ''}"><div class="t">3. 大場面藏到門外</div><div class="d">AI 最會畫崩的混亂場景交給門外音效腦補。</div></div>
                  </div>
                  <div class="ep07-stat green" style="opacity:${box ? 1 : 0.25};display:flex;flex-direction:column;justify-content:center">
                    <div class="lbl" style="color:#34d399;font-size:19px">📋 免費工具也能抄｜3 步防抽卡公式</div>
                    <div style="font-size:24px;font-weight:900;color:#fff;margin-top:14px;line-height:1.65">
                      ① 定一張固定空景<br>
                      ② 只演角色進出門<br>
                      ③ 大事件交給門外音效
                    </div>
                    <div style="margin-top:14px;color:#fde047;font-size:20px;font-weight:900">⚡ 算力省一半・穿幫直接歸零！</div>
                  </div>
                </div>
              </div>`;
          }
        }
        scrim.style.display = needScrim ? 'block' : 'none';
      };
  };
})(window);
