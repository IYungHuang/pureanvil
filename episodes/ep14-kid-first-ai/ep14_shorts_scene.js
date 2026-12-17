// EP.14 Shorts 9:16 (reenactment; hands + screen visuals AI-generated, disclosed)
function buildShorts(tl, amp) {
  const S = (k) => tl.segments.find((s) => s.id.startsWith(k + '_'));
  const PUNCT = /[，。；：！？、『』《》「」（）()\s—…,.!?;:"'-]/;
  const at = (k, phrase) => {
    const seg = S(k); const txt = seg.text; const idx = txt.indexOf(phrase);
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
  const loopClip = (name, t0, t1, box, len = 8.9) => { for (let c = t0; c < t1 - 0.05; c += len) media.push({ t: Number(c.toFixed(3)), d: Number(Math.min(len, t1 - c).toFixed(3)), seq: `media_drop/seq_${name}/%04d.jpg`, seqFps: 24, seqStart: 1, box, fit: 'cover' }); };
  const still = (src, t0, t1, box) => media.push({ t: t0, d: Number((t1 - t0).toFixed(3)), src: `media_drop/${src}`, box, fit: 'contain' });
  const card = (inner, kicker) => `<div class="ep14-card">${kicker ? `<div class="ep14-kicker">${kicker}</div>` : ''}${inner}</div>`;
  const tag = (t0, t1, txt = '情境重演｜手與螢幕畫面皆為 AI 生成') => panels.push({ t: t0, d: t1 - t0, left: 24, top: 250, html: `<div class="ep14-tag" style="font-size:24px">${txt}</div>` });
  const dim = (t0, t1) => panels.push({ t: t0, d: t1 - t0, left: 0, top: 0, width: 1080, height: 1920, html: '<div style="width:1080px;height:1920px;background:rgba(5,8,15,.5)"></div>' });
  const BOX = { x: 0, y: 330, w: 1080, h: 900 };

  { const a = 0.2, e = s11.startSec - 0.05; loopClip('hand1_typing', a, e, BOX); tag(a, e);
    panels.push({ t: a, d: e - a, left: 40, top: 1240, width: 1000, html: card('<div class="ep14-h1" style="font-size:44px">孩子第一次用 AI 做恐龍繪本<br><span style="color:#f2b544">沒問幾次，就開始糾正它</span></div>') });
    sfx.push({ t: 0.3, name: 'whoosh' }); }
  { const a = s11.startSec, e = s12.startSec - 0.05, lim = at('11', '會請他明天再來'), paid = at('11', '付費工具');
    loopClip('hand2_pointing', a, e, BOX); dim(a, e); tag(a, e, '情境重演｜示意畫面（非真實工具截圖）');
    const chat = (title, rows, modal) => `<div class="ep14-card" style="padding:0"><div style="padding:10px 18px;background:#0b1220;border-bottom:2px solid #1e3a5f;font-weight:900;color:#f2b544;font-size:28px">${title}</div><div style="padding:16px 18px;font-size:26px;line-height:1.6;color:#e2e8f0;min-height:230px">${rows}${modal ? '<div style="margin-top:12px;padding:12px 14px;background:rgba(239,68,68,.18);border:2px solid #ef4444;color:#fff;font-weight:900">今天的額度用完了．請明天再來</div>' : ''}</div></div>`;
    panels.push({ t: a, d: paid - a, left: 40, top: 420, width: 1000, html: (l) => chat('免費工具（示意）', '<div style="color:#38bdf8">孩子：尾巴再粗一點</div><div>AI：好的。</div><div style="color:#38bdf8">孩子：背上加一排刺</div>', a + l >= lim) });
    panels.push({ t: paid, d: e - paid, left: 40, top: 420, width: 1000, html: chat('付費工具（示意）', '<div style="color:#38bdf8">孩子：尾巴再粗一點</div><div>AI：好的。</div><div style="color:#38bdf8">孩子：背上加一排刺</div><div>AI：好的。</div><div style="color:#38bdf8">孩子：換一個房間</div><div>AI：好的。</div>', false) });
    sfx.push({ t: a, name: 'pop' }); sfx.push({ t: lim, name: 'buzz' }); sfx.push({ t: paid, name: 'pop' }); }
  { const a = s12.startSec, e = s13.startSec - 0.05, q = at('12', '他說：不對'), v2 = at('12', '他沒有關掉');
    const B = { x: 40, y: 330, w: 1000, h: 560 };
    still('dino_v1b_5legs.png', a, v2, B); still('dino_v2_nospikes.png', v2, e, B); tag(a, e, '情境重演｜AI 生成的繪本圖');
    panels.push({ t: a, d: q - a, left: 40, top: 910, width: 1000, html: '<div class="ep14-lab red" style="font-size:34px;padding:10px">第 1 版：腳畫多了</div>' });
    sfx.push({ t: v2, name: 'success' });
    panels.push({ t: q, d: e - q, left: 40, top: 910, width: 1000, html: card('<div class="ep14-h1" style="font-size:40px">「不對，恐龍只有四隻腳，尾巴要粗一點。」</div>', '孩子') });
    sfx.push({ t: a, name: 'pop' }); sfx.push({ t: q, name: 'buzz' }); }
  { const a = s13.startSec, e = D, tq = at('13', '你家孩子'), m = ['先說清楚要什麼', '成品自己選', '每張自己檢查'].map((p) => at('13', p));
    loopClip('hand4_page', a, e, BOX); dim(a, e);
    panels.push({ t: a, d: tq - a, left: 48, top: 440, width: 984, html: (l) => { const n = a + l; const st = (i, t) => `<div class="ep14-step ${n >= m[i] - 0.2 ? 'on' : ''}" style="margin-bottom:14px"><div class="t" style="font-size:40px">${t}</div></div>`; return card(st(0, '① 先說清楚要什麼') + st(1, '② 成品自己選') + st(2, '③ 每張自己檢查'), '大人只做三件事'); } });
    panels.push({ t: tq, d: e - tq, left: 48, top: 480, width: 984, html: card('<div class="ep14-h1" style="font-size:52px">你家孩子，第一個會問 AI 什麼？</div><div class="ep14-pill" style="font-size:28px">留言告訴我</div>', 'COMMENT') });
    tag(a, e); m.forEach((t) => sfx.push({ t, name: 'ding' })); sfx.push({ t: tq, name: 'success' }); }
  const moods = [{ t: 0, d: s11.startSec, mood: 'hype' }, { t: s11.startSec, d: s12.startSec - s11.startSec, mood: 'sus' }, { t: s12.startSec, d: s13.startSec - s12.startSec, mood: 'think' }, { t: s13.startSec, d: D - s13.startSec, mood: 'thumbs_up' }];
  const actors = [{ t: s13.startSec + 0.5, d: D - s13.startSec - 0.9, action: 'cheer', x: 140, y: 1470, size: 118, fps: 8 }, { t: s13.startSec + 0.5, d: D - s13.startSec - 0.9, action: 'slime_celebrate', x: 250, y: 1470, size: 86, fps: 8 }];
  return { fps: 30, duration: D, tag: 'ANVIL_LAB', ep: 'EP.14', amplitude: amp, progressOffset: 0, progressTotal: D, media, moods, ep14Panels: panels, actors, subs, sfx };
}
window.buildShorts = buildShorts;
