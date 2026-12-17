// EP.13 Shorts 9:16 scene (2.1 CRT, 1080x1920, grounded theater y=1470)
function buildShorts(tl, amp) {
  const S = (k) => tl.segments.find((s) => s.id.startsWith(k + '_'));
  const PUNCT = /[，。；：！？、『』《》「」（）()\s—…,.!?;:"'-]/;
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
  for (const s of tl.segments) for (const row of window.alignedSubs(s)) subs.push(row);
  const D = tl.totalDurationSec;
  const s10 = S('10'), s11 = S('11'), s12 = S('12'), s13 = S('13');
  const media = [], panels = [], sfx = [];
  const FPS = 24;
  const loopClip = (name, t0, t1, box, len = 8.9) => {
    for (let c = t0; c < t1 - 0.05; c += len) media.push({ t: Number(c.toFixed(3)), d: Number(Math.min(len, t1 - c).toFixed(3)), seq: `media_drop/seq_${name}/%04d.jpg`, seqFps: FPS, seqStart: 1, box, fit: 'cover' });
  };
  const still = (src, t0, t1, box) => media.push({ t: t0, d: Number((t1 - t0).toFixed(3)), src: `media_drop/${src}`, box, fit: 'contain' });
  const lab = (x, y, w, t0, d, cls, title, sub) => panels.push({ t: t0, d, left: x, top: y, width: w, html: `<div class="ep13-lab ${cls}" style="font-size:30px">${title}${sub ? `<small style="font-size:22px">${sub}</small>` : ''}</div>` });
  const card = (inner, kicker) => `<div class="ep13-card">${kicker ? `<div class="ep13-kicker">${kicker}</div>` : ''}${inner}</div>`;
  const tag = (t0, d) => panels.push({ t: t0, d, left: 24, top: 250, html: '<div class="ep13-tag" style="font-size:24px">AI 生成｜PureAnvil 實驗</div>' });

  // 10 hook: C1 vs B0
  { const a = 0.2, e = s11.startSec - 0.05, W = 480, H = 853;
    loopClip('C1', a, e, { x: 40, y: 330, w: W, h: H }); loopClip('B0', a, e, { x: 560, y: 330, w: W, h: H });
    lab(40, 330 + H + 8, W, a, e - a, 'red', '一段話・不給圖', '換了一個人');
    lab(560, 330 + H + 8, W, a, e - a, 'green', '首幀＋近六千字規格', '還是同一個人');
    tag(a, e - a);
    panels.push({ t: a, d: e - a, left: 24, top: 190, html: '<div class="ep13-credit" style="font-size:22px">原片：X @bobolv235824（bobolv）｜以其首幀重新生成</div>' });
    sfx.push({ t: 0.3, name: 'whoosh' }); sfx.push({ t: at('10', '左邊'), name: 'buzz' }); sfx.push({ t: at('10', '右邊'), name: 'success' }); }

  // 11 ablation: A3 / A7 / A6
  { const a = s11.startSec, e = s12.startSec - 0.05, W = 330, H = 587, g = 20, x0 = 35, y = 340;
    const tA3 = at('11', '拔掉鎖痣那句'), tA7 = at('11', '拔掉負面詞'), tA6 = at('11', '拔掉逐秒表演');
    [['A3', tA3], ['A7', tA7], ['A6', tA6]].forEach(([n], i) => loopClip(n, a, e, { x: x0 + i * (W + g), y, w: W, h: H }));
    panels.push({ t: a, d: e - a, left: x0, top: y + H + 8, width: W, html: (l) => `<div class="ep13-lab amber" style="font-size:26px">A3 拔鎖臉＋痣<small style="font-size:22px">${a + l >= tA3 + 0.3 ? '側臉無痣' : ''}</small></div>` });
    panels.push({ t: a, d: e - a, left: x0 + W + g, top: y + H + 8, width: W, html: (l) => `<div class="ep13-lab amber" style="font-size:26px">A7 拔負面詞<small style="font-size:22px">${a + l >= tA7 + 0.3 ? '多出一顆痣' : ''}</small></div>` });
    panels.push({ t: a, d: e - a, left: x0 + 2 * (W + g), top: y + H + 8, width: W, html: (l) => `<div class="ep13-lab amber" style="font-size:26px">A6 拔逐秒表演<small style="font-size:22px">${a + l >= tA6 + 0.3 ? '2 秒就轉側臉' : ''}</small></div>` });
    panels.push({ t: a, d: e - a, left: 40, top: 1190, width: 1000, html: '<div class="ep13-mono" style="text-align:center;font-size:26px">每組只跑一次，示範非統計</div>' });
    tag(a, e - a);
    sfx.push({ t: a, name: 'pop' }); sfx.push({ t: tA3, name: 'pop' }); sfx.push({ t: tA7, name: 'pop' }); sfx.push({ t: tA6, name: 'pop' }); }

  // 12 racing before/after
  { const a = s12.startSec, e = s13.startSec - 0.05, W = 860, H = 537;
    still('0767d62-macau-driving.png', a, e, { x: 110, y: 330, w: W, h: H });
    still('2b6aa1b-macau-driving.png', a, e, { x: 110, y: 330 + H + 40, w: W, h: H });
    panels.push({ t: a, d: e - a, left: 110, top: 330, html: '<div class="ep13-tag" style="font-size:24px">首版 02:26｜0767d62</div>' });
    panels.push({ t: a, d: e - a, left: 110, top: 330 + H + 40, html: '<div class="ep13-tag" style="font-size:24px">依 Skill 大改 10:13｜2b6aa1b</div>' });
    sfx.push({ t: a, name: 'pop' }); sfx.push({ t: at('12', '十二點二十七分'), name: 'ding' }); }

  // 13 takeaway
  { const a = s13.startSec, e = D, tq = at('13', '你上次叫'), m = ['先貼範例', '再寫不要清單', '最後逐條驗收'].map((p) => at('13', p));
    panels.push({ t: a, d: tq - a, left: 48, top: 440, width: 984, html: (l) => { const now = a + l; const st = (i, t, d) => `<div class="ep13-step ${now >= m[i] - 0.2 ? 'on' : ''}" style="margin-bottom:14px"><div class="t" style="font-size:36px">${t}</div><div class="d" style="font-size:26px">${d}</div></div>`; return card(st(0, '① 鎖範例', '先貼一篇你滿意的範例或一張圖') + st(1, '② 定禁止', '寫一份「不要」清單') + st(2, '③ 分步驗收', '逐條對照，過了才交件') + `<div class="ep13-pill" style="font-size:26px">翻車了，就把那條補回去</div>`, '防抽卡三步'); } });
    panels.push({ t: tq, d: e - tq, left: 48, top: 480, width: 984, html: card('<div class="ep13-h1" style="font-size:52px">你上次叫 AI 重來，是哪裡不對？</div><div class="ep13-pill" style="font-size:28px">留言告訴我</div>', 'COMMENT') });
    m.forEach((t) => sfx.push({ t, name: 'ding' })); sfx.push({ t: tq, name: 'success' }); }

  const moods = [
    { t: 0, d: s11.startSec, mood: 'hype' },
    { t: s11.startSec, d: s12.startSec - s11.startSec, mood: 'glasses_glint' },
    { t: s12.startSec, d: s13.startSec - s12.startSec, mood: 'think' },
    { t: s13.startSec, d: D - s13.startSec, mood: 'thumbs_up' },
  ];
  const actors = [
    { t: s13.startSec + 0.5, d: D - s13.startSec - 0.9, action: 'cheer', x: 140, y: 1470, size: 118, fps: 8 },
    { t: s13.startSec + 0.5, d: D - s13.startSec - 0.9, action: 'slime_celebrate', x: 250, y: 1470, size: 86, fps: 8 },
  ];
  return { fps: 30, duration: D, tag: 'ANVIL_LAB', ep: 'EP.13', amplitude: amp, progressOffset: 0, progressTotal: D, media, moods, ep13Panels: panels, actors, subs, sfx };
}
window.buildShorts = buildShorts;
