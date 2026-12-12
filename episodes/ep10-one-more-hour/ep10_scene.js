/* EP.10 ONE MORE HOUR — PureAnvil 2.0 CRT Lab scene.
   All times are absolute episode seconds (timeline.json), then shifted by
   window.PART = { from, to } so one scene drives cold open + main body.
   Visual cues follow the spoken words: cue('16', '懷錶也一樣') = the second
   that phrase starts (chartimes.json + subs_spoken.json). */
(function () {
  const FPS = 30;
  const PUNCT = /[，。；：！？、『』《》「」（）()\s—…,.!?;:"'-]/;
  const strip = (s) => [...s].filter((c) => !PUNCT.test(c)).join('');
  const pad = (n, w) => String(n).padStart(w, '0');

  // ---- episode-local components -------------------------------------------
  const C = (window.CRT_COMPONENTS = window.CRT_COMPONENTS || {});
  // notes: plain square labels (credits, captions on footage boxes)
  C.notes = ({ stage, scene, el, inWin }) => {
    const items = scene.notes || [];
    const nodes = items.map((n) => {
      const e = el('div', '', stage, n.text);
      e.style.cssText = `position:absolute;z-index:46;left:${n.x}px;top:${n.y}px;padding:5px 12px;background:rgba(11,13,18,.88);`
        + `border-left:5px solid ${n.color || '#F59E0B'};color:#F8FAFC;font:700 ${n.size || 22}px var(--font-mono),var(--font-sans);white-space:nowrap;`;
      return e;
    });
    return (t) => items.forEach((n, i) => { nodes[i].style.display = inWin(t, n) ? '' : 'none'; });
  };
  // pulses: story structure as a heartbeat line; each peak lights up at its cue
  C.pulses = ({ stage, scene, el, inWin, clamp }) => {
    const items = scene.pulses || [];
    const nodes = items.map((p) => {
      const root = el('div', '', stage);
      root.style.cssText = 'position:absolute;inset:0;z-index:30;background:#0B0D12;';
      const X = (s) => 120 + (s / 291) * 1480, BASE = 640;
      let d = `M120 ${BASE}`;
      p.peaks.forEach((k) => { const x = X(k.at); d += ` L${x - 34} ${BASE} L${x - 12} ${BASE + 70} L${x + 10} ${BASE - k.h} L${x + 32} ${BASE + 90} L${x + 50} ${BASE}`; });
      d += ` L1600 ${BASE}`;
      root.innerHTML = `<svg viewBox="0 0 1920 1080" width="1920" height="1080" style="position:absolute;inset:0">
        <path d="${d}" fill="none" stroke="#273142" stroke-width="5"/>
        <path class="live" d="${d}" fill="none" stroke="#F59E0B" stroke-width="8" pathLength="1" stroke-dasharray="1 1"/></svg>
        <div style="position:absolute;left:120px;top:130px;font:800 26px var(--font-mono);letter-spacing:.14em;color:#94A3B8">STORY // HEARTBEAT　原片 4:51</div>`;
      const labels = p.peaks.map((k) => {
        const l = el('div', '', root, `<div style="font:800 24px var(--font-mono);color:#94A3B8">${k.tc}</div><div style="font:900 40px var(--font-sans);color:#F8FAFC;white-space:nowrap">${k.name}</div>`);
        l.style.cssText = `position:absolute;left:${X(k.at) + 10}px;top:${BASE - k.h - 122}px;transform:translateX(-50%);text-align:center;`;
        return l;
      });
      return { root, live: root.querySelector('.live'), labels, X };
    });
    return (t) => items.forEach((p, i) => {
      const { root, live, labels } = nodes[i];
      const on = inWin(t, p);
      root.style.display = on ? '' : 'none';
      if (!on) return;
      // progress moves from peak to peak, reaching each one at its cue
      const pts = [[p.t, 0], ...p.peaks.map((k) => [k.t, (k.at + 14) / 291]), [p.t + p.d, 1]];
      let prog = 1;
      for (let k = 1; k < pts.length; k++) if (t <= pts[k][0]) {
        const [a, pa] = pts[k - 1], [b, pb] = pts[k];
        prog = pa + (pb - pa) * clamp((t - a) / Math.max(0.01, b - a), 0, 1); break;
      }
      live.style.strokeDashoffset = String(1 - prog);
      labels.forEach((l, k) => { l.style.opacity = t >= p.peaks[k].t ? 1 : 0.15; });
    });
  };

  // ---- media helpers -------------------------------------------------------
  // film footage: film second -> gp_frames/f_%05d.jpg
  const F = (t0, t1, sec, o = {}) => ({ t: t0, d: t1 - t0, seq: '/gp/f_%05d.jpg', seqFps: FPS * (o.speed || 1), seqStart: Math.round(sec * FPS) + 1, ...o });
  // A/B clip (10s = 300 frames)
  const G = (t0, t1, clip, sec, box, o = {}) => ({ t: t0, d: t1 - t0, seq: `/gp/${clip}_%04d.jpg`, seqFps: FPS * (o.speed || 1), seqStart: Math.round(sec * FPS) + 1, box, ...o });
  const still = (t0, t1, src, box, o = {}) => ({ t: t0, d: t1 - t0, src, box, ...o });
  // film opening from 3.5s: the recording still shows the fading YouTube player controls
  // until 3.7s, so hold the first clean frame for 0.2s (sound timing is unchanged)
  const OPENING = (t0, t1) => [still(t0, t0 + 0.2, '/gp/f_00112.jpg'), F(t0 + 0.2, t1, 3.7)];
  const L = { x: 30, y: 130, w: 925, h: 520 }, R = { x: 965, y: 130, w: 925, h: 520 };
  const BIG = { x: 190, y: 100, w: 1420, h: 799 };
  const inBox = (b, x0, y0, x1, y1) => ({ x: Math.round(b.x + b.w * x0), y: Math.round(b.y + b.h * y0), w: Math.round(b.w * (x1 - x0)), h: Math.round(b.h * (y1 - y0)) });

  window.buildScene = function (timeline, amp) {
    const S = {}, E = {}, byId = {};
    timeline.segments.forEach((s) => { const k = s.id.slice(0, 2); S[k] = s.startSec; E[k] = s.sceneEndSec; byId[k] = s; });
    const Z = Object.fromEntries(timeline.screenings.map((s) => [s.id.slice(7), s]));
    const END = E['22'];
    const cue = (k, phrase) => {
      const s = byId[k], i = strip(window.SPOKEN[s.id] || s.text).indexOf(strip(phrase));
      if (i < 0) throw new Error(`cue not found: ${k} ${phrase}`);
      return Number((s.startSec + window.CHARTIMES[s.id][i]).toFixed(3));
    };
    const span = (a, b) => ({ t: a, d: b - a });

    const frames = new Array(Math.ceil(END * FPS) + 2).fill(0);
    timeline.segments.forEach((s) => {
      const off = Math.round(s.startSec * FPS);
      (amp.segments[s.id] || []).forEach((v, i) => { if (off + i < frames.length) frames[off + i] = v; });
    });

    // ---- spoken cues
    const c = {
      up: cue('01', '上傳了'), views: cue('01', '觀看數'), ratio: cue('01', '一百多倍'),
      rule: cue('02', '說明欄寫明了'), team: cue('02', '背後團隊'),
      p1: cue('03', '看看它'), p2: cue('03', '故事怎麼排'), p3: cue('03', '再老實'), p4: cue('03', '當然啦'),
      long: cue('04', '但這一部'), two: cue('04', '我們的解讀'),
      e1: cue('05', '燭光昏暗'), e2: cue('05', '文藝復興'), e3: cue('05', '巴比倫'), m1: cue('05', '一路帶進'), m2: cue('05', '客機'), m3: cue('05', '甚至太空站'),
      t1: cue('06', 'Nano'), t2: cue('06', 'Higgsfield'), t3: cue('06', 'ElevenLabs'), t4: cue('06', '最後進'), watch: cue('06', '而那只'), anchor: cue('06', '我們認為'),
      h0: cue('08', '先把故事'), h3: cue('08', '接著分成'), h1: cue('08', '每段大約'), hp: cue('08', '各給一位'),
      dv: cue('09', '達文西'), al: cue('09', '臨終的'), last: cue('09', '到最後'), self: cue('09', '四個小時裡'), beat: cue('09', '這種每隔'), why: cue('09', '正是它'),
      pl: cue('11', '像客機'), brow: cue('11', '眉毛'), cry: cue('11', '哭戲'), series: cue('11', '但如果'),
      c1: cue('12', '特寫'), c2: cue('12', '背影'), c3: cue('12', '過肩鏡'), mus: cue('12', '再疊上'), not: cue('12', '不管是不是'),
      a1: cue('16', '第一次是黑色'), a2: cue('16', '第二次變成'), diff: cue('16', '根本是'), aw: cue('16', '懷錶也一樣'), air: cue('16', '到機場'),
      b1: cue('17', '兩次第一格'), rom: cue('17', '羅馬數字'), back: cue('17', '轉場用'), bug: cue('17', '不過兩次'),
      v1: cue('18', '只做一支'), v2: cue('18', '但要拍像'), v3: cue('18', '定裝圖就是'), v4: cue('18', '各跑兩次'),
      d1: cue('19', '第一，別只'), d2: cue('19', '第二，開頭'), copy: cue('20', '把『背景介紹』'), pain: cue('21', '接著只講'), like: cue('22', '喜歡我們'),
    };
    const key = '/media_drop/B0_keyframe.png';
    const THREE = [0, 1, 2].map((i) => ({ x: 30 + i * 625, y: 200, w: 610, h: 343 }));
    const pulsePeaks = [
      { at: 5, h: 190, tc: '0:00', name: '太空站倒敘' }, { at: 65, h: 260, tc: '0:32', name: '貝多芬' },
      { at: 130, h: 260, tc: '1:38', name: '達文西' }, { at: 190, h: 260, tc: '2:43', name: '亞歷山大' }, { at: 252, h: 330, tc: '3:37', name: '她自己' }];

    const scene = {
      media: [
        // 01 hook
        F(0, c.up, 176.8), F(c.up, c.up + 2.0, 38.3), F(c.up + 2.0, c.views, 110), F(c.views, Z.S1.startSec, 186),
        ...OPENING(Z.S1.startSec, Z.S1.endSec),
        // 02
        F(S['02'], S['02'] + 2.6, 7.2, { speed: 0.5 }), still(S['02'] + 2.6, c.rule, '/gp/f_00256.jpg'), F(c.team, E['02'], 199),
        // 03
        F(S['03'], c.p1, 280.5), F(c.p1, c.p2, 102), F(c.p2, c.p3, 60.2), F(c.p3, c.p4, 272.3), F(c.p4, E['03'], 237),
        // 04
        F(S['04'], c.long, 15.5), F(c.long, c.two, 39),
        // 05 eras
        F(S['05'], c.e1, 100.3), F(c.e1, c.e2, 21), F(c.e2, c.e3, 85.3), F(c.e3, c.m1, 151), F(c.m1, c.m2, 49), F(c.m2, c.m3, 114), F(c.m3, E['05'], 186),
        // 06 recipe
        F(S['06'], c.t2, 221.2), F(c.t2, c.t3, 109.9), F(c.t3, c.t4, 49, { speed: 0.6 }), F(c.t4, c.watch, 190),
        F(c.watch, c.watch + 1.6, 8.1), F(c.watch + 1.6, c.anchor, 173.6), F(c.anchor, E['06'], 177.6, { speed: 0.5 }),
        // 07
        F(S['07'], E['07'], 279.9, { speed: 0.5 }),
        F(Z.S2.startSec, Z.S2.endSec, 53.7),
        // 09 (08 = pulse)
        F(S['09'], c.dv, 38.3), F(c.dv, c.al, 109.9), F(c.al, c.last, 186), F(c.last, c.self, 225), F(c.self, c.beat, 249),
        // 11 face compare
        still(S['11'], c.pl, '/verify/face_drift_compare.jpg', { x: 0, y: 130, w: 1920, h: 720 }),
        still(c.pl, E['11'], '/gp/f_04111.jpg', L), still(c.pl, E['11'], '/gp/f_08278.jpg', R),
        // 12
        F(S['12'], c.c2, 272.3), F(c.c2, c.c3, 58.4), F(c.c3, c.mus, 67.1), F(c.mus, c.not, 189), F(c.not, E['12'], 259, { speed: 0.6 }),
        // 13-14
        F(S['13'] + 2.4, E['13'], 117), F(S['14'], E['14'], 252.8, { speed: 0.8 }),
        // 15 2x2 monitors
        ...[['A1', 60, 100], ['A2', 60, 530], ['B1', 840, 100], ['B2', 840, 530]].map(([n, x, y]) => G(S['15'] + 2, E['15'], n, 0, { x, y, w: 740, h: 416 })),
        // A runs
        G(Z.S3A.startSec, Z.S3A.endSec, 'A1', 2.5, L), G(Z.S3A.startSec, Z.S3A.endSec, 'A2', 2.5, R),
        G(S['16'], c.aw, 'A1', 6.5, L, { speed: 0.2 }), G(S['16'], c.aw, 'A2', 6.5, R, { speed: 0.2 }),
        G(c.aw, c.air, 'A1', 3.0, BIG, { speed: 0.4 }), G(c.air, E['16'], 'A1', 5.0, BIG, { speed: 0.35 }),
        // B runs
        G(Z.S3B.startSec, Z.S3B.endSec, 'B1', 0, L), G(Z.S3B.startSec, Z.S3B.endSec, 'B2', 0, R),
        still(S['17'], c.b1, key, BIG),
        still(c.b1, c.rom, key, THREE[0]), still(c.b1, c.rom, '/gp/B1_0001.jpg', THREE[1]), still(c.b1, c.rom, '/gp/B2_0001.jpg', THREE[2]),
        still(c.rom, c.back, '/gp/B1_0034.jpg', L), still(c.rom, c.back, '/gp/B2_0034.jpg', R),
        G(c.back, c.bug, 'B1', 2.5, L), G(c.back, c.bug, 'B2', 2.5, R),
        still(c.bug, E['17'], '/gp/B2_0002.jpg', L), still(c.bug, E['17'], '/gp/B2_0034.jpg', R),
        // 18
        G(S['18'], c.v1, 'A1', 7, { x: 60, y: 100, w: 740, h: 416 }, { speed: 0.3 }), G(S['18'], c.v1, 'A2', 7, { x: 60, y: 530, w: 740, h: 416 }, { speed: 0.3 }),
        still(S['18'], c.v1, '/gp/B1_0001.jpg', { x: 840, y: 100, w: 740, h: 416 }), still(S['18'], c.v1, '/gp/B2_0001.jpg', { x: 840, y: 530, w: 740, h: 416 }),
        G(c.v1, c.v2, 'A2', 0.5, BIG),
        F(c.v2, c.v2 + 1.3, 61), F(c.v2 + 1.3, c.v2 + 2.6, 110), F(c.v2 + 2.6, c.v3, 186),
        still(c.v3, c.v4, key, BIG), G(c.v4, E['18'], 'B2', 6, BIG, { speed: 0.6 }),
        // takeaways + CTA
        F(S['19'], E['19'], 190, { speed: 0.4 }), F(S['20'], E['21'], 245, { speed: 0.3 }),
        F(S['22'], c.like, 284.5, { speed: 0.5 }), ...OPENING(c.like, END),
      ].filter((m) => m.d > 0.01),
      glitches: [0, c.views, Z.S1.endSec, S['02'], c.team, S['03'], S['04'], S['05'], S['06'], c.watch, S['07'], Z.S2.endSec, S['09'], S['11'], c.pl, S['12'],
        S['14'], S['15'] + 2, Z.S3A.startSec, c.aw, Z.S3B.startSec, S['17'], c.rom, c.bug, S['18'], c.v3, S['19'], S['20'], S['22']].map((t) => ({ t })),
      counters: [
        { ...span(0.2, c.views), label: 'SUBSCRIBERS // 2026-12-12', x: 820, y: 480, from: 0, to: 1470, dur: 1.1 },
        { ...span(c.views, Z.S1.startSec), label: 'VIEWS // 5 DAYS', x: 820, y: 400, from: 1470, to: 165398, dur: 1.2 },
      ],
      pulses: [
        { ...span(S['08'], E['08']), peaks: pulsePeaks.map((p, i) => ({ ...p, t: [c.h0, c.h3, c.h1, c.hp, E['08'] - 0.6][i] })) },
        { ...span(c.beat, E['09']), peaks: pulsePeaks.map((p, i) => ({ ...p, t: c.beat + 0.3 + i * 0.5 })) },
      ],
      reticles: [
        { ...span(S['02'] + 2.8, c.rule), x: 925, y: 685, w: 510, h: 245, label: 'ANCHOR // POCKET WATCH' },
        { ...span(c.watch + 1.8, c.anchor), x: 800, y: 450, w: 410, h: 320, label: 'BABYLON // SAME WATCH' },
        { ...span(c.anchor + 0.2, E['06']), x: 720, y: 440, w: 400, h: 440, label: 'SPACE STATION // SAME WATCH' },
        { ...span(c.brow, c.brow + 1.5), ...inBox(L, 0.1, 0.22, 0.42, 0.43), label: '2:17 // BROW + EYE', variant: 'alert' },
        { ...span(c.brow + 1.5, c.cry), ...inBox(R, 0.1, 0.2, 0.46, 0.45), label: '4:36 // BROW + EYE', variant: 'alert' },
        { ...span(c.a1, c.a2), ...inBox(L, 0.64, 0.14, 0.92, 0.7), label: 'RUN 1 // LONG CURLS', variant: 'alert' },
        { ...span(c.a2, c.diff), ...inBox(R, 0.13, 0.1, 0.36, 0.52), label: 'RUN 2 // HAIR UP, BLACK COAT', variant: 'alert' },
        { ...span(c.bug + 0.8, c.bug + 2.4), ...inBox(L, 0.29, 0.77, 0.71, 0.94), label: '00:59:58', variant: 'alert' },
        { ...span(c.bug + 2.4, E['17']), ...inBox(R, 0.29, 0.77, 0.71, 0.94), label: '00:59:59 // COUNTS UP', variant: 'alert' },
      ],
      dataTags: [
        { ...span(c.team + 0.3, E['02']), x: 80, y: 620, variant: 'cyan', lines: ['MAYAGINE LABS // RECIPE PUBLIC', 'NANO BANANA + SEEDANCE 2.5', 'ELEVENLABS MUSIC + PREMIERE PRO'] },
        { ...span(c.p1, E['03']), x: 80, y: 560, lines: ['01 // 用了哪些工具'] },
        { ...span(c.p2, E['03']), x: 80, y: 640, lines: ['02 // 故事怎麼排'] },
        { ...span(c.p3, E['03']), x: 80, y: 720, variant: 'alert', lines: ['03 // AI 破綻在哪'] },
        { ...span(c.p4 + 0.8, E['03']), x: 80, y: 800, variant: 'cyan', lines: ['04 // 可以直接套用的開場框架'] },
        { ...span(c.long + 0.3, c.two), x: 80, y: 760, variant: 'cyan', lines: ['RUNTIME // 4:51', 'FULL STORY, NOT A DEMO'] },
        { ...span(S['05'] + 0.4, c.e1), x: 80, y: 760, lines: ['01 // 角色一致性', '4 TOOLS, MANY ERAS'] },
        { ...span(c.t1, c.watch), x: 80, y: 500, lines: ['NANO BANANA // 角色＋場景'] },
        { ...span(c.t2, c.watch), x: 80, y: 585, variant: 'cyan', lines: ['SEEDANCE 2.5 @ HIGGSFIELD // 動態'] },
        { ...span(c.t3, c.watch), x: 80, y: 670, lines: ['ELEVENLABS MUSIC // 配樂'] },
        { ...span(c.t4, c.watch), x: 80, y: 755, variant: 'cyan', lines: ['PREMIERE PRO // 剪接'] },
        { ...span(S['07'] + 0.6, E['07']), x: 80, y: 760, variant: 'cyan', lines: ['同一頂帽子 = 同一個人', '同一只懷錶 = 同一個人'] },
        { ...span(c.cry, c.series), x: 60, y: 730, lines: ['哭戲＋光線也會放大差異', '不能斷定全是 AI 的問題'] },
        { ...span(c.series, E['11']), x: 60, y: 730, variant: 'alert', lines: ['要做系列作品？', '並排特寫，自己檢查'] },
        { ...span(c.not, E['12']), x: 80, y: 760, variant: 'cyan', lines: ['AVG SHOT // ~4-5s', '情緒 > 細節'] },
        { ...span(S['13'] + 2.8, E['13']), x: 80, y: 760, lines: ['偉人 + 時間旅行', '= 自帶高情緒濃度'] },
        { ...span(S['14'] + 0.6, E['14']), x: 80, y: 740, variant: 'alert', lines: ['假設題 // 咖啡廳 2 人聊 5 分鐘', '少了換場景 + 配樂撐場', '→ 表情、對嘴更容易露餡'] },
        { ...span(c.aw + 0.6, c.air), x: 230, y: 760, variant: 'alert', lines: ['A1 // WATCH → LIGHT BALL'] },
        { ...span(c.air + 0.2, E['16']), x: 230, y: 760, variant: 'alert', lines: ['AIRPORT // WATCH = ???'] },
        { ...span(c.rom + 0.3, c.back), x: 60, y: 720, variant: 'cyan', lines: ['羅馬數字 ✓', '小秒針盤 ✓'] },
        { ...span(c.bug + 0.8, E['17']), x: 60, y: 730, variant: 'alert', lines: ['BUG: COUNTS UP', '兩次都往上跳'] },
        { ...span(c.v4, E['18']), x: 230, y: 740, lines: ['SAMPLE // 2 RUNS EACH', '小規模實測'] },
      ],
      slams: [
        { ...span(c.rule, c.team), kicker: 'THE RULE // 說明欄', big: '只借 <span class="hl-amber">1 小時</span><br>逾時 = <span class="hl-red">從未出生</span>' },
        { ...span(c.two, E['04']), kicker: 'OUR READ', big: '它做對 <span class="hl-amber">2 件事</span>', sub: '角色一致性 + 故事排法' },
        { ...span(S['10'], E['10']), kicker: 'REALITY // CHECK', big: 'ZOOM <span class="hl-amber">300%</span>', sub: '驗縫合痕' },
        { ...span(S['13'], S['13'] + 2.4), kicker: 'BLIND SPOT // 02', big: '很吃<span class="hl-amber">題材</span>' },
        { ...span(S['15'], S['15'] + 2), kicker: 'LIVE // GEMINI', big: '<span class="hl-amber">A/B</span> 實測', sub: 'TEXT ONLY vs KEYFRAME' },
      ],
      stamps: [
        { ...span(c.ratio, Z.S1.startSec), text: '100X+ RATIO', variant: 'warn', x: 700, y: 800, runner: true },
        { ...span(c.why, E['09']), text: 'STRONG ACCEPT', variant: 'accept', x: 700, y: 790, runner: true },
        { ...span(c.cry - 1.6, c.cry + 0.9), text: 'HIDDEN SEAM', variant: 'warn', x: 1010, y: 730 },
        { ...span(c.diff, c.aw), text: '2 RUNS ≠ SAME GIRL ❌', variant: 'warn', x: 560, y: 730, runner: true },
        { ...span(c.rom + 1.6, c.back + 1.2), text: 'LOCKED ✅', variant: 'accept', x: 760, y: 730, runner: true },
      ],
      spells: [
        { ...span(c.d1, c.d2), kicker: 'FOR CREATORS // 01', text: '1 件辨識物件<br>＋ 首幀圖固定', sub: '別只靠文字描述角色長相' },
        { ...span(c.d2, E['19']), kicker: 'FOR CREATORS // 02', text: '開頭先給一個畫面<br>或一條規則', sub: '別慢慢鋪陳' },
        { ...span(c.copy, E['20']), kicker: 'FOR EVERYONE // COPY THIS', text: '第一句先丟「倒數限制」<br>背景介紹往後搬', sub: '企劃書 / 提案簡報 / 社群長文' },
        { ...span(S['21'], c.pain), kicker: 'EXAMPLE // 第一句', text: '「這套流程只剩 <span style="color:#F59E0B">7 天</span>可以重構」' },
        { ...span(c.pain, E['21']), kicker: 'EXAMPLE // 接著', text: '只講 <span style="color:#F59E0B">3 個</span>最有感的痛點轉折', sub: '不從背景開始講' },
      ],
      notes: [
        // footage credit whenever the film is on screen
        ...[[0, c.rule], [c.team, c.two], [S['05'], E['07']], [Z.S2.startSec, Z.S2.endSec], [S['09'], c.beat], [S['11'], E['12']], [S['13'] + 2.4, E['14']],
          [c.v2, c.v3], [S['19'], END - 3.2]].map(([a, b]) => ({ ...span(a, b), x: 32, y: 78, size: 18, text: '原片：ONE MORE HOUR // Maya Creates History · Mayagine Labs' })),
        { ...span(c.pl, E['11']), x: L.x, y: L.y + L.h + 10, text: '2:17 客機', color: '#38BDF8' }, { ...span(c.pl, E['11']), x: R.x, y: R.y + R.h + 10, text: '4:36 廚房', color: '#38BDF8' },
        ...[[60, 100, 'A1 // 只給文字', '#EF4444'], [60, 530, 'A2 // 只給文字', '#EF4444'], [840, 100, 'B1 // 定裝圖開場', '#22C55E'], [840, 530, 'B2 // 定裝圖開場', '#22C55E']]
          .flatMap(([x, y, text, color]) => [span(S['15'] + 2, E['15']), span(S['18'], c.v1)].map((w) => ({ ...w, x, y: y + 380, size: 20, text, color }))),
        ...[['A 組 // 第 1 次', L], ['A 組 // 第 2 次', R]].map(([text, b]) => ({ ...span(Z.S3A.startSec, c.aw), x: b.x, y: b.y + b.h + 10, text, color: '#EF4444' })),
        ...[['B 組 // 第 1 次', L], ['B 組 // 第 2 次', R]].flatMap(([text, b]) => [span(Z.S3B.startSec, Z.S3B.endSec), span(c.rom, c.bug)].map((w) => ({ ...w, x: b.x, y: b.y + b.h + 10, text, color: '#22C55E' }))),
        { ...span(S['17'], c.b1), x: 190, y: 910, text: '定裝圖 // 當第一格', color: '#22C55E' }, { ...span(c.v3, c.v4), x: 190, y: 910, text: '定裝圖 = 把角色綁住的那條線', color: '#22C55E' },
        ...['定裝圖', 'B1 第一格', 'B2 第一格'].map((text, i) => ({ ...span(c.b1, c.rom), x: THREE[i].x, y: 553, text, color: '#22C55E' })),
        ...[L, R].map((b, i) => ({ ...span(c.bug, E['17']), x: b.x, y: b.y + b.h + 10, text: `B2 // 第 ${i} 秒`, color: '#EF4444' })),
      ],
      screenings: ['S1', 'S2', 'S3A', 'S3B'].map((k) => span(Z[k].startSec, Z[k].endSec)),
      outros: [{ t: END - 3.2, d: 3.2, sub: 'EP.10 // ONE MORE HOUR' }],
      moods: [
        { t: c.views, d: 3, mood: 'shock' }, { t: S['02'], d: 3, mood: 'hype' }, { t: c.p3, d: 2, mood: 'sus' }, { t: c.two, d: 2.5, mood: 'hype' },
        { t: c.anchor, d: 2.5, mood: 'hype' }, { t: c.why, d: 2.5, mood: 'stamp' }, { t: S['10'], d: 3, mood: 'sus' }, { t: c.brow, d: 3, mood: 'shock' },
        { t: c.cry, d: 3, mood: 'think' }, { t: S['14'], d: 4, mood: 'sus' }, { t: S['16'], d: 3, mood: 'sus' }, { t: c.diff, d: 2.5, mood: 'shock' },
        { t: c.b1, d: 3, mood: 'hype' }, { t: c.bug + 0.8, d: 3, mood: 'shock' }, { t: c.v3, d: 2.5, mood: 'stamp' }, { t: c.copy, d: 3, mood: 'hype' }, { t: END - 3.2, d: 3.2, mood: 'stamp' },
      ],
      subs: timeline.segments.filter((s) => s.id !== '23_shorts_outro').flatMap((s) => window.alignedSubs(s, {})),
      // sound effects, read by build_ep10_long.mjs
      sfx: [
        ['whoosh', 0.05], ['pop', c.views], ['buzz', c.ratio], ['buzz', c.rule], ['pop', c.team + 0.3], ['pop', c.p1], ['pop', c.p2], ['pop', c.p3], ['pop', c.p4 + 0.8],
        ['whoosh', S['04']], ['ding', c.two], ['whoosh', S['05']], ['pop', c.t1], ['pop', c.t2], ['pop', c.t3], ['pop', c.t4], ['whoosh', c.watch],
        ['pop', c.h0], ['pop', c.h3], ['pop', c.h1], ['pop', c.hp], ['success', c.why], ['buzz', S['10']], ['whoosh', c.pl], ['buzz', c.cry - 1.6],
        ['buzz', S['13']], ['whoosh', S['15']], ['buzz', c.diff], ['whoosh', c.aw], ['success', c.rom + 1.6], ['buzz', c.bug + 0.8], ['ding', c.v3],
        ['pop', c.d1], ['pop', c.d2], ['ding', c.copy], ['pop', S['21']], ['pop', c.pain], ['success', END - 3.0],
      ].map(([name, t]) => ({ name, t })),
    };

    // ---- shift to this part
    const { from, to } = window.PART;
    const shifted = { fps: FPS, duration: to - from, tag: 'ANVIL_LAB', ep: 'EP.10', amplitude: frames.slice(Math.round(from * FPS)) };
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
        if (n.peaks) n.peaks = n.peaks.map((p) => ({ ...p, t: p.t - from }));
        return [n];
      });
    });
    return shifted;
  };
})();
