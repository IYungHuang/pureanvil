// EP.13 Shorts 9:16 scene v2 (2.1 CRT, 1080x1920, grounded theater y=1470, zero dead black space)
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
  const lab = (x, y, w, t0, d, cls, title, sub) => panels.push({ t: t0, d, left: x, top: y, width: w, html: `<div class="ep13-lab ${cls}" style="font-size:28px">${title}${sub ? `<small style="font-size:21px">${sub}</small>` : ''}</div>` });
  const card = (inner, kicker) => `<div class="ep13-card">${kicker ? `<div class="ep13-kicker" style="font-size:22px">${kicker}</div>` : ''}${inner}</div>`;
  const tag = (t0, d, top = 140) => panels.push({ t: t0, d, left: 40, top, html: '<div class="ep13-tag" style="font-size:22px">AI 生成｜PureAnvil 實驗</div>' });

  // 10 hook: "一次生成"耍猴戲 + C1 vs B0 high-contrast
  {
    const a = 0.2, e = s11.startSec - 0.05, W = 480, H = 800;
    const tSsr = at('10', '你看到的永遠是抽卡');
    panels.push({ t: a, d: e - a, left: 40, top: 185, width: 1000, html: (l) => `<div class="ep13-card" style="padding:18px 24px;border-color:#ef4444;background:rgba(239,68,68,.16)"><div class="ep13-h1" style="font-size:40px;margin:0;color:#fff">說穿了，那根本是在<span style="color:#f2b544">耍猴戲</span></div><div class="ep13-mono" style="font-size:24px;margin-top:6px">${a + l >= tSsr ? '抽卡 SSR ≠ 生產力｜改一個小地方就打掉重練' : '「一句話生成網站 / 三秒做好萊塢大片」'}</div></div>` });
    loopClip('C1', a, e, { x: 40, y: 375, w: W, h: H });
    loopClip('B0', a, e, { x: 560, y: 375, w: W, h: H });
    lab(40, 375 + H + 10, W, a, e - a, 'red', 'C1 一段話・不給圖', '直接換了一個人');
    lab(560, 375 + H + 10, W, a, e - a, 'green', 'B0 首幀＋近六千字規格', '還是同一個人');
    tag(a, e - a, 132);
    panels.push({ t: a, d: e - a, left: 370, top: 132, html: '<div class="ep13-credit" style="font-size:21px">原片：X @bobolv235824｜以其首幀重新生成</div>' });
    sfx.push({ t: 0.3, name: 'whoosh' }); sfx.push({ t: at('10', '說穿了'), name: 'buzz' }); sfx.push({ t: tSsr, name: 'pop' });
  }

  // 11 floor_rule: Top floor-rule banner + middle A3/A7/A6 + bottom 5,828-char stat bar
  {
    const a = s11.startSec, e = s12.startSec - 0.05, W = 330, H = 560, g = 20, x0 = 35, y = 445;
    const t9s = at('11', '像我實測同一支九秒特寫'), tSpec = at('11', '背後撐住下限的');
    panels.push({ t: a, d: e - a, left: 35, top: 205, width: 1010, html: card(
      `<div class="ep13-h1" style="font-size:40px;margin-bottom:6px">產出只能 <span style="color:#10b981">≥ 標準</span>，絕對不能 ＜</div>
      <div class="ep13-mono" style="font-size:24px;margin:0">不是偶爾爆發 95 分，而是每一次都穩守及格線</div>`, 'FLOOR RULE // 下限鐵律') });
    ['A3', 'A7', 'A6'].forEach((n, i) => loopClip(n, a, e, { x: x0 + i * (W + g), y, w: W, h: H }));
    lab(x0, y + H + 10, W, a, e - a, 'amber', 'A3 拔鎖臉＋痣', '側臉的痣不見');
    lab(x0 + W + g, y + H + 10, W, a, e - a, 'amber', 'A7 拔負面詞', '多長一顆痣');
    lab(x0 + 2 * (W + g), y + H + 10, W, a, e - a, 'amber', 'A6 拔逐秒表演', '節奏大亂搶拍');
    panels.push({ t: a, d: e - a, left: 35, top: 1150, width: 1010, html: (l) => `<div class="ep13-stat green" style="padding:18px 24px"><div class="lbl" style="font-size:20px">REAL ARCHITECTURE</div><div class="num" style="font-size:34px">${a + l >= tSpec ? '背後撐住下限的：近六千字（5,828 字）規格' : '九秒特寫實測：每拔掉一段就失控一個地方'}</div></div>` });
    tag(a, e - a, 150);
    sfx.push({ t: a, name: 'ding' }); sfx.push({ t: t9s, name: 'pop' }); sfx.push({ t: tSpec, name: 'success' });
  }

  // 12 proof: 3D racing before/after + bottom guardrail bar
  {
    const a = s12.startSec, e = s13.startSec - 0.05, W = 940, H = 520;
    const tRule = at('12', '而是把每次踩坑寫成規則'), tLine = at('12', '決定 AI 能不能上產線的');
    still('0767d62-macau-driving.png', a, e, { x: 70, y: 205, w: W, h: H });
    still('2b6aa1b-macau-driving.png', a, e, { x: 70, y: 760, w: W, h: H });
    panels.push({ t: a, d: e - a, left: 70, top: 205, html: '<div class="ep13-tag" style="font-size:24px">首版 02:26｜能跑但到處翻車</div>' });
    panels.push({ t: a, d: e - a, left: 70, top: 760, html: '<div class="ep13-tag" style="font-size:24px;border-color:#10b981;color:#10b981">依 Skill 驗收手冊重做 10:13</div>' });
    panels.push({ t: a, d: e - a, left: 40, top: 1300, width: 1000, html: (l) => `<div class="ep13-card" style="padding:18px 24px;border-color:#f2b544"><div class="ep13-h1" style="font-size:32px;margin:0">${a + l >= tLine ? '決定能不能上產線：<span style="color:#f2b544">管理・約束・控制</span>' : '把每次踩坑寫成規則、鎖死驗收護欄'}</div></div>` });
    sfx.push({ t: a, name: 'pop' }); sfx.push({ t: tRule, name: 'ding' }); sfx.push({ t: tLine, name: 'success' });
  }

  // 13 nomad + channel manifesto + CTA (fills vertical space cleanly)
  {
    const a = s13.startSec, e = D;
    const tCh = at('13', '這個頻道不放煙火'), tCta = at('13', '完整拆解在長片');
    panels.push({ t: a, d: e - a, left: 48, top: 230, width: 984, html: card(
      `<div class="ep13-h1" style="font-size:48px">自由的<span style="color:#38bdf8">「模型遊牧民族」</span></div>
      <div class="ep13-grid-2" style="gap:16px">
        <div class="ep13-stat cyan" style="padding:18px"><div class="lbl" style="font-size:18px">算力水電</div><div class="num" style="font-size:28px">哪裡穩就去哪</div></div>
        <div class="ep13-stat green" style="padding:18px"><div class="lbl" style="font-size:18px">性價比</div><div class="num" style="font-size:28px">小模型穩交商業級</div></div>
      </div>`, 'MODEL NOMAD // 控制權在自己手上') });
    panels.push({ t: a, d: e - a, left: 48, top: 690, width: 984, html: (l) => {
      const now = a + l;
      return `<div class="ep13-card" style="border-color:${now >= tCh ? '#f2b544' : '#1e3a5f'};opacity:${now >= tCh ? 1 : 0.35}"><div class="ep13-kicker" style="font-size:22px">PUREANVIL // 頻道定調</div><div class="ep13-h1" style="font-size:46px;margin-bottom:16px">不放煙火・不賣焦慮</div><div class="ep13-mono" style="font-size:28px;margin-bottom:18px">只聊怎麼把 AI 真正管進你的工作流裡</div><div class="ep13-pill" style="font-size:30px;opacity:${now >= tCta ? 1 : 0.3}">完整拆解在長片，點進去看 →</div></div>`;
    } });
    sfx.push({ t: a, name: 'ding' }); sfx.push({ t: tCh, name: 'pop' }); sfx.push({ t: tCta, name: 'success' });
  }

  const moods = [
    { t: 0, d: s11.startSec, mood: 'sus' },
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
