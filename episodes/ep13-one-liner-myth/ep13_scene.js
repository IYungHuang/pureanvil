// EP.13 One-Liner Myth 16:9 long-form scene (2.1 CRT). Visuals are pure functions of t.
function buildScene(tl, amp) {
  const P = window.PART;
  const S = (k) => tl.segments.find((s) => s.id.startsWith(k + '_'));
  const PUNCT = /[，。；：！？、『』《》「」（）()\s—…,.!?;:"'-]/;
  const T = {}, E = {};
  for (let i = 1; i <= 9; i++) { const k = String(i).padStart(2, '0'); T[k] = S(k).startSec; E[k] = S(k).sceneEndSec; }
  const LONG_END = tl.longEndSec;

  // time (absolute) at which `phrase` starts being spoken in segment k (uses whisper chartimes when present)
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

  // ---------- media helpers ----------
  const media = [];
  const FPS = 24;
  // looping muted seq clip (≤ 9.85 s per excerpt; original excerpts also ≤ 12 s)
  const loopClip = (name, t0, t1, box, len = 8.9) => {
    for (let c = t0; c < t1 - 0.05; c += len) {
      media.push({ t: Number(c.toFixed(3)), d: Number(Math.min(len, t1 - c).toFixed(3)), seq: `media_drop/seq_${name}/%04d.jpg`, seqFps: FPS, seqStart: 1, box, fit: 'cover' });
    }
  };
  const still = (src, t0, t1, box, fit = 'contain') => media.push({ t: t0, d: Number((t1 - t0).toFixed(3)), src: `media_drop/${src}`, box, fit });

  const H = 640, W = 360; // 9:16 clip box
  const colX = (i, n) => { const gap = 36; const tot = n * W + (n - 1) * gap; return Math.round(64 + (1480 - tot) / 2 + i * (W + gap)); };
  const cb = (i, n) => ({ x: colX(i, n), y: 112, w: W, h: H });

  const panels = [];
  const card = (inner, kicker) => `<div class="ep13-card">${kicker ? `<div class="ep13-kicker">${kicker}</div>` : ''}${inner}</div>`;
  const lab = (i, n, cls, t0, d, title, sub) => panels.push({ t: t0, d, left: colX(i, n), top: 112 + H + 10, width: W, cls: 'ep13-panel', html: `<div class="ep13-lab ${cls}">${title}${sub ? `<small>${sub}</small>` : ''}</div>` });
  const tag = (t0, d, txt, cls = 'ep13-tag') => panels.push({ t: t0, d, left: cls === 'ep13-tag' ? 18 : 18, top: cls === 'ep13-tag' ? 66 : undefined, bottom: cls === 'ep13-tag' ? undefined : 140, cls: 'ep13-panel', html: `<div class="${cls}">${txt}</div>` });
  const sfx = [];
  const sound = (t, name) => sfx.push({ t, name });

  // ================= 01 Cold Open =================
  {
    const a = T['01'], b = at('01', '這一條'), c = at('01', '這支九秒的原片'), d1 = at('01', '這集我想拿');
    const promptTxt = '「近距離側臉特寫……（約 220 字摘要段，一段話版）」';
    loopClip('A1', a, b, cb(1, 3));
    lab(1, 3, 'amber', a, b - a, 'A1 一段話＋首幀', '≈220 字');
    panels.push({ t: a, d: b - a, left: colX(0, 3), top: 112, width: W, html: card(`<div class="ep13-h1" style="font-size:30px">這段話<br>≈220 字</div><div class="ep13-mono">給同一個影片模型<br>9 秒・720p・9:16</div>`, 'PROMPT') });
    loopClip('C1', b, c, cb(1, 3));
    lab(1, 3, 'red', b, c - b, 'C1 同一段話・拿掉首幀', '換了一個人・背景變米色');
    loopClip('ORIG', c, d1, cb(1, 3), 9.8);
    lab(1, 3, 'cyan', c, d1 - c, '原片（X @bobolv235824）', '靜音節錄 ≤12 秒');
    panels.push({ t: c, d: d1 - c, left: 18, bottom: 140, html: '<div class="ep13-credit">原片：X @bobolv235824（顯示名稱 bobolv）｜AI 生成作品｜靜音節錄</div>' });
    tag(a, c - a, 'AI 生成｜PureAnvil 實驗');
    panels.push({ t: d1, d: E['01'] - d1, left: 64, top: 160, width: 1480, html: card(`<div class="ep13-h1">一段話 ≈ 220 字　vs　完整規格 ≈ 5,827 字</div><div class="ep13-pill">兩個九秒，加一個賽車遊戲，講同一件事</div>`, 'EP.13 // 一句話迷思') });
    sound(a + 0.3, 'whoosh'); sound(b, 'buzz'); sound(c, 'pop'); sound(d1, 'whoosh');
  }

  // ================= 02 Preview =================
  {
    const a = T['02'], b = at('02', '這集有兩個證物');
    still('0767d62-macau-driving.png', a, b, { x: 200, y: 100, w: 1280, h: 800 });
    panels.push({ t: a, d: b - a, left: 64, top: 130, width: 760, html: card(`<div class="ep13-h1">第一版跑起來之後 <span style="color:#f2b544">17 分鐘</span></div><div class="ep13-mono">02:26　第一版（0767d62）<br>02:43　開始寫規則（Skill 資料夾）</div>`, 'RACING // 12-16') });
    panels.push({ t: b, d: E['02'] - b, left: 64, top: 130, width: 1480, html: (l) => card(`<div class="ep13-grid-3"><div class="ep13-step on"><div class="t">證物一</div><div class="d">一支九秒影片</div></div><div class="ep13-step on"><div class="t">證物二</div><div class="d">一個賽車遊戲</div></div><div class="ep13-step ${l > 8 ? 'on' : ''}"><div class="t">帶走</div><div class="d">每天用 ChatGPT / Claude / Gemini 都能套的三步</div></div></div>`, 'WHAT YOU GET') });
    sound(a + 0.3, 'pop'); sound(b, 'ding');
  }

  // ================= 03 Evidence 1: length + six blocks =================
  {
    const a = T['03'], blk = ['第一塊', '第二塊', '第三塊', '第四塊', '第五塊', '第六塊'].map((p) => at('03', p));
    const b0 = blk[0];
    panels.push({ t: a, d: b0 - a, left: 64, top: 130, width: 1480, html: card(`<div class="ep13-grid-3"><div class="ep13-stat amber"><div class="lbl">完整提示詞</div><div class="num">≈5,827 字</div><div class="sub">原貼文（簡體）不含空白實計</div></div><div class="ep13-stat cyan"><div class="lbl">影片</div><div class="num">9 秒・216 幀</div><div class="sub">720×1280・9:16</div></div><div class="ep13-stat green"><div class="lbl">平均</div><div class="num">≈650 字／秒</div><div class="sub">逐秒表演 11 段・負面詞 60 條</div></div></div>`, 'PROMPT BY THE NUMBERS') });
    const names = [
      ['1 硬規格', '九秒整・9:16・720×1280，可以拿尺量'],
      ['2 構圖座標', '近側虹膜：距左 15%、距頂 24%'],
      ['3 首幀鎖臉', '連痣的位置都寫進去；原片約 4 秒後痣才轉進畫面'],
      ['4 光・膚色・髮絲', '光怎麼打、髮絲怎麼動'],
      ['5 逐秒表演', '11 段：眨幾次眼、何時轉頭，像分鏡表'],
      ['6 負面詞', '60 條「不要」：踩過的翻車先標起來'],
    ];
    panels.push({ t: b0, d: E['03'] - b0, left: 64, top: 130, width: 1480, html: (l) => {
      const now = b0 + l;
      const cells = names.map((n, i) => `<div class="ep13-step ${now >= blk[i] ? 'on' : ''}"><div class="t">${n[0]}</div><div class="d">${n[1]}</div></div>`).join('');
      return card(`<div class="ep13-grid-3" style="gap:14px">${cells}</div>`, 'SIX BLOCKS // 把「好看」換成可以量的東西');
    } });
    sound(a + 0.4, 'pop'); blk.forEach((t) => sound(t, 'pop'));
  }

  // ================= 04 Ablation =================
  {
    const a = T['04'], b = at('04', '接著我一次只拔一段'), c = at('04', '要先講清楚'), e = E['04'];
    const bad = at('04', '拔掉負面詞'), tl2 = at('04', '拔掉逐秒表演');
    loopClip('C1', a, b, cb(0, 3)); loopClip('A1', a, b, cb(1, 3)); loopClip('B0', a, b, cb(2, 3));
    const s2 = at('04', '第二種'), s3 = at('04', '第三種');
    // dynamic result tags that appear when each is discussed
    panels.push({ t: a, d: b - a, left: colX(0, 3), top: 112 + H + 10, width: W, html: (l) => `<div class="ep13-lab red">① C1 一段話・不給圖<small>${a + l >= a + 1 ? '換了一個人' : ''}</small></div>` });
    panels.push({ t: a, d: b - a, left: colX(1, 3), top: 112 + H + 10, width: W, html: (l) => `<div class="ep13-lab amber">② A1 一段話＋首幀<small>${a + l >= s2 + 1 ? '臉穩・結尾笑開' : ''}</small></div>` });
    panels.push({ t: a, d: b - a, left: colX(2, 3), top: 112 + H + 10, width: W, html: (l) => `<div class="ep13-lab green">③ B0 首幀＋完整規格<small>${a + l >= s3 + 1 ? '結尾閉口・痣在口角高度' : ''}</small></div>` });
    tag(a, c - a, 'AI 生成｜PureAnvil 實驗');
    // removals
    loopClip('A3', b, c, cb(0, 3)); loopClip('A7', b, c, cb(1, 3)); loopClip('A6', b, c, cb(2, 3));
    panels.push({ t: b, d: c - b, left: colX(0, 3), top: 112 + H + 10, width: W, html: (l) => `<div class="ep13-lab amber">A3 拔掉鎖臉＋痣<small>${b + l >= b + 1 ? '側臉無痣・只剩雀斑' : ''}</small></div>` });
    panels.push({ t: b, d: c - b, left: colX(1, 3), top: 112 + H + 10, width: W, html: (l) => `<div class="ep13-lab amber">A7 拔掉負面詞<small>${b + l >= bad ? '多出一顆痣' : ''}</small></div>` });
    panels.push({ t: b, d: c - b, left: colX(2, 3), top: 112 + H + 10, width: W, html: (l) => `<div class="ep13-lab amber">A6 拔掉逐秒表演<small>${b + l >= tl2 ? '約 2 秒就轉側臉' : ''}</small></div>` });
    still('A7-vs-B0.jpg', bad + 0.4, tl2 - 0.2, { x: 480, y: 112, w: 720, h: 560 });
    panels.push({ t: bad + 0.4, d: tl2 - bad - 0.6, left: 480, top: 112 + 560 + 10, width: 720, html: '<div class="ep13-lab cyan">左 A7（6.5 秒）／右 B0（5.5 秒）<small>A7 口角高度那顆還在，臉頰中段又多一顆</small></div>' });
    panels.push({ t: c, d: e - c, left: 64, top: 200, width: 1480, html: card(`<div class="ep13-h1">每組只跑一次：<span style="color:#f2b544">示範，不是統計</span></div><div class="ep13-mono">N=1・模型 gemini-omni-1.2-flash・共用首幀・seed 20261217<br>觀察方式：每 0.5 秒抽一格（非逐幀）</div>`, 'HONEST NOTE') });
    sound(a + 0.3, 'pop'); sound(b, 'pop'); sound(c, 'ding');
  }

  // ================= 05 Blocked -> rewrite =================
  {
    const a = T['05'], r = at('05', '我沒有想辦法繞過去'), g = at('05', '再跑一次');
    panels.push({ t: a, d: r - a, left: 64, top: 150, width: 1480, html: (l) => card(`<div class="ep13-grid-3"><div class="ep13-stat red"><div class="lbl">A0 完整版・第 1 次</div><div class="num">content_blocked</div></div><div class="ep13-stat red"><div class="lbl">A0 完整版・第 2 次</div><div class="num">content_blocked</div></div><div class="ep13-stat amber"><div class="lbl">原因（我的猜測）</div><div class="num">兩句疊加？</div><div class="sub">「用首幀鎖定同一張臉」＋負面詞「換臉」</div></div></div>`, 'A0 // BLOCKED ×2') });
    panels.push({ t: r, d: g - r, left: 64, top: 150, width: 1480, html: card(`<div class="ep13-mono" style="font-size:26px"><span class="ep13-del">用首幀鎖定同一張臉</span><br>→ <span class="ep13-add">全片保持人物外觀一致</span><br><br><span class="ep13-del">負面詞：臉部重繪、換臉</span><br>→ <span class="ep13-add">負面詞：人物外觀改變</span></div><div class="ep13-pill">沒有繞過平台，只改了兩處措辭</div>`, 'B0 // 改兩處') });
    loopClip('B0', g, E['05'], { x: colX(0, 2) - 200, y: 112, w: W, h: H }, 8.9);
    panels.push({ t: g, d: E['05'] - g, left: 1000, top: 150, width: 560, html: card(`<div class="ep13-h1" style="font-size:30px">B0 通過<br>也是這幾支裡最接近規格的一支</div><div class="ep13-pill">同一份規格，換環境不一定直接能用</div>`, '持續調整') });
    tag(g, E['05'] - g, 'AI 生成｜PureAnvil 實驗');
    sound(a, 'buzz'); sound(r, 'pop'); sound(g, 'success');
  }

  // ================= 06 Racing =================
  {
    const a = T['06'], e = E['06'];
    const t43 = at('06', '兩點四十三分'), t10 = at('06', '早上十點十三分'), man = at('06', '手冊裡每一條'), cock = at('06', '然後我做第一人稱座艙'), rule = at('06', '裡面我最喜歡的一條'), last = at('06', '第一天的手冊內容');
    const big = { x: 200, y: 100, w: 1280, h: 800 };
    still('0767d62-macau-driving.png', a, t10, big);
    panels.push({ t: a, d: t43 - a, left: 64, top: 130, width: 560, html: card(`<div class="ep13-mono" style="font-size:24px">12-16 02:26<br>第一版 0767d62<br>澳門賽道 3D 賽車<br>client ≈3,033 行</div>`, 'FIRST VERSION') });
    panels.push({ t: t43, d: t10 - t43, left: 64, top: 130, width: 560, html: card(`<div class="ep13-mono" style="font-size:24px">02:43<br>開了一個資料夾<br>開始寫 Skill：<br>給 AI 的驗收手冊</div>`, '17 分鐘後') });
    still('2b6aa1b-macau-driving.png', t10, man, big);
    panels.push({ t: t10, d: man - t10, left: 64, top: 130, width: 560, html: card(`<div class="ep13-mono" style="font-size:24px">10:13　2b6aa1b<br>依手冊大改一輪<br>街景與樹整個重做</div>`, 'MAJOR REWORK') });
    const pw = 700, ph = 438;
    still('0767d62-macau-driving.png', man, cock, { x: 64, y: 160, w: pw, h: ph });
    still('2b6aa1b-macau-driving.png', man, cock, { x: 64 + pw + 24, y: 160, w: pw, h: ph });
    panels.push({ t: man, d: cock - man, left: 64, top: 160 + ph + 10, width: pw, html: '<div class="ep13-lab red">首版：樹是一團一團低多邊形、大樓是方盒子<small>0767d62</small></div>' });
    panels.push({ t: man, d: cock - man, left: 64 + pw + 24, top: 160 + ph + 10, width: pw, html: '<div class="ep13-lab green">大改後<small>2b6aa1b</small></div>' });
    panels.push({ t: man, d: cock - man, left: 64, top: 130 - 12, width: 1480, html: '<div class="ep13-kicker" style="background:rgba(8,13,24,.9);padding:4px 10px;display:inline-block">每一條「不要」，都對得到一次翻車</div>' });
    const cw = 470, ch = 294;
    ['f22492b-tokyo-cockpit-first.png', '3a5b478-tokyo-cockpit-before-roof.png', '9903a83-tokyo-cockpit-wet.png'].forEach((f, i) => still(f, cock, rule, { x: 64 + i * (cw + 20), y: 200, w: cw, h: ch }));
    ['f22492b｜座艙首版', '3a5b478｜修正中', '9903a83｜雨天座艙'].forEach((t, i) => panels.push({ t: cock, d: rule - cock, left: 64 + i * (cw + 20), top: 200 + ch + 8, width: cw, html: `<div class="ep13-lab amber">${t}</div>` }));
    panels.push({ t: cock, d: rule - cock, left: 64, top: 520, width: 1480, html: card(`<div class="ep13-mono" style="font-size:24px">10:28 → 11:15　修了四輪：方向盤按鈕像樂高、雨滴圈圈太重<br>12:27　新踩的坑，寫回手冊</div>`, 'COCKPIT // 新的翻車') });
    panels.push({ t: rule, d: last - rule, left: 64, top: 200, width: 1480, html: card(`<div class="ep13-h1">「絕不只信子代理的美感稱讚，要自己逐張看截圖」</div><div class="ep13-pill">連 AI 驗收 AI，都要有規則</div>`, 'SKILL RULE') });
    panels.push({ t: last, d: e - last, left: 64, top: 200, width: 1480, html: card(`<div class="ep13-h1">第一天的手冊內容，我沒有留版本</div><div class="ep13-mono">拿得出來的是現在這一份，和它每一條對應的翻車</div>`, 'HONEST NOTE') });
    sound(a, 'pop'); sound(t43, 'ding'); sound(t10, 'success'); sound(man, 'pop'); sound(cock, 'buzz'); sound(rule, 'ding');
  }

  // ================= 07 Side by side =================
  {
    const a = T['07'], lite = at('07', '如果要給三種打法'), ver = at('07', '另外我寫了十項驗收表'), cost = at('07', '成本也先攤開'), e = E['07'];
    panels.push({ t: a, d: lite - a, left: 64, top: 130, width: 1480, html: card(`<table class="ep13-tbl"><tr><th></th><th>九秒影片</th><th>賽車遊戲</th></tr><tr><td>規格</td><td>≈5,827 字完整提示詞</td><td>Skill（現在這一份）</td></tr><tr><td>錨點</td><td>首幀圖</td><td>每條「不要」對應一次翻車</td></tr><tr><td>翻車後</td><td>改措辭、補一段</td><td>補一條規則</td></tr></table><div class="ep13-pill">兩邊都是：翻車一次，補一段</div>`, 'SIDE BY SIDE') });
    panels.push({ t: lite, d: ver - lite, left: 64, top: 130, width: 1480, html: (l) => card(`<div class="ep13-light" style="opacity:${l > 0.5 ? 1 : 0.2}"><b>🔴</b> 一段話・不給圖：純抽卡，臉都換了</div><div class="ep13-light" style="opacity:${l > 5 ? 1 : 0.2}"><b>🟡</b> 一段話＋首幀圖：臉穩了，表演會跑掉</div><div class="ep13-light" style="opacity:${l > 10 ? 1 : 0.2}"><b>🟢</b> 首幀圖＋完整規格：大致照規格走（重現度未測）</div><div class="ep13-mono">樣本只有一次，當示範看（編輯評級，非統計）</div>`, '三種打法的燈號') });
    panels.push({ t: ver, d: cost - ver, left: 64, top: 200, width: 1480, html: card(`<div class="ep13-h1">十項驗收表，過 8 項才算可交付</div><div class="ep13-mono">這六支我目前只做了初步目視，正式打分還沒做</div>`, 'CHECKLIST') });
    panels.push({ t: cost, d: e - cost, left: 64, top: 200, width: 1480, html: card(`<div class="ep13-h1">成本先攤開：約 <span style="color:#f2b544">US$3.8</span></div><div class="ep13-mono">六支成功的 × 約 US$0.63 估算，尚未對帳；還沒算盯縮圖的時間</div>`, 'COST') });
    sound(a, 'pop'); sound(lite, 'ding'); sound(lite + 5, 'ding'); sound(lite + 10, 'success'); sound(cost, 'pop');
  }

  // ================= 08 Takeaway =================
  {
    const a = T['08'], marks = ['第一，鎖參考範例', '第二，定禁止和邊界', '第三，分步驗收', '我自己加的一步'].map((p) => at('08', p)), q = at('08', '你上一次叫 AI 重來'), e = E['08'];
    panels.push({ t: a, d: q - a, left: 64, top: 130, width: 1480, html: (l) => {
      const now = a + l;
      const step = (i, t, d) => `<div class="ep13-step ${now >= marks[i] ? 'on' : ''}"><div class="t">${t}</div><div class="d">${d}</div></div>`;
      return card(`<div class="ep13-grid-3">${step(0, '① 鎖參考範例', '先貼一篇你滿意的範例或一張圖：「像這個」')}${step(1, '② 定禁止和邊界', '寫一份「不要」清單：不要編數字、不超過 300 字、不要換語氣')}${step(2, '③ 分步驗收', '做完逐條對照清單，過了才交件，不只問「好不好」')}</div><div class="ep13-pill" style="opacity:${now >= marks[3] ? 1 : 0.2}">＋ 我自己加的一步：每次翻車，就把那一條補回你的範本</div>`, '防抽卡三步 // 每天用 ChatGPT / Claude / Gemini 都能套');
    } });
    panels.push({ t: q, d: e - q, left: 64, top: 230, width: 1480, html: card(`<div class="ep13-h1" style="font-size:44px">你上一次叫 AI 重來，是因為哪一個地方不對？</div><div class="ep13-pill">留言告訴我，下一集我就拿它來做</div>`, 'COMMENT') });
    sound(a, 'pop'); marks.forEach((t) => sound(t, 'ding')); sound(q, 'success');
  }

  // ================= 09 Easter egg (only "耍猴戲" in the channel) =================
  {
    const a = T['09'], e = E['09'];
    const imgs = ['0767d62-sunset-coast.png', '2b6aa1b-sunset-coast.png', 'f22492b-tokyo-cockpit-first.png', '9903a83-tokyo-cockpit-wet.png'];
    imgs.forEach((f, i) => still(f, a, e, { x: 330 + (i % 2) * 520, y: 160 + Math.floor(i / 2) * 330, w: 500, h: 312 }));
    panels.push({ t: a + 2.5, d: e - a - 2.5, left: 600, top: 330, width: 400, html: '<div class="ep13-monkey">🐵</div>' });
    sound(a + 2.5, 'pop');
  }

  // ================= tail: sub outro =================
  const outroStart = Number((LONG_END - 5.8).toFixed(3));
  const rawSubOutro = [{ t: outroStart, d: 5.8, smashAt: 1.55 }];
  sound(outroStart, 'whoosh'); sound(outroStart + 1.55, 'ding'); sound(outroStart + 1.65, 'success');

  const rawMoods = [
    { t: T['01'], d: E['01'] - T['01'], mood: 'hype' },
    { t: T['02'], d: E['02'] - T['02'], mood: 'glasses_glint' },
    { t: T['03'], d: E['03'] - T['03'], mood: 'think' },
    { t: T['04'], d: E['04'] - T['04'], mood: 'sus' },
    { t: T['05'], d: E['05'] - T['05'], mood: 'facepalm' },
    { t: T['06'], d: E['06'] - T['06'], mood: 'glasses_glint' },
    { t: T['07'], d: E['07'] - T['07'], mood: 'sip_coffee' },
    { t: T['08'], d: E['08'] - T['08'], mood: 'thumbs_up' },
    { t: T['09'], d: E['09'] - T['09'], mood: 'laugh' },
  ];
  const rawActors = [
    { t: T['03'] + 6, d: 14, action: 'idle_breathe', x: 1380, y: 905, size: 112, fps: 6 },
    { t: T['05'] + 3, d: 9, action: 'panic', fromX: 1460, toX: 160, y: 905, size: 118, flipX: true, fps: 10 },
    { t: T['05'] + 3.8, d: 8.2, action: 'slime_dash', fromX: 1560, toX: 280, y: 905, size: 88, flipX: true, fps: 10 },
    { t: T['08'] + 6, d: 14, action: 'cheer', x: 1360, y: 905, size: 116, fps: 8 },
    { t: T['08'] + 6.5, d: 13, action: 'slime_celebrate', x: 1460, y: 905, size: 86, fps: 8 },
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
