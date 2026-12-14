/* PureAnvil EP.04 custom deterministic 2.0 CRT overlay panels */
(function () {
  const R = (window.CRT_COMPONENTS = window.CRT_COMPONENTS || {});

  const AB_ROWS = [
    { id: 'c01_me_dia',       dpsnr: '+0.00 dB', dcpu: '-2.4%',   a: 'PASS',   b: 'PASS' },
    { id: 'c02_faster',       dpsnr: '-0.02 dB', dcpu: '-8.4%',   a: 'REJECT', b: 'PASS' },
    { id: 'c03_subme7',       dpsnr: '+0.58 dB', dcpu: '+14.3%',  a: 'PASS',   b: 'PASS' },
    { id: 'c04_umh_ref2',     dpsnr: '+0.95 dB', dcpu: '+46.2%',  a: 'PASS',   b: 'PASS' },
    { id: 'c05_trellis1',     dpsnr: '+0.58 dB', dcpu: '+18.4%',  a: 'PASS',   b: 'PASS' },
    { id: 'c06_preset_slow',  dpsnr: '+1.07 dB', dcpu: '+131.2%', a: 'PASS',   b: 'REJECT' },
    { id: 'c07_slower_s9',    dpsnr: '+1.12 dB', dcpu: '+152.6%', a: 'PASS',   b: 'REJECT', winA: true },
    { id: 'c08_veryfast',     dpsnr: '-0.07 dB', dcpu: '-31.9%',  a: 'REJECT', b: 'PASS' },
    { id: 'c09_ref2_hex',     dpsnr: '+0.60 dB', dcpu: '+17.2%',  a: 'PASS',   b: 'PASS' },
    { id: 'c10_superfast',    dpsnr: '-0.22 dB', dcpu: '-50.9%',  a: 'REJECT', b: 'PASS',   winB: true },
  ];

  R.ep04Panels = ({ stage, scene, inWin, clamp }) => {
    const panels = scene.ep04Panels || [];
    if (!panels.length) return null;

    const layer = document.createElement('div');
    layer.className = 'ep04-layer';
    stage.appendChild(layer);

    const nodes = panels.map((p) => {
      const el = document.createElement('div');
      el.className = 'ep04-panel';
      el.style.left = (p.x ?? 64) + 'px';
      el.style.top = (p.y ?? 108) + 'px';
      el.style.width = (p.w ?? 1500) + 'px';
      layer.appendChild(el);
      return { p, el };
    });

    const frameUrl = (prefix, local, fps, maxF) => {
      const n = (Math.floor(local * fps) % maxF) + 1;
      return `gp_frames/${prefix}_${String(n).padStart(4, '0')}.jpg`;
    };

    return (t) => {
      nodes.forEach(({ p, el }) => {
        const on = inWin(t, p);
        el.style.display = on ? 'block' : 'none';
        if (!on) return;
        const local = t - p.t;

        if (p.kind === 'codeTrap') {
          const showBranch = p.branchAt != null && local >= p.branchAt;
          const showStats = p.statsAt != null && local >= p.statsAt;
          el.innerHTML = `
            <div class="ep04-card">
              <div class="ep04-kicker">${p.kicker || 'REWARD MISSPECIFICATION // docs/three-days.md'}</div>
              <div class="ep04-code-box">quality + k * (dcpu <span class="ep04-code-hl">or 0.0</span>)</div>
              ${showBranch ? `
                <div class="ep04-branch-grid">
                  <div class="ep04-branch">
                    <div class="ep04-branch-title">情境 1：真的量完、耗時沒變</div>
                    <div class="ep04-branch-val">dcpu = 0.0 ➔ 0.0</div>
                  </div>
                  <div class="ep04-branch danger">
                    <div class="ep04-branch-title">情境 2：根本沒量時間（None）</div>
                    <div class="ep04-branch-val" style="color:#f87171">dcpu = None ➔ 0.0 ❌</div>
                  </div>
                </div>` : ''}
              ${showStats ? `
                <div class="ep04-stat-row">
                  <div class="ep04-stat-pill"><div class="lbl">3 DAYS TOTAL</div><div class="num">941 RUNS / 0 TIMED</div></div>
                  <div class="ep04-stat-pill"><div class="lbl">DAY 1 AUDIT</div><div class="num">105 RUNS ➔ 0 BOTH</div></div>
                  <div class="ep04-stat-pill"><div class="lbl">AV1 FASTER (VIDEO CALL)</div><div class="num">-29% SLOWER</div></div>
                </div>` : ''}
            </div>`;
        } else if (p.kind === 'guardrails') {
          const step = p.litTimes || [0, 3, 7, 13];
          const showAnalogy = p.analogyAt != null && local >= p.analogyAt;
          const items = [
            ['GATE 01', '#![forbid(unsafe_code)]', '核心編碼引擎與六格式 crate 全面禁寫 unsafe Rust'],
            ['GATE 02', 'nc-checkasm 位元級比對', '每支 SIMD 加速核與純量參考實作逐位元對答案'],
            ['GATE 03', '獨立標準解碼器逐格驗貨', 'AV1 Argon 3,343/3,343 · H.264 190/190 · HEVC 147/147'],
            ['GATE 04', '3 輪 cargo fuzz 模糊測試', '針對 6 解碼器跑百萬次異常輸入，抓出邊界崩潰'],
          ];
          el.innerHTML = `
            <div class="ep04-card">
              <div class="ep04-kicker">MECHANICAL GUARDRAILS // 510,000 LINES RUST · 0 HUMAN LINE-BY-LINE REVIEW</div>
              <div class="ep04-guard-list">
                ${items.map((it, idx) => `
                  <div class="ep04-guard-item ${local >= step[idx] ? 'lit' : ''}">
                    <div class="ep04-guard-tag">${it[0]} ${local >= step[idx] ? '● PASS' : ''}</div>
                    <div class="ep04-guard-name">${it[1]}</div>
                    <div class="ep04-guard-desc">${it[2]}</div>
                  </div>`).join('')}
              </div>
              ${showAnalogy ? `<div class="ep04-analogy">白話類比：沒有人工品管員的工廠，但每一關都裝了自動雷射感測器，差一微米就踢掉。</div>` : ''}
            </div>`;
        } else if (p.kind === 'auditCard') {
          const [t1, t2, t3, tCost] = p.litTimes || [0.5, 11.5, 26.0, 29.0];
          el.innerHTML = `
            <div class="ep04-audit-wrap">
              <div class="ep04-audit-head">
                <div class="ttl">鐵砧三指標體檢 // ANVIL 3-METRIC AUDIT</div>
                <div class="sub">NANOCODEC v0.13.0</div>
              </div>
              <div class="ep04-audit-row ${local >= t1 ? 'lit-green' : ''}">
                <div>
                  <div class="ep04-audit-m">1. 重現度（Reproducibility）</div>
                  <div class="ep04-audit-n">測試指令、合規數字、瀏覽器 Live Demo、連翻車 RCA 全公開</div>
                </div>
                <div class="ep04-pill ep04-pill-green">🟢 可複用</div>
              </div>
              <div class="ep04-audit-row ${local >= t2 ? 'lit' : ''}">
                <div>
                  <div class="ep04-audit-m">2. 可控度（Controllability）</div>
                  <div class="ep04-audit-n">CodecBackend 邊界清楚，但無人逐行 review，評分漏一格就集體跑偏</div>
                </div>
                <div class="ep04-pill ep04-pill-amber">🟡 半可控</div>
              </div>
              <div class="ep04-audit-row ${local >= t3 ? 'lit' : ''}">
                <div>
                  <div class="ep04-audit-m">3. 長久度（Longevity）</div>
                  <div class="ep04-audit-n">實驗性質、單核 8-bit 4:2:0、BSD 不含專利授權、勿直接商轉</div>
                </div>
                <div class="ep04-pill ep04-pill-amber">🟡 半可控</div>
              </div>
              ${local >= tCost ? `
                <div class="ep04-cost-bar">
                  <div class="ep04-cost-chip">WASM 體積：17.0 MiB（gzip 5.6 MiB）</div>
                  <div class="ep04-cost-chip">BSD-3-Clause：無視訊專利授權</div>
                  <div class="ep04-cost-chip">勿直連不受信任外部檔案</div>
                </div>` : ''}
            </div>`;
        } else if (p.kind === 'abSetup') {
          const dSrc = frameUrl('drone', local, 15, 60);
          const cSrc = frameUrl('call', local, 15, 60);
          el.innerHTML = `
            <div class="ep04-card">
              <div class="ep04-kicker">FFMPEG LIBX264 · 720P30 · 600 KBPS · 1-THREAD ZERO-LATENCY CBR</div>
              <div class="ep04-clips-grid">
                <div class="ep04-clip-card">
                  <img src="${dSrc}">
                  <div class="ep04-clip-foot"><div class="lbl">CLIP 01 // DRONE_MOTION</div><div class="val" style="color:#38bdf8">高動態雜訊</div></div>
                </div>
                <div class="ep04-clip-card">
                  <img src="${cSrc}">
                  <div class="ep04-clip-foot"><div class="lbl">CLIP 02 // VIDEO_CALL</div><div class="val" style="color:#a78bfa">靜態背景＋移動前景</div></div>
                </div>
              </div>
              <div class="ep04-stat-row" style="margin-top:16px">
                <div class="ep04-stat-pill" style="background:#0f172a;border-color:#ffd000">
                  <div class="lbl" style="color:#ffd000">DAY 0 BASELINE（preset=fast）</div>
                  <div class="num" style="font-size:30px">PSNR 43.79 dB ｜ 總耗時 1.21 秒 ｜ 10 組真實參數候選</div>
                </div>
              </div>
            </div>`;
        } else if (p.kind === 'abConsole') {
          const phase = p.phase; // 'A' or 'B'
          const bGateMode = phase === 'B' && local < (p.gateDur ?? 7.5);
          const revealA = phase === 'A' ? Math.min(10, Math.floor(local * 1.6) + 1) : 10;
          const revealB = phase === 'B' ? (bGateMode ? 10 : Math.min(10, Math.floor((local - (p.gateDur ?? 7.5)) * 1.8) + 1)) : 0;
          const showBarA = phase === 'B' || local >= 9.0;
          const barAPct = phase === 'B' ? 100 : clamp((local - 9.0) / 2.2, 0, 1) * 100;
          const showBarB = phase === 'B' && !bGateMode && local >= (p.gateDur ?? 7.5) + 4.5;
          const barBPct = showBarB ? clamp((local - ((p.gateDur ?? 7.5) + 4.5)) / 1.8, 0, 1) * 19.5 : 0;
          const showCmp = phase === 'B' && local >= (p.cmpAt ?? 16.5);

          el.innerHTML = `
            <div class="ep04-ab-grid">
              <div class="ep04-ab-col ${phase === 'A' ? 'active-a' : 'dim-keep'}">
                <div class="ep04-ab-hdr">
                  <div class="name" style="color:#f87171">GROUP A // dcpu or 0.0</div>
                  <div class="tag">${phase === 'A' ? '7/10 PASS (6 劣化)' : '冠軍慢 2.5 倍'}</div>
                </div>
                ${AB_ROWS.slice(0, revealA).map((r) => `
                  <div class="ep04-ab-row ${r.winA && showBarA ? 'hl-win-a' : (r.dcpu.startsWith('+') && r.a === 'PASS' ? 'hl-bad' : '')}">
                    <span>${r.id}</span>
                    <span>${r.dpsnr}</span>
                    <span>實測 ${r.dcpu}</span>
                    <span class="ep04-badge ${r.a === 'PASS' ? 'ep04-b-pass' : 'ep04-b-rej'}">${r.a}${r.winA && showBarA ? ' ★冠軍' : ''}</span>
                  </div>`).join('')}
                <div class="ep04-bar-box">
                  <div class="ep04-bar-lbl"><span>真實編碼耗時（基準 1.21s）</span><span style="color:#f87171">${showBarA ? '3.06s (+152.6%)' : '—'}</span></div>
                  <div class="ep04-bar-track"><div class="ep04-bar-fill" style="width:${barAPct}%;background:#ef4444"></div><div class="ep04-bar-base"></div></div>
                </div>
              </div>
              <div class="ep04-ab-col ${phase === 'B' ? 'active-b' : ''}">
                <div class="ep04-ab-hdr">
                  <div class="name" style="color:#34d399">GROUP B // FAIL-FAST ＋ 同次雙量測</div>
                  <div class="tag">${bGateMode ? '缺耗時提交測試' : (phase === 'B' ? 'SHA-256 驗證通過' : 'WAITING')}</div>
                </div>
                ${phase === 'B' ? AB_ROWS.slice(0, revealB).map((r) => `
                  <div class="ep04-ab-row ${!bGateMode && r.winB && showBarB ? 'hl-win-b' : ''}">
                    <span>${r.id}</span>
                    <span>${r.dpsnr}</span>
                    <span>${bGateMode ? 'dcpu=None' : r.dcpu}</span>
                    <span class="ep04-badge ${bGateMode ? 'ep04-b-blk' : (r.b === 'PASS' ? 'ep04-b-pass' : 'ep04-b-rej')}">${bGateMode ? 'BLOCKED' : r.b}${!bGateMode && r.winB && showBarB ? ' ★冠軍' : ''}</span>
                  </div>`).join('') : '<div style="padding:120px 20px;text-align:center;color:#64748b;font-size:24px;font-weight:800">WAITING FOR GROUP B...</div>'}
                <div class="ep04-bar-box">
                  <div class="ep04-bar-lbl"><span>真實編碼耗時（基準 1.21s）</span><span style="color:#34d399">${showBarB ? '0.60s (-50.9%)' : (bGateMode ? 'BLOCKED 10/10' : '—')}</span></div>
                  <div class="ep04-bar-track"><div class="ep04-bar-fill" style="width:${barBPct}%;background:#34d399"></div><div class="ep04-bar-base"></div></div>
                </div>
              </div>
            </div>
            ${showCmp ? `
              <div class="ep04-cmp-strip">
                <div class="ep04-cmp-cell">
                  <img src="gp_frames/cmp_c07.jpg">
                  <div class="ep04-cmp-meta"><div class="t" style="color:#f87171">A 組冠軍 c07（3.06 秒）</div><div class="s">PSNR 44.91 dB ｜ 慢 2.5 倍</div></div>
                </div>
                <div class="ep04-cmp-cell">
                  <img src="gp_frames/cmp_c10.jpg">
                  <div class="ep04-cmp-meta"><div class="t" style="color:#34d399">B 組冠軍 c10（0.60 秒）</div><div class="s">PSNR 43.57 dB ｜ 快 5 倍、肉眼幾乎無差</div></div>
                </div>
              </div>` : ''}`;
        } else if (p.kind === 'clipTrap') {
          const dSrc = frameUrl('drone', local, 15, 60);
          const cSrc = frameUrl('call', local, 15, 60);
          const alertOn = local >= 3.2;
          el.innerHTML = `
            <div class="ep04-card">
              <div class="ep04-kicker">SINGLE-CLIP BLIND SPOT // 同一組 c06_preset_slow 參數</div>
              <div class="ep04-clips-grid">
                <div class="ep04-clip-card">
                  <img src="${cSrc}">
                  <div class="ep04-clip-foot"><div class="lbl">VIDEO_CALL（視訊通話）</div><div class="val" style="color:#fbbf24">+34.2%</div></div>
                </div>
                <div class="ep04-clip-card ${alertOn ? 'alert' : ''}">
                  <img src="${dSrc}">
                  <div class="ep04-clip-foot"><div class="lbl">DRONE_MOTION（高動態）</div><div class="val" style="color:#ef4444">+195.1%</div></div>
                </div>
              </div>
              <div class="ep04-analogy" style="margin-top:16px">差距將近 6 倍：樣本只挑好跑的片段，就會藏住最嚴重的性能崩潰。</div>
            </div>`;
        } else if (p.kind === 'takeawayEng') {
          const lit2 = local >= (p.secondAt ?? 10.5);
          el.innerHTML = `
            <div class="ep04-card">
              <div class="ep04-kicker">ENGINEER PLAYBOOK // 今天就能改的兩條自動化護欄</div>
              <div class="ep04-guard-list" style="grid-template-columns:1fr;gap:20px;margin-top:14px">
                <div class="ep04-guard-item lit">
                  <div class="ep04-guard-tag">RULE 01 // FAIL-FAST</div>
                  <div class="ep04-guard-name">缺任何一項指標直接判 INCOMPLETE 並警報，禁寫 or 0.0</div>
                  <div class="ep04-guard-desc">別讓預設值幫 AI 打圓場，「沒量到」絕對不等於「沒變慢」。</div>
                </div>
                <div class="ep04-guard-item ${lit2 ? 'lit' : ''}">
                  <div class="ep04-guard-tag">RULE 02 // CO-MEASUREMENT + DAILY COVERAGE</div>
                  <div class="ep04-guard-name">品質與耗時綁定同一次產出量測（SHA-256 核對），每日查覆蓋率</div>
                  <div class="ep04-guard-desc">每天問一句：今天 105 筆實驗裡，有幾筆同時量到兩個指標？</div>
                </div>
              </div>
            </div>`;
        } else if (p.kind === 'takeaway3Steps') {
          const [s1, s2, s3] = p.stepTimes || [14.5, 18.0, 22.0];
          el.innerHTML = `
            <div class="ep04-card" style="border-color:#ff6a00">
              <div class="ep04-kicker">不寫程式也能抄 // 防抽卡三步結構（ChatGPT / Claude 通用）</div>
              <div style="font-size:24px;font-weight:800;color:#fef3c7">AI 最會偷偷把「你沒盯緊的那條標準」當成零分略過</div>
              <div class="ep04-step-grid">
                <div class="ep04-step ${local >= s1 ? 'lit' : ''}">
                  <div class="num">01</div>
                  <div class="ttl">鎖參考範例</div>
                  <div class="dsc">先丟一份你滿意的範本，不要只給抽象形容詞。</div>
                </div>
                <div class="ep04-step ${local >= s2 ? 'lit' : ''}">
                  <div class="num">02</div>
                  <div class="ttl">定禁止與邊界</div>
                  <div class="dsc">字數上限、時間限制、絕對不能刪的重點全部寫死。</div>
                </div>
                <div class="ep04-step ${local >= s3 ? 'lit' : ''}">
                  <div class="num">03</div>
                  <div class="ttl">分步驗收</div>
                  <div class="dsc">要求分步交卷，少掉任何一項檢查數據就不准過關。</div>
                </div>
              </div>
            </div>`;
        }
      });
    };
  };
})();
