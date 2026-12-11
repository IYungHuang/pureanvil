/* EP.09 Arcay — PureAnvil 2.0 CRT Lab scene.
   All times are absolute episode seconds (timeline.json), then shifted by
   window.PART = { from, to } so one scene drives cold open + main body. */
(function () {
  const FPS = 30;
  // frame counts of gp_frames/<clip>_%04d.jpg
  const CLIP_FRAMES = { a0: 341, a1: 314, a2: 1256, a3: 1355, a4: 862, a4b: 571, a5a: 466, a5b: 466,
    a5c: 1084, a5d: 466, a6: 2376, a7: 1200, a7a: 1200, a7b: 1650 };

  // full-screen footage window [t0,t1) from clip starting at clipSec; loops if the clip runs out
  function M(t0, t1, clip, clipSec = 0, zoom) {
    const out = [];
    const total = CLIP_FRAMES[clip];
    let t = t0, frame = Math.round(clipSec * FPS) % total;
    while (t < t1 - 1e-3) {
      const left = (total - frame) / FPS;
      const d = Math.min(t1 - t, left);
      const m = { t, d, seq: `/gp/${clip}_%04d.jpg`, seqFps: FPS, seqStart: frame + 1 };
      if (zoom && t === t0) m.zoom = zoom;
      out.push(m);
      t += d; frame = 0;
    }
    return out;
  }

  // split a voice line into readable subtitle chunks, timed by character share
  function subsFor(seg) {
    const parts = seg.text.split(/(?<=[，。；：！？、])|——/).map((s) => s.replace(/[，。；：、]$/, '').trim()).filter(Boolean);
    const chunks = [];
    parts.forEach((p) => {
      if (p.length <= 22) { chunks.push(p); return; }
      const n = Math.ceil(p.length / 20);
      const step = Math.ceil(p.length / n);
      let i = 0;
      while (i < p.length) {
        let j = Math.min(p.length, i + step);
        // never cut inside a Latin word / number
        while (j < p.length && j > i + 4 && /[A-Za-z0-9.\-]/.test(p[j - 1]) && /[A-Za-z0-9.\-]/.test(p[j])) j--;
        if (j <= i + 4) j = Math.min(p.length, i + step);
        chunks.push(p.slice(i, j).trim()); i = j;
      }
    });
    const total = chunks.reduce((a, c) => a + c.length, 0);
    const span = seg.endSec - seg.startSec;
    let t = seg.startSec;
    return chunks.map((c) => {
      const d = span * (c.length / total);
      const e = { t, d: d - 0.04, html: c };
      t += d;
      return e;
    });
  }

  window.buildScene = function (timeline, amp) {
    const S = {}, E = {};
    timeline.segments.forEach((s) => { S[s.id.slice(0, 2)] = s.startSec; E[s.id.slice(0, 2)] = s.sceneEndSec; });
    const END = E['22'];

    // absolute per-frame amplitude
    const frames = new Array(Math.ceil(END * FPS) + 2).fill(0);
    timeline.segments.forEach((s) => {
      const arr = amp.segments[s.id] || [];
      const off = Math.round(s.startSec * FPS);
      arr.forEach((v, i) => { if (off + i < frames.length) frames[off + i] = v; });
    });

    const scene = {
      media: [
        // ---- cold open
        ...M(2.6, 8.0, 'a1', 0),
        ...M(8.0, 15.0, 'a2', 8, { from: 1, to: 1.3, at: 1.0, focus: [50, 50] }),
        ...M(15.0, 28.05, 'a3', 12, { from: 1, to: 1.25, at: 0.8, focus: [50, 45] }),
        ...M(28.05, E['03'], 'a2', 18),
        // ---- accept
        ...M(S['04'], E['04'], 'a4', 0),
        ...M(E['04'], E['06'], 'a6', 0, { from: 1, to: 1.2, at: 4.5, focus: [80, 20] }),
        ...M(E['06'], E['08'], 'a4b', 0),
        ...M(E['08'], E['09'], 'a2', 4),
        // ---- critique
        ...M(S['10'] + 2.6, E['10'], 'a1', 2),
        ...M(E['10'], E['11'], 'a5a', 0.5),
        ...M(E['11'], E['12'], 'a5b', 0),
        ...M(S['13'] + 8, S['13'] + 11.5, 'a5c', 6),
        ...M(S['13'] + 11.5, E['13'], 'a5d', 0, { from: 1, to: 1.25, at: 0.3, focus: [50, 50] }),
        ...M(E['13'], E['14'], 'a5c', 10),
        // ---- A/B
        ...M(E['14'], E['15'], 'a7', 0),
        ...M(E['15'], E['16'], 'a7a', 0),
        ...M(E['16'], E['17'], 'a7b', 0),
        ...M(E['17'], E['18'], 'a7', 10),
        // ---- takeaways + CTA
        ...M(E['18'], E['21'], 'a7b', 15),
        ...M(E['21'], END, 'a0', 0),
      ],
      glitches: [0, 15.0, 28.05, S['04'], E['04'], E['06'], E['08'], S['10'], S['10'] + 2.6, E['10'], E['11'],
        E['12'], S['13'] + 8, E['13'], E['14'], E['15'], E['16'], E['17'], E['18'], S['20'], E['21']].map((t) => ({ t })),
      counters: [
        { t: 0.2, d: 2.4, label: 'TOTAL PRIZE POOL', from: 0, to: 1500, prefix: '$', dur: 1.1 },
        { t: S['16'] + 9, d: 6.2, x: 1360, y: 140, from: 0, to: 2.53, prefix: '$', decimals: 2, dur: 1.6, size: 96 },
      ],
      walls: [],
      reticles: [
        { t: 8.6, d: 6.0, x: 700, y: 260, w: 560, h: 420, label: 'TARGET // SHARDFALL', variant: 'alert' },
        { t: 15.4, d: 7.0, x: 640, y: 220, w: 640, h: 480, label: 'TARGET // LANTERN WAKE', variant: 'cyan' },
        { t: S['13'] + 11.8, d: 6.5, x: 640, y: 240, w: 640, h: 460, label: 'TARGET // UNDERFERN', variant: 'alert' },
        { t: E['14'] + 0.3, d: 6.5, x: 30, y: 300, w: 900, h: 500, label: 'TEST_A // ALL-IN PROMPT', variant: 'alert' },
        { t: E['14'] + 0.3, d: 6.5, x: 990, y: 300, w: 900, h: 500, label: 'TEST_B // 60s LOOP FIRST', variant: 'cyan' },
        { t: S['16'] + 9, d: 6.2, x: 1300, y: 50, w: 560, h: 170, label: 'LOCK // API BILL', variant: 'alert' },
      ],
      dataTags: [
        { t: 9.2, d: 5.6, x: 1290, y: 600, variant: 'alert', lines: ['CLAUDE FABLE 5.2', '4h 00m // $169'] },
        { t: 16.0, d: 6.5, x: 1310, y: 640, variant: 'cyan', lines: ['GPT-6.2 SOL', '55m // $2.57'] },
        { t: S['09'] + 0.5, d: 8.5, x: 1240, y: 600, variant: 'alert', lines: ['SHARDFALL // FABLE 5.2', '~3h // >50% OF FABLE'] },
        { t: S['13'] + 12.4, d: 6.0, x: 1310, y: 640, variant: 'alert', lines: ['CLAUDE OPUS 5.5 // UNDERFERN', '3h+ // 2 PLAYERS'] },
      ],
      timers: [
        { t: S['04'] + 0.4, d: E['04'] - S['04'] - 0.4, x: 1380, y: 120, label: 'ACTIVE PLAYTIME', startSec: 13872,
          states: [{ t: S['04'], state: 'active' }] },
        { t: E['04'] + 0.2, d: E['06'] - E['04'] - 0.2, x: 1380, y: 120, label: 'PLAYTIME // ACTIVE ONLY', startSec: 754,
          states: [{ t: E['04'], state: 'active' }, { t: S['06'] + 0.5, state: 'idle' }, { t: S['06'] + 7.5, state: 'active' }] },
        { t: S['17'] + 0.5, d: E['17'] - S['17'] - 0.5, x: 1380, y: 120, label: 'TEST_B // FIRST LEVEL-UP', startSec: 0,
          states: [{ t: S['17'], state: 'active' }] },
      ],
      bars: [
        { t: S['08'] + 0.3, d: E['08'] - S['08'] - 0.3, title: 'AVG COST PER GAME // USD', unit: '',
          rows: [{ label: 'Claude Fable 5.2', value: 169, hl: true, decimals: 0 }, { label: 'Claude Opus 5.5', value: 56, decimals: 0 },
                 { label: 'Gemini 4 Neon', value: 6, decimals: 0 }, { label: 'GPT-6.2 Sol', value: 2.57, decimals: 2 }] },
      ],
      splits: [],
      slams: [
        { t: S['10'] + 0.05, d: 2.5, kicker: 'REALITY // CHECK', big: '<span class="hl-amber">919,000</span> TOKENS = 好玩？', sub: '3 BLIND SPOTS' },
        { t: S['13'] + 0.05, d: 7.9, kicker: 'BLIND SPOT // 02', big: 'SAMPLE <span class="hl-amber">BIAS</span>', sub: 'ARPG + TOWER DEFENSE LIVE LONGER' },
      ],
      stamps: [
        { t: 28.4, d: 2.6, text: '65X PRICE GAP', variant: 'warn', x: 760, y: 420, runner: true },
        { t: S['08'] + 9.5, d: 2.6, text: 'STRONG ACCEPT', variant: 'accept', x: 980, y: 800, runner: true },
        { t: S['12'] + 2.5, d: 2.8, text: 'OVER-ENGINEERED?', variant: 'warn', x: 700, y: 440 },
        { t: S['14'] + 5, d: 2.8, text: 'HUMAN IN THE LOOP', variant: 'cyan', x: 700, y: 440 },
        { t: S['16'] + 11, d: 4.0, text: '$2.53 / 16 MIN ❌', variant: 'warn', x: 520, y: 460 },
        { t: S['17'] + 9.5, d: 4.5, text: 'PLAYABLE LOOP ✅', variant: 'accept', x: 560, y: 460, runner: true },
      ],
      spells: [
        { t: S['19'] + 0.4, d: 9.2, kicker: 'FOR DEVS // 01', text: '$5 LOOP → THEN POLISH', sub: '先用便宜模型驗證核心迴圈' },
        { t: S['19'] + 9.8, d: E['19'] - S['19'] - 9.8, kicker: 'FOR DEVS // 02', text: 'MEASURE ACTIVE, NOT CLICKS', sub: '埋一個真實活躍停留計時器' },
        { t: S['20'] + 4, d: E['20'] - S['20'] - 4, kicker: 'FOR EVERYONE // COPY THIS', text: '先做 10 秒能用的最小版<br>＋ 列出 3 個會讓人關掉分頁的卡點', sub: 'COPY // PASTE // SHIP' },
      ],
      outros: [{ t: END - 3.2, d: 3.2, sub: 'EP.09 // ARCAY' }],
      moods: [
        { t: 15.0, d: 4, mood: 'shock' }, { t: 28.05, d: 4, mood: 'sus' },
        { t: S['06'] + 0.5, d: 3, mood: 'hype' }, { t: S['08'] + 9.5, d: 2.6, mood: 'stamp' },
        { t: S['10'], d: 3, mood: 'sus' }, { t: S['12'] + 2.5, d: 2.8, mood: 'shock' }, { t: S['13'], d: 3, mood: 'think' },
        { t: S['16'] + 11, d: 3, mood: 'shock' }, { t: S['17'] + 9.5, d: 3, mood: 'hype' }, { t: S['18'] + 6, d: 2.5, mood: 'stamp' },
        { t: S['20'] + 4, d: 3, mood: 'hype' }, { t: END - 3.2, d: 3.2, mood: 'stamp' },
      ],
      subs: timeline.segments.filter((s) => s.id !== '23_shorts_outro').flatMap(subsFor),
    };

    // ---- shift to this part
    const { from, to } = window.PART;
    const keys = Object.keys(scene);
    const shifted = { fps: FPS, duration: to - from, tag: 'ANVIL_LAB', ep: 'EP.09', amplitude: frames.slice(Math.round(from * FPS)) };
    keys.forEach((k) => {
      shifted[k] = scene[k].flatMap((e) => {
        const d = e.d ?? 0.2;
        if (e.t + d <= from || e.t >= to) return [];
        const n = { ...e, t: e.t - from };
        if (n.t < 0) {
          if (e.seq) n.seqStart = e.seqStart + Math.round(-n.t * FPS);
          if (e.d != null) n.d = e.d + n.t;
          n.t = 0;
        }
        if (n.states) n.states = n.states.map((s) => ({ ...s, t: s.t - from }));
        return [n];
      });
    });
    return shifted;
  };
})();
