// EP.13 One-Liner Myth 16:9 long-form scene v2 (2.1 CRT). Visuals are pure functions of t.
function buildScene(tl, amp) {
  const P = window.PART;
  const S = (k) => tl.segments.find((s) => s.id.startsWith(k + '_'));
  const PUNCT = /[，。；：！？、『』《》「」（）()\s—…,.!?;:"'-]/;
  const T = {}, E = {};
  for (let i = 1; i <= 7; i++) { const k = String(i).padStart(2, '0'); T[k] = S(k).startSec; E[k] = S(k).sceneEndSec; }
  const LONG_END = tl.longEndSec;

  const at = (k, phrase, nth = 0) => {
    const seg = S(k);
    const txt = seg.text.replace(/[『』]/g, '');
    let idx = -1;
    for (let n = 0; n <= nth; n++) idx = txt.indexOf(phrase, idx + 1);
    if (idx < 0) { console.warn('phrase not found', k, phrase); return seg.startSec; }
    const before = [...txt.slice(0, idx)].filter((c) => !PUNCT.test(c)).length;
    const total = [...txt].filter((c) => !PUNCT.test(c)).length;
    const ct = (window.CHARTIMES || {})[seg.id];
    const rel = ct && ct.length ? ct[Math.min(before, ct.length - 1)] : (before / total) * (seg.endSec - seg.startSec);
    return Number((seg.startSec + rel).toFixed(3));
  };

  const subs = [];
  for (const s of tl.segments) {
    for (const row of window.alignedSubs(s)) {
      if (row.t >= P.from - 0.05 && row.t < P.to) subs.push({ ...row, t: Number((row.t - P.from).toFixed(3)) });
    }
  }
  const clip = (arr) => arr
    .filter((x) => x.t + (x.d || 0.01) > P.from && x.t < P.to)
    .map((x) => ({
      ...x,
      t: Number(Math.max(0, x.t - P.from).toFixed(3)),
      d: x.d != null ? Number((Math.min(P.to, x.t + x.d) - Math.max(P.from, x.t)).toFixed(3)) : undefined,
    }));

  const media = [];
  const FPS = 24;
  const loopClip = (name, t0, t1, box, len = 8.9) => {
    for (let c = t0; c < t1 - 0.05; c += len) {
      media.push({ t: Number(c.toFixed(3)), d: Number(Math.min(len, t1 - c).toFixed(3)), seq: `media_drop/seq_${name}/%04d.jpg`, seqFps: FPS, seqStart: 1, box, fit: 'cover' });
    }
  };
  const still = (src, t0, t1, box, fit = 'contain') => media.push({ t: t0, d: Number((t1 - t0).toFixed(3)), src: `media_drop/${src}`, box, fit });

  const H = 640, W = 360;
  const colX = (i, n) => { const gap = 36; const tot = n * W + (n - 1) * gap; return Math.round(64 + (1480 - tot) / 2 + i * (W + gap)); };
  const cb = (i, n) => ({ x: colX(i, n), y: 112, w: W, h: H });

  const panels = [];
  const card = (inner, kicker, bgStyle = '') => `<div class="ep13-card"${bgStyle ? ` style="${bgStyle}"` : ''}>${kicker ? `<div class="ep13-kicker">${kicker}</div>` : ''}${inner}</div>`;
  const glass = 'background:rgba(8,13,24,0.78);backdrop-filter:blur(6px);';
  const lab = (i, n, cls, t0, d, title, sub) => panels.push({ t: t0, d, left: colX(i, n), top: 112 + H + 10, width: W, cls: 'ep13-panel', html: `<div class="ep13-lab ${cls}">${title}${sub ? `<small>${sub}</small>` : ''}</div>` });
  const tag = (t0, d, txt, cls = 'ep13-tag') => panels.push({ t: t0, d, left: 18, top: cls === 'ep13-tag' ? 66 : undefined, bottom: cls === 'ep13-tag' ? undefined : 140, cls: 'ep13-panel', html: `<div class="${cls}">${txt}</div>` });
  const sfx = [];
  const sound = (t, name) => sfx.push({ t, name });

  // ================= 01 Hook: One-Shot Illusion vs Proof =================
  {
    const a = T['01'], b = at('01', '你看到的永遠是抽卡'), c = at('01', '看這組實測'), d1 = at('01', '加上首幀跟完整規格'), e = E['01'];
    loopClip('bg_hype', a, c, { x: 0, y: 0, w: 1920, h: 1080 }, 19.5);
    panels.push({ t: a, d: b - a, left: 64, top: 112, width: 1480, html: (l) => {
      const lit = Math.min(10, Math.floor(l * 0.9) + 1);
      const tiles = Array.from({ length: 10 }, (_, i) => {
        const on = i < lit;
        const ssr = i === 9;
        return `<div style="border:2px solid ${ssr ? '#f2b544' : '#ef4444'};background:${ssr ? 'rgba(242,181,68,.18)' : 'rgba(239,68,68,.12)'};padding:14px 10px;text-align:center;opacity:${on ? 1 : 0.18}"><div style="font-size:15px;color:#94a3b8">DRAW #${String(i + 1).padStart(2, '0')}</div><div style="font-size:26px;font-weight:900;color:${ssr ? '#f2b544' : '#ef4444'};margin-top:4px">${ssr ? '★ SSR' : 'FAIL'}</div></div>`;
      }).join('');
      return card(
        `<div class="ep13-grid-3" style="margin-bottom:18px">
          <div class="ep13-stat red"><div class="lbl">社群炫耀文 #1</div><div class="num">一句 Prompt</div><div class="sub">三分鐘做出完整 SaaS 網站</div></div>
          <div class="ep13-stat red"><div class="lbl">社群炫耀文 #2</div><div class="num">零基礎</div><div class="sub">一次生成好萊塢商業大片</div></div>
          <div class="ep13-stat amber"><div class="lbl">真實進產線</div><div class="num" style="color:#ef4444">耍猴戲</div><div class="sub">炫目 Demo ≠ 可控生產力</div></div>
        </div>
        <div class="ep13-kicker" style="margin-top:6px">GACHA WALL // 一次生成背後的 10 抽實況</div>
        <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:12px">${tiles}</div>`,
        'MYTH // 一次生成幻覺',
        glass
      );
    } });
    panels.push({ t: b, d: c - b, left: 64, top: 112, width: 1480, html: (l) => card(
      `<div class="ep13-h1">你看到的永遠是<span style="color:#f2b544">抽卡抽到 SSR</span> 的那一張</div>
      <div class="ep13-grid-2" style="margin-bottom:18px">
        <div class="ep13-stat red"><div class="lbl">背後沒說的事</div><div class="num">抽爛幾十次</div><div class="sub">倖存者偏差，拿來收割焦慮</div></div>
        <div class="ep13-stat red"><div class="lbl">客戶只要改一句</div><div class="num">瞬間崩壞重來</div><div class="sub">「按鈕往右移一點、色調暖一點」</div></div>
      </div>
      <div class="ep13-kicker">EDIT STRESS TEST // 改 10% 壓力測試</div>
      <div class="ep13-grid-3">
        <div class="ep13-step on"><div class="t">① 原本 SSR 畫面</div><div class="d">看起來很順眼、留言一片跪了</div></div>
        <div class="ep13-step ${l > 3 ? 'on' : ''}"><div class="t">② 客戶改需求</div><div class="d">「左上角按鈕右移、色調再暖一點」</div></div>
        <div class="ep13-step ${l > 6 ? 'on' : ''}" style="border-color:#ef4444;background:rgba(239,68,68,.15)"><div class="t" style="color:#ef4444">③ 整張崩壞重來</div><div class="d">架構與構圖全跑掉，只能重抽</div></div>
      </div>`, 'SURVIVORSHIP BIAS', glass) });
    loopClip('C1', c, e, cb(0, 2));
    loopClip('B0', c, e, cb(1, 2));
    lab(0, 2, 'red', c, e - c, 'C1 一段話・拿掉首幀', '直接換了一個人');
    panels.push({ t: c, d: e - c, left: colX(1, 2), top: 112 + H + 10, width: W, html: (l) => `<div class="ep13-lab green">B0 首幀＋近六千字規格<small>${c + l >= d1 ? '才真正穩住' : '對照基準'}</small></div>` });
    panels.push({ t: c, d: e - c, left: 18, bottom: 140, html: '<div class="ep13-credit">原片：X @bobolv235824（bobolv）｜以其首幀重新生成</div>' });
    tag(c, e - c, 'AI 生成｜PureAnvil 實驗');
    sound(a + 0.3, 'whoosh'); sound(b, 'buzz'); sound(c, 'pop'); sound(d1, 'success');
  }

  // ================= 02 Floor Rule (>= Standard) =================
  {
    const a = T['02'], b = at('02', '如果一個工具今天給你九十五分'), c = at('02', '決定 AI 能不能上產線的'), d2 = at('02', '今天直接拿兩樣東西'), e = E['02'];
    const ptsA = [[40, 50], [130, 210], [220, 75], [310, 235], [400, 48], [490, 240], [580, 70]];
    const ptsB = [[40, 88], [130, 76], [220, 82], [310, 68], [400, 78], [490, 70], [580, 74]];
    const svgChart = (pts, color, n, title, badge) => {
      const shown = pts.slice(0, Math.max(2, n));
      const d = shown.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0]},${p[1]}`).join(' ');
      const dots = shown.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="${y > 110 ? '#ef4444' : color}" stroke="#080d18" stroke-width="2"/>`).join('');
      return `<div style="background:#0b1220;border:2px solid #1e3a5f;padding:16px 20px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <span style="font-size:20px;font-weight:900;color:#fff">${title}</span>
          <span style="font-size:16px;font-weight:800;color:${color};border:1px solid ${color};padding:3px 10px">${badge}</span>
        </div>
        <svg viewBox="0 0 620 270" style="width:100%;height:260px;display:block">
          <line x1="20" y1="110" x2="600" y2="110" stroke="#f2b544" stroke-width="2.5" stroke-dasharray="10 8"/>
          <text x="26" y="102" fill="#f2b544" font-size="16" font-weight="800">標準線 (80 分死線)</text>
          <path d="${d}" fill="none" stroke="${color}" stroke-width="4" stroke-linejoin="round"/>
          ${dots}
        </svg>
      </div>`;
    };
    panels.push({ t: a, d: c - a, left: 64, top: 112, width: 1480, html: (l) => {
      const n = Math.min(7, Math.floor(l / 2.5) + 2);
      return card(
        `<div class="ep13-grid-2" style="margin-bottom:16px">
          <div class="ep13-stat red"><div class="lbl">上限思維（賭運氣）</div><div class="num">今天 95 分 / 明天 40 分</div><div class="sub">${a + l >= b ? '每次按 Enter 像在擲筊＝不定時炸彈' : '拿來騙流量很好用，但不能上產線'}</div></div>
          <div class="ep13-stat green"><div class="lbl">下限鐵律（生產線死線）</div><div class="num">產出只能 ≥ 標準</div><div class="sub">絕對不能 ＜ 標準線</div></div>
        </div>
        <div class="ep13-grid-2">${svgChart(ptsA, '#ef4444', n, '擲筊曲線（不定時炸彈）', 'BOOM ×3')}${svgChart(ptsB, '#10b981', n, '受控產線（穩守標準線）', '100% ≥ 標準')}</div>`,
        'FLOOR RULE // 下限鐵律'
      );
    } });
    panels.push({ t: c, d: d2 - c, left: 64, top: 120, width: 1480, html: card(
      `<div class="ep13-h1" style="margin-bottom:22px">決定能不能上產線，不是偶爾爆發的上限<br>而是每一次都能穩穩守住的<span style="color:#10b981">下限</span></div>
      <div class="ep13-grid-3" style="margin-bottom:22px">
        <div class="ep13-step on"><div class="t">① 管理</div><div class="d">把任務拆細、分階段推進</div></div>
        <div class="ep13-step on"><div class="t">② 約束</div><div class="d">把規格、座標與色盤定死</div></div>
        <div class="ep13-step on"><div class="t">③ 控制</div><div class="d">寫進驗收護欄與「不要」清單</div></div>
      </div>
      <div class="ep13-kicker">PRODUCTION PIPELINE // 受控工作流</div>
      <div style="display:grid;grid-template-columns:1fr 60px 1fr 60px 1fr;align-items:center;gap:8px">
        <div class="ep13-stat cyan"><div class="lbl">INPUT</div><div class="num" style="font-size:24px">定死規格＋錨點</div></div>
        <div style="text-align:center;font-size:32px;font-weight:900;color:#f2b544">→</div>
        <div class="ep13-stat amber"><div class="lbl">GUARDRAIL</div><div class="num" style="font-size:24px">負面詞＋禁止清單</div></div>
        <div style="text-align:center;font-size:32px;font-weight:900;color:#10b981">→</div>
        <div class="ep13-stat green"><div class="lbl">OUTPUT</div><div class="num" style="font-size:24px">穩定 ≥ 標準線</div></div>
      </div>`, 'CORE PILLAR // 管理・約束・控制') });
    loopClip('ORIG', d2, e, { x: 64, y: 120, w: 360, h: 640 }, 9.8);
    still('2b6aa1b-macau-driving.png', d2, e, { x: 960, y: 390, w: 584, h: 365 });
    panels.push({ t: d2, d: e - d2, left: 454, top: 120, width: 1090, html: card(
      `<div class="ep13-grid-2">
        <div class="ep13-step on"><div class="t">證物一：9 秒臉部特寫影片</div><div class="d">近六千字規格＋同模型拔除實測</div></div>
        <div class="ep13-step on"><div class="t">證物二：3D 澳門賽車遊戲</div><div class="d">三千行初版 → Skill 驗收手冊重做</div></div>
      </div>`, 'TWO EXHIBITS // 雙證物實測') });
    panels.push({ t: d2, d: e - d2, left: 454, top: 390, width: 486, html: card(
      `<div class="ep13-kicker">EXHIBIT 01</div>
      <div class="ep13-h1" style="font-size:30px">左側：9 秒特寫原片</div>
      <div class="ep13-mono" style="font-size:20px">5,827 字規格書撐住每一幀<br>拔掉任何一段立刻失控</div>`, '9s CLOSEUP') });
    panels.push({ t: d2, d: e - d2, left: 18, bottom: 140, html: '<div class="ep13-credit">原片：X @bobolv235824（bobolv）｜靜音節錄 ≤12 秒</div>' });
    sound(a + 0.2, 'pop'); sound(b, 'buzz'); sound(c, 'ding'); sound(d2, 'whoosh');
  }

  // ================= 03 Evidence 1: Length + Six Blocks =================
  {
    const a = T['03'], blk = ['第一塊', '第二塊', '第三塊', '第四塊', '第五塊', '第六塊'].map((p) => at('03', p));
    const b0 = blk[0], e = E['03'];
    loopClip('ORIG', a, e, { x: 1180, y: 112, w: 360, h: 640 }, 9.8);
    panels.push({ t: a, d: e - a, left: 18, bottom: 140, html: '<div class="ep13-credit">原片：X @bobolv235824（bobolv）｜靜音節錄 ≤12 秒</div>' });
    const specLines = [
      '[01 硬規格] 9.00s · 216 frames · 9:16 · 720×1280',
      '[02 構圖座標] 近側虹膜距左邊 15% · 距頂邊 24%',
      '[03 首幀鎖臉] 全片保持人物外觀一致 · 鎖定口角下頰痣位置',
      '[04 光影物理] 柔光側逆光 · 自然毛孔紋理 · 髮絲飄動軌跡',
      '[05 逐秒分鏡 0.00-1.33s] 看鏡頭微眨眼 · 眼神平靜穩定',
      '[05 逐秒分鏡 3.50-5.75s] 緩慢向右轉成側臉 · 痣隨臉頰入鏡',
      '[05 逐秒分鏡 6.00-9.00s] 回望鏡頭 · 嘴唇自然閉合無明顯微笑',
      '[06 負面詞 ×60] 人物外觀改變 · 多餘黑痣 · 過度微笑 · 搶拍轉頭',
    ];
    panels.push({ t: a, d: b0 - a, left: 64, top: 112, width: 1080, html: (l) => {
      const shift = Math.floor(l * 1.1) % specLines.length;
      const rows = Array.from({ length: 6 }, (_, i) => {
        const line = specLines[(shift + i) % specLines.length];
        return `<div style="padding:10px 14px;border-left:3px solid ${i === 0 ? '#f2b544' : '#38bdf8'};background:rgba(15,23,42,.85);margin-bottom:8px;font-size:20px;color:#e2e8f0">${line}</div>`;
      }).join('');
      return card(
        `<div class="ep13-grid-3" style="margin-bottom:16px">
          <div class="ep13-stat amber"><div class="lbl">完整提示詞</div><div class="num" style="font-size:26px">≈5,827 字</div><div class="sub">繁體檔 5,828 字</div></div>
          <div class="ep13-stat cyan"><div class="lbl">影片規格</div><div class="num" style="font-size:26px">9 秒・216 幀</div><div class="sub">720×1280・9:16</div></div>
          <div class="ep13-stat green"><div class="lbl">規格密度</div><div class="num" style="font-size:26px">≈650 字／秒</div><div class="sub">11 段・60 條負面詞</div></div>
        </div>
        <div class="ep13-kicker">PROMPT STREAM // 從頭捲到底的工程規格書</div>
        ${rows}`,
        'EXHIBIT 01 // 九秒背後的工程規格'
      );
    } });
    const names = [
      ['1 硬規格', '九秒整・9:16・720×1280，拿尺量'],
      ['2 構圖座標', '近側虹膜距左 15%、距頂 24%'],
      ['3 首幀鎖臉', '連痣的位置都寫死，像定裝照'],
      ['4 光・膚色・髮絲', '光影、膚色與髮絲物理'],
      ['5 逐秒表演', '11 段分鏡表：眨眼、何時轉頭'],
      ['6 負面詞', '60 條地雷圖：踩過的坑先封起來'],
    ];
    panels.push({ t: b0, d: e - b0, left: 64, top: 130, width: 1080, html: (l) => {
      const now = b0 + l;
      const cells = names.map((n, i) => `<div class="ep13-step ${now >= blk[i] ? 'on' : ''}"><div class="t">${n[0]}</div><div class="d">${n[1]}</div></div>`).join('');
      return card(`<div class="ep13-grid-2" style="gap:14px">${cells}</div>`, 'SIX BLOCKS // 把「好看」換成精確數字');
    } });
    sound(a + 0.3, 'pop'); blk.forEach((t) => sound(t, 'pop'));
  }

  // ================= 04 Evidence 1b: Ablation + Continuous Tuning =================
  {
    const a = T['04'], b = at('04', '接著一次只拔一段'), c = at('04', '而且規範不是寫完就沒事'), e = E['04'];
    const s2 = at('04', '第二層'), s3 = at('04', '第三層');
    const bad = at('04', '拔掉負面詞'), tl2 = at('04', '拔掉逐秒表演');
    const r = at('04', '我把'), g = at('04', '馬上通過');

    loopClip('C1', a, b, cb(0, 3)); loopClip('A1', a, b, cb(1, 3)); loopClip('B0', a, b, cb(2, 3));
    panels.push({ t: a, d: b - a, left: colX(0, 3), top: 112 + H + 10, width: W, html: '<div class="ep13-lab red">① C1 一段話・不給圖<small>直接換人</small></div>' });
    panels.push({ t: a, d: b - a, left: colX(1, 3), top: 112 + H + 10, width: W, html: (l) => `<div class="ep13-lab amber">② A1 一段話＋首幀<small>${a + l >= s2 ? '臉穩・結尾笑開不受控' : ''}</small></div>` });
    panels.push({ t: a, d: b - a, left: colX(2, 3), top: 112 + H + 10, width: W, html: (l) => `<div class="ep13-lab green">③ B0 首幀＋完整規格<small>${a + l >= s3 ? '照表閉口・痣在口角下頰' : ''}</small></div>` });

    loopClip('A3', b, c, cb(0, 3)); loopClip('A7', b, c, cb(1, 3)); loopClip('A6', b, c, cb(2, 3));
    panels.push({ t: b, d: c - b, left: colX(0, 3), top: 112 + H + 10, width: W, html: '<div class="ep13-lab amber">A3 拔鎖臉＋痣<small>側臉的痣直接不見</small></div>' });
    panels.push({ t: b, d: c - b, left: colX(1, 3), top: 112 + H + 10, width: W, html: (l) => `<div class="ep13-lab amber">A7 拔負面詞<small>${b + l >= bad ? '臉頰多長出一顆痣' : ''}</small></div>` });
    panels.push({ t: b, d: c - b, left: colX(2, 3), top: 112 + H + 10, width: W, html: (l) => `<div class="ep13-lab amber">A6 拔逐秒表演<small>${b + l >= tl2 ? '兩秒就搶拍轉側臉' : ''}</small></div>` });
    still('A7-vs-B0.jpg', bad + 0.3, tl2 - 0.2, { x: 480, y: 112, w: 720, h: 560 });
    panels.push({ t: bad + 0.3, d: tl2 - bad - 0.5, left: 480, top: 112 + 560 + 10, width: 720, html: '<div class="ep13-lab cyan">左 A7（6.5s）／右 B0（5.5s）<small>拔掉負面詞後臉頰中段多長出一顆痣</small></div>' });

    panels.push({ t: c, d: r - c, left: 64, top: 112, width: 1480, html: card(
      `<div class="ep13-grid-3" style="margin-bottom:20px">
        <div class="ep13-stat red"><div class="lbl">A0 完整版・第 1 次</div><div class="num">content_blocked</div></div>
        <div class="ep13-stat red"><div class="lbl">A0 完整版・第 2 次</div><div class="num">content_blocked</div></div>
        <div class="ep13-stat amber"><div class="lbl">持續調整</div><div class="num">換環境要微調</div><div class="sub">寫完規格不是就沒事</div></div>
      </div>
      <div class="ep13-kicker">TERMINAL FILTER LOG // 平台過濾實錄</div>
      <div style="background:#05080f;border:2px solid #334155;padding:22px 26px;font-size:21px;line-height:1.75;color:#cbd5e1">
        <div>$ gemini-api video --prompt A0-full.prompt.txt --seed 20261217</div>
        <div style="color:#ef4444;font-weight:800">ERROR: content_blocked (Attempt 1/2)</div>
        <div>$ gemini-api video --prompt A0-full.prompt.txt --seed 20261217</div>
        <div style="color:#ef4444;font-weight:800">ERROR: content_blocked (Attempt 2/2)</div>
        <div style="color:#f2b544;margin-top:8px">DIAGNOSIS: 「鎖定同一張臉」＋負面詞「換臉」疊加觸發平台防深偽過濾 → 改寫措辭微調護欄</div>
      </div>`, 'CONTINUOUS TUNING // 被擋兩次') });
    panels.push({ t: r, d: g - r, left: 64, top: 112, width: 1480, html: card(
      `<div class="ep13-grid-2" style="margin-bottom:20px">
        <div class="ep13-stat red" style="padding:24px">
          <div class="lbl" style="color:#ef4444">BEFORE // A0 被擋</div>
          <div style="font-size:24px;line-height:1.7;margin-top:12px"><span class="ep13-del">用首幀鎖定同一張臉</span><br><br><span class="ep13-del">負面詞：換臉</span></div>
        </div>
        <div class="ep13-stat green" style="padding:24px">
          <div class="lbl" style="color:#10b981">AFTER // B0 放行</div>
          <div style="font-size:24px;line-height:1.7;margin-top:12px"><span class="ep13-add">全片保持人物外觀一致</span><br><br><span class="ep13-add">負面詞：人物外觀改變</span></div>
        </div>
      </div>
      <div class="ep13-pill" style="font-size:24px">沒有繞過平台，微調兩處措辭馬上通過</div>`, 'B0 // 護欄微調') });
    loopClip('B0', g, e, { x: colX(0, 2) - 180, y: 112, w: W, h: H }, 8.9);
    panels.push({ t: g, d: e - g, left: 980, top: 160, width: 580, html: card(
      `<div class="ep13-h1" style="font-size:32px">B0 通過實測</div>
      <div class="ep13-pill">換一個環境，護欄就得跟著微調</div>`, 'PASS') });
    tag(a, e - a, 'AI 生成｜PureAnvil 實驗');
    sound(a + 0.2, 'pop'); sound(b, 'pop'); sound(c, 'buzz'); sound(r, 'pop'); sound(g, 'success');
  }

  // ================= 05 Evidence 2: 3D Macau Racing + Skill =================
  {
    const a = T['05'], t43 = at('05', '十七分鐘後'), t10 = at('05', '早上十點十三分'), cock = at('05', '後來做第一人稱座艙'), rule = at('05', '裡面我最狠的一條'), e = E['05'];
    const big = { x: 240, y: 100, w: 1200, h: 750 };
    still('0767d62-macau-driving.png', a, t10, big);
    panels.push({ t: a, d: t43 - a, left: 64, top: 130, width: 560, html: card(`<div class="ep13-mono" style="font-size:24px">02:26　第一版 0767d62<br>3D 澳門賽車約 3,000 行<br>能跑，但樹是低多邊形球、大樓是方盒子</div>`, 'EXHIBIT 02 // 3D 賽車') });
    panels.push({ t: t43, d: t10 - t43, left: 64, top: 130, width: 600, html: card(`<div class="ep13-mono" style="font-size:24px">02:43（17 分鐘後）開 Skill 驗收手冊<br>• 任務拆細、規格定死<br>• 不要用球或錐當樹<br>• 不要做孤立的方塊大樓</div>`, 'SKILL // 禁止條文') });
    const pw = 700, ph = 438;
    still('0767d62-macau-driving.png', t10, cock, { x: 64, y: 160, w: pw, h: ph });
    still('2b6aa1b-macau-driving.png', t10, cock, { x: 64 + pw + 24, y: 160, w: pw, h: ph });
    panels.push({ t: t10, d: cock - t10, left: 64, top: 160 + ph + 10, width: pw, html: '<div class="ep13-lab red">首版 02:26｜0767d62<small>低多邊形球樹＋方盒子大樓</small></div>' });
    panels.push({ t: t10, d: cock - t10, left: 64 + pw + 24, top: 160 + ph + 10, width: pw, html: '<div class="ep13-lab green">依手冊大改 10:13｜2b6aa1b<small>街景重做，才像樣</small></div>' });
    const cw = 470, ch = 294;
    ['f22492b-tokyo-cockpit-first.png', '3a5b478-tokyo-cockpit-before-roof.png', '9903a83-tokyo-cockpit-wet.png'].forEach((f, i) => still(f, cock, rule, { x: 64 + i * (cw + 20), y: 180, w: cw, h: ch }));
    ['f22492b｜座艙首版', '3a5b478｜按鈕與結構修正', '9903a83｜11:15 雨天座艙'].forEach((t, i) => panels.push({ t: cock, d: rule - cock, left: 64 + i * (cw + 20), top: 180 + ch + 8, width: cw, html: `<div class="ep13-lab amber">${t}</div>` }));
    panels.push({ t: cock, d: rule - cock, left: 64, top: 520, width: 1480, html: card(`<div class="ep13-mono" style="font-size:24px">方向盤按鈕像樂高、雨滴圈圈太重 → 修了四輪<br>12:27　把新踩的坑全部寫回手冊</div>`, 'COCKPIT // 持續寫回規則') });
    panels.push({ t: rule, d: e - rule, left: 64, top: 112, width: 1480, html: card(
      `<div class="ep13-h1" style="margin-bottom:10px">「絕不輕信 AI 自己說畫面很美，要自己逐張看截圖驗收」</div>
      <div class="ep13-pill">用系統化約束鎖住 AI 發散的天性，產出才守得住</div>`, 'HARD GUARDRAIL') });
    still('0767d62-sunset-coast.png', rule, e, { x: 64, y: 345, w: 720, h: 430 });
    still('2b6aa1b-sunset-coast.png', rule, e, { x: 824, y: 345, w: 720, h: 430 });
    panels.push({ t: rule, d: e - rule, left: 64, top: 785, width: 720, html: '<div class="ep13-lab red">首版截圖驗收：FAIL<small>0767d62｜低多邊形球樹・方塊建築</small></div>' });
    panels.push({ t: rule, d: e - rule, left: 824, top: 785, width: 720, html: '<div class="ep13-lab green">依手冊重做截圖驗收：PASS<small>2b6aa1b｜街景與植被重做過關</small></div>' });
    sound(a, 'pop'); sound(t43, 'ding'); sound(t10, 'success'); sound(cock, 'buzz'); sound(rule, 'ding');
  }

  // ================= 06 Nomad + ROI (with blurred Arcade Racing + Tetris background) =================
  {
    const a = T['06'], roi = at('06', '這也直接決定了真正的成本與價值'), rev = at('06', '相反地'), e = E['06'];
    loopClip('bg_arcade', a, E['07'], { x: 0, y: 0, w: 1920, h: 1080 }, 15.5);
    const models = ['Model A（旗艦）', 'Model B（高性價比）', '開源 / 地端模型'];
    panels.push({ t: a, d: roi - a, left: 64, top: 112, width: 1480, html: (l) => {
      const active = Math.floor(l / 3) % 3;
      const slots = models.map((m, i) => `<div class="ep13-step ${i === active ? 'on' : ''}" style="padding:14px 18px"><div class="t" style="font-size:20px">${m}</div><div class="d">${i === active ? '● 即時接上・穩過標準線' : '待機備援插槽'}</div></div>`).join('');
      return card(
        `<div class="ep13-h1">自由的<span style="color:#38bdf8">「模型遊牧民族」</span>：控制權在自己手上</div>
        <div class="ep13-grid-3" style="margin-bottom:20px">
          <div class="ep13-stat cyan"><div class="lbl">不對廠商產生信仰</div><div class="num">模型＝算力水電</div><div class="sub">隨時可替換，哪裡好接就去哪</div></div>
          <div class="ep13-stat amber"><div class="lbl">不焦慮跟風換工具</div><div class="num">整套流程遷移</div><div class="sub">哪裡穩定、划算就往哪裡去</div></div>
          <div class="ep13-stat green"><div class="lbl">不可取代的資產</div><div class="num">約束與驗收系統</div><div class="sub">確保每一次產出都過標準線</div></div>
        </div>
        <div class="ep13-kicker">NOMAD ARCHITECTURE // 算力水電即時切換</div>
        <div style="display:grid;grid-template-columns:1fr 50px 1.6fr 50px 1fr;align-items:center;gap:10px">
          <div class="ep13-stat green"><div class="lbl">固定核心</div><div class="num" style="font-size:24px">你的約束系統</div></div>
          <div style="text-align:center;font-size:30px;font-weight:900;color:#f2b544">→</div>
          <div class="ep13-grid-3" style="gap:10px">${slots}</div>
          <div style="text-align:center;font-size:30px;font-weight:900;color:#10b981">→</div>
          <div class="ep13-stat cyan"><div class="lbl">交付結果</div><div class="num" style="font-size:24px">穩定 ≥ 標準</div></div>
        </div>`, 'PILLAR 03 // 模型遊牧民族', glass
      );
    } });
    panels.push({ t: roi, d: e - roi, left: 64, top: 112, width: 1480, html: (l) => card(
      `<div class="ep13-grid-2" style="margin-bottom:22px">
        <div class="ep13-stat red"><div class="lbl">賭旗艦一次生成</div><div class="num">算下來是負報酬</div><div class="sub">燒高昂 API 費＋最值錢的時間替 AI 擦屁股</div></div>
        <div class="ep13-stat green" style="opacity:${roi + l >= rev ? 1 : 0.25}"><div class="lbl">受控流程＋高性價比模型</div><div class="num">幾分之一成本穩交</div><div class="sub">中階／輕量級模型也能穩定跑出 ≥ 標準商業交付</div></div>
      </div>
      <div class="ep13-kicker">ROI COST BREAKDOWN // 真正決定成本與價值</div>
      <div style="background:rgba(11,18,32,0.85);border:2px solid #1e3a5f;padding:20px 24px">
        <div style="margin-bottom:18px">
          <div style="display:flex;justify-content:space-between;font-size:20px;font-weight:800;margin-bottom:8px"><span>旗艦盲抽＋反覆返工擦屁股</span><span style="color:#ef4444">高 API 費 ＋ 4 小時時間成本 ＝ 負報酬</span></div>
          <div style="height:26px;background:#1e293b"><div style="width:94%;height:100%;background:#ef4444"></div></div>
        </div>
        <div style="opacity:${roi + l >= rev ? 1 : 0.25}">
          <div style="display:flex;justify-content:space-between;font-size:20px;font-weight:800;margin-bottom:8px"><span>受控流程＋中階／輕量模型</span><span style="color:#10b981">幾分之一成本 ＋ 一次過標準線 ＝ 正報酬</span></div>
          <div style="height:26px;background:#1e293b"><div style="width:24%;height:100%;background:#10b981"></div></div>
        </div>
      </div>`, 'PILLAR 04 // 成本與價值 ROI', glass) });
    sound(a, 'ding'); sound(roi, 'buzz'); sound(rev, 'success');
  }

  // ================= 07 Manifesto + Handoff =================
  {
    const a = T['07'], ch = at('07', '這個頻道不放煙火'), nx = at('07', '但說到底'), e = E['07'];
    const ew = 470, eh = 294;
    still('2b6aa1b-macau-driving.png', a, nx, { x: 64, y: 450, w: ew, h: eh });
    still('9903a83-tokyo-cockpit-wet.png', a, nx, { x: 64 + ew + 25, y: 450, w: ew, h: eh });
    still('A7-vs-B0.jpg', a, nx, { x: 64 + 2 * (ew + 25), y: 450, w: ew, h: eh });
    panels.push({ t: a, d: nx - a, left: 64, top: 112, width: 1480, html: (l) => card(
      `<div class="ep13-h1">別再被「一句話生成奇蹟」的煙火秀唬住了</div>
      <div class="ep13-grid-3">
        <div class="ep13-step on"><div class="t">守住標準線</div><div class="d">靠約束與控制</div></div>
        <div class="ep13-step on"><div class="t">自由遊牧</div><div class="d">算清每一分成本帳</div></div>
        <div class="ep13-step ${a + l >= ch ? 'on' : ''}"><div class="t" style="color:#f2b544">PureAnvil 定調</div><div class="d">不放煙火・只講可控落地</div></div>
      </div>`, 'CHANNEL MANIFESTO', glass) });
    panels.push({ t: a, d: nx - a, left: 64, top: 450 + eh + 8, width: 1480, html: '<div class="ep13-lab cyan">雙證物實證完畢：3D 賽車重做・雨天座艙修正・九秒規格對照<small>控制下限、自由遊牧、算清成本＝真正把 AI 用進工作流</small></div>' });
    panels.push({ t: nx, d: e - nx, left: 64, top: 130, width: 1480, html: card(
      `<div class="ep13-kicker" style="color:#38bdf8">NEXT EPISODE // 給家長的 AI 啟蒙</div>
      <div class="ep13-h1" style="font-size:40px;margin-bottom:24px">花一點小成本跨過門檻，看見「可能性」與「可校性」</div>
      <div class="ep13-grid-3" style="margin-bottom:24px">
        <div class="ep13-stat cyan"><div class="lbl">STEP 01</div><div class="num" style="font-size:28px">看見可能性</div><div class="sub">不被閹割的免費版卡住</div></div>
        <div class="ep13-stat amber"><div class="lbl">STEP 02</div><div class="num" style="font-size:28px">學會可校性</div><div class="sub">自己調校、約束、抓錯打分</div></div>
        <div class="ep13-stat green"><div class="lbl">GOAL</div><div class="num" style="font-size:28px">AI 統御力</div><div class="sub">把想像力交還給下一代</div></div>
      </div>
      <div class="ep13-pill" style="font-size:26px">點這邊，我們接著聊 →</div>`, 'SERIES HANDOFF', glass) });
    sound(a, 'pop'); sound(ch, 'ding'); sound(nx, 'whoosh');
  }

  // ================= tail: sub outro =================
  const outroStart = Number((LONG_END - 5.8).toFixed(3));
  const rawSubOutro = [{ t: outroStart, d: 5.8, smashAt: 1.55 }];
  sound(outroStart, 'whoosh'); sound(outroStart + 1.55, 'ding'); sound(outroStart + 1.65, 'success');

  const rawMoods = [
    { t: T['01'], d: E['01'] - T['01'], mood: 'sus' },
    { t: T['02'], d: E['02'] - T['02'], mood: 'glasses_glint' },
    { t: T['03'], d: E['03'] - T['03'], mood: 'think' },
    { t: T['04'], d: E['04'] - T['04'], mood: 'glasses_glint' },
    { t: T['05'], d: E['05'] - T['05'], mood: 'think' },
    { t: T['06'], d: E['06'] - T['06'], mood: 'sip_coffee' },
    { t: T['07'], d: E['07'] - T['07'], mood: 'thumbs_up' },
  ];
  const rawActors = [
    { t: T['03'] + 8, d: 14, action: 'idle_breathe', x: 1380, y: 905, size: 112, fps: 6 },
    { t: T['06'] + 6, d: 14, action: 'idle_breathe', x: 1380, y: 905, size: 112, fps: 6 },
    { t: T['07'] + 10, d: 14, action: 'cheer', x: 1360, y: 905, size: 116, fps: 8 },
  ];

  return {
    fps: 30,
    duration: Number((P.to - P.from).toFixed(3)),
    tag: 'ANVIL_LAB',
    ep: 'EP.13',
    amplitude: amp,
    progressOffset: P.from,
    progressTotal: LONG_END,
    media: clip(media),
    moods: clip(rawMoods),
    ep13Panels: clip(panels),
    subOutro: clip(rawSubOutro),
    actors: clip(rawActors),
    subs,
    sfx: clip(sfx),
  };
}
window.buildScene = buildScene;
