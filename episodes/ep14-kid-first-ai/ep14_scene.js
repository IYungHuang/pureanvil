// EP.14 Parent AI Enlightenment v2 (16:9 long-form, 2.1 CRT). Visuals are pure functions of t.
function buildScene(tl, amp) {
  const P = window.PART;
  const S = (k) => tl.segments.find((s) => s.id.startsWith(k + '_'));
  const PUNCT = /[，。；：！？、『』《》「」（）()\s—…,.!?;:"'-]/;
  const T = {}, E = {};
  for (let i = 1; i <= 5; i++) { const k = String(i).padStart(2, '0'); T[k] = S(k).startSec; E[k] = S(k).sceneEndSec; }
  const LONG_END = tl.longEndSec;
  const at = (k, phrase) => {
    const seg = S(k);
    const txt = seg.text.replace(/[『』]/g, '');
    const idx = txt.indexOf(phrase);
    if (idx < 0) { console.warn('phrase not found', k, phrase); return seg.startSec; }
    const before = [...txt.slice(0, idx)].filter((c) => !PUNCT.test(c)).length;
    const total = [...txt].filter((c) => !PUNCT.test(c)).length;
    const ct = (window.CHARTIMES || {})[seg.id];
    const rel = ct && ct.length ? ct[Math.min(before, ct.length - 1)] : (before / total) * (seg.endSec - seg.startSec);
    return Number((seg.startSec + rel).toFixed(3));
  };
  const subs = [];
  for (const s of tl.segments) for (const row of window.alignedSubs(s)) if (row.t >= P.from - 0.05 && row.t < P.to) subs.push({ ...row, t: Number((row.t - P.from).toFixed(3)) });
  const clip = (arr) => arr.filter((x) => x.t + (x.d || 0.01) > P.from && x.t < P.to).map((x) => ({
    ...x, t: Number(Math.max(0, x.t - P.from).toFixed(3)),
    d: x.d != null ? Number((Math.min(P.to, x.t + x.d) - Math.max(P.from, x.t)).toFixed(3)) : undefined }));

  const media = [], panels = [], sfx = [];
  const FULL = { x: 0, y: 0, w: 1920, h: 1080 };
  const loopClip = (name, t0, t1, box = FULL, len = 8.9) => {
    for (let c = t0; c < t1 - 0.05; c += len) media.push({ t: Number(c.toFixed(3)), d: Number(Math.min(len, t1 - c).toFixed(3)), seq: `media_drop/seq_${name}/%04d.jpg`, seqFps: 24, seqStart: 1, box, fit: 'cover' });
  };
  const still = (src, t0, t1, box) => media.push({ t: t0, d: Number((t1 - t0).toFixed(3)), src: `media_drop/${src}`, box, fit: 'contain' });
  const card = (inner, kicker) => `<div class="ep14-card" style="background:rgba(8,13,24,0.84);backdrop-filter:blur(6px)">${kicker ? `<div class="ep14-kicker">${kicker}</div>` : ''}${inner}</div>`;
  const tag = (t0, t1, txt = '情境重演｜手與螢幕畫面皆為 AI 生成') => panels.push({ t: t0, d: t1 - t0, left: 18, top: 66, html: `<div class="ep14-tag">${txt}</div>` });
  const sound = (t, name) => sfx.push({ t, name });
  const dim = (t0, t1) => panels.push({ t: t0, d: t1 - t0, left: 0, top: 0, width: 1920, height: 1080, html: '<div style="width:1920px;height:1080px;background:rgba(5,8,15,.62)"></div>' });

  // 01 Hook: Tuition vs AI Ticket + Clarification
  {
    const a = T['01'], e = E['01'], cl = at('01', '先把話說清楚'), br = at('01', '這筆幾百塊的小成本');
    loopClip('hand1_typing', a, e); dim(a, e); tag(a, e);
    panels.push({ t: a, d: e - a, left: 64, top: 130, width: 1480, html: (l) => {
      const now = a + l;
      return card(
        `<div class="ep14-grid-2" style="margin-bottom:20px">
          <div style="background:#0b1220;border:2px solid #ef4444;padding:24px">
            <div style="font-size:18px;font-weight:800;color:#94a3b8">每月補習費</div>
            <div style="font-size:44px;font-weight:900;color:#ef4444;margin-top:6px">好幾千塊</div>
            <div style="font-size:20px;color:#cbd5e1;margin-top:6px">傳統線性補強</div>
          </div>
          <div style="background:#0b1220;border:2px solid #10b981;padding:24px">
            <div style="font-size:18px;font-weight:800;color:#94a3b8">AI 世界入場券</div>
            <div style="font-size:44px;font-weight:900;color:#10b981;margin-top:6px">幾百塊起步</div>
            <div style="font-size:20px;color:#cbd5e1;margin-top:6px">門檻最低的敲門磚</div>
          </div>
        </div>
        <div class="ep14-pill" style="opacity:${now >= cl ? 1 : 0.25};margin-right:14px">不是當閉源大廠的盤子・開源我也天天用</div>
        <div class="ep14-pill" style="border-color:#38bdf8;color:#38bdf8;opacity:${now >= br ? 1 : 0.25}">別讓孩子一開始就卡在降規、限額的免費版裡</div>`,
        'EP.14 // 給家長的 AI 啟蒙'
      );
    } });
    sound(a + 0.3, 'whoosh'); sound(cl, 'pop'); sound(br, 'ding');
  }

  // 02 Three-Tier Capability Hierarchy + Linear vs Exponential SVG
  {
    const a = T['02'], e = E['02'];
    const t1 = at('02', '最底層'), t2 = at('02', '中間層'), t3 = at('02', '而最頂層'), exp = at('02', '傳統學習是線性成長');
    loopClip('hand3_drawing', a, e); dim(a, e); tag(a, e);
    const svgComp = (prog) => {
      const ptsLin = [[30, 195], [170, 175], [310, 155], [450, 135], [590, 115]];
      const ptsExp = [[30, 195], [170, 178], [310, 138], [450, 75], [590, 20]];
      const n = Math.max(2, Math.min(5, Math.floor(prog * 4) + 2));
      const dL = ptsLin.slice(0, n).map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0]},${p[1]}`).join(' ');
      const dE = ptsExp.slice(0, n).map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0]},${p[1]}`).join(' ');
      return `<div style="background:#0b1220;border:2px solid #1e3a5f;padding:14px 20px;margin-top:16px">
        <div style="display:flex;justify-content:space-between;font-size:18px;font-weight:800;margin-bottom:4px">
          <span style="color:#94a3b8">線性學習 vs 等比級數複利斷層</span>
          <span style="color:#10b981">拆解 → 約束 → 驗收修正（高頻循環）</span>
        </div>
        <svg viewBox="0 0 640 220" style="width:100%;height:190px;display:block">
          <path d="${dL}" fill="none" stroke="#94a3b8" stroke-width="3.5" stroke-dasharray="8 6"/>
          <path d="${dE}" fill="none" stroke="#10b981" stroke-width="4.5"/>
          <text x="455" y="160" fill="#94a3b8" font-size="16" font-weight="800">傳統線性學習</text>
          <text x="420" y="42" fill="#10b981" font-size="18" font-weight="900">AI 統御力複利</text>
        </svg>
      </div>`;
    };
    panels.push({ t: a, d: e - a, left: 64, top: 112, width: 1480, html: (l) => {
      const now = a + l;
      const tier = (on, col, lbl, desc) => `<div class="ep14-step ${on ? 'on' : ''}" style="border-color:${on ? col : '#1e3a5f'}"><div class="t" style="color:${col}">${lbl}</div><div class="d">${desc}</div></div>`;
      return card(
        `<div class="ep14-grid-3">
          ${tier(now >= t1, '#ef4444', '底層：排斥派', '當洪水猛獸，用純手工線性速度跟時代賽跑')}
          ${tier(now >= t2, '#f2b544', '中層：免費抽卡派', '把免費版當玩具抽卡機，分不清胡說八道')}
          ${tier(now >= t3, '#10b981', '頂層：統御派', '設規則、給約束、驗收標準，放大思考與執行力')}
        </div>
        ${svgComp(now >= exp ? Math.min(1, (now - exp) / 6) : 0.25)}`,
        'FUTURE HIERARCHY // 未來的三層能力鄙視鏈'
      );
    } });
    sound(t1, 'pop'); sound(t2, 'pop'); sound(t3, 'ding'); sound(exp, 'whoosh');
  }

  // 03 What the ticket buys: Possibility & Calibratability + Dino Reenactment
  {
    const a = T['03'], e = E['03'], re = at('03', '你看這組重演'), lim = at('03', '就請你明天再來'), dino = at('03', '但不斷線的時候'), q = at('03', '不對，恐龍只有四隻腳'), fix = at('03', '他沒有嫌爛就關掉');
    loopClip('hand2_pointing', a, dino); dim(a, dino); tag(a, e, '情境重演｜手與螢幕畫面皆為 AI 生成');
    panels.push({ t: a, d: re - a, left: 64, top: 150, width: 1480, html: card(
      `<div class="ep14-h1" style="margin-bottom:20px">這筆小成本買的不是信仰，而是兩件事：</div>
      <div class="ep14-grid-2">
        <div class="ep14-step on" style="border-color:#38bdf8"><div class="t" style="font-size:32px;color:#38bdf8">① 可能性</div><div class="d" style="font-size:22px">第一時間看見 AI 原來天花板這麼高</div></div>
        <div class="ep14-step on" style="border-color:#10b981"><div class="t" style="font-size:32px;color:#10b981">② 可校性</div><div class="d" style="font-size:22px">親手把 AI 調校、約束、修正成自己要的樣子</div></div>
      </div>`, 'WHAT IT BUYS') });

    const chat = (title, rows, modal) => `<div class="ep14-card" style="padding:0;background:rgba(8,13,24,0.88)"><div style="padding:12px 18px;background:#0b1220;border-bottom:2px solid #1e3a5f;font-weight:900;color:#f2b544">${title}</div><div style="padding:16px 18px;min-height:300px;font-size:22px;line-height:1.6;color:#e2e8f0">${rows}${modal ? `<div style="margin-top:16px;padding:14px 16px;background:rgba(239,68,68,.18);border:2px solid #ef4444;color:#fff;font-weight:900">今天的額度用完了・請明天再來<br><span style="font-weight:600;font-size:19px">好奇心停在這裡，轉身去看卡通</span></div>` : ''}</div></div>`;
    panels.push({ t: re, d: dino - re, left: 64, top: 150, width: 720, html: (l) => chat('免費版（額度上限示意）', '<div style="color:#38bdf8">孩子：畫一隻綠色小恐龍</div><div>AI：好的，這是第一版。</div><div style="color:#38bdf8">孩子：尾巴再粗一點！</div>', re + l >= lim) });
    panels.push({ t: re, d: dino - re, left: 824, top: 150, width: 720, html: chat('不斷線體驗（持續追問）', '<div style="color:#38bdf8">孩子：畫一隻綠色小恐龍</div><div>AI：好的。</div><div style="color:#38bdf8">孩子：不對，腳畫多了，改回四隻腳！</div><div style="color:#10b981">AI：已依你的規格修正。</div>', false) });

    const B = { x: 140, y: 100, w: 1280, h: 700 };
    still('dino_v1b_5legs.png', dino, fix, B);
    still('dino_v2_nospikes.png', fix, fix + 7, B);
    still('dino_v3_final.png', fix + 7, e, B);
    panels.push({ t: dino, d: q - dino, left: 160, top: 120, html: '<div class="ep14-lab red" style="font-size:26px;padding:8px 14px">第 1 版：AI 把恐龍畫多了好幾隻腳</div>' });
    panels.push({ t: q, d: fix - q, left: 160, top: 680, width: 1240, html: card('<div class="ep14-h1" style="font-size:34px;margin:0">孩子：「不對，恐龍只有四隻腳，尾巴要粗一點。」</div>') });
    panels.push({ t: fix, d: e - fix, left: 160, top: 120, html: '<div class="ep14-lab green" style="font-size:26px;padding:8px 14px">這就是「可校性」：親手把 AI 修正成自己要的樣子</div>' });
    sound(a, 'pop'); sound(lim, 'buzz'); sound(dino, 'pop'); sound(q, 'buzz'); sound(fix, 'success');
  }

  // 04 Three Principles + Next-Gen Model Nomad Agency
  {
    const a = T['04'], e = E['04'];
    const m1 = at('04', '第一，開始前'), m2 = at('04', '第二，把 AI 當成受控助手'), m3 = at('04', '第三，每一張圖'), nom = at('04', '只要這三個觀念扎根');
    loopClip('hand3_drawing', a, e); dim(a, e); tag(a, e);
    panels.push({ t: a, d: e - a, left: 64, top: 112, width: 1480, html: (l) => {
      const now = a + l;
      const st = (t, d, on) => `<div class="ep14-step ${on ? 'on' : ''}"><div class="t">${t}</div><div class="d">${d}</div></div>`;
      return card(
        `<div class="ep14-grid-3" style="margin-bottom:20px">
          ${st('① 先定規格再發問', '說不出來，就先畫在紙上', now >= m1)}
          ${st('② 當導演不當觀眾', 'AI 是受控助手，不是寫作業槍手', now >= m2)}
          ${st('③ 親自抓錯打分', '每張圖、每段結果都親自驗收', now >= m3)}
        </div>
        <div class="ep14-kicker" style="opacity:${now >= nom ? 1 : 0.25}">NEXT-GEN MODEL NOMAD // 長出專屬「AI 統御力」</div>
        <div class="ep14-grid-3" style="opacity:${now >= nom ? 1 : 0.25}">
          <div class="ep14-step on" style="border-color:#38bdf8"><div class="t">閉源／開源</div><div class="d">不受限單一廠商</div></div>
          <div class="ep14-step on" style="border-color:#38bdf8"><div class="t">地端部署</div><div class="d">多模型自由混搭</div></div>
          <div class="ep14-step on" style="border-color:#10b981"><div class="t" style="color:#10b981">次世代模型遊牧民族</div><div class="d">組合專屬工作流</div></div>
        </div>`,
        'PARENTS GUIDE // 把方向盤交給孩子的想像力'
      );
    } });
    sound(m1, 'ding'); sound(m2, 'ding'); sound(m3, 'ding'); sound(nom, 'success');
  }

  // 05 Closing: Open the Door + Comment CTA
  {
    const a = T['05'], e = E['05'], q = at('05', '如果換成你家的孩子');
    loopClip('hand4_page', a, e); dim(a, e); tag(a, e);
    panels.push({ t: a, d: q - a, left: 64, top: 170, width: 1480, html: card(
      `<div class="ep14-h1" style="font-size:40px;margin-bottom:20px">別用「禁止」保護孩子，而是花點小錢<span style="color:#f2b544">把天花板掀開、把門打開</span></div>
      <div class="ep14-pill" style="font-size:26px">剩下的，交給孩子的想像力與創造力</div>`, 'OPEN THE DOOR') });
    panels.push({ t: q, d: e - q, left: 64, top: 200, width: 1480, html: card(
      `<div class="ep14-h1" style="font-size:44px">如果換成你家的孩子，你最想讓他先用 AI 解決什麼問題？</div>
      <div class="ep14-pill" style="font-size:26px">留言告訴我</div>`, 'COMMENT') });
    sound(a, 'pop'); sound(q, 'success');
  }

  const outroStart = Number((LONG_END - 5.8).toFixed(3));
  sound(outroStart, 'whoosh'); sound(outroStart + 1.55, 'ding'); sound(outroStart + 1.65, 'success');
  const moods = [['01', 'sus'], ['02', 'glasses_glint'], ['03', 'think'], ['04', 'sip_coffee'], ['05', 'thumbs_up']].map(([k, m]) => ({ t: T[k], d: E[k] - T[k], mood: m }));
  const actors = [
    { t: T['02'] + 8, d: 12, action: 'idle_breathe', x: 1380, y: 905, size: 112, fps: 6 },
    { t: T['04'] + 8, d: 12, action: 'cheer', x: 1360, y: 905, size: 116, fps: 8 },
  ];
  return { fps: 30, duration: Number((P.to - P.from).toFixed(3)), tag: 'ANVIL_LAB', ep: 'EP.14', amplitude: amp, progressOffset: P.from, progressTotal: LONG_END,
    media: clip(media), moods: clip(moods), ep14Panels: clip(panels), subOutro: clip([{ t: outroStart, d: 5.8, smashAt: 1.55 }]), actors: clip(actors), subs, sfx: clip(sfx) };
}
window.buildScene = buildScene;
