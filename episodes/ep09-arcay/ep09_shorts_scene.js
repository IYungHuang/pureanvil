/* EP.09 Arcay — 9:16 Shorts scene (PureAnvil 2.0 CRT Lab, 1080x1920).
   Times are Shorts seconds from timeline_shorts.json (built by build_ep09_shorts.mjs).
   Cut: 01+02 hook ($169 vs $2.57) -> A/B slam -> 16/17/18 A/B test -> 23 outro.
   Safe zone: content 170..1420, subtitles bottom 350, comms box top-right. */
(function () {
  const FPS = 30;
  const CLIP_FRAMES = { a0: 341, a1: 314, a2: 1256, a3: 1355, a7a: 1200, a7b: 1650 };

  function M(t0, t1, clip, clipSec = 0, extra = {}) {
    const out = [];
    const total = CLIP_FRAMES[clip];
    let t = t0, frame = Math.round(clipSec * FPS) % total;
    while (t < t1 - 1e-3) {
      const left = (total - frame) / FPS;
      const d = Math.min(t1 - t, left);
      const m = { t, d, seq: `/gp/${clip}_%04d.jpg`, seqFps: FPS, seqStart: frame + 1, ...extra };
      if (t !== t0) delete m.zoom;
      out.push(m);
      t += d; frame = 0;
    }
    return out;
  }

  function subsFor(seg) {
    const parts = seg.text.split(/(?<=[，。；：！？、])|——/).map((s) => s.replace(/[，。；：、]$/, '').trim()).filter(Boolean);
    const chunks = [];
    parts.forEach((p) => {
      if (p.length <= 16) { chunks.push(p); return; }
      const n = Math.ceil(p.length / 15);
      const step = Math.ceil(p.length / n);
      let i = 0;
      while (i < p.length) {
        let j = Math.min(p.length, i + step);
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
    const SLAM = E['02'];             // A/B slam starts right after hook
    const SLAM_END = timeline.slamEndSec;
    const END = timeline.totalDurationSec;

    const frames = new Array(Math.ceil(END * FPS) + 2).fill(0);
    timeline.segments.forEach((s) => {
      const arr = amp.segments[s.id] || [];
      const off = Math.round(s.startSec * FPS);
      arr.forEach((v, i) => { if (off + i < frames.length) frames[off + i] = v; });
    });

    const TOP = { x: 0, y: 150, w: 1080, h: 760 };
    const BOT = { x: 0, y: 920, w: 1080, h: 760 };

    return {
      fps: FPS, duration: END, tag: 'ANVIL_LAB', ep: 'EP.09 // SHORTS', amplitude: frames,
      media: [
        // ---- hook
        ...M(2.6, 8.0, 'a1', 0, { pos: '30% 50%' }),
        ...M(8.0, 15.0, 'a2', 8, { zoom: { from: 1, to: 1.25, at: 1.0, focus: [50, 50] } }),
        ...M(15.0, SLAM, 'a3', 12, { zoom: { from: 1, to: 1.2, at: 0.8, focus: [50, 45] } }),
        // ---- A/B
        ...M(SLAM_END, E['16'], 'a7a', 0),
        ...M(E['16'], E['17'], 'a7b', 0),
        ...M(E['17'], E['18'], 'a7a', 22, { box: TOP }),
        ...M(E['17'], E['18'], 'a7b', 30, { box: BOT }),
        // ---- outro
        ...M(E['18'], END, 'a0', 0),
      ],
      glitches: [0, 8.0, 15.0, SLAM, SLAM_END, E['16'], E['17'], E['18']].map((t) => ({ t })),
      counters: [
        { t: 0.2, d: 2.4, label: 'TOTAL PRIZE POOL', from: 0, to: 1500, prefix: '$', dur: 1.1 },
        { t: S['16'] + 9, d: 6.2, x: 330, y: 615, from: 0, to: 2.53, prefix: '$', decimals: 2, dur: 1.6, size: 110 },
      ],
      reticles: [
        { t: 8.6, d: 6.0, x: 190, y: 640, w: 700, h: 640, label: 'TARGET // SHARDFALL', variant: 'alert' },
        { t: 15.4, d: 6.5, x: 160, y: 620, w: 760, h: 680, label: 'TARGET // LANTERN WAKE', variant: 'cyan' },
        { t: S['16'] + 9, d: 6.2, x: 50, y: 520, w: 560, h: 190, label: 'LOCK // API BILL', variant: 'alert' },
      ],
      dataTags: [
        { t: 9.2, d: 5.6, x: 60, y: 1190, variant: 'alert', lines: ['CLAUDE FABLE 5.2', '4h 00m // $169'] },
        { t: 16.0, d: 6.5, x: 60, y: 1190, variant: 'cyan', lines: ['GPT-6.2 SOL', '55m // $2.57'] },
        { t: SLAM_END + 0.3, d: E['16'] - SLAM_END - 0.3, x: 60, y: 1190, variant: 'alert', lines: ['TEST_A // ALL-IN PROMPT', '5 CLASSES + SHOP + 10 LEVELS'] },
        { t: E['16'] + 0.3, d: 8.8, x: 60, y: 1190, variant: 'cyan', lines: ['TEST_B // 60s LOOP FIRST', 'CHEAP MODEL // NO SHOP'] },
        { t: E['17'] + 0.2, d: E['18'] - E['17'] - 0.2, x: 30, y: 180, variant: 'alert', lines: ['A // ALL-IN'] },
        { t: E['17'] + 0.2, d: E['18'] - E['17'] - 0.2, x: 30, y: 950, variant: 'cyan', lines: ['B // 60s LOOP'] },
      ],
      timers: [
        { t: S['17'] + 0.5, d: 8.6, x: 80, y: 560, label: 'TEST_B // FIRST LEVEL-UP', startSec: 0,
          states: [{ t: S['17'], state: 'active' }] },
      ],
      slams: [
        { t: SLAM + 0.02, d: SLAM_END - SLAM - 0.02, kicker: 'LIVE // A/B TEST', big: '同一個點子<br><span class="hl-amber">錢怎麼花？</span>', sub: 'ALL-IN vs 60s LOOP' },
      ],
      stamps: [
        { t: 23.4, d: 2.6, text: '65X PRICE GAP', variant: 'warn', x: 250, y: 860, runner: true },
        { t: S['16'] + 11, d: 4.0, text: '$2.53 / 16 MIN ❌', variant: 'warn', x: 150, y: 900 },
        { t: S['17'] + 9.5, d: 4.5, text: 'PLAYABLE LOOP ✅', variant: 'accept', x: 170, y: 900, runner: true },
      ],
      spells: [
        { t: S['23'] + 0.2, d: END - S['23'] - 0.2, kicker: 'FOR EVERYONE // COPY THIS', text: '先做 10 秒能用的<br>最小版', sub: 'FULL 36-GAME TEST → EP.09' },
      ],
      moods: [
        { t: 15.0, d: 4, mood: 'shock' }, { t: 23.4, d: 2.6, mood: 'stamp' },
        { t: S['16'] + 11, d: 3, mood: 'shock' }, { t: S['17'] + 9.5, d: 3, mood: 'hype' },
        { t: S['18'] + 6, d: 2.5, mood: 'stamp' }, { t: S['23'], d: 3, mood: 'hype' },
      ],
      subs: timeline.segments.flatMap(subsFor),
    };
  };
})();
