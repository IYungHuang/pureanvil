// EP.14 Kid-first-AI (reenactment) 16:9 long-form scene. All hand/screen visuals are AI-generated and disclosed.
function buildScene(tl, amp) {
  const P = window.PART;
  const S = (k) => tl.segments.find((s) => s.id.startsWith(k + '_'));
  const PUNCT = /[，。；：！？、『』《》「」（）()\s—…,.!?;:"'-]/;
  const T = {}, E = {};
  for (let i = 1; i <= 6; i++) { const k = String(i).padStart(2, '0'); T[k] = S(k).startSec; E[k] = S(k).sceneEndSec; }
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
  const card = (inner, kicker) => `<div class="ep14-card">${kicker ? `<div class="ep14-kicker">${kicker}</div>` : ''}${inner}</div>`;
  const tag = (t0, t1, txt = '情境重演｜手與螢幕畫面皆為 AI 生成') => panels.push({ t: t0, d: t1 - t0, left: 18, top: 66, html: `<div class="ep14-tag">${txt}</div>` });
  const sound = (t, name) => sfx.push({ t, name });
  const dim = (t0, t1) => panels.push({ t: t0, d: t1 - t0, left: 0, top: 0, width: 1920, height: 1080, html: '<div style="width:1920px;height:1080px;background:rgba(5,8,15,.55)"></div>' });

  // 01 cold open
  { const a = T['01'], e = E['01'], b = at('01', '我想重演');
    loopClip('hand1_typing', a, e); tag(a, e);
    panels.push({ t: a + 0.3, d: b - a - 0.3, left: 360, top: 330, width: 1100, html: card('<div class="ep14-h1">孩子的手、螢幕上的畫面<br>都是 <span style="color:#f2b544">AI 生成</span> 的情境重演</div><div class="ep14-pill">不是真實紀錄</div>', 'DISCLOSURE') });
    sound(a + 0.3, 'whoosh'); }
  // 02 preview
  { const a = T['02'], e = E['02'], m = ['第一，工具', '第二，AI', '第三，大人'].map((p) => at('02', p));
    loopClip('hand3_drawing', a, e); dim(a, e); tag(a, e);
    panels.push({ t: a, d: e - a, left: 64, top: 200, width: 1480, html: (l) => { const n = a + l; const st = (i, t, d) => `<div class="ep14-step ${n >= m[i] - 0.2 ? 'on' : ''}"><div class="t">${t}</div><div class="d">${d}</div></div>`; return card(`<div class="ep14-grid-3">${st(0, '畫面一', '工具有額度上限時，孩子怎麼停下來')}${st(1, '畫面二', 'AI 把恐龍畫錯時，孩子怎麼說')}${st(2, '畫面三', '大人坐在旁邊，只做哪三件事')}</div>`, '3 SCENES'); } });
    m.forEach((t) => sound(t, 'pop')); }
  // 03 limit
  { const a = T['03'], e = E['03'], lim = at('03', '用到上限'), cartoon = at('03', '轉身去看卡通'), paid = at('03', '有些付費工具');
    loopClip('hand2_pointing', a, e); dim(a, e); tag(a, e, '情境重演｜示意畫面（非真實工具截圖）');
    const chat = (title, rows, modal) => `<div class="ep14-card" style="padding:0"><div style="padding:10px 18px;background:#0b1220;border-bottom:2px solid #1e3a5f;font-weight:900;color:#f2b544">${title}</div><div style="padding:16px 18px;min-height:330px;font-size:22px;line-height:1.6;color:#e2e8f0">${rows}${modal ? `<div style="margin-top:16px;padding:14px 16px;background:rgba(239,68,68,.18);border:2px solid #ef4444;color:#fff;font-weight:900">今天的額度用完了<br><span style="font-weight:600;font-size:20px">請明天再來</span></div>` : ''}</div></div>`;
    const q = (t) => `<div style="margin:6px 0;color:#38bdf8">孩子：${t}</div>`;
    const ai = (t) => `<div style="margin:6px 0">AI：${t}</div>`;
    panels.push({ t: a + 0.3, d: e - a - 0.6, left: 64, top: 150, width: 740, html: (l) => { const n = a + l; return chat('免費工具（示意）', q('畫一隻綠色的小恐龍') + ai('好的，這是第一版。') + (n > lim - 6 ? q('尾巴再粗一點') + ai('好的。') : '') + (n > lim - 3 ? q('背上加一排刺') : ''), n >= lim); } });
    panels.push({ t: paid, d: e - paid - 0.3, left: 840, top: 150, width: 740, html: (l) => { const n = paid + l; return chat('付費工具（示意）', q('畫一隻綠色的小恐龍') + ai('好的，這是第一版。') + q('尾巴再粗一點') + ai('好的。') + (n > paid + 3 ? q('背上加一排刺') + ai('好的。') : '') + (n > paid + 6 ? q('幫牠換一個房間') + ai('好的。') : ''), false); } });
    sound(a, 'pop'); sound(lim, 'buzz'); sound(paid, 'pop'); }
  // 04 correct
  { const a = T['04'], e = E['04'], cnt = at('04', '孩子數了一下'), q1 = at('04', '不對，恐龍'), v2 = at('04', '第二版出來'), v3 = at('04', '他又問了一次');
    const B = { x: 140, y: 100, w: 1280, h: 715 };
    still('dino_v1b_5legs.png', a, v2, B); still('dino_v2_nospikes.png', v2, v3, B); still('dino_v3_final.png', v3, e, B);
    tag(a, e, '情境重演｜AI 生成的繪本圖');
    panels.push({ t: a, d: cnt - a, left: 160, top: 120, html: '<div class="ep14-lab red" style="font-size:26px;padding:8px 14px">第 1 版：腳畫多了</div>' });
    panels.push({ t: cnt, d: v2 - cnt, left: 160, top: 120, html: '<div class="ep14-lab red" style="font-size:26px;padding:8px 14px">第 1 版：孩子數腳</div>' });
    panels.push({ t: q1, d: v2 - q1 - 0.2, left: 160, top: 700, width: 1240, html: card('<div class="ep14-h1" style="font-size:34px">孩子：「不對，恐龍只有四隻腳，你改回四隻，尾巴要粗一點。」</div>') });
    panels.push({ t: v2, d: v3 - v2, left: 160, top: 120, html: '<div class="ep14-lab green" style="font-size:26px;padding:8px 14px">第 2 版：四隻腳、尾巴粗，但刺不見了</div>' });
    panels.push({ t: v3, d: e - v3, left: 160, top: 120, html: '<div class="ep14-lab amber" style="font-size:26px;padding:8px 14px">第 3 版：他又問了一次</div>' });
    sound(a, 'pop'); sound(q1, 'buzz'); sound(v2, 'success'); sound(v3, 'ding'); }
  // 05 adult
  { const a = T['05'], e = E['05'], three = at('05', '常見的做法'), steps = at('05', '如果是第三種'), m = ['第一，開始前', '第二，AI 是助手', '第三，每一張圖'].map((p) => at('05', p));
    loopClip('hand3_drawing', a, e); dim(a, e); tag(a, e);
    panels.push({ t: a, d: steps - a, left: 64, top: 200, width: 1480, html: (l) => { const n = a + l; const st = (i, t) => `<div class="ep14-step ${n >= three + i * 2.2 ? 'on' : ''}"><div class="t">${t}</div></div>`; return card(`<div class="ep14-grid-3">${st(0, '只看不碰')}${st(1, '全部交給孩子')}${st(2, '坐在旁邊一起檢查')}</div>`, '大人的三種做法'); } });
    panels.push({ t: steps, d: e - steps, left: 64, top: 160, width: 1480, html: (l) => { const n = steps + l; const st = (i, t, d) => `<div class="ep14-step ${n >= m[i] - 0.2 ? 'on' : ''}"><div class="t">${t}</div><div class="d">${d}</div></div>`; return card(`<div class="ep14-grid-3">${st(0, '① 先說清楚', '開始前請他說想要什麼；說不出來，先畫在紙上')}${st(1, '② 成品自己選', 'AI 是助手，不是代寫')}${st(2, '③ 自己檢查', '每一張圖，都讓他自己檢查一次')}</div>`, '坐在旁邊，只做三件事'); } });
    sound(a, 'pop'); sound(steps, 'ding'); m.forEach((t) => sound(t, 'ding')); }
  // 06 takeaway
  { const a = T['06'], e = E['06'], q = at('06', '如果換成你家'), same = at('06', '這三件事');
    loopClip('hand4_page', a, e); dim(a, e); tag(a, e);
    panels.push({ t: same, d: at('06', '最後老實說') - same, left: 64, top: 200, width: 1480, html: card('<table class="ep14-tbl"><tr><th>上一支（EP.13）</th><th>孩子版</th></tr><tr><td>有範例</td><td>先說清楚想要什麼</td></tr><tr><td>有邊界</td><td>成品自己選</td></tr><tr><td>有驗收</td><td>每張自己檢查</td></tr></table>', '同一回事') });
    panels.push({ t: at('06', '最後老實說'), d: q - at('06', '最後老實說'), left: 64, top: 220, width: 1480, html: card('<div class="ep14-h1">小手與每一個螢幕畫面，都是我約束 AI 生成的</div><div class="ep14-mono">要它穩定，也得一直調整</div>', 'HONEST NOTE') });
    panels.push({ t: q, d: e - q, left: 64, top: 240, width: 1480, html: card('<div class="ep14-h1" style="font-size:44px">你家的孩子，第一個會問 AI 什麼？</div><div class="ep14-pill">留言告訴我，下一集我就拿它來做</div>', 'COMMENT') });
    sound(a, 'pop'); sound(q, 'success'); }

  const outroStart = Number((LONG_END - 5.8).toFixed(3));
  sound(outroStart, 'whoosh'); sound(outroStart + 1.55, 'ding'); sound(outroStart + 1.65, 'success');
  const moods = [['01', 'hype'], ['02', 'glasses_glint'], ['03', 'sus'], ['04', 'think'], ['05', 'thumbs_up'], ['06', 'hype']].map(([k, m]) => ({ t: T[k], d: E[k] - T[k], mood: m }));
  const actors = [
    { t: T['03'] + 6, d: 12, action: 'idle_breathe', x: 1380, y: 905, size: 112, fps: 6 },
    { t: T['05'] + 8, d: 12, action: 'cheer', x: 1360, y: 905, size: 116, fps: 8 },
    { t: T['05'] + 8.5, d: 11, action: 'slime_celebrate', x: 1460, y: 905, size: 86, fps: 8 },
  ];
  return { fps: 30, duration: Number((P.to - P.from).toFixed(3)), tag: 'ANVIL_LAB', ep: 'EP.14', amplitude: amp, progressOffset: P.from, progressTotal: LONG_END,
    media: clip(media), moods: clip(moods), ep14Panels: clip(panels), subOutro: clip([{ t: outroStart, d: 5.8, smashAt: 1.55 }]), actors: clip(actors), subs, sfx: clip(sfx) };
}
window.buildScene = buildScene;
