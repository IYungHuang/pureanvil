// EP.14 Shorts 9:16 v2 (2.1 CRT, 1080x1920, grounded theater y=1470, zero dead black space)
function buildShorts(tl, amp) {
  const S = (k) => tl.segments.find((s) => s.id.startsWith(k + '_'));
  const PUNCT = /[，。；：！？、『』《》「」（）()\s—…,.!?;:"'-]/;
  const at = (k, phrase) => {
    const seg = S(k); const txt = seg.text.replace(/[『』]/g, ''); const idx = txt.indexOf(phrase);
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
  const card = (inner, kicker) => `<div class="ep14-card" style="background:rgba(8,13,24,0.84);backdrop-filter:blur(6px)">${kicker ? `<div class="ep14-kicker" style="font-size:22px">${kicker}</div>` : ''}${inner}</div>`;
  const tag = (t0, t1, top = 140) => panels.push({ t: t0, d: t1 - t0, left: 40, top, html: '<div class="ep14-tag" style="font-size:22px">情境重演｜手與螢幕畫面皆為 AI 生成</div>' });
  const dim = (t0, t1) => panels.push({ t: t0, d: t1 - t0, left: 0, top: 0, width: 1080, height: 1920, html: '<div style="width:1080px;height:1920px;background:rgba(5,8,15,.55)"></div>' });
  const FULL = { x: 0, y: 180, w: 1080, h: 1200 };

  // 10 Hook: Tuition vs AI Ticket
  {
    const a = 0.2, e = s11.startSec - 0.05, t2 = at('10', '卻捨不得花幾百塊');
    loopClip('hand1_typing', a, e, FULL); dim(a, e); tag(a, e);
    panels.push({ t: a, d: e - a, left: 48, top: 240, width: 984, html: (l) => card(
      `<div class="ep14-h1" style="font-size:46px;margin-bottom:24px">每月花好幾千塊補習<br>卻捨不得花<span style="color:#10b981">幾百塊</span>買 AI 入場券？</div>
      <div class="ep14-grid-2" style="gap:16px">
        <div style="background:#0b1220;border:2px solid #ef4444;padding:18px"><div style="font-size:20px;color:#94a3b8">補習費</div><div style="font-size:38px;font-weight:900;color:#ef4444">好幾千／月</div></div>
        <div style="background:#0b1220;border:2px solid #10b981;padding:18px;opacity:${a + l >= t2 ? 1 : 0.3}"><div style="font-size:20px;color:#94a3b8">AI 入場券</div><div style="font-size:38px;font-weight:900;color:#10b981">幾百塊起步</div></div>
      </div>`, 'PARENTS // 啟蒙起點') });
    sfx.push({ t: 0.3, name: 'whoosh' }); sfx.push({ t: t2, name: 'ding' });
  }

  // 11 Clarify: Not closed-source worship -> Possibility & Calibratability
  {
    const a = s11.startSec, e = s12.startSec - 0.05, tPos = at('11', '可能性');
    loopClip('hand2_pointing', a, e, FULL); dim(a, e); tag(a, e);
    panels.push({ t: a, d: e - a, left: 48, top: 220, width: 984, html: card(
      `<div class="ep14-h1" style="font-size:40px;margin-bottom:10px">不是吹閉源多神、更不是一輩子被訂閱綁死</div>
      <div class="ep14-pill" style="font-size:24px">別讓孩子卡在閹割、限額的免費版裡</div>`, 'CLARIFY // 先破除誤解') });
    panels.push({ t: a, d: e - a, left: 48, top: 640, width: 984, html: (l) => card(
      `<div class="ep14-grid-2" style="gap:16px;opacity:${a + l >= tPos - 0.5 ? 1 : 0.35}">
        <div class="ep14-step on" style="border-color:#38bdf8"><div class="t" style="font-size:34px;color:#38bdf8">① 可能性</div><div class="d" style="font-size:24px">親眼看見天花板有多高</div></div>
        <div class="ep14-step on" style="border-color:#10b981"><div class="t" style="font-size:34px;color:#10b981">② 可校性</div><div class="d" style="font-size:24px">AI 可以被自己調校修正</div></div>
      </div>`, '這筆小成本真正買的') });
    sfx.push({ t: a, name: 'pop' }); sfx.push({ t: tPos, name: 'success' });
  }

  // 12 Agency: Dino progression + AI統御力
  {
    const a = s12.startSec, e = s13.startSec - 0.05, tStart = at('12', '只要幫他跨過起點'), tAg = at('12', 'AI 統御力');
    const B = { x: 48, y: 205, w: 984, h: 540 };
    still('dino_v1b_5legs.png', a, tStart, B);
    still('dino_v2_nospikes.png', tStart, tAg, B);
    still('dino_v3_final.png', tAg, e, B);
    tag(a, e, 145);
    panels.push({ t: a, d: e - a, left: 48, top: 760, width: 984, html: (l) => {
      const now = a + l;
      return card(
        `<div class="ep14-h1" style="font-size:38px;margin-bottom:14px">${now >= tAg ? '長出專屬的<span style="color:#10b981">「AI 統御力」</span>' : '小孩的想像力跟創造力比大人強太多'}</div>
        <div class="ep14-grid-3" style="gap:10px">
          <div class="ep14-step on"><div class="t" style="font-size:24px">跨過起點</div></div>
          <div class="ep14-step ${now >= tStart ? 'on' : ''}"><div class="t" style="font-size:24px">學會約束調校</div></div>
          <div class="ep14-step ${now >= tAg ? 'on' : ''}"><div class="t" style="font-size:24px">自串工作流</div></div>
        </div>`, 'AI AGENCY // 相信孩子的創造力'
      );
    } });
    sfx.push({ t: a, name: 'pop' }); sfx.push({ t: tStart, name: 'ding' }); sfx.push({ t: tAg, name: 'success' });
  }

  // 13 Closing: Hierarchy + Open the Door -> Long-form
  {
    const a = s13.startSec, e = D, tOpen = at('13', '別用'), tLong = at('13', '完整觀點在長片裡');
    loopClip('hand4_page', a, e, FULL); dim(a, e); tag(a, e);
    panels.push({ t: a, d: e - a, left: 48, top: 230, width: 984, html: card(
      `<div class="ep14-h1" style="font-size:44px;color:#ef4444;margin-bottom:10px">能力的等比級數差距與鄙視鏈</div>
      <div class="ep14-mono" style="font-size:26px;margin:0">未來最殘酷的現實，線性努力追不上</div>`, 'EXPONENTIAL GAP') });
    panels.push({ t: a, d: e - a, left: 48, top: 650, width: 984, html: (l) => {
      const now = a + l;
      return card(
        `<div class="ep14-h1" style="font-size:44px;margin-bottom:16px">別用「禁止」保護孩子<br><span style="color:#10b981">花點小錢把門打開</span></div>
        <div class="ep14-mono" style="font-size:28px;margin-bottom:16px">剩下的，交給他的想像力</div>
        <div class="ep14-pill" style="font-size:28px;opacity:${now >= tLong ? 1 : 0.35}">完整觀點在長片裡，點進去看 →</div>`,
        'OPEN THE DOOR'
      );
    } });
    sfx.push({ t: a, name: 'buzz' }); sfx.push({ t: tOpen, name: 'ding' }); sfx.push({ t: tLong, name: 'success' });
  }

  const moods = [{ t: 0, d: s11.startSec, mood: 'sus' }, { t: s11.startSec, d: s12.startSec - s11.startSec, mood: 'glasses_glint' }, { t: s12.startSec, d: s13.startSec - s12.startSec, mood: 'think' }, { t: s13.startSec, d: D - s13.startSec, mood: 'thumbs_up' }];
  const actors = [{ t: s13.startSec + 0.5, d: D - s13.startSec - 0.9, action: 'cheer', x: 140, y: 1470, size: 118, fps: 8 }, { t: s13.startSec + 0.5, d: D - s13.startSec - 0.9, action: 'slime_celebrate', x: 250, y: 1470, size: 86, fps: 8 }];
  return { fps: 30, duration: D, tag: 'ANVIL_LAB', ep: 'EP.14', amplitude: amp, progressOffset: 0, progressTotal: D, media, moods, ep14Panels: panels, actors, subs, sfx };
}
window.buildShorts = buildShorts;
