/* PureAnvil EP.08 Wrapped for Claude Code — deterministic 2.1 CRT overlay panels */
(function () {
  const R = (window.CRT_COMPONENTS = window.CRT_COMPONENTS || {});

  R.ep08Panels = ({ stage, scene, inWin }) => {
    const panels = scene.ep08Panels || [];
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
      el.style.left = (p.x ?? 64) + 'px';
      el.style.top = (p.y ?? 108) + 'px';
      el.style.width = (p.w ?? 1480) + 'px';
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

        if (p.kind === 'hook') {
          el.innerHTML = `
            <div class="ep08-card">
              <div class="ep08-kicker">OPEN SOURCE // DOGUKANK · MIT · PURE JS + GO 1.24</div>
              <div class="ep08-h1">Wrapped for Claude Code：一行指令做你的 AI 年度回顧</div>
              <div class="ep08-cmd">$ npx wrapped-for-claude</div>
              <div class="ep08-grid-3">
                <div class="ep08-stat hot"><div class="lbl">STORY SLIDES</div><div class="num">19 頁互動卡</div><div class="sub">時數・連續天數・API 價值</div></div>
                <div class="ep08-stat green"><div class="lbl">CLAIM</div><div class="num">0 後端上傳</div><div class="sub">純本機掃描 ~/.claude</div></div>
                <div class="ep08-stat red"><div class="lbl">ENGINEER CHECK</div><div class="num">真的沒偷傳？</div><div class="sub">架伺服器拿 Chrome 實測</div></div>
              </div>
            </div>`;
        } else if (p.kind === 'roadmap') {
          const st = p.litTimes || [0.5, 7.5, 14.5];
          const items = [
            ['TEST 01', '真實 Chrome 隱私 A/B 實測', '本機架伺服器監聽：?cc= 問號參數 vs #cc= 井字號 Fragment'],
            ['TRAP 02', '揭露 30 天日誌自動清檔陷阱', '為什麼跑完年度回顧，Token 跟 API 價值卻只剩一個月？'],
            ['RULE 03', '不寫程式也能用的 3 步防雷法', '檢查任何本機 AI 小工具有沒有偷傳資料的萬用步驟'],
          ];
          el.innerHTML = `
            <div class="ep08-card">
              <div class="ep08-kicker">EP.08 // PUREANVIL PRIVACY AUDIT AGENDA</div>
              <div class="ep08-grid-3">
                ${items.map((it, i) => `
                  <div class="ep08-step ${local >= st[i] ? 'lit-hot' : ''}">
                    <div class="tag">${it[0]}</div>
                    <div class="ttl">${it[1]}</div>
                    <div class="desc">${it[2]}</div>
                  </div>`).join('')}
              </div>
            </div>`;
        } else if (p.kind === 'privacyArch') {
          const st = p.litTimes || [0.5, 8.5, 17.5, 24.5];
          const items = [
            ['STEP 01', '純 JS 本機掃描統計', 'npx wrapped-for-claude 只在本機算總數，零依賴、免下載後端'],
            ['STEP 02', '#cc= 井字號本機傳值', 'RFC 3986 瀏覽器標準：# 後面絕不送進 HTTP 請求，讀完立刻清空網址列'],
            ['STEP 03', '--phone 端對端加密短鏈', 'AES-256-GCM 加密上傳密文，解密金鑰藏在 #k= 後面，伺服器也解不開'],
            ['STEP 04', '24 小時自動銷毀', '手機短鏈密文 24h 自動刪除；公開分享卡也附瀏覽器端刪除金鑰'],
          ];
          el.innerHTML = `
            <div class="ep08-card">
              <div class="ep08-kicker">STRONG ACCEPT #1 // ZERO-UPLOAD PRIVACY ARCHITECTURE</div>
              <div class="ep08-grid-2">
                ${items.map((it, i) => `
                  <div class="ep08-step ${local >= st[i] ? 'lit' : ''}">
                    <div class="tag">${it[0]} ${local >= st[i] ? '● VERIFIED' : ''}</div>
                    <div class="ttl">${it[1]}</div>
                    <div class="desc">${it[2]}</div>
                  </div>`).join('')}
              </div>
            </div>`;
        } else if (p.kind === 'dryRun') {
          const showOff = local >= (p.offlineAt ?? 16.5);
          el.innerHTML = `
            <div class="ep08-card">
              <div class="ep08-kicker">STRONG ACCEPT #2 // VERIFIABLE TRUST (--dry-run & --offline)</div>
              <div class="ep08-grid-2">
                <div class="ep08-term good">
                  <div style="color:#6ee7b7;font-weight:900;margin-bottom:8px">$ npx wrapped-for-claude --dry-run</div>
                  <div>• 不開瀏覽器・不連網・先驗完整聚合 JSON</div>
                  <div>• 僅含統計數字與工具名稱（如 Bash / Edit）</div>
                  <div style="color:#ffd000;margin-top:6px">✓ 0 聊天標題・0 提示詞內容・0 檔案路徑</div>
                </div>
                <div class="ep08-term ${showOff ? 'good' : ''}" style="opacity:${showOff ? 1 : 0.25}">
                  <div style="color:#38bdf8;font-weight:900;margin-bottom:8px">$ npx wrapped-for-claude --offline</div>
                  <div>• 啟動本機 127.0.0.1 隨機埠靜態頁</div>
                  <div>• 附一次性啟動碼 ＋ Host/Origin 嚴格檢核</div>
                  <div style="color:#6ee7b7;margin-top:6px">✓ 完全零外連・關閉分頁自動停機</div>
                </div>
              </div>
            </div>`;
        } else if (p.kind === 'trap30Days') {
          const showFix = local >= (p.fixAt ?? 16.0);
          const showGa = local >= (p.gaAt ?? 27.5);
          el.innerHTML = `
            <div class="ep08-card" style="border-color:#ef4444">
              <div class="ep08-kicker" style="color:#f87171">REALITY CHECK // 30 天日誌清檔陷阱與公開版統計</div>
              <div class="ep08-grid-3">
                <div class="ep08-step lit-red">
                  <div class="tag">TRAP 01 // 30 天自動刪除</div>
                  <div class="ttl">cleanupPeriodDays: 30</div>
                  <div class="desc">Claude Code 預設 30 天就清掉詳細對話檔，Token／API 價值只剩最近一個月！</div>
                </div>
                <div class="ep08-step ${showFix ? 'lit-warn' : ''}">
                  <div class="tag">FIX 02 // 只能救明年</div>
                  <div class="ttl">--keep-year (365 天)</div>
                  <div class="desc">寫入 ~/.claude/settings.json 改留 365 天，但已刪掉的歷史紀錄永遠救不回</div>
                </div>
                <div class="ep08-step ${showGa ? 'lit-warn' : ''}">
                  <div class="tag">NOTE 03 // 公開版有分析</div>
                  <div class="ttl">GA / PostHog 瀏覽量</div>
                  <div class="desc">雖收不到 # 後數據，但追求 100% 零追蹤請直接開 --offline 本機模式</div>
                </div>
              </div>
            </div>`;
        } else if (p.kind === 'auditCard') {
          const [t1, t2, t3] = p.litTimes || [3.0, 12.0, 23.0];
          el.innerHTML = `
            <div class="ep08-audit-wrap">
              <div class="ep08-audit-head">
                <div class="ttl">鐵砧三指標體檢 // ANVIL 3-METRIC AUDIT</div>
                <div class="sub">WRAPPED FOR CLAUDE CODE (MIT)</div>
              </div>
              <div class="ep08-audit-row ${local >= t1 ? 'lit-green' : ''}">
                <div>
                  <div class="ep08-audit-m">1. 重現度（Reproducibility）</div>
                  <div class="ep08-audit-n">MIT 全開源、純 JS 零依賴一行 npx 直接跑，附 --dry-run 確定性驗收</div>
                </div>
                <div class="ep08-pill ep08-pill-green">🟢 可複用</div>
              </div>
              <div class="ep08-audit-row ${local >= t2 ? 'lit-green' : ''}">
                <div>
                  <div class="ep08-audit-m">2. 可控度（Controllability）</div>
                  <div class="ep08-audit-n">#cc= 不離機＋AES-256-GCM 手機短鏈＋--offline 本機模式＋刪除金鑰，開關徹底</div>
                </div>
                <div class="ep08-pill ep08-pill-green">🟢 可複用</div>
              </div>
              <div class="ep08-audit-row ${local >= t3 ? 'lit-amber' : ''}">
                <div>
                  <div class="ep08-audit-m">3. 長久度（Longevity）</div>
                  <div class="ep08-audit-n">受限於 Claude Code 30 天清檔政策，且仰賴本機 JSONL 日誌格式不改版</div>
                </div>
                <div class="ep08-pill ep08-pill-amber">🟡 半可控</div>
              </div>
            </div>`;
        } else if (p.kind === 'abGroupA') {
          const showReq = local >= 5.0;
          const showLeak = local >= (p.leakAt ?? 14.0);
          el.innerHTML = `
            <div class="ep08-card" style="border-color:#ef4444">
              <div class="ep08-kicker" style="color:#f87171">GROUP A // 一般網頁問號參數 (?cc=) — CHROME 真實封包監聽</div>
              <div class="ep08-grid-2">
                <div class="ep08-term bad" style="font-size:15px;line-height:1.55">
                  <div style="color:#f87171;font-weight:900;font-size:19px;margin-bottom:8px">🔴 SERVER ACCESS LOG (127.0.0.1:64600)</div>
                  <div style="color:#94a3b8">$ node episodes/ep08-wrapped-claude/ab/run_ab.mjs</div>
                  <div style="color:#94a3b8">[17:04:12.104] Listening on http://127.0.0.1:64600</div>
                  ${showReq ? `
                    <div class="ep08-url-box" style="font-size:14px;color:#fecaca;border-color:#ef4444">
                      [17:04:12.418] <span class="hl-leak">GET /wrapped?cc=eyJ5ZWFyIjoyMDI2LCJzZXNzaW9ucyI6NDEyLCJwcm9tcHRzIjo2ODkwLCJhcGlWYWx1ZVVzZCI6MTg0Mi41LCJ0b3BUb29sIjoiQmFzaCIsInN0cmVha0RheXMiOjM3LCJjbGVhbnVwUGVyaW9kRGF5cyI6MzB9</span> HTTP/1.1 200
                    </div>
                    <div>[LOG] urlBytesReceivedByServer: <b style="color:#fbbf24">228 bytes</b></div>
                    <div>[LOG] leakedPayloadBytes: <b style="color:#f87171">216 / 216 bytes (100% LEAKED ❌)</b></div>
                    <div style="color:#fca5a5">[DECODED] {"year":2026,"sessions":412,"prompts":6890,"apiValueUsd":1842.5}</div>
                  ` : `<div style="color:#64748b">[WAITING] Waiting for Chrome request...</div>`}
                </div>
                <div class="ep08-term" style="opacity:${showLeak ? 1 : 0.3}">
                  <div style="color:#fbbf24;font-weight:900;font-size:21px;margin-bottom:10px">⚠️ 為什麼問號參數會外洩？</div>
                  <div style="margin-bottom:6px">1. 整段 <b>216 bytes</b> 完整寫入後端伺服器 Access Log</div>
                  <div style="margin-bottom:6px">2. 一路留存在 CDN / 反向代理 / 企業防火牆紀錄</div>
                  <div style="margin-bottom:6px">3. 被第三方分析工具（GA / PostHog）自動收走</div>
                  <div>4. 完整殘留在瀏覽器網址列與歷史紀錄</div>
                </div>
              </div>
            </div>`;
        } else if (p.kind === 'abGroupB') {
          const showReq = local >= 3.5;
          const showClient = local >= (p.clientAt ?? 12.5);
          el.innerHTML = `
            <div class="ep08-card" style="border-color:#10b981">
              <div class="ep08-kicker" style="color:#34d399">GROUP B // WRAPPED 井字號傳值 (#cc=) — CHROME 真實封包監聽</div>
              <div class="ep08-grid-2">
                <div class="ep08-term good" style="font-size:15px;line-height:1.55">
                  <div style="color:#34d399;font-weight:900;font-size:19px;margin-bottom:8px">🟢 SERVER ACCESS LOG (127.0.0.1:64600)</div>
                  <div style="color:#94a3b8">$ chrome "http://127.0.0.1:64600/wrapped#cc=eyJ5ZWFy..."</div>
                  ${showReq ? `
                    <div class="ep08-url-box" style="font-size:16px;color:#6ee7b7;border-color:#10b981">
                      [17:04:13.802] <span class="hl-safe">GET /wrapped</span> HTTP/1.1 200 OK
                    </div>
                    <div>[LOG] urlBytesReceivedByServer: <b style="color:#6ee7b7">8 bytes</b></div>
                    <div>[LOG] containsPayload: <b style="color:#6ee7b7">false</b></div>
                    <div>[LOG] leakedPayloadBytes: <b style="color:#d4ff3a">0 / 216 bytes (ZERO LEAK ✅)</b></div>
                  ` : `<div style="color:#64748b">[WAITING] Waiting for Chrome request...</div>`}
                </div>
                <div class="ep08-term good" style="opacity:${showClient ? 1 : 0.3}">
                  <div style="color:#38bdf8;font-weight:900;font-size:21px;margin-bottom:10px">💻 瀏覽器端實測驗證（Client JS）</div>
                  <div style="margin-bottom:6px">• browserReadBytes: <b>216 / 216 bytes</b>（完整讀取 #cc=）</div>
                  <div style="margin-bottom:6px">• parsedSessions: <b>412 sessions / $1,842.5</b></div>
                  <div style="color:#ffd000;font-weight:900;margin-top:8px">✓ history.replaceState ➔ 網址列立刻洗淨為 /wrapped！</div>
                </div>
              </div>
            </div>`;
        } else if (p.kind === 'takeaways') {
          const isFormula = local >= (p.formulaAt ?? 18.0);
          if (!isFormula) {
            const st = p.litTimes || [3.0, 10.5];
            el.innerHTML = `
              <div class="ep08-card">
                <div class="ep08-kicker">TAKEAWAYS // 明天直接帶走這 2 招</div>
                <div class="ep08-grid-2">
                  <div class="ep08-step ${local >= st[0] ? 'lit' : ''}">
                    <div class="tag">TIP 01 // CLAUDE CODE 用戶</div>
                    <div class="ttl">設定 cleanupPeriodDays = 365</div>
                    <div class="desc">跑一次 --keep-year 鎖住整年對話紀錄，明年年底才不會只剩一個月</div>
                  </div>
                  <div class="ep08-step ${local >= st[1] ? 'lit' : ''}">
                    <div class="tag">TIP 02 // 開發隱私小工具</div>
                    <div class="ttl"># Fragment ＋ 前端 AES 加密</div>
                    <div class="desc">省後端資料庫成本，還能讓用戶透過 Network 面板親眼驗證零上傳</div>
                  </div>
                </div>
              </div>`;
          } else {
            el.innerHTML = `
              <div class="ep08-card" style="border-color:#ff6a00">
                <div class="ep08-kicker">FOR EVERYONE // 不寫程式也能抄（檢核本機 AI 小工具）</div>
                <div class="ep08-formula">
                  <div class="f-lbl">本機 AI 小工具 3 步防雷公式</div>
                  <div class="f-txt">
                    1. 先看有沒有 <span class="f-hl">開源 Repo 與 --offline 離線模式</span><br>
                    2. 跑之前先用 <span class="f-hl">--dry-run</span> 檢查輸出 JSON 內容<br>
                    3. 開瀏覽器 <span class="f-hl">Network 開發者工具</span> 確認沒有偷傳檔案！
                  </div>
                </div>
                <div class="ep08-analogy">💬 你今年大概跟 AI 聊了幾個小時或幾天呢？留言炫耀一下，記得訂閱 PureAnvil！</div>
              </div>`;
          }
        }
      });
      scrim.style.display = anyOn ? 'block' : 'none';
    };
  };
})();
