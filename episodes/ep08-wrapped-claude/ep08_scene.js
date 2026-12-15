/* EP.08 Wrapped for Claude Code — PureAnvil 2.1 CRT Lab + 6-Scene Chunky 8-bit Stage Theater */
(function () {
  const FPS = 30;
  const PUNCT = /[，。；：！？、『』《》「」（）()\s—…,.!?;:"'-]/;
  const strip = (s) => [...s].filter((c) => !PUNCT.test(c)).join('');

  window.buildScene = function (timeline, ampData) {
    const segs = timeline.segments.filter((s) => !s.id.startsWith('10_') && !s.id.startsWith('11_') && !s.id.startsWith('12_'));
    const byId = Object.fromEntries(segs.map((s) => [s.id.split('_')[0], s]));
    const S = Object.fromEntries(Object.entries(byId).map(([k, v]) => [k, v.startSec]));
    const E = Object.fromEntries(Object.entries(byId).map(([k, v]) => [k, v.sceneEndSec]));
    const END = E['09'];

    const cue = (key, phrase, fallbackOffset = 0) => {
      const seg = byId[key];
      const txt = strip((window.SPOKEN || {})[seg.id] || seg.text);
      const needle = strip(phrase);
      const idx = txt.indexOf(needle);
      const ct = (window.CHARTIMES || {})[seg.id];
      if (idx >= 0 && ct && ct.length) return seg.startSec + ct[Math.min(idx, ct.length - 1)];
      return seg.startSec + fallbackOffset;
    };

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

    const tDoubt = cue('01', '等一下', 20.5);
    const tOff = cue('04', '加上offline', 17.5);
    const tPanic = cue('05', '怎麼只有最近一個月', 9.0);
    const tKeep = cue('05', '365天', 21.0);
    const tGa = cue('05', 'GoogleAnalytics', 28.5);
    const tAud1 = cue('06', '重現度', 3.5);
    const tAud2 = cue('06', '可控度', 13.0);
    const tAud3 = cue('06', '長久度', 24.5);
    const tALeak = cue('07', '216位元組', 16.0);
    const tBZero = cue('08', '歸零', 10.5);
    const tBClient = cue('08', '瀏覽器端', 13.5);
    const tFormula = cue('09', '以後看到任何', 17.5);

    const scene = {
      media: [
        // 01: Full crisp Live Demo -> Hook card over shallow-blurred Demo
        { t: 0, d: E['01'], src: 'media_drop/wrapped_demo.png', fit: 'cover', zoom: { from: 1.0, to: 1.06, x: 0.5, y: 0.5 }, dim: 0.9 },
        // 02: GitHub Repo backdrop
        { t: S['02'], d: E['02'] - S['02'], src: 'media_drop/wrapped_github.png', fit: 'cover', dim: 0.85 },
        // 03-04: Privacy Arch & Dry-Run over GitHub Repo
        { t: S['03'], d: E['04'] - S['03'], src: 'media_drop/wrapped_github.png', fit: 'cover', dim: 0.85 },
        // 05: 30-day trap over Demo
        { t: S['05'], d: E['05'] - S['05'], src: 'media_drop/wrapped_demo.png', fit: 'cover', dim: 0.85 },
        // 06: Anvil 3-Metric Audit over Demo
        { t: S['06'], d: E['06'] - S['06'], src: 'media_drop/wrapped_demo.png', fit: 'cover', dim: 0.85 },
        // 07-08: HTTP Privacy A/B Test over GitHub
        { t: S['07'], d: E['08'] - S['07'], src: 'media_drop/wrapped_github.png', fit: 'cover', dim: 0.85 },
        // 09: Takeaways & CTA over Demo
        { t: S['09'], d: END - S['09'], src: 'media_drop/wrapped_demo.png', fit: 'cover', dim: 0.85 },
      ],

      slams: [
        { t: S['07'], d: 1.8, kicker: 'REAL CHROME + LOCAL HTTP SERVER LOG', big: 'LIVE // PRIVACY A/B TEST', sub: '?cc= 問號參數 vs #cc= 井字號 Fragment 實測' },
      ],

      glitches: [
        { t: S['02'] }, { t: S['03'] }, { t: S['04'] }, { t: S['05'] }, { t: S['06'] }, { t: S['08'] }, { t: S['09'] },
      ],

      stamps: [
        { t: tALeak + 1.5, d: 4.5, text: '216 BYTES LEAKED ❌', x: 1020, y: 540, color: '#EF4444', runner: true },
        { t: tBZero + 0.3, d: 4.5, text: '0 BYTES LEAKED ✅', x: 1020, y: 540, color: '#10B981', runner: true },
      ],

      ep08Panels: [
        // 01: Let Live Demo shine clean for first 5.5s, then bring in Hook card
        { kind: 'hook', t: 5.5, d: E['01'] - 5.7, x: 74, y: 155, w: 1480 },
        // 02: Roadmap
        { kind: 'roadmap', t: S['02'] + 0.3, d: E['02'] - S['02'] - 0.5, x: 74, y: 200, w: 1480, litTimes: [1.5, 8.5, 14.5] },
        // 03: Zero-Upload Privacy Architecture
        { kind: 'privacyArch', t: S['03'] + 0.3, d: E['03'] - S['03'] - 0.5, x: 74, y: 120, w: 1480, litTimes: [1.0, 9.0, 21.5, 29.0] },
        // 04: --dry-run & --offline
        { kind: 'dryRun', t: S['04'] + 0.3, d: E['04'] - S['04'] - 0.5, x: 74, y: 185, w: 1480, offlineAt: tOff - S['04'] },
        // 05: 30-day cleanupPeriodDays trap
        { kind: 'trap30Days', t: S['05'] + 0.3, d: E['05'] - S['05'] - 0.5, x: 74, y: 180, w: 1480, fixAt: tKeep - S['05'] - 3.0, gaAt: tGa - S['05'] },
        // 06: Anvil 3-Metric Traffic-Light Audit Card
        { kind: 'auditCard', t: S['06'] + 0.2, d: E['06'] - S['06'] - 0.4, x: 74, y: 130, w: 1480, litTimes: [tAud1 - S['06'], tAud2 - S['06'], tAud3 - S['06']] },
        // 07: A/B Group A (?cc= query string leak) after slam
        { kind: 'abGroupA', t: S['07'] + 1.8, d: E['07'] - (S['07'] + 1.8) - 0.2, x: 74, y: 155, w: 1480, leakAt: tALeak - (S['07'] + 1.8) },
        // 08: A/B Group B (#cc= fragment zero leak)
        { kind: 'abGroupB', t: S['08'] + 0.2, d: E['08'] - S['08'] - 0.4, x: 74, y: 155, w: 1480, clientAt: tBClient - S['08'] },
        // 09: Takeaways -> 3-Step Non-Coder Formula & CTA
        { kind: 'takeaways', t: S['09'] + 0.2, d: END - S['09'] - 0.2, x: 74, y: 165, w: 1480, litTimes: [3.0, 10.5], formulaAt: tFormula - S['09'] },
      ],

      // === 6-SCENE CHUNKY 8-BIT STAGE THEATER (R.actors) ===
      actors: [
        // Act 1 (Cold Open & Privacy Inspection): Blacksmith walks in with magnifying glass + orange slime hopping behind
        { t: tDoubt - 1.0, d: E['01'] - (tDoubt - 1.0), action: 'inspect', fromX: -90, toX: 210, moveDur: 2.2, y: 920, size: 140 },
        { t: tDoubt - 0.6, d: E['01'] - (tDoubt - 0.6), action: 'slime_hop', fromX: -140, toX: 105, moveDur: 2.4, y: 925, size: 96 },

        // Act 2 (--dry-run & --offline): Zero network, so chill they nap together under the card!
        { t: S['04'] + 6.0, d: E['04'] - (S['04'] + 6.0) - 0.5, action: 'nap', x: 200, y: 890, size: 145, fps: 5 },
        { t: S['04'] + 6.0, d: E['04'] - (S['04'] + 6.0) - 0.5, action: 'slime_nap', x: 325, y: 895, size: 100, fps: 5 },

        // Act 3 (30-Day Trap Reveal): Panicked blacksmith sprints across screen chased by flaming red slime!
        { t: tPanic, d: 4.8, action: 'panic', fromX: 1560, toX: -120, flipX: true, y: 900, size: 145, fps: 10 },
        { t: tPanic + 0.35, d: 4.5, action: 'slime_dash', fromX: 1660, toX: -120, flipX: true, y: 905, size: 112, fps: 10 },

        // Act 4 (Anvil 3-Metric Audit): 3-color slimes pop up beside the traffic-light rows as each lights up!
        { t: tAud1, d: E['06'] - tAud1 - 0.4, action: 'slime_celebrate', x: 1605, y: 318, size: 84, fps: 8 },
        { t: tAud2, d: E['06'] - tAud2 - 0.4, action: 'slime_green_idle', x: 1605, y: 446, size: 84, fps: 6 },
        { t: tAud3, d: E['06'] - tAud3 - 0.4, action: 'slime_yellow_idle', x: 1605, y: 574, size: 84, fps: 6 },

        // Act 5 (A/B Test): Group A -> Blacksmith sits on top of card sipping coffee watching leak + red slime alert;
        //                   Group B -> Blacksmith cheers with hammer + green slime celebrates!
        { t: S['07'] + 2.2, d: E['07'] - (S['07'] + 2.2) - 0.3, action: 'sit_coffee', x: 155, y: 168, size: 125, fps: 5 },
        { t: tALeak, d: E['07'] - tALeak - 0.3, action: 'slime_red_idle', x: 265, y: 170, size: 88, fps: 7 },
        { t: tBZero, d: E['08'] - tBZero - 0.4, action: 'cheer', x: 175, y: 900, size: 148, fps: 9 },
        { t: tBZero, d: E['08'] - tBZero - 0.4, action: 'slime_celebrate', x: 295, y: 905, size: 104, fps: 9 },

        // Act 6 (Takeaways & CTA): Blacksmith stands steady holding hammer + orange slime hops beside him
        { t: tFormula, d: END - tFormula - 0.2, action: 'idle_breathe', x: 185, y: 900, size: 142, fps: 6 },
        { t: tFormula, d: END - tFormula - 0.2, action: 'slime_hop', x: 300, y: 905, size: 98, fps: 8 },
      ],

      moods: [
        { t: 0, d: 6, mood: 'hype' },
        { t: tDoubt, d: 6, mood: 'glasses_glint' },
        { t: S['02'], d: 5, mood: 'talk' },
        { t: S['03'], d: 6, mood: 'hype' },
        { t: S['04'], d: 6, mood: 'thumbs_up' },
        { t: S['05'], d: 7, mood: 'facepalm' },
        { t: tPanic, d: 5, mood: 'alert_red' },
        { t: S['06'], d: 5, mood: 'think' },
        { t: tAud1, d: 4, mood: 'thumbs_up' },
        { t: tAud2, d: 4, mood: 'laugh' },
        { t: tAud3, d: 5, mood: 'sus' },
        { t: S['07'], d: 6, mood: 'sip_coffee' },
        { t: tALeak, d: 5, mood: 'alert_red' },
        { t: tBZero, d: 6, mood: 'laugh' },
        { t: S['09'], d: 6, mood: 'talk' },
        { t: tFormula, d: 6, mood: 'glasses_glint' },
        { t: END - 4.5, d: 4.5, mood: 'thumbs_up' },
      ],

      subs: segs.flatMap((s) => window.alignedSubs(s, {})),

      sfx: [
        ['whoosh', 0.1], ['pop', 5.5], ['ding', tDoubt], ['whoosh', S['02']],
        ['whoosh', S['03']], ['pop', S['03'] + 9.0], ['success', S['03'] + 21.5],
        ['whoosh', S['04']], ['success', tOff],
        ['whoosh', S['05']], ['buzz', tPanic], ['ding', tKeep],
        ['whoosh', S['06']], ['success', tAud1], ['success', tAud2], ['ding', tAud3],
        ['whoosh', S['07']], ['buzz', tALeak + 1.5],
        ['whoosh', S['08']], ['success', tBZero + 0.3], ['pop', tBClient],
        ['whoosh', S['09']], ['ding', tFormula], ['ding', END - 2.0],
      ].map(([name, t]) => ({ name, t })),
    };

    const { from, to } = window.PART || { from: 0, to: END };
    const shifted = { fps: FPS, duration: to - from, progressOffset: from, progressTotal: END, tag: 'ANVIL_LAB', ep: 'EP.08', amplitude: frames.slice(Math.round(from * FPS)) };
    Object.keys(scene).forEach((k) => {
      shifted[k] = scene[k].flatMap((e) => {
        const d = e.d ?? 0.2;
        if (e.t + d <= from + 1e-3 || e.t >= to - 1e-3) return [];
        const n = { ...e, t: e.t - from };
        if (n.t < 0) {
          if (e.d != null) n.d = e.d + n.t;
          n.t = 0;
        }
        return [n];
      });
    });
    return shifted;
  };
})();
