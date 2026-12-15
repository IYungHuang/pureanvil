/* EP.05 SPIN CYCLE — PureAnvil 2.0 CRT Lab scene (1920x1080).
   All times are absolute episode seconds (timeline.json), shifted by
   window.PART = { from, to } so one scene drives cold open + main body. */
(function () {
  const FPS = 30;
  const PUNCT = /[，。；：！？、『』《》「」（）()\s—…,.!?;:"'-]/;
  const strip = (s) => [...s].filter((c) => !PUNCT.test(c)).join('');

  // ---- episode-local components -------------------------------------------
  const C = (window.CRT_COMPONENTS = window.CRT_COMPONENTS || {});

  // notes: clean square labels (credits, monitor headers)
  C.notes = ({ stage, scene, el, inWin }) => {
    const items = scene.notes || [];
    const nodes = items.map((n) => {
      const e = el('div', '', stage, n.text);
      e.style.cssText = `position:absolute;z-index:46;left:${n.x}px;top:${n.y}px;padding:6px 14px;background:rgba(11,13,18,.88);`
        + `border-left:5px solid ${n.color || '#F59E0B'};color:#F8FAFC;font:700 ${n.size || 22}px var(--font-mono),var(--font-sans);white-space:nowrap;`;
      return e;
    });
    return (t) => items.forEach((n, i) => { nodes[i].style.display = inWin(t, n) ? '' : 'none'; });
  };

  // screenBars: minimal top-left badge + thin bottom progress bar during Silent-Host Screening Windows
  C.screenBars = ({ stage, scene, el, inWin, clamp }) => {
    const items = scene.screenBars || [];
    const nodes = items.map((b) => {
      const root = el('div', '', stage);
      root.style.cssText = 'position:absolute;inset:0;z-index:60;pointer-events:none;';
      const badge = el('div', '', root, b.label);
      badge.style.cssText = `position:absolute;left:${b.x ?? 40}px;top:${b.y ?? 86}px;padding:8px 18px;background:rgba(11,13,18,.86);`
        + `border-left:6px solid ${b.color || '#F59E0B'};color:#F8FAFC;font:800 ${b.size || 24}px var(--font-mono),var(--font-sans);letter-spacing:.08em;`;
      const track = el('div', '', root);
      track.style.cssText = `position:absolute;left:0;right:0;bottom:${b.bottom ?? 0}px;height:8px;background:rgba(255,255,255,.16);`;
      const fill = el('div', '', track);
      fill.style.cssText = `height:100%;width:0%;background:${b.color || '#F59E0B'};`;
      return { root, fill };
    });
    return (t) => items.forEach((b, i) => {
      const on = inWin(t, b);
      nodes[i].root.style.display = on ? '' : 'none';
      if (on) nodes[i].fill.style.width = `${(clamp((t - b.t) / Math.max(0.01, b.d), 0, 1) * 100).toFixed(2)}%`;
    });
  };

  // ---- media helpers -------------------------------------------------------
  const F = (t0, t1, sec, o = {}) => ({ t: t0, d: t1 - t0, seq: '/gp/f_%05d.jpg', seqFps: FPS * (o.speed || 1), seqStart: Math.round(sec * FPS) + 1, ...o });
  const A = (t0, t1, sec, o = {}) => ({ t: t0, d: t1 - t0, seq: '/gp/a_%04d.jpg', seqFps: FPS * (o.speed || 1), seqStart: Math.round(sec * FPS) + 1, ...o });
  const B = (t0, t1, sec, o = {}) => ({ t: t0, d: t1 - t0, seq: '/gp/b_%04d.jpg', seqFps: FPS * (o.speed || 1), seqStart: Math.round(sec * FPS) + 1, ...o });
  const still = (t0, t1, src, box, o = {}) => ({ t: t0, d: t1 - t0, src, box, ...o });

  const L = { x: 30, y: 140, w: 920, h: 518 };
  const R = { x: 970, y: 140, w: 920, h: 518 };

  window.buildScene = function (timeline, amp) {
    const S = {}, E = {}, byId = {};
    timeline.segments.forEach((s) => { const k = s.id.slice(0, 2); S[k] = s.startSec; E[k] = s.sceneEndSec; byId[k] = s; });
    const Z = Object.fromEntries((timeline.screenings || []).map((s) => [s.id.slice(7), s]));
    const END = timeline.longEndSec;

    const cue = (k, phrase) => {
      const s = byId[k];
      const i = strip(window.SPOKEN[s.id] || s.text).indexOf(strip(phrase));
      if (i < 0) throw new Error(`cue not found: ${k} ${phrase}`);
      return Number((s.startSec + window.CHARTIMES[s.id][i]).toFixed(3));
    };
    const span = (a, b) => ({ t: a, d: b - a });

    const frames = new Array(Math.ceil(END * FPS) + 2).fill(0);
    timeline.segments.forEach((s) => {
      if (s.id.startsWith('09_') || s.id.startsWith('10_') || s.id.startsWith('11_')) return;
      const off = Math.round(s.startSec * FPS);
      (amp.segments[s.id] || []).forEach((v, i) => { if (off + i < frames.length) frames[off + i] = v; });
    });

    // ---- spoken cues
    const c = {
      sc: cue('01', 'SPIN CYCLE'), yun: cue('01', 'Taehyun'), woman: cue('01', '一位女生'),
      noReal: cue('01', '沒有真人'), t2i: cue('01', '商業文生圖'), py: cue('01', 'Python'), indie: cue('01', '韓國獨立電影'),
      why: cue('02', '為什麼不讓'), contrast: cue('02', '極端路線'), cost: cue('02', '真實代價'),
      win: cue('02', '欣賞窗'), free: cue('02', '免費生圖'), formula: cue('02', '三步減法'),
      drop: cue('03', '主動放棄'), force: cue('03', '硬逼人物'), warp: cue('03', '扭曲出戲'),
      curate: cue('03', '逐格策展'), comp: cue('03', '構圖跟情緒'),
      sound: cue('04', '聲音極度克制'), store: cue('04', '便利商店'), py4: cue('04', 'Python'),
      noVo: cue('04', '不塞旁白'), drum: cue('04', '空洗衣機'), lone: cue('04', '孤獨感立起來'),
      three: cue('05', '三個很挑人'), l1: cue('05', '第一'), ppt: cue('05', '投影片'),
      l2: cue('05', '第二'), half: cue('05', '直接腰斬'), l3: cue('05', '第三'), patience: cue('05', '燒的是耐心'),
      grpA: cue('06', '對照組 A'), walk: cue('06', '起身走動'), piano: cue('06', '抒情配樂'), shutA: cue('06', '閉嘴七秒'),
      grpB: cue('07', '實驗組 B'), twoStills: cue('07', '兩張同風格'), lut: cue('07', '復古冷色'),
      sunglass: cue('07', '太陽眼鏡'), hum: cue('07', '低頻滾筒聲'), zero: cue('07', '歸零'),
      t1: cue('08', '第一'), t2: cue('08', '第二'), t3: cue('08', '第三'),
      free8: cue('08', '免費工具'), snap: cue('08', '截圖存起來'), ask: cue('08', '你比較買單'), sub: cue('08', '訂閱'),
    };

    const scene = {
      media: [
        // 01 Cold Open — clean shots from SPIN CYCLE (spincycle_full.mov)
        F(0, c.sc, 3.0, { speed: 0.7 }),                 // glowing spinning drum
        F(c.sc, c.woman, 182.0, { speed: 0.6 }),          // rainy alley glowing 24h laundromat
        F(c.woman, c.noReal, 22.0, { speed: 0.6 }),       // woman sitting from behind at 3 AM
        F(c.noReal, c.t2i, 62.0, { speed: 0.5 }),         // rainy storefront window
        F(c.t2i, c.py, 42.0, { speed: 0.5 }),             // steamy warm glass drum
        F(c.py, E['01'], 142.0, { speed: 0.6 }),          // hand against washing machine glass

        // 02 Thesis Promise
        F(S['02'], c.contrast, 102.0, { speed: 0.6 }),    // spinning drum wide
        F(c.contrast, c.win, 122.0, { speed: 0.5 }),      // woman opening drum
        F(c.win, E['02'], 162.0, { speed: 0.5 }),         // hand on glowing glass

        // 03 Accept 1: Abandon Heavy Motion
        F(S['03'], c.force, 22.0, { speed: 0.4 }),
        A(c.force, c.curate, 0.5, { speed: 0.8 }),        // quick preview of AI motion glitch
        F(c.curate, E['03'], 82.0, { speed: 0.5 }),       // calm door rain reflection

        // 04 Accept 2: Restrained Soundscape + Python/FFmpeg
        F(S['04'], c.py4, 62.0, { speed: 0.4 }),
        F(c.py4, c.drum, 42.0, { speed: 0.4 }),
        F(c.drum, E['04'], 3.0, { speed: 0.6 }),

        // 05 Critique: 3 Reality Limits
        F(S['05'], c.l1, 182.0, { speed: 0.4 }),
        F(c.l1, c.l2, 22.0, { speed: 0.35 }),
        F(c.l2, c.l3, 102.0, { speed: 0.5 }),
        F(c.l3, E['05'], 142.0, { speed: 0.4 }),

        // 06 A/B Group A intro -> Full-screen Screening Window A (7.0s)
        A(S['06'], Z.A.startSec, 0.2, { speed: 0.35 }),
        A(Z.A.startSec, Z.A.endSec, 2.5, { speed: 1.0 }),

        // 07 A/B Group B intro -> Full-screen Screening Window B (7.0s)
        still(S['07'], c.twoStills, '/media_drop/ab_b_still1.jpg', null),
        still(c.twoStills, c.hum, '/media_drop/ab_b_still1.jpg', L),
        still(c.twoStills, c.hum, '/media_drop/ab_b_still2.jpg', R),
        still(c.hum, Z.B.startSec, '/media_drop/ab_b_still2.jpg', null),
        B(Z.B.startSec, Z.B.endSec, 0.5, { speed: 1.0 }),

        // 08 Takeaways + Side-by-Side Verdict + Free 3-Step Formula + CTA
        A(S['08'], c.t1, 3.0, { speed: 0.5, box: L }),
        B(S['08'], c.t1, 4.0, { speed: 0.5, box: R }),
        still(c.t1, c.t2, '/media_drop/ab_b_still2.jpg', null),
        F(c.t2, c.t3, 3.0, { speed: 0.5 }),
        still(c.t3, c.free8, '/media_drop/ab_b_still1.jpg', null),
        still(c.free8, c.ask, '/media_drop/ab_b_still1.jpg', L),
        still(c.free8, c.ask, '/media_drop/ab_b_still2.jpg', R),
        F(c.ask, END, 182.0, { speed: 0.5 }),
      ].filter((m) => m.d > 0.01),

      glitches: [
        0, c.sc, c.py, S['02'], c.contrast, S['03'], c.force, c.curate,
        S['04'], c.py4, S['05'], c.l1, c.l2, c.l3,
        S['06'], Z.A.startSec, Z.A.endSec, S['07'], c.twoStills, Z.B.startSec, Z.B.endSec,
        S['08'], c.t1, c.free8, c.ask,
      ].map((t) => ({ t })),

      reticles: [
        { ...span(c.warp, c.curate), x: 160, y: 260, w: 460, h: 460, label: 'AI GLITCH // OPEN SPINNING DRUM', variant: 'alert' },
        { ...span(c.comp, E['03']), x: 480, y: 220, w: 960, h: 560, label: 'STILL CURATION // ZERO MORPHING' },
        { ...span(S['08'] + 0.5, c.t1), x: L.x + 80, y: L.y + 110, w: 280, h: 280, label: 'GROUP A // DOOR GLITCH', variant: 'alert' },
      ],

      dataTags: [
        { ...span(0.4, c.sc), x: 80, y: 740, lines: ['REDDOOR // 9 PAID TOOLS', 'MAXIMALIST FANTASY'] },
        { ...span(c.sc, c.noReal), x: 80, y: 720, variant: 'cyan', lines: ['SPIN CYCLE // 3:26 (SEOUL)', 'TAEHYUN YUN (@Unknown-dl8rs)', 'ZERO CAMERA · ZERO ACTORS'] },
        { ...span(c.py, E['01']), x: 80, y: 730, variant: 'cyan', lines: ['TEXT-TO-IMAGE CURATION', 'PYTHON + FFMPEG // SOUND & EDIT'] },
        { ...span(c.contrast, E['02']), x: 80, y: 560, lines: ['01 // 減法為什麼贏'] },
        { ...span(c.cost, E['02']), x: 80, y: 640, variant: 'alert', lines: ['02 // 3 個現實門檻'] },
        { ...span(c.win, E['02']), x: 80, y: 720, variant: 'cyan', lines: ['03 // 10 秒洗衣店 A/B 欣賞窗'] },
        { ...span(c.free, E['02']), x: 80, y: 800, variant: 'cyan', lines: ['04 // 零課金 3 步減法公式'] },
        { ...span(c.py4, c.drum), x: 80, y: 720, variant: 'cyan', lines: ['PYTHON + FFMPEG PIPELINE', 'NO VOICEOVER · NO HYPE SFX'] },
        { ...span(c.drum, E['04']), x: 80, y: 720, variant: 'cyan', lines: ['EMPTY DRUM RHYTHM', '+ KEVIN MACLEOD (CC BY AMBIENT)'] },
        { ...span(c.l1, c.l2), x: 80, y: 700, variant: 'alert', lines: ['01 // 極度吃導演品味', '節奏調色一歪 → 秒變投影片'] },
        { ...span(c.l2, c.l3), x: 80, y: 700, variant: 'alert', lines: ['02 // 低速留白節奏', '商業短影音前 3 秒留存直接腰斬'] },
        { ...span(c.l3, E['05']), x: 80, y: 700, variant: 'alert', lines: ['03 // 省算力錢，燒人眼耐心', '海量廢圖裡逐格人工篩選'] },
        { ...span(c.grpA, Z.A.startSec), x: 80, y: 720, variant: 'alert', lines: ['GROUP A // 加法硬塞動態', '起身 + 走動 + 轉頭 + 抒情鋼琴'] },
        { ...span(c.twoStills, c.lut), x: 80, y: 720, variant: 'cyan', lines: ['01 // 2 張靜態圖 + 3% 緩慢推進'] },
        { ...span(c.lut, c.hum), x: 80, y: 720, variant: 'cyan', lines: ['02 // 統一復古冷色濾鏡 (同副太陽眼鏡)'] },
        { ...span(c.hum, Z.B.startSec), x: 80, y: 720, variant: 'cyan', lines: ['03 // 關掉配樂 → 純洗衣機低頻滾筒聲'] },
      ],

      slams: [
        { ...span(S['02'], c.contrast), kicker: 'ADDITION vs SUBTRACTION', big: '不讓 AI <span class="hl-amber">亂動</span><br>反而更高級？' },
        { ...span(S['03'], c.drop + 1.8), kicker: 'STRONG ACCEPT // 01', big: '主動放棄<br><span class="hl-amber">強動態</span>', sub: '直接繞開 AI 穿幫死穴' },
        { ...span(S['04'], c.store), kicker: 'STRONG ACCEPT // 02', big: '聲音<span class="hl-amber">極度克制</span>', sub: 'PYTHON + FFMPEG 組裝' },
        { ...span(S['05'], c.l1), kicker: 'REALITY // CHECK', big: '減法的 <span class="hl-red">3 個門檻</span>', sub: '看起來省力，其實最挑人' },
        { ...span(S['06'], c.grpA), kicker: 'LIVE // SCREENING WINDOW', big: '<span class="hl-amber">10 秒</span>洗衣店<br>A/B 實測', sub: '硬塞動態 vs 零生影減法' },
      ],

      stamps: [
        { ...span(c.indie, E['01']), text: 'SUBTRACTION CINEMA', variant: 'accept', x: 640, y: 780, runner: true },
        { ...span(c.lone, E['04']), text: 'STRONG ACCEPT', variant: 'accept', x: 680, y: 790, runner: true },
        { ...span(c.ppt, c.l2), text: '品味不足 = 投影片 ❌', variant: 'warn', x: 580, y: 760 },
        { ...span(S['08'] + 1.0, c.t1), text: 'ZERO VIDEO GEN ✅', variant: 'accept', x: 1020, y: 720, runner: true },
      ],

      spells: [
        { ...span(c.t1, c.t2), kicker: 'SUBTRACTION RULE // 01', text: 'AI 容易生歪的動態鏡頭<br>改用 <span style="color:#F59E0B">靜態圖 + 3% 緩慢推拉</span>' },
        { ...span(c.t2, c.t3), kicker: 'SUBTRACTION RULE // 02', text: '關掉滿版配樂<br>改用 <span style="color:#F59E0B">單一環境音</span> 撐起空間感' },
        { ...span(c.t3, c.free8), kicker: 'SUBTRACTION RULE // 03', text: '全片套同一層復古濾鏡<br>強度拉 <span style="color:#F59E0B">30% – 50%</span> 統一色偏' },
        { ...span(c.snap, c.ask), kicker: 'FREE 3-STEP RECIPE // 截圖存這張', text: '1. 生 2 張同風格靜圖<br>2. 拉 3% 緩慢放大<br>3. 關配樂只留一層環境音', sub: '零課金・免費剪輯軟體就能拍出影展感' },
      ],

      notes: [
        ...[[0, E['01']], [c.contrast, E['02']], [c.curate, E['03']], [c.store, E['04']], [c.l1, E['05']], [c.ask, END - 2.8]]
          .map(([a, b]) => ({ ...span(a, b), x: 32, y: 78, size: 18, text: '原片：SPIN CYCLE (3:26) // Taehyun Yun (@Unknown-dl8rs)' })),
        { ...span(c.twoStills, c.hum), x: L.x, y: L.y + L.h + 12, text: 'STILL 01 // 深夜空洗衣店全景', color: '#38BDF8' },
        { ...span(c.twoStills, c.hum), x: R.x, y: R.y + R.h + 12, text: 'STILL 02 // 獨坐發呆中景', color: '#38BDF8' },
        { ...span(S['08'], c.t1), x: L.x, y: L.y + L.h + 12, text: 'GROUP A // 硬塞動態：門沒關還在轉 ❌', color: '#EF4444' },
        { ...span(S['08'], c.t1), x: R.x, y: R.y + R.h + 12, text: 'GROUP B // 靜圖 3% 緩推 + 純滾筒聲 ✅', color: '#22C55E' },
      ],

      // Silent-Host Screening Windows: COMMS BOX powers off + minimal badge + progress bar
      screenings: [span(Z.A.startSec, Z.A.endSec), span(Z.B.startSec, Z.B.endSec)],
      screenBars: [
        { ...span(Z.A.startSec, Z.A.endSec), label: 'SCREENING // GROUP A — 硬塞動態＋抒情配樂（原音實測）', color: '#EF4444' },
        { ...span(Z.B.startSec, Z.B.endSec), label: 'SCREENING // GROUP B — 2張靜圖 3% 緩推＋純洗衣機滾筒聲（零生影）', color: '#22C55E' },
      ],

      outros: [{ t: END - 2.8, d: 2.8, sub: 'EP.05 // SPIN CYCLE' }],

      moods: [
        { t: c.sc, d: 3, mood: 'hype' }, { t: c.indie, d: 2.5, mood: 'stamp' },
        { t: c.why, d: 3, mood: 'think' }, { t: c.warp, d: 2.5, mood: 'shock' },
        { t: c.store, d: 3, mood: 'think' }, { t: c.lone, d: 2.5, mood: 'stamp' },
        { t: c.three, d: 3, mood: 'sus' }, { t: c.ppt, d: 2.5, mood: 'sus' },
        { t: c.grpA, d: 3, mood: 'sus' }, { t: c.grpB, d: 3, mood: 'hype' },
        { t: S['08'], d: 3, mood: 'stamp' }, { t: c.snap, d: 4, mood: 'hype' },
        { t: END - 2.8, d: 2.8, mood: 'stamp' },
      ],

      subs: timeline.segments
        .filter((s) => !s.id.startsWith('09_') && !s.id.startsWith('10_') && !s.id.startsWith('11_'))
        .flatMap((s) => window.alignedSubs(s, {})),

      sfx: [
        ['whoosh', 0.05], ['pop', c.sc], ['pop', c.py], ['success', c.indie],
        ['whoosh', S['02']], ['pop', c.contrast], ['pop', c.cost], ['pop', c.win], ['pop', c.free],
        ['whoosh', S['03']], ['buzz', c.warp], ['ding', c.curate],
        ['whoosh', S['04']], ['pop', c.py4], ['success', c.lone],
        ['buzz', S['05']], ['pop', c.l1], ['buzz', c.ppt], ['pop', c.l2], ['pop', c.l3],
        ['whoosh', S['06']], ['pop', c.grpA],
        ['whoosh', S['07']], ['pop', c.twoStills], ['pop', c.lut], ['pop', c.hum],
        ['success', S['08'] + 0.5], ['pop', c.t1], ['pop', c.t2], ['pop', c.t3], ['ding', c.snap], ['success', END - 2.6],
      ].map(([name, t]) => ({ name, t })),
    };

    // ---- shift to this part
    const { from, to } = window.PART;
    const shifted = { fps: FPS, duration: to - from, tag: 'ANVIL_LAB', ep: 'EP.05', amplitude: frames.slice(Math.round(from * FPS)) };
    Object.keys(scene).forEach((k) => {
      shifted[k] = scene[k].flatMap((e) => {
        const d = e.d ?? 0.2;
        if (e.t + d <= from + 1e-3 || e.t >= to - 1e-3) return [];
        const n = { ...e, t: e.t - from };
        if (n.t < 0) {
          if (e.seq) n.seqStart = e.seqStart + Math.round(-n.t * e.seqFps);
          if (e.d != null) n.d = e.d + n.t;
          n.t = 0;
        }
        return [n];
      });
    });
    return shifted;
  };
})();
