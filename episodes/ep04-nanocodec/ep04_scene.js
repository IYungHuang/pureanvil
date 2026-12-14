/* EP.04 nanocodec — PureAnvil 2.0 CRT Lab scene.
   All times are absolute episode seconds (timeline.json), shifted by window.PART = { from, to }. */
(function () {
  const FPS = 30;
  const PUNCT = /[，。；：！？、『』《》「」（）()\s—…,.!?;:"'-]/;
  const strip = (s) => [...s].filter((c) => !PUNCT.test(c)).join('');

  window.buildScene = function (timeline, ampData) {
    const segs = timeline.segments.filter((s) => s.id !== '18_shorts_outro');
    const byId = Object.fromEntries(segs.map((s) => [s.id.slice(0, 2), s]));
    const S = Object.fromEntries(Object.entries(byId).map(([k, v]) => [k, v.startSec]));
    const E = Object.fromEntries(Object.entries(byId).map(([k, v]) => [k, v.sceneEndSec]));
    const END = E['17'];

    // Cue helper: find exact spoken second of a phrase inside a segment
    const cue = (num, phrase, fallbackOffset = 0) => {
      const seg = byId[num];
      const txt = strip((window.SPOKEN || {})[seg.id] || seg.text);
      const needle = strip(phrase);
      const idx = txt.indexOf(needle);
      const ct = (window.CHARTIMES || {})[seg.id];
      if (idx >= 0 && ct && ct.length) return seg.startSec + ct[Math.min(idx, ct.length - 1)];
      return seg.startSec + fallbackOffset;
    };

    // Build flat per-frame amplitude array across 0..END
    const totalFrames = Math.ceil((END + 1) * FPS);
    const frames = new Array(totalFrames).fill(0);
    const ampMap = ampData.segments || ampData;
    segs.forEach((s) => {
      const arr = ampMap[s.id]?.amplitudes || ampMap[s.id] || [];
      const f0 = Math.round(s.startSec * FPS);
      for (let i = 0; i < arr.length; i++) {
        if (f0 + i < totalFrames) frames[f0 + i] = arr[i];
      }
    });

    const t941 = cue('01', '九百四十一次', 7.5);
    const tDemo = S['02'];
    const tNoRev = cue('02', '沒人逐行', 13.5);
    const tThree = cue('06', 'three-days.md', 6.5);
    const tDcpu = cue('07', 'dcpu', 2.0);
    const t0Both = cue('07', '數量是零', 17.0);
    const tSlow29 = cue('07', '百分之二十九', 22.0);
    const tAuditCtrl = cue('08', '但可控度', 12.5);
    const tWinA = cue('11', '暴增到三點零六秒', 13.0);
    const tBlockB = cue('12', '十次擋掉十次', 9.0);
    const tWinB = cue('12', '直接快兩倍', 19.0);

    const scene = {
      media: [
        // 01: dark backdrop behind codeTrap, then 02: live nanocodec Blocks & PSNR map
        { t: 0, d: S['02'], src: 'gp_frames/three_days.jpg', fit: 'cover', dim: 0.22 },
        { t: S['02'], d: 14, seq: 'gp_frames/d1_%04d.jpg', seqStart: 1, seqFps: 3, fit: 'cover', dim: 0.92 },
        { t: S['02'] + 14, d: E['03'] - (S['02'] + 14), src: 'gp_frames/three_days.jpg', fit: 'cover', zoom: { from: 1.0, to: 1.18, x: 0.52, y: 0.56 }, dim: 0.85 },

        // 04-05: live Packet loss + LTR demo behind guardrail intro & detail
        { t: S['04'], d: 14, seq: 'gp_frames/d2_%04d.jpg', seqStart: 1, seqFps: 3, fit: 'cover', dim: 0.88 },
        { t: S['04'] + 14, d: E['05'] - (S['04'] + 14), seq: 'gp_frames/d2_%04d.jpg', seqStart: 1, seqFps: 1.5, fit: 'cover', dim: 0.22 },

        // 06-07: three-days.md GitHub doc + codeTrap overlay
        { t: S['06'], d: E['06'] - S['06'], src: 'gp_frames/three_days.jpg', fit: 'cover', zoom: { from: 1.0, to: 1.14, x: 0.52, y: 0.50 }, dim: 0.82 },
        { t: S['07'], d: E['07'] - S['07'], src: 'gp_frames/three_days.jpg', fit: 'cover', dim: 0.18 },

        // 08-09: Anvil 3-Metric Audit over subtle dimmed demo backdrop
        { t: S['08'], d: E['09'] - S['08'], src: 'gp_frames/d1_0020.jpg', fit: 'cover', dim: 0.16 },

        // 10-13: A/B Stress Test over dark lab backdrop
        { t: S['10'], d: E['13'] - S['10'], src: 'gp_frames/d1_0030.jpg', fit: 'cover', dim: 0.12 },

        // 14-16: Takeaways over dark lab backdrop
        { t: S['14'], d: E['16'] - S['14'], src: 'gp_frames/d2_0025.jpg', fit: 'cover', dim: 0.14 },

        // 17: CTA back to live nanocodec Blocks & PSNR map
        { t: S['17'], d: END - S['17'], seq: 'gp_frames/d1_%04d.jpg', seqStart: 1, seqFps: 3, fit: 'cover', dim: 0.78 },
      ],

      slams: [
        { t: S['10'], d: 1.6, kicker: 'FFMPEG LIBX264 · 720P30 · 600KBPS · 1-THREAD', big: 'LIVE // A/B STRESS TEST', sub: '10 組真實參數改動 × 2 支實測片' },
      ],

      glitches: [
        { t: S['02'] }, { t: S['04'] }, { t: S['06'] }, { t: S['08'] }, { t: S['13'] }, { t: S['14'] }, { t: S['15'] },
      ],

      reticles: [
        // Lock onto `quality + k * (dcpu or 0.0)` in three_days.jpg during 03 & 06
        { t: S['03'], d: 6.5, x: 520, y: 470, w: 560, h: 90, label: 'dcpu or 0.0 // SILENT ZERO', variant: 'alert' },
        { t: tThree, d: 8.0, x: 500, y: 465, w: 580, h: 96, label: 'docs/three-days.md', variant: 'alert' },
      ],

      dataTags: [
        { t: tDemo + 1.0, d: 11.5, x: 80, y: 120, variant: 'cyan', lines: ['NANOCODEC v0.13.0 // WASM', '15 DAYS · ~4,000 COMMITS', '510,000 LINES RUST', '6 CODECS: H.264→AV2'] },
        { t: S['04'] + 1.5, d: 9.0, x: 80, y: 120, variant: '', lines: ['SHARED ENGINE: CodecBackend', 'LIVE PACKET LOSS + LTR', '0 HUMAN LINE-BY-LINE REVIEW'] },
      ],

      stamps: [
        { t: t941 + 1.2, d: 4.5, text: '941 RUNS // 0 TIMED', x: 960, y: 520, color: '#FF6A00', runner: true },
        { t: tNoRev + 0.6, d: 3.2, text: '0 HUMAN REVIEW', x: 920, y: 200, color: '#FFD000', runner: false },
        { t: tWinA + 1.8, d: 5.5, text: '+152.6% SLOWER ❌', x: 260, y: 520, color: '#EF4444', runner: true },
        { t: tBlockB + 0.2, d: 3.2, text: 'BLOCKED 10/10', x: 960, y: 310, color: '#FF6A00', runner: false },
        { t: tWinB + 0.4, d: 5.5, text: '-50.9% FASTER ✅', x: 920, y: 500, color: '#10B981', runner: true },
      ],

      ep04Panels: [
        // 01: Hook codeTrap
        { kind: 'codeTrap', t: 0.4, d: S['02'] - 0.6, x: 80, y: 170, w: 1460, kicker: 'PARADOX // AI 連跑三天越改越慢的元兇', branchAt: 4.5, statsAt: t941 - 0.4 },
        // 05: Mechanical Guardrails
        { kind: 'guardrails', t: S['05'], d: E['05'] - S['05'] - 0.2, x: 74, y: 118, w: 1480, litTimes: [0.4, 4.2, 8.2, 13.5], analogyAt: 16.5 },
        // 07: Bug Reveal codeTrap full breakdown
        { kind: 'codeTrap', t: S['07'], d: E['07'] - S['07'] - 0.2, x: 80, y: 120, w: 1480, kicker: 'ROOT CAUSE // TWO WAYS TO GET A ZERO', branchAt: 3.0, statsAt: t0Both - S['07'] - 3.5 },
        // 08-09: Anvil 3-Metric Traffic-Light Audit Card
        { kind: 'auditCard', t: S['08'], d: E['09'] - S['08'] - 0.2, x: 74, y: 112, w: 1480, litTimes: [1.5, tAuditCtrl - S['08'], S['09'] - S['08'], S['09'] - S['08'] + 2.5] },
        // 10: A/B Setup with live dual test clips
        { kind: 'abSetup', t: S['10'] + 1.6, d: E['10'] - (S['10'] + 1.6) - 0.1, x: 74, y: 108, w: 1480 },
        // 11: A/B Console Group A
        { kind: 'abConsole', phase: 'A', t: S['11'], d: E['11'] - S['11'] - 0.1, x: 64, y: 98, w: 1510 },
        // 12: A/B Console Group B (with fail-fast gate + real co-measurement + decoded frame compare)
        { kind: 'abConsole', phase: 'B', t: S['12'], d: E['12'] - S['12'] - 0.1, x: 64, y: 98, w: 1510, gateDur: 9.2, cmpAt: 17.0 },
        // 13: Single-Clip Trap
        { kind: 'clipTrap', t: S['13'], d: E['13'] - S['13'] - 0.2, x: 74, y: 112, w: 1480 },
        // 14: Engineering Takeaways
        { kind: 'takeawayEng', t: S['14'], d: E['14'] - S['14'] - 0.2, x: 74, y: 130, w: 1480, secondAt: 11.2 },
        // 15-16: Non-Engineer Anti-Gacha 3-Step Card
        { kind: 'takeaway3Steps', t: S['15'], d: E['16'] - S['15'] - 0.2, x: 74, y: 130, w: 1480, stepTimes: [S['16'] - S['15'] + 2.5, S['16'] - S['15'] + 5.8, S['16'] - S['15'] + 9.5] },
      ],

      moods: [
        { t: 0, d: 6, mood: 'sus' },
        { t: t941, d: 4, mood: 'shock' },
        { t: S['02'], d: 5, mood: 'hype' },
        { t: tNoRev, d: 3.5, mood: 'shock' },
        { t: S['04'], d: 4, mood: 'hype' },
        { t: S['05'] + 16, d: 4, mood: 'stamp' },
        { t: S['06'], d: 5, mood: 'sus' },
        { t: tDcpu, d: 5, mood: 'shock' },
        { t: tSlow29, d: 3.5, mood: 'shock' },
        { t: S['08'], d: 4, mood: 'think' },
        { t: tAuditCtrl, d: 4, mood: 'sus' },
        { t: S['09'], d: 4, mood: 'sus' },
        { t: S['10'], d: 4, mood: 'hype' },
        { t: tWinA, d: 5, mood: 'shock' },
        { t: tBlockB, d: 3.5, mood: 'stamp' },
        { t: tWinB, d: 5, mood: 'hype' },
        { t: S['13'], d: 4, mood: 'sus' },
        { t: S['14'], d: 4, mood: 'talk' },
        { t: S['16'], d: 5, mood: 'hype' },
        { t: END - 3.5, d: 3.5, mood: 'stamp' },
      ],

      subs: segs.flatMap((s) => window.alignedSubs(s, {})),

      sfx: [
        ['whoosh', 0.1], ['buzz', t941 + 1.2], ['whoosh', S['02']], ['pop', tNoRev + 0.6],
        ['whoosh', S['04']], ['pop', S['05'] + 0.4], ['pop', S['05'] + 4.2], ['pop', S['05'] + 8.2], ['success', S['05'] + 13.5],
        ['whoosh', S['06']], ['buzz', tDcpu], ['buzz', t0Both],
        ['whoosh', S['08']], ['success', S['08'] + 1.5], ['ding', tAuditCtrl], ['ding', S['09']],
        ['whoosh', S['10']], ['buzz', tWinA + 1.8], ['buzz', tBlockB + 0.2], ['success', tWinB + 0.4],
        ['whoosh', S['13']], ['buzz', S['13'] + 3.2],
        ['whoosh', S['14']], ['ding', S['14'] + 11.2], ['whoosh', S['15']],
        ['pop', S['16'] + 2.5], ['pop', S['16'] + 5.8], ['success', S['16'] + 9.5], ['ding', END - 2.0],
      ].map(([name, t]) => ({ name, t })),
    };

    // Shift to window.PART = { from, to }
    const { from, to } = window.PART || { from: 0, to: END };
    const shifted = { fps: FPS, duration: to - from, tag: 'ANVIL_LAB', ep: 'EP.04', amplitude: frames.slice(Math.round(from * FPS)) };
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
