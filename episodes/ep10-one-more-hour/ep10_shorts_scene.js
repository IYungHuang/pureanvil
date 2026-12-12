/* EP.10 ONE MORE HOUR — 9:16 Shorts scene (PureAnvil 2.0 CRT Lab, 1080x1920).
   Times are Shorts seconds from timeline_shorts.json (built by build_ep10_shorts.mjs).
   Cut: 01 hook -> 5s of the film -> 02 rule -> A/B slam -> 16/17 A/B test -> 23 outro.
   Load after ep10_scene.js: it registers the `notes` component used here.
   Safe zone: content 170..1430, subtitles bottom 350, comms box top-right. */
(function () {
  const FPS = 30;
  const PUNCT = /[，。；：！？、『』《》「」（）()\s—…,.!?;:"'-]/;
  const strip = (s) => [...s].filter((c) => !PUNCT.test(c)).join('');
  const F = (t0, t1, sec, o = {}) => ({ t: t0, d: t1 - t0, seq: '/gp/f_%05d.jpg', seqFps: FPS * (o.speed || 1), seqStart: Math.round(sec * FPS) + 1, ...o });
  const G = (t0, t1, clip, sec, box, o = {}) => ({ t: t0, d: t1 - t0, seq: `/gp/${clip}_%04d.jpg`, seqFps: FPS * (o.speed || 1), seqStart: Math.round(sec * FPS) + 1, box, ...o });
  const still = (t0, t1, src, box, o = {}) => ({ t: t0, d: t1 - t0, src, box, ...o });
  const TOP = { x: 0, y: 380, w: 1080, h: 520 }, BOT = { x: 0, y: 910, w: 1080, h: 520 };
  const BIG = { x: 0, y: 380, w: 1080, h: 1050 };
  // keep names, numbers and words whole at 9:16 line length ("|" = cut here)
  const BREAKS = [
    '上傳了一部|將近五分鐘的純 AI 短片',
    '短短五天|觀看數衝破十六萬',
    '這只懷錶|只能借出一小時',
    '背後團隊| Mayagine Labs 也沒藏私喔',
    '整套純 AI 配方|直接公開在說明欄',
    '第一次在中段|直接變成一團光',
    '到機場已經|看不出是同一只錶',
    '右邊 B 組|先用定裝圖當開場畫面',
    '兩次第一格|都是她的臉跟這只懷錶',
    '羅馬數字跟小秒針盤|從頭到尾都在',
    '不過兩次|都出了同一個包',
    '第一句先丟出一個|倒數限制',
    '比從背景開始講|更容易抓住人！',
  ];

  window.buildShorts = function (tl, amp) {
    const S = {}, E = {}, byId = {};
    tl.segments.forEach((s) => { const k = s.id.slice(0, 2); S[k] = s.startSec; E[k] = s.sceneEndSec; byId[k] = s; });
    const cue = (k, phrase) => {
      const s = byId[k], i = strip(window.SPOKEN[s.id] || s.text).indexOf(strip(phrase));
      if (i < 0) throw new Error(`cue not found: ${k} ${phrase}`);
      return Number((s.startSec + window.CHARTIMES[s.id][i]).toFixed(3));
    };
    const span = (a, b) => ({ t: a, d: b - a });
    const Z = tl.screening, SLAM = E['02'], AB = tl.slamEndSec, END = tl.totalDurationSec;
    const frames = new Array(Math.ceil(END * FPS) + 2).fill(0);
    tl.segments.forEach((s) => {
      const off = Math.round(s.startSec * FPS);
      (amp.segments[s.id] || []).forEach((v, i) => { if (off + i < frames.length) frames[off + i] = v; });
    });
    const c = {
      up: cue('01', '上傳了'), views: cue('01', '觀看數'), ratio: cue('01', '一百多倍'),
      rule: cue('02', '說明欄寫明了'), team: cue('02', '背後團隊'),
      a1: cue('16', '第一次是黑色'), a2: cue('16', '第二次變成'), diff: cue('16', '根本是'), aw: cue('16', '懷錶也一樣'), air: cue('16', '到機場'),
      b1: cue('17', '兩次第一格'), rom: cue('17', '羅馬數字'), back: cue('17', '轉場用'), bug: cue('17', '不過兩次'),
      lim: cue('23', '第一句先'), full: cue('23', '完整拆解'),
    };
    const key = '/media_drop/B0_keyframe.png';
    const RED = '#EF4444', GREEN = '#22C55E';

    return {
      fps: FPS, duration: END, tag: 'ANVIL_LAB', ep: 'EP.10 // SHORTS', amplitude: frames,
      media: [
        F(0, c.up, 176.8, { pos: '50% 50%' }), F(c.up, c.views, 60.2, { pos: '88% 50%' }), F(c.views, Z.startSec, 186, { pos: '50% 50%' }),
        F(Z.startSec, Z.endSec, tl.screening.filmSec, { pos: '58% 50%' }),
        F(S['02'], S['02'] + 2.6, 7.2, { speed: 0.3, pos: '72% 50%' }), still(S['02'] + 2.6, c.rule, '/gp/f_00240.jpg', null, { pos: '72% 50%' }),
        F(c.team, SLAM, 199, { pos: '47% 50%' }),
        // A: two text-only runs
        G(AB, c.aw, 'A1', 6.5, TOP, { speed: 0.2 }), G(AB, c.aw, 'A2', 6.5, BOT, { speed: 0.2 }),
        G(c.aw, c.air, 'A1', 3.0, BIG, { speed: 0.4 }), G(c.air, E['16'], 'A1', 5.0, BIG, { speed: 0.35 }),
        // B: two keyframe runs
        still(S['17'] - 0.05, c.b1, key, BIG, { pos: '38% 50%' }),
        still(c.b1, c.rom, '/gp/B1_0001.jpg', TOP, { pos: '50% 35%' }), still(c.b1, c.rom, '/gp/B2_0001.jpg', BOT, { pos: '50% 35%' }),
        still(c.rom, c.back, '/gp/B1_0034.jpg', TOP), still(c.rom, c.back, '/gp/B2_0034.jpg', BOT),
        G(c.back, c.bug, 'B1', 2.5, TOP), G(c.back, c.bug, 'B2', 2.5, BOT),
        still(c.bug, E['17'], '/gp/B2_0002.jpg', TOP, { pos: '50% 100%' }), still(c.bug, E['17'], '/gp/B2_0034.jpg', BOT, { pos: '50% 100%' }),
        F(S['23'] - 0.05, END, 176.8, { speed: 0.4, pos: '50% 50%' }),
      ].filter((m) => m.d > 0.01),
      glitches: [0, c.views, Z.endSec, c.team, SLAM, AB, c.aw, E['16'], c.rom, c.bug, E['17']].map((t) => ({ t })),
      counters: [
        { ...span(0.2, c.views), label: 'SUBSCRIBERS // 2026-12-12', x: 540, y: 620, size: 200, from: 0, to: 1470, dur: 1.1 },
        { ...span(c.views, Z.startSec), label: 'VIEWS // 5 DAYS', x: 540, y: 620, size: 200, from: 1470, to: 165398, dur: 1.2 },
      ],
      reticles: [
        { ...span(S['02'] + 2.8, c.rule), x: 140, y: 1140, w: 660, h: 360, label: 'ANCHOR // POCKET WATCH' },
        { ...span(c.a1, c.a2), x: 690, y: 420, w: 320, h: 400, label: 'LONG CURLS', variant: 'alert' },
        { ...span(c.a2, c.diff), x: 130, y: 940, w: 290, h: 300, label: 'HAIR UP', variant: 'alert' },
      ],
      dataTags: [
        { ...span(c.team + 0.3, SLAM), x: 50, y: 1180, variant: 'cyan', lines: ['NANO BANANA + SEEDANCE 2.5', 'ELEVENLABS MUSIC', 'PREMIERE PRO'] },
        { ...span(c.aw + 0.6, c.air), x: 50, y: 1290, variant: 'alert', lines: ['A1 // WATCH → LIGHT BALL'] },
        { ...span(c.air + 0.2, E['16']), x: 50, y: 1290, variant: 'alert', lines: ['AIRPORT // WATCH = ???'] },
      ],
      slams: [
        { ...span(c.rule, c.team), kicker: 'THE RULE // 說明欄', big: '只借 <span class="hl-amber">1 小時</span><br>逾時 =<br><span class="hl-red">從未出生</span>' },
        { ...span(SLAM, AB), kicker: 'LIVE // A/B TEST', big: '只給文字<br><span class="hl-amber">vs 定裝圖</span>', sub: 'GEMINI // 2 RUNS EACH' },
      ],
      stamps: [
        { ...span(c.ratio, Z.startSec), text: '100X+ RATIO', variant: 'warn', x: 270, y: 900, runner: true },
        { ...span(c.diff, c.aw), text: '≠ SAME GIRL ❌', variant: 'warn', x: 230, y: 850, runner: true },
        { ...span(c.rom + 1.6, c.back + 1.2), text: 'LOCKED ✅', variant: 'accept', x: 330, y: 850, runner: true },
        { ...span(c.bug + 2.2, E['17']), text: 'BUG: 倒數往上跳', variant: 'warn', x: 220, y: 1040 },
      ],
      spells: [
        { ...span(S['23'] + 0.2, END), kicker: 'FOR EVERYONE // COPY THIS', text: '第一句先丟<br>「倒數限制」', sub: 'FULL BREAKDOWN → EP.10' },
      ],
      notes: [
        ...[[0, c.rule], [c.team, SLAM], [S['23'], END]].map(([a, b]) => ({ ...span(a, b), x: 28, y: 130, size: 22, text: '原片：ONE MORE HOUR // Mayagine Labs' })),
        { ...span(AB, c.aw), x: 0, y: TOP.y, size: 30, text: 'A 組 // 第 1 次', color: RED }, { ...span(AB, c.aw), x: 0, y: BOT.y, size: 30, text: 'A 組 // 第 2 次', color: RED },
        { ...span(c.aw, E['16']), x: 0, y: BIG.y, size: 30, text: 'A 組 // 只給文字', color: RED },
        { ...span(S['17'] - 0.05, c.b1), x: 0, y: BIG.y, size: 30, text: 'B 組 // 定裝圖當第一格', color: GREEN },
        { ...span(c.b1, c.bug), x: 0, y: TOP.y, size: 30, text: 'B 組 // 第 1 次', color: GREEN }, { ...span(c.b1, c.bug), x: 0, y: BOT.y, size: 30, text: 'B 組 // 第 2 次', color: GREEN },
        { ...span(c.bug, E['17']), x: 0, y: TOP.y, size: 30, text: 'B2 // 第 0 秒', color: RED }, { ...span(c.bug, E['17']), x: 0, y: BOT.y, size: 30, text: 'B2 // 第 1 秒', color: RED },
      ],
      screenings: [span(Z.startSec, Z.endSec)],
      moods: [
        { t: c.views, d: 3, mood: 'shock' }, { t: S['02'], d: 3, mood: 'hype' }, { t: S['16'], d: 3, mood: 'sus' }, { t: c.diff, d: 2.5, mood: 'shock' },
        { t: c.b1, d: 3, mood: 'hype' }, { t: c.bug + 0.8, d: 3, mood: 'shock' }, { t: S['23'], d: 4, mood: 'hype' },
      ],
      subs: tl.segments.flatMap((s) => window.alignedSubs(s, { maxLen: 16, stepLen: 15, breaks: BREAKS })),
      // sound effects, read by build_ep10_shorts.mjs
      sfx: [
        ['whoosh', 0.05], ['pop', c.views], ['buzz', c.ratio], ['buzz', c.rule], ['pop', c.team + 0.3], ['buzz', SLAM + 0.02], ['whoosh', AB],
        ['buzz', c.diff], ['whoosh', c.aw], ['whoosh', E['16']], ['success', c.rom + 1.6], ['buzz', c.bug + 2.2], ['whoosh', E['17']], ['ding', c.lim], ['success', END - 1.6],
      ].map(([name, t]) => ({ name, t })),
    };
  };
})();
