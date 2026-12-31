/* PureAnvil Face Sculpt v19 — Custom CRT 2.1 Dynamic Overlay Components */
(function () {
  const easeOut = (p) => 1 - Math.pow(1 - Math.max(0, Math.min(1, p)), 3);

  const R = (window.CRT_COMPONENTS = window.CRT_COMPONENTS || {});
  function fmtRec(sec) {
    const f = Math.floor((sec % 1) * 30);
    const s = Math.floor(sec) % 60;
    const m = Math.floor(sec / 60) % 60;
    const h = Math.floor(sec / 3600);
    const p2 = (n) => String(n).padStart(2, '0');
    return `REC ${p2(h)}:${p2(m)}:${p2(s)}:${p2(f)}`;
  }

  R.fsOverlays = function mountFsOverlays({ stage, scene }) {
    const items = scene.fsPanels || [];
    const recOffset = scene.timeOffset || 0;
    const layer = document.createElement('div');
    layer.className = 'fs-layer';
    stage.appendChild(layer);

    const els = items.map((item) => {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'position:absolute;inset:0;visibility:hidden;opacity:0;';

      if (item.kind === 'cornerPill') {
        const side = item.pos === 'tr' ? 'top:92px;right:56px;' :
                     item.pos === 'bl' ? 'bottom:175px;left:56px;' : 'top:92px;left:56px;';
        wrap.innerHTML = `<div class="fs-pill ${item.tone || 'green'}" style="position:absolute;${side}">${item.text}</div>`;
      } else if (item.kind === 'dualHookTag') {
        wrap.innerHTML = `
          <div class="fs-pill red" style="position:absolute;top:92px;left:56px;">❌ 一般美顏糊成塑膠</div>
          <div class="fs-pill green" style="position:absolute;top:92px;right:56px;">✅ $0 離線毛孔清晰</div>`;
      } else if (item.kind === 'poreMagnifier') {
        // 2.5x circular magnifier focused on under-eye / nasolabial texture with caption OUTSIDE circle
        wrap.innerHTML = `
          <div style="position:absolute;left:${item.x}px;top:${item.y}px;display:flex;flex-direction:column;align-items:center;gap:14px;">
            <div style="width:${item.r * 2}px;height:${item.r * 2}px;border-radius:50%;overflow:hidden;border:6px solid #34d399;box-shadow:0 16px 40px rgba(0,0,0,0.75);background:#111;position:relative;">
              <img src="${item.src}" style="position:absolute;left:${item.imgX}px;top:${item.imgY}px;width:${item.imgW}px;height:auto;max-width:none;">
            </div>
            <div class="fs-pill green" style="font-size:22px;padding:10px 24px;white-space:nowrap;">🔍 ${item.caption}</div>
          </div>`;
      } else if (item.kind === 'dualLayerSvg') {
        // Director-mandated 3s programmatic SVG showing 2 separated transparent layers (lighting vs pores)
        wrap.innerHTML = `
          <div class="fs-card" style="position:absolute;right:56px;top:110px;width:660px;padding:24px 28px;">
            <div class="fs-kicker">V16 OPTICAL DUAL-LAYER // 100% PORES KEPT</div>
            <div class="fs-h1" style="font-size:28px;margin-bottom:10px;">為什麼去淚溝完全不糊毛孔？</div>
            <svg viewBox="0 0 600 320" style="width:100%;height:auto;display:block;">
              <!-- Bottom layer: Shadow / Lighting -->
              <g class="fs-l-bot">
                <polygon points="90,220 320,170 530,220 300,275" fill="rgba(56,189,248,0.28)" stroke="#38bdf8" stroke-width="3.5"/>
                <text x="305" y="232" text-anchor="middle" fill="#e0f2fe" font-size="22" font-weight="900">底層光影明暗片：只提亮淚溝陰影 💡</text>
              </g>
              <!-- Separation arrows -->
              <line x1="305" y1="168" x2="305" y2="122" stroke="#fde047" stroke-width="3" stroke-dasharray="6 5"/>
              <!-- Top layer: Pores & Skin Texture -->
              <g class="fs-l-top">
                <polygon points="90,95 320,45 530,95 300,150" fill="rgba(52,211,153,0.26)" stroke="#34d399" stroke-width="3.5"/>
                <text x="305" y="106" text-anchor="middle" fill="#ecfdf5" font-size="22" font-weight="900">表層毛孔紋理片：🔒 100% 鎖死不動</text>
              </g>
            </svg>
            <div style="font-size:19px;color:#cbd5e1;margin-top:6px;">一般美顏：整層模糊塗平變蠟像 ❌ ｜ 本工具：雙層分離保留原生膚質 ✅</div>
          </div>`;
      } else if (item.kind === 'nosePaintFail') {
        wrap.innerHTML = `
          <div class="fs-card" style="position:absolute;left:56px;top:110px;width:540px;padding:22px 26px;border-color:rgba(248,113,113,0.65);">
            <div class="fs-kicker" style="color:#f87171;">EARLY PROTOTYPE FAIL // 舊版踩坑</div>
            <div class="fs-h1" style="font-size:27px;margin-bottom:8px;">直接畫咖啡色鼻影 ❌</div>
            <div style="font-size:21px;color:#fecaca;line-height:1.5;">鼻樑兩側像抹兩條油漆、拉對比桿立刻穿幫！<br><span style="color:#86efac;font-weight:900;">→ v17 改物理網格收斂山根＋重新計算受光 ✅</span></div>
          </div>`;
      } else if (item.kind === 'clayNoseInset') {
        wrap.innerHTML = `
          <div class="fs-card" style="position:absolute;right:56px;top:108px;width:430px;padding:14px;border-color:#fde047;">
            <div class="fs-kicker" style="color:#fde047;margin-bottom:8px;">3D 石膏驗證：真改結構非畫油漆</div>
            <img src="./media/hero_3d_clay_nose.jpg" style="width:100%;height:360px;object-fit:cover;object-position:center 28%;border-radius:10px;display:block;">
          </div>`;
      } else if (item.kind === 'nurseCard') {
        wrap.innerHTML = `
          <div class="fs-card" style="position:absolute;left:42px;top:100px;width:580px;padding:22px 24px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
              <div>
                <div class="fs-kicker">AESTHETIC NURSE RED-TEAM // V1 → V19</div>
                <div class="fs-h1" style="font-size:30px;margin-bottom:6px;">資深醫美專科護理師 AI 守住 3 底線</div>
              </div>
              <div class="fs-stamp green" style="font-size:28px;padding:6px 16px;">V19 簽核 GO</div>
            </div>
            <div style="display:flex;flex-direction:column;gap:12px;margin-top:14px;font-size:21px;line-height:1.45;">
              <div class="fs-n-row" data-idx="0" style="padding:12px 16px;border-radius:10px;background:rgba(255,255,255,0.06);border-left:5px solid #f59e0b;">
                <b style="color:#fde047;">01 防容貌焦慮護欄</b>：單項 &gt;75% 或同時改 4 項跳溫和提醒（建議 30–50% 參考）
              </div>
              <div class="fs-n-row" data-idx="1" style="padding:12px 16px;border-radius:10px;background:rgba(255,255,255,0.06);border-left:5px solid #34d399;">
                <b style="color:#6ee7b7;">02 零醫療話術溝通卡</b>：只列前 3 關注方向＋偏好標籤，零品牌／零劑量承諾
              </div>
              <div class="fs-n-row" data-idx="2" style="padding:12px 16px;border-radius:10px;background:rgba(255,255,255,0.06);border-left:5px solid #38bdf8;">
                <b style="color:#7dd3fc;">03 手機合規與 3D 細節</b>：390px E-Line 放大、頂部非醫療警語、修掉鼻孔泛白
              </div>
            </div>
          </div>`;
      } else if (item.kind === 'anvilAudit') {
        wrap.innerHTML = `
          <div class="fs-card" style="position:absolute;left:72px;top:118px;width:1460px;padding:30px 36px;">
            <div class="fs-kicker">PUREANVIL 鐵砧三指標體檢 // 誠實講真話</div>
            <div class="fs-h1" style="font-size:34px;">Face Sculpt v19 離線 3D 模擬器實測總評</div>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:22px;margin-top:16px;">
              <div class="fs-m-box" data-idx="0" style="padding:22px;border-radius:14px;background:rgba(21,128,61,0.22);border:2px solid #4ade80;">
                <div style="font-size:28px;font-weight:900;color:#86efac;">🟢 重現度：綠燈</div>
                <div style="font-size:20px;margin-top:10px;line-height:1.48;color:#e2e8f0;">100% 純瀏覽器離線，開飛航模式照樣能算三庭五眼與 3D 頭模，素顏零上傳。</div>
              </div>
              <div class="fs-m-box" data-idx="1" style="padding:22px;border-radius:14px;background:rgba(21,128,61,0.22);border:2px solid #4ade80;">
                <div style="font-size:28px;font-weight:900;color:#86efac;">🟢 可控度：綠燈</div>
                <div style="font-size:20px;margin-top:10px;line-height:1.48;color:#e2e8f0;">15 項滑桿各自獨立＋單項一鍵歸零＋雙向調整，改 10% 絕不炸掉另外 90%。</div>
              </div>
              <div class="fs-m-box" data-idx="2" style="padding:22px;border-radius:14px;background:rgba(161,98,7,0.26);border:2px solid #facc15;">
                <div style="font-size:28px;font-weight:900;color:#fde047;">🟡 長久度：黃燈</div>
                <div style="font-size:20px;margin-top:10px;line-height:1.48;color:#fef9c3;">僅傳正面照時側臉為推估值，且看不透真實骨骼與皮膚彈性——僅供審美溝通，不可取代專科醫師評估。</div>
              </div>
            </div>
          </div>`;
      } else if (item.kind === 'takeawayTable') {
        wrap.innerHTML = `
          <div class="fs-card" style="position:absolute;left:72px;top:110px;width:1460px;padding:28px 36px;">
            <div class="fs-kicker">SCREENSHOT CHEAT SHEET // 不寫程式也馬上用得上</div>
            <div class="fs-h1" style="font-size:34px;margin-bottom:10px;">面診與 AI 工具防踩雷總表（直接截圖帶走）</div>
            <table class="fs-table">
              <thead><tr><th style="width:18%;">關鍵習慣</th><th style="width:41%;">明天直接這樣做</th><th style="width:41%;">為什麼馬上避開翻車？</th></tr></thead>
              <tbody>
                <tr data-row="0"><td><span class="fs-copy-tag">01</span>自帶微調卡</td><td>拿自己原圖＋30%–50% 參考卡，鎖定 1–2 個重點</td><td>醫師秒懂你要「自然提神」還是「立體精緻」，不靠網紅照盲猜</td></tr>
                <tr data-row="1"><td><span class="fs-copy-tag">02</span>必轉 90° 側臉</td><td>模擬完正面，一定要轉左／右 45° 與側 90° 檢查</td><td>避免正面好看、側面鼻樑過挺或下巴突兀的盲區</td></tr>
                <tr data-row="2"><td><span class="fs-copy-tag">03</span>護欄＋專家紅隊</td><td>叫 AI 做專業工具或企劃時，強制加護欄＋請專家紅隊審查</td><td>避免成品看似炫技，實際上線卻造成誤導或安全風險</td></tr>
              </tbody>
            </table>
          </div>`;
      } else if (item.kind === 'shortsBanner') {
        const bg = item.bg || 'rgba(8, 15, 22, 0.92)';
        const border = item.border || '#34d399';
        wrap.innerHTML = `
          <div style="position:absolute;top:148px;left:48px;right:48px;text-align:center;">
            <div style="display:inline-block;background:${bg};border:4px solid ${border};border-radius:20px;padding:18px 30px;font-size:40px;font-weight:900;color:#fff;box-shadow:0 12px 30px rgba(0,0,0,0.65);line-height:1.25;">${item.text}</div>
          </div>
          ${item.ctaBottom ? `<div style="position:absolute;bottom:235px;left:42px;background:rgba(21,128,61,0.96);border:4px solid #86efac;border-radius:999px;padding:14px 32px;font-size:34px;font-weight:900;color:#fff;box-shadow:0 10px 26px rgba(0,0,0,0.65);">↙ 點左下角「相關影片」免費領取！</div>` : ''}`;
      }

      layer.appendChild(wrap);
      return { item, wrap };
    });

    return function update(t) {
      const tc = stage.querySelector('.crt-hud-tr .tc');
      if (tc) tc.textContent = fmtRec(recOffset + t);
      for (const { item, wrap } of els) {
        const inW = t >= item.t && t < item.t + item.d;
        if (!inW) {
          wrap.style.visibility = 'hidden';
          wrap.style.opacity = '0';
          continue;
        }
        wrap.style.visibility = 'visible';
        const local = t - item.t;
        const enter = easeOut(local / 0.25);
        const exit = Math.min(1, (item.t + item.d - t) / 0.22);
        wrap.style.opacity = String(Math.min(enter, exit));
        wrap.style.transform = `translateY(${((1 - enter) * 18).toFixed(1)}px)`;

        if (item.kind === 'dualLayerSvg') {
          const sep = easeOut(local / 0.9) * 16;
          const topG = wrap.querySelector('.fs-l-top');
          const botG = wrap.querySelector('.fs-l-bot');
          if (topG) topG.setAttribute('transform', `translate(0, ${(-sep).toFixed(1)})`);
          if (botG) botG.setAttribute('transform', `translate(0, ${sep.toFixed(1)})`);
        } else if (item.kind === 'nurseCard' && item.cues) {
          const active = item.cues.findIndex((c, idx) => t >= c && (idx === item.cues.length - 1 || t < item.cues[idx + 1]));
          wrap.querySelectorAll('.fs-n-row').forEach((r, idx) => {
            r.style.opacity = active < 0 || idx === active ? '1' : '0.32';
          });
        } else if (item.kind === 'anvilAudit' && item.cues) {
          const active = item.cues.findIndex((c, idx) => t >= c && (idx === item.cues.length - 1 || t < item.cues[idx + 1]));
          wrap.querySelectorAll('.fs-m-box').forEach((b, idx) => {
            b.style.opacity = active < 0 || idx <= active ? '1' : '0.28';
          });
        } else if (item.kind === 'takeawayTable' && item.cues) {
          const active = item.cues.findIndex((c, idx) => t >= c && (idx === item.cues.length - 1 || t < item.cues[idx + 1]));
          wrap.querySelectorAll('tbody tr').forEach((tr, idx) => {
            tr.className = active < 0 ? '' : (idx === active ? 'lit' : 'dim');
          });
        }
      }
    };
  };
})();
