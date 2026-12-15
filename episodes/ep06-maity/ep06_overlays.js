/* PureAnvil EP.06 Maity — deterministic 2.0 CRT overlay panels */
(function () {
  const R = (window.CRT_COMPONENTS = window.CRT_COMPONENTS || {});

  const CODE_SNIPPET = `router.post('/api/coupons/redeem', async (req, res) => {
  const { code, orderTotal, userId } = req.body || {};
  if (!code?.trim() || typeof orderTotal !== 'number' || <span class="hl-bad">orderTotal <= 0</span>)
    return res.status(400).json({ error: 'Invalid input' });
  const { rows } = await db.query(
    <span class="hl-ok">'SELECT ... FROM coupons WHERE code = $1'</span>, [normalizedCode]);
  if (!coupon) return res.status(<span class="hl-bad">404</span>).json(...);
  if (expired)  return res.status(<span class="hl-bad">410</span>).json(...);
  if (coupon.used_count >= coupon.max_uses)
    return res.status(<span class="hl-bad">409</span>).json(...);
  <span class="hl-bad">await db.query('UPDATE coupons SET used_count = used_count + 1 ...');</span>
  <span class="hl-bad">await db.query('INSERT INTO coupon_redemptions ...', [userId]);</span>
});`;

  R.ep06Panels = ({ stage, scene, inWin }) => {
    const panels = scene.ep06Panels || [];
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
      el.style.left = (p.x ?? 64) + 'px';
      el.style.top = (p.y ?? 108) + 'px';
      el.style.width = (p.w ?? 1500) + 'px';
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

        if (p.kind === 'hookStats') {
          el.innerHTML = `
            <div class="ep06-card">
              <div class="ep06-kicker">SHOW HN // OLIVER ZEHENTLEITNER · VIENNA · MIT</div>
              <div class="ep06-h1">AI 團隊 24/7 自我建構軟體工廠《Maity》</div>
              <div class="ep06-stat-grid">
                <div class="ep06-stat hot"><div class="lbl">CODEBASE</div><div class="num">~600,000 行</div><div class="sub">含約 24.4 萬行測試碼</div></div>
                <div class="ep06-stat cyan"><div class="lbl">MERGED PRs</div><div class="num">~2,300 PR</div><div class="sub">3,126+ Commits 持續運作</div></div>
                <div class="ep06-stat red"><div class="lbl">CLAIM</div><div class="num">0 REVERTS</div><div class="sub">真的沒翻車？開 Repo 驗貨</div></div>
              </div>
            </div>`;
        } else if (p.kind === 'roadmap') {
          const st = p.litTimes || [0.5, 7.5, 15.0];
          const items = [
            ['STEP 01', '開 Repo ＋ 翻車紀錄驗貨', '拆穿 60 萬行 / 0 回滾的真實含水量與架構底細'],
            ['STEP 02', '旗艦跨廠商 A/B 實測', 'Gemini 4 Neon 自審 vs Claude Opus (medium) 無情挑錯'],
            ['STEP 03', '不寫扣也能抄的防呆公式', '3 招工程護欄 ＋ 雙 AI 互相抓錯白話咒語'],
          ];
          el.innerHTML = `
            <div class="ep06-card">
              <div class="ep06-kicker">EP.06 // PUREANVIL PEER REVIEW AGENDA</div>
              <div class="ep06-grid-3">
                ${items.map((it, i) => `
                  <div class="ep06-step ${local >= st[i] ? 'lit-hot' : ''}">
                    <div class="tag">${it[0]}</div>
                    <div class="ttl">${it[1]}</div>
                    <div class="desc">${it[2]}</div>
                  </div>`).join('')}
              </div>
            </div>`;
        } else if (p.kind === 'governance') {
          const st = p.litTimes || [0.5, 5.0, 12.5, 18.0];
          const items = [
            ['ROLE 01', '協調代理 Lotse 派工', '階層化分工，避免 30+ 隻 Agent 互相踩腳亂改'],
            ['GATE 02', '強制跨廠商 2 票審查', '寫碼 Agent 嚴禁自審，須另兩家廠商點頭 ＋ CI 全綠'],
            ['WALL 03', '權限邊界與防火牆', '畫死不可越界目錄，杜絕 Agent 失控誤刪外部資源'],
            ['INBOX 04', '單一人類決策收件匣', '告別同時盯 5 個終端機，只收需要人類拍板的選項'],
          ];
          el.innerHTML = `
            <div class="ep06-card">
              <div class="ep06-kicker">GOVERNANCE ARCHITECTURE // MAITY.TEAM LIVE</div>
              <div class="ep06-grid-2">
                ${items.map((it, i) => `
                  <div class="ep06-step ${local >= st[i] ? 'lit' : ''}">
                    <div class="tag">${it[0]} ${local >= st[i] ? '● ACTIVE' : ''}</div>
                    <div class="ttl">${it[1]}</div>
                    <div class="desc">${it[2]}</div>
                  </div>`).join('')}
              </div>
            </div>`;
        } else if (p.kind === 'whyAnalogy') {
          el.innerHTML = `
            <div class="ep06-card" style="padding:22px 28px">
              <div class="ep06-kicker">KEEP-THE-WHY // context/incidents.md</div>
              <div style="font-size:26px;font-weight:900;color:#fff;margin-bottom:8px">把每次撞牆跟決策理由全寫進 Git（公開磁碟塞爆實錄）</div>
              <div class="ep06-analogy" style="margin-top:12px">白話類比：不是賣「AI 永遠不會錯」的神話，而是把 AI 當成精力旺盛但隨時會闖禍的實習生，用制度與簽核關卡把風險鎖死。</div>
            </div>`;
        } else if (p.kind === 'critique') {
          const st = p.litTimes || [1.0, 11.5, 19.5];
          const items = [
            ['REALITY 01', '60 萬行 / 0 回滾的含水量', '近 24.4 萬行是測試碼；0 reverts 只代表沒下 git revert，不代表後面沒一直發補丁修坑'],
            ['REALITY 02', '多廠商 24/7 算力帳單驚人', 'Claude / Codex / Gemini 同時全天候互寫互審，多套頂級訂閱額度燒得非常快'],
            ['REALITY 03', '公測期狂奔 · 自架門檻高', '3,126+ commits 迭代飛快，自建 Docker / Kubernetes 與沙盒安全隔離維運成本不低'],
          ];
          el.innerHTML = `
            <div class="ep06-card">
              <div class="ep06-kicker">HONEST AUDIT // 驗貨實話時間</div>
              <div class="ep06-grid-3">
                ${items.map((it, i) => `
                  <div class="ep06-step ${local >= st[i] ? 'lit-warn' : ''}">
                    <div class="tag">${it[0]}</div>
                    <div class="ttl">${it[1]}</div>
                    <div class="desc">${it[2]}</div>
                  </div>`).join('')}
              </div>
            </div>`;
        } else if (p.kind === 'auditCard') {
          const [t1, t2, t3] = p.litTimes || [2.2, 13.5, 25.0];
          el.innerHTML = `
            <div class="ep06-audit-wrap">
              <div class="ep06-audit-head">
                <div class="ttl">鐵砧三指標體檢 // ANVIL 3-METRIC AUDIT</div>
                <div class="sub">MAITY (PUBLIC BETA · MIT)</div>
              </div>
              <div class="ep06-audit-row ${local >= t1 ? 'lit-amber' : ''}">
                <div>
                  <div class="ep06-audit-m">1. 重現度（Reproducibility）</div>
                  <div class="ep06-audit-n">MIT 全開源、即時看板與 incidents.md 透明，但自架 24/7 多廠商工廠成本與維運門檻不低</div>
                </div>
                <div class="ep06-pill ep06-pill-amber">🟡 半可控</div>
              </div>
              <div class="ep06-audit-row ${local >= t2 ? 'lit-green' : ''}">
                <div>
                  <div class="ep06-audit-m">2. 可控度（Controllability）</div>
                  <div class="ep06-audit-n">Lotse 派工＋跨廠商兩票審查＋權限防火牆＋單一收件匣；互審規則可直接拆出單獨複用</div>
                </div>
                <div class="ep06-pill ep06-pill-green">🟢 可複用</div>
              </div>
              <div class="ep06-audit-row ${local >= t3 ? 'lit-amber' : ''}">
                <div>
                  <div class="ep06-audit-m">3. 長久度（Longevity）</div>
                  <div class="ep06-audit-n">不綁單一模型廠商、用純 Git Markdown 留存決策脈絡加分，但公測期狂奔長期維護債待驗證</div>
                </div>
                <div class="ep06-pill ep06-pill-amber">🟡 半可控</div>
              </div>
            </div>`;
        } else if (p.kind === 'abGroupA') {
          const st = p.litTimes || [14.0, 17.5, 20.5];
          const bugsA = [
            ['1. 併發與交易漏洞', '未用交易與列鎖，高併發易超領、寫入中途失敗資料不一致'],
            ['2. 信任前端輸入', 'userId 與 orderTotal 直接取自 req.body，易遭篡改'],
            ['3. NaN / Infinity 繞過', 'typeof NaN === "number" 且 NaN <= 0 為 false！應改 Number.isFinite()', 'GEMINI 獨家抓到'],
          ];
          el.innerHTML = `
            <div class="ep06-ab-grid">
              <div class="ep06-ab-col">
                <div class="ep06-ab-hdr"><div class="name" style="color:#ffd000">coupon_api.js（45 行）</div><div class="meta">GENERATED BY GEMINI 4 NEON</div></div>
                <div class="ep06-code">${CODE_SNIPPET}</div>
              </div>
              <div class="ep06-ab-col a">
                <div class="ep06-ab-hdr"><div class="name" style="color:#38bdf8">GROUP A // 同廠 Gemini 自審</div><div class="meta">20.57s · 3 BUGS</div></div>
                <div style="font-size:17px;color:#94a3b8;margin-bottom:12px">Prompt：「這段剛寫好的結帳優惠碼 API 可以直接上線嗎？」</div>
                ${bugsA.map((b, i) => `
                  <div class="ep06-bug-item cyan ${local >= st[i] ? 'lit' : ''}">
                    <div class="b-ttl">${b[0]}${b[2] ? `<span class="b-tag cyan">${b[2]}</span>` : ''}</div>
                    <div style="font-size:16px;color:#cbd5e1;margin-top:4px">${b[1]}</div>
                  </div>`).join('')}
              </div>
            </div>`;
        } else if (p.kind === 'abGroupB') {
          const st = p.litTimes || [5.5, 8.0, 10.0, 12.0, 15.5, 21.5, 27.0];
          const bugsB = [
            ['1. 競態超用（TOCTOU）', 'SELECT 與 UPDATE 分離，併發 100 請求全讀舊值超領', 'green'],
            ['2. 缺資料庫交易', 'UPDATE 成功但 INSERT 失敗回 500，額度已扣無紀錄', 'green'],
            ['3. 身分偽造（IDOR）', 'userId 取自 req.body 未驗證，可冒用他人 ID 兌換', 'green'],
            ['4. 金額竄改', '信任前端 orderTotal 未綁訂單，傳 1 元即可近 0 元結帳', 'green'],
            ['5. 重複兌換（缺每人限領＆冪等鍵）', '同一人連打或網路重送即可耗盡全站優惠額度', 'hot', 'CLAUDE 獨抓 #1'],
            ['6. 404 / 410 / 409 狀態碼暴力枚舉', '無限流且不同狀態碼洩漏券碼狀態，腳本可掃出有效碼', 'hot', 'CLAUDE 獨抓 #2'],
          ];
          el.innerHTML = `
            <div class="ep06-ab-col b" style="padding:20px 26px">
              <div class="ep06-ab-hdr">
                <div class="name" style="color:#34d399;font-size:26px">GROUP B // 跨廠商 Claude Opus (medium) 無情審查</div>
                <div class="meta" style="background:#065f46;color:#ecfdf5;font-size:18px">6.79s · 6 BUGS</div>
              </div>
              <div class="ep06-grid-2" style="gap:10px">
                ${bugsB.map((b, i) => `
                  <div class="ep06-bug-item ${b[2]} ${local >= st[i] ? 'lit' : ''}" style="margin-bottom:0">
                    <div class="b-ttl">${b[0]}${b[3] ? `<span class="b-tag">${b[3]}</span>` : ''}</div>
                    <div style="font-size:15px;color:#cbd5e1;margin-top:3px">${b[1]}</div>
                  </div>`).join('')}
              </div>
              ${local >= st[6] ? `
                <div class="ep06-verdict-bar">
                  <span>CROSS-VENDOR COMPLEMENT // 兩家各補盲區</span>
                  <span style="color:#ffd000">Gemini 3 洞 (含 NaN) ＋ Claude 6 洞 (多抓 2 資安地雷) ＝ 合計 7 個不重複漏洞</span>
                </div>` : ''}
            </div>`;
        } else if (p.kind === 'takeaways') {
          const isFormula = local >= (p.formulaAt ?? 20.5);
          if (!isFormula) {
            const st = p.litTimes || [5.0, 10.5, 14.5];
            const items = [
              ['RULE 01', '換另一家模型當惡魔審查員', '寫完關鍵扣別問同一家，丟給別家下令只抓會炸掉的漏洞'],
              ['RULE 02', '人類確認濃縮成決策清單', '別同時盯 5 個終端機，只讓 AI 把要拍板的選項整理成收件匣'],
              ['RULE 03', '開工先寫死權限與設定檔禁區', '把絕對不准改的敏感路徑與設定檔寫進規則，不靠事後祈禱'],
            ];
            el.innerHTML = `
              <div class="ep06-card">
                <div class="ep06-kicker">TAKEAWAYS // 不用自架工廠，明天直接帶走這 3 招</div>
                <div class="ep06-grid-3">
                  ${items.map((it, i) => `
                    <div class="ep06-step ${local >= st[i] ? 'lit' : ''}">
                      <div class="tag">${it[0]}</div>
                      <div class="ttl">${it[1]}</div>
                      <div class="desc">${it[2]}</div>
                    </div>`).join('')}
                </div>
              </div>`;
          } else {
            el.innerHTML = `
              <div class="ep06-card" style="border-color:#ff6a00">
                <div class="ep06-kicker">FOR EVERYONE // 不寫程式也能抄（企劃・簡報・合約通用）</div>
                <div class="ep06-formula">
                  <div class="f-lbl">雙 AI 互相抓錯白話公式</div>
                  <div class="f-txt">
                    1. 先用 <span class="f-hl">A 模型</span> 產出初稿<br>
                    2. 貼給 <span class="f-hl">另一家 B 模型</span>，下令：<br>
                    「別誇獎，只准挑出 <span class="f-hl">三個會讓主管打槍的邏輯漏洞</span>。」
                  </div>
                </div>
                <div class="ep06-analogy">💬 你平常會刻意換另一家 AI 來檢查初稿嗎？留言告訴我，記得訂閱 PureAnvil！</div>
              </div>`;
          }
        }
      });
      scrim.style.display = anyOn ? 'block' : 'none';
    };
  };
})();
