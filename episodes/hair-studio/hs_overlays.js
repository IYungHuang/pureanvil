/* PureAnvil Hair & Beard Studio — Dynamic Custom CRT_COMPONENTS Overlays */
(function () {
  const R = (window.CRT_COMPONENTS = window.CRT_COMPONENTS || {});
  const easeOut = (x) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);

  function fmtRec(sec) {
    const f = Math.floor((sec % 1) * 30);
    const s = Math.floor(sec) % 60;
    const m = Math.floor(sec / 60) % 60;
    const h = Math.floor(sec / 3600);
    const p2 = (n) => String(n).padStart(2, '0');
    return `REC ${p2(h)}:${p2(m)}:${p2(s)}:${p2(f)}`;
  }

  function renderPanel(p, lt) {
    const s = easeOut(lt / 0.25);
    switch (p.kind) {
      case 'hookBanner': {
        const showVs = lt >= (p.vsAt ?? 18.0);
        const showRoast = lt >= (p.roastAt ?? 28.0);
        return `
          <div style="position:absolute;top:92px;left:56px;opacity:${s.toFixed(2)}">
            ${p.pipImg && lt >= (p.pipStart ?? 3.5) && lt < (p.pipEnd ?? 12.0) ? `
              <div class="hs-pip" style="position:relative;top:0;left:0;margin-bottom:14px">
                <img src="${p.pipImg}" alt="star">
                <div class="hs-pip-cap">明星原照 → 1 秒摳戴</div>
              </div>` : ''}
            <div class="hs-pill red" style="font-size:24px">${p.tag || '剪髮說修一點點 → 直接想戴帽子？'}</div>
          </div>
          ${showVs ? `
          <div style="position:absolute;top:96px;right:340px;display:flex;flex-direction:column;gap:14px;opacity:${easeOut((lt - (p.vsAt ?? 18)) / 0.25).toFixed(2)}">
            <div class="hs-card" style="padding:16px 24px;border-color:#ef4444;background:rgba(69,10,10,0.90)">
              <div style="font-size:17px;color:#fca5a5;font-weight:900">市面訂閱制換髮 App</div>
              <div style="font-size:34px;color:#fff;font-weight:900">$200–$300 / 週 ＋ 上傳正臉 ❌</div>
            </div>
            <div class="hs-card" style="padding:16px 24px;border-color:#22c55e;background:rgba(5,46,22,0.92)">
              <div style="font-size:17px;color:#86efac;font-weight:900">PureAnvil 免費離線版</div>
              <div style="font-size:34px;color:#fff;font-weight:900">$0 免費・免註冊・飛航可用 ✅</div>
            </div>
          </div>` : ''}
          ${showRoast ? `
          <div style="position:absolute;bottom:140px;left:56px;opacity:${easeOut((lt - (p.roastAt ?? 28)) / 0.2).toFixed(2)}">
            <div class="hs-stamp red">東區 12 年美髮師紅隊：6.2 分打臉！</div>
          </div>` : ''}`;
      }

      case 'mag3dFail': {
        const showMag = lt >= 3.0;
        const showOut = lt >= 11.0;
        const showHook = lt >= 19.0;
        return `
          <div style="position:absolute;top:92px;left:56px;opacity:${s.toFixed(2)}">
            <div class="hs-card" style="padding:14px 24px;border-color:#ef4444">
              <div class="hs-kicker">GATE 1 // 踩坑實測：開源免費 3D 假髮</div>
              <div style="font-size:28px;font-weight:900">8 顆免費 3D 髮型實測 → 2010 網遊塑膠寬麵條</div>
            </div>
          </div>
          ${showMag ? `
          <div style="position:absolute;left:940px;top:155px;width:360px;opacity:${easeOut((lt - 3.0) / 0.28).toFixed(2)}">
            <div style="width:360px;height:360px;border-radius:50%;border:8px solid #ef4444;overflow:hidden;position:relative;box-shadow:0 18px 50px rgba(0,0,0,0.8)">
              <img src="./media/cc0_3d_hair_test.jpg" style="position:absolute;width:1920px;height:1080px;left:-1010px;top:-40px;transform:scale(1.65);transform-origin:1190px 210px;max-width:none" alt="3d mag">
            </div>
            <div style="margin-top:12px;text-align:center">
              <span style="background:rgba(185,28,28,0.96);color:#fff;font-size:21px;font-weight:900;padding:8px 18px;border-radius:999px;border:2px solid #fca5a5;box-shadow:0 8px 20px rgba(0,0,0,0.6)">2.2× 特寫：硬邦邦塑膠條片</span>
            </div>
          </div>` : ''}
          ${showOut ? `
          <div style="position:absolute;left:90px;bottom:150px;opacity:${easeOut((lt - 11.0) / 0.2).toFixed(2)}">
            <div class="hs-stamp red">OUT ❌｜8 顆破 12 MB 手機卡死</div>
          </div>` : ''}
          ${showHook ? `
          <div style="position:absolute;right:340px;bottom:150px;opacity:${easeOut((lt - 19.0) / 0.25).toFixed(2)}">
            <div class="hs-pill gold">🔥 預告：後段還有「1 秒摳明星頭」＋ 美髮師 6.2 分打臉！</div>
          </div>` : ''}`;
      }

      case 'dyeCue': {
        const showLevels = lt >= (p.levelsAt ?? 16.0);
        return `
          <div style="position:absolute;top:92px;left:56px;opacity:${s.toFixed(2)}">
            <div class="hs-card" style="padding:14px 24px;border-color:#22c55e">
              <div class="hs-kicker">GATE 1 破關 // 763 KB 本機隱形遮蔽膠帶</div>
              <div style="font-size:28px;font-weight:900">只抓髮絲保留高光・臉與背景牆一滴不沾</div>
            </div>
          </div>
          ${showLevels ? `
          <div style="position:absolute;right:340px;top:240px;width:480px;opacity:${easeOut((lt - (p.levelsAt ?? 16)) / 0.28).toFixed(2)}">
            <div class="hs-card" style="padding:18px 22px;border-color:#f2b544">
              <div class="hs-kicker">色票直標沙龍色度與漂退條件</div>
              <div style="display:flex;flex-direction:column;gap:10px;font-size:22px;font-weight:800">
                <div style="display:flex;justify-content:space-between"><span>🟤 霧感冷茶棕</span><span style="color:#86efac">6 度・免漂</span></div>
                <div style="display:flex;justify-content:space-between"><span>🧋 日系奶茶棕</span><span style="color:#fde68a">8 度・需漂 1 次</span></div>
                <div style="display:flex;justify-content:space-between"><span>✨ 蜂蜜奶油金</span><span style="color:#fca5a5">9 度・需漂 1–2 次</span></div>
              </div>
            </div>
          </div>` : ''}`;
      }

      case 'beardSvg': {
        // Animated SVG 5-zone + 3-layer beard stack diagram
        const step = lt < 2.2 ? 1 : lt < 4.5 ? 2 : lt < 6.8 ? 3 : 4;
        return `
          <div style="position:absolute;top:96px;left:56px;width:1460px;opacity:${s.toFixed(2)}">
            <div class="hs-card" style="padding:24px 30px;display:grid;grid-template-columns:1fr 1.15fr;gap:28px;align-items:center">
              <div>
                <div class="hs-kicker">GATE 2 (上) // 3.5 倍高密度・五區三層毛流演算法</div>
                <div class="hs-h1">從原子筆稀疏點畫 → 真實長在下顎的立體落腮鬍</div>
                <div style="display:flex;flex-direction:column;gap:12px;font-size:22px;font-weight:800">
                  <div style="padding:10px 16px;border-radius:10px;background:${step >= 1 ? 'rgba(242,181,68,0.18)' : 'rgba(255,255,255,0.04)'};border-left:5px solid #f2b544">Layer 1｜毛囊底影（貼皮青灰漸層）</div>
                  <div style="padding:10px 16px;border-radius:10px;background:${step >= 2 ? 'rgba(56,189,248,0.18)' : 'rgba(255,255,255,0.04)'};border-left:5px solid #38bdf8">Layer 2｜高密度短絨毛根（3.5× 飽滿度）</div>
                  <div style="padding:10px 16px;border-radius:10px;background:${step >= 3 ? 'rgba(168,85,247,0.18)' : 'rgba(255,255,255,0.04)'};border-left:5px solid #a855f7">Layer 3｜微彎毛束＋熟男灰白鹽椒混色</div>
                  <div style="padding:10px 16px;border-radius:10px;background:${step >= 4 ? 'rgba(34,197,94,0.22)' : 'rgba(255,255,255,0.04)'};border-left:5px solid #22c55e">防穿幫｜478 點嘴唇外緣精準挖空 ✅</div>
                </div>
              </div>
              <svg viewBox="0 0 420 420" style="width:100%;max-height:460px;background:#0f172a;border-radius:14px;border:2px solid #334155">
                <!-- Stylized lower face wireframe -->
                <path d="M90 120 Q95 290 210 355 Q325 290 330 120" fill="#2c241f" stroke="#64748b" stroke-width="3"/>
                <!-- Zone 1: Cheek & Jawline -->
                <path d="M96 170 Q110 295 210 348 Q310 295 324 170 Q295 245 210 278 Q125 245 96 170 Z"
                      fill="${step >= 1 ? 'rgba(242,181,68,0.28)' : 'none'}" stroke="#f2b544" stroke-width="3" stroke-dasharray="8 6"/>
                <!-- Zone 2: Mustache -->
                <path d="M150 220 Q210 198 270 220 Q255 238 210 232 Q165 238 150 220 Z"
                      fill="${step >= 2 ? 'rgba(56,189,248,0.38)' : 'none'}" stroke="#38bdf8" stroke-width="3"/>
                <!-- Zone 3: Chin & Soul Patch -->
                <ellipse cx="210" cy="312" rx="58" ry="34"
                         fill="${step >= 3 ? 'rgba(168,85,247,0.38)' : 'none'}" stroke="#a855f7" stroke-width="3"/>
                <!-- Lip Cutout Protection -->
                <path d="M168 248 Q210 235 252 248 Q210 272 168 248 Z"
                      fill="#b91c1c" stroke="${step >= 4 ? '#4ade80' : '#94a3b8'}" stroke-width="${step >= 4 ? 5 : 2}"/>
                <text x="210" y="54" text-anchor="middle" fill="#fde68a" font-size="22" font-weight="900">5 區解剖分區 × 478 點防穿幫</text>
                <text x="210" y="395" text-anchor="middle" fill="#86efac" font-size="20" font-weight="800">${step >= 4 ? '✅ 嘴唇外緣挖空保護啟動（轉頭零閃爍）' : '逐層疊加立體毛流…'}</text>
              </svg>
            </div>
          </div>`;
      }

      case 'gapCompare': {
        return `
          <div style="position:absolute;top:92px;left:56px;width:1480px;opacity:${s.toFixed(2)}">
            <div class="hs-card" style="padding:20px 26px">
              <div class="hs-kicker">GATE 2 (下) // 連改 17 版真實除錯鐵證</div>
              <div class="hs-h1">抓出臉頰刺眼白縫 → 升級 64 條頭型變形＋自動耳後底髮補縫</div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px">
                <div style="position:relative;border:4px solid #ef4444;border-radius:14px;overflow:hidden;background:#e6e3de">
                  <img src="./media/cmp_v12_face.jpg" style="width:100%;height:480px;object-fit:contain;display:block" alt="v12">
                  <div style="position:absolute;top:14px;left:14px" class="hs-pill red">v12 翻車：下顎兩側漏白縫 ❌</div>
                  <svg style="position:absolute;inset:0;width:100%;height:100%" viewBox="0 0 700 480">
                    <ellipse cx="272" cy="272" rx="34" ry="52" fill="none" stroke="#ff3b30" stroke-width="7"/>
                    <ellipse cx="428" cy="272" rx="34" ry="52" fill="none" stroke="#ff3b30" stroke-width="7"/>
                  </svg>
                </div>
                <div style="position:relative;border:4px solid #22c55e;border-radius:14px;overflow:hidden;background:#e6e3de">
                  <img src="./media/cmp_v16_face.jpg" style="width:100%;height:480px;object-fit:contain;display:block" alt="v16">
                  <div style="position:absolute;top:14px;left:14px" class="hs-pill green">v16 修復：自動補縫＋同步染冷茶棕 ✅</div>
                  <svg style="position:absolute;inset:0;width:100%;height:100%" viewBox="0 0 700 480">
                    <ellipse cx="272" cy="272" rx="34" ry="52" fill="none" stroke="#4ade80" stroke-width="7"/>
                    <ellipse cx="428" cy="272" rx="34" ry="52" fill="none" stroke="#4ade80" stroke-width="7"/>
                  </svg>
                </div>
              </div>
            </div>
          </div>`;
      }

      case 'starPip': {
        const isFemale = lt >= (p.femaleAt ?? 21.0);
        const src = isFemale ? './media/star_female_ref.jpg' : './media/star_male_ref.jpg';
        const cap = isFemale ? '女星焦糖大波浪原照 → 秒戴' : '韓星亞麻棕中分原照 → 秒戴';
        return `
          <div class="hs-pip" style="opacity:${s.toFixed(2)}">
            <img src="${src}" alt="star">
            <div class="hs-pip-cap">${cap}</div>
          </div>
          <div style="position:absolute;top:96px;right:340px;opacity:${s.toFixed(2)}">
            <div class="hs-pill green">🔒 0 上傳・飛航模式可用</div>
          </div>`;
      }

      case 'stylistRoast': {
        const showUpgrade = lt >= (p.upgradeAt ?? 27.0);
        return `
          <div style="position:absolute;top:92px;left:56px;width:620px;opacity:${s.toFixed(2)}">
            <div class="hs-card" style="padding:22px 26px;border-color:${showUpgrade ? '#22c55e' : '#ef4444'}">
              <div class="hs-kicker">紅隊審查 // 12 年台北東區沙龍主理人 AI</div>
              <div style="margin:8px 0 14px">
                <span class="hs-stamp ${showUpgrade ? 'green' : 'red'}" style="font-size:38px">
                  ${showUpgrade ? '複評 7.6 / 10 ✅ 過關' : '初評 6.2 / 10 ❌ 打臉'}
                </span>
              </div>
              <div style="display:flex;flex-direction:column;gap:10px;font-size:21px;font-weight:800">
                <div>${showUpgrade ? '✅ 已補：男女建議自動分流（不亂推落腮鬍）' : '❌ 吐槽 1：示範女竟然還推薦留短落腮鬍？'}</div>
                <div>${showUpgrade ? '✅ 已補：色度漂退＋推剪漸層＋個人髮質欄' : '❌ 吐槽 2：溝通卡沒寫幾度色、推剪與髮質'}</div>
                <div>${showUpgrade ? '✅ 已補：8 度奶茶棕提亮＋底部側面照提醒' : '❌ 吐槽 3：黑髮染奶茶棕太暗會誤導客人'}</div>
              </div>
            </div>
          </div>`;
      }

      case 'anvilAudit': {
        return `
          <div style="position:absolute;top:110px;left:56px;width:1460px;opacity:${s.toFixed(2)}">
            <div class="hs-card" style="padding:26px 32px">
              <div class="hs-kicker">PUREANVIL 鐵砧三指標誠實體檢</div>
              <div class="hs-h1">免費離線版很爽，但真實物理極限我直接講明</div>
              <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-top:16px">
                <div style="background:rgba(5,46,22,0.88);border:2.5px solid #22c55e;border-radius:14px;padding:20px">
                  <div style="font-size:28px;font-weight:900;color:#86efac">🟢 重現度：可複用</div>
                  <p style="font-size:20px;margin-top:10px;line-height:1.5">100% 本機確定性演算法，開飛航模式照常跑、每次結果一致。</p>
                </div>
                <div style="background:rgba(5,46,22,0.88);border:2.5px solid #22c55e;border-radius:14px;padding:20px">
                  <div style="font-size:28px;font-weight:900;color:#86efac">🟢 可控度：可複用</div>
                  <p style="font-size:20px;margin-top:10px;line-height:1.5">24 款髮型＋10 色＋8 款鬍型獨立滑桿微調，改 10% 不炸另外 90%。</p>
                </div>
                <div style="background:rgba(113,63,18,0.90);border:2.5px solid #facc15;border-radius:14px;padding:20px">
                  <div style="font-size:28px;font-weight:900;color:#fde047">🟡 長久度：半可控</div>
                  <p style="font-size:20px;margin-top:10px;line-height:1.5">純前端 2D 僅支援正面視角，無側面漸層／後腦杓；雜亂參考照需手動微調。</p>
                </div>
              </div>
            </div>
          </div>`;
      }

      case 'checklist': {
        const activeRow = lt < 9.5 ? 0 : lt < 19.0 ? 1 : lt < 28.5 ? 2 : 3;
        const rows = [
          ['1. 挑參考照', '正臉・背景乾淨・臉型比例接近', '不管是丟工具或給設計師，翻車率砍半'],
          ['2. 剪染溝通', '對齊色度／要不要漂／漸層高度', '別再只說「修一點點」，直接帶溝通卡'],
          ['3. AI 做工具', '加派「10 年領域老鳥」紅隊抓漏', '跳出開發者盲區，品質直接拉升一檔'],
        ];
        return `
          <div style="position:absolute;top:96px;left:56px;width:1500px;opacity:${s.toFixed(2)}">
            <div class="hs-card" style="padding:26px 32px;border-color:#f2b544">
              <div style="display:flex;justify-content:space-between;align-items:center">
                <div class="hs-kicker">📸 建議截圖保存 // 不寫程式也能抄作業的 3 條防踩雷清單</div>
                <span class="hs-pill gold" style="font-size:18px;padding:6px 14px">免費網址在說明欄</span>
              </div>
              <table class="hs-table">
                <thead><tr><th style="width:18%">情境</th><th style="width:40%">直接抄這招</th><th style="width:42%">避坑效果</th></tr></thead>
                <tbody>
                  ${rows.map((r, i) => `
                    <tr class="${activeRow === 3 ? 'lit' : (i === activeRow ? 'lit' : 'dim')}">
                      <td style="color:#fde68a;font-weight:900">${r[0]}</td>
                      <td><span class="hs-copy-tag">必做</span>${r[1]}</td>
                      <td>${r[2]}</td>
                    </tr>`).join('')}
                </tbody>
              </table>
            </div>
          </div>`;
      }

      case 'shortsBanner': {
        return `
          <div style="position:absolute;top:150px;left:44px;right:44px;text-align:center;opacity:${s.toFixed(2)}">
            ${p.pipImg ? `
            <div style="display:inline-flex;align-items:center;gap:14px;background:rgba(15,20,30,0.92);border:4px solid #f2b544;border-radius:18px;padding:10px 18px;margin-bottom:14px;box-shadow:0 12px 30px rgba(0,0,0,0.6)">
              <img src="${p.pipImg}" style="width:110px;height:130px;object-fit:cover;border-radius:10px" alt="ref">
              <div style="text-align:left">
                <div style="font-size:20px;color:#fde68a;font-weight:900">明星原照</div>
                <div style="font-size:28px;color:#fff;font-weight:900">→ 1 秒本機摳戴</div>
              </div>
            </div>` : ''}
            <div style="display:inline-block;background:${p.bg || 'rgba(15,20,30,0.90)'};border:4px solid ${p.border || '#f2b544'};border-radius:18px;padding:16px 26px;font-size:36px;font-weight:900;color:#fff;box-shadow:0 12px 30px rgba(0,0,0,0.6)">
              ${p.text || ''}
            </div>
          </div>
          ${p.ctaBottom ? `
          <div style="position:absolute;bottom:235px;left:44px;right:44px;text-align:center;opacity:${s.toFixed(2)}">
            <div class="hs-pill green" style="font-size:30px;padding:14px 28px">↙ 點左下角「相關影片」免費領取！</div>
          </div>` : ''}`;
      }

      default:
        return '';
    }
  }

  R.hsOverlays = function ({ stage, scene }) {
    const el = document.createElement('div');
    el.className = 'hs-layer';
    stage.appendChild(el);
    const panels = scene.hsPanels || [];
    const recOffset = scene.recOffset || 0;
    let lastKey = '';

    return function (t) {
      // Maintain continuous REC timecode across spliced parts
      const tc = stage.querySelector('.crt-hud-tr .tc');
      if (tc) tc.textContent = fmtRec(recOffset + t);

      const active = panels.filter((p) => t >= p.t && t < p.t + p.d);
      if (!active.length) {
        if (lastKey !== '') { el.innerHTML = ''; lastKey = ''; }
        return;
      }
      // Quantize lt slightly (30fps step) to avoid pointless DOM churn
      const key = active.map((p) => `${p.kind}:${Math.floor((t - p.t) * 15)}`).join('|');
      if (key === lastKey) return;
      lastKey = key;
      el.innerHTML = active.map((p) => renderPanel(p, t - p.t)).join('');
    };
  };
})();
