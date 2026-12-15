/* EP.06 Maity — PureAnvil 2.0 CRT Lab scene.
   All times are absolute episode seconds (timeline.json), shifted by window.PART = { from, to }. */
(function () {
  const FPS = 30;
  const PUNCT = /[，。；：！？、『』《》「」（）()\s—…,.!?;:"'-]/;
  const strip = (s) => [...s].filter((c) => !PUNCT.test(c)).join('');

  window.buildScene = function (timeline, ampData) {
    const segs = timeline.segments.filter((s) => !s.id.startsWith('09_') && !s.id.startsWith('10_') && !s.id.startsWith('11_'));
    const byId = Object.fromEntries(segs.map((s) => [s.id.split('_')[0], s]));
    const S = Object.fromEntries(Object.entries(byId).map(([k, v]) => [k, v.startSec]));
    const E = Object.fromEntries(Object.entries(byId).map(([k, v]) => [k, v.sceneEndSec]));
    const END = E['08'];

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

    // Spoken cues for razor-sharp timing
    const tLive = cue('01', '直播超過三十隻', 19.0);
    const tAudit1 = cue('05b', '重現度', 3.0);
    const tAudit2 = cue('05b', '可控度', 14.5);
    const tAudit3 = cue('05b', '長久度', 25.5);
    const tA1 = cue('06', '併發超領', 18.0);
    const tA2 = cue('06', '信任前端', 20.0);
    const tA3 = cue('06', 'NaN', 22.5);
    const tB6 = cue('07', '六個漏洞', 10.0);
    const tB5 = cue('07', '沒有每人限領', 18.0);
    const tB6enum = cue('07', '404', 24.0);
    const tBVerdict = cue('07', '兩家交叉比對', 29.0);
    const tFormula = cue('08', '如果你平常不寫程式', 21.0);

    const scene = {
      media: [
        // 01: GitHub Repo -> live maity.team board
        { t: 0, d: tLive, src: 'media_drop/maity_github.png', fit: 'cover', zoom: { from: 1.0, to: 1.06, x: 0.5, y: 0.45 }, dim: 0.28 },
        { t: tLive, d: S['02'] - tLive, src: 'media_drop/maity_live.png', fit: 'cover', zoom: { from: 1.0, to: 1.08, x: 0.65, y: 0.55 }, dim: 0.88 },
        // 02: Show HN post backdrop
        { t: S['02'], d: E['02'] - S['02'], src: 'media_drop/maity_hn.png', fit: 'cover', dim: 0.22 },
        // 03: Live Organisation chart (3 people & 53 agents, Lotse)
        { t: S['03'], d: 9.0, src: 'media_drop/maity_org.png', fit: 'cover', zoom: { from: 1.0, to: 1.10, x: 0.35, y: 0.72 }, dim: 0.86 },
        { t: S['03'] + 9.0, d: E['03'] - (S['03'] + 9.0), src: 'media_drop/maity_org.png', fit: 'cover', dim: 0.20 },
        // 04: context/incidents.md full-screen showcase -> dimmed with analogy
        { t: S['04'], d: 13.5, src: 'media_drop/maity_incidents.png', fit: 'cover', zoom: { from: 1.0, to: 1.12, x: 0.55, y: 0.58 }, dim: 0.90 },
        { t: S['04'] + 13.5, d: E['04'] - (S['04'] + 13.5), src: 'media_drop/maity_incidents.png', fit: 'cover', dim: 0.22 },
        // 05: Show HN numbers critique
        { t: S['05'], d: E['05'] - S['05'], src: 'media_drop/maity_hn.png', fit: 'cover', dim: 0.18 },
        // 05b: Anvil 3-Metric Audit over subtle dark live board
        { t: S['05b'], d: E['05b'] - S['05b'], src: 'media_drop/maity_live.png', fit: 'cover', dim: 0.14 },
        // 06-07: Cross-Vendor A/B Lab over dark GitHub backdrop
        { t: S['06'], d: E['07'] - S['06'], src: 'media_drop/maity_github.png', fit: 'cover', dim: 0.12 },
        // 08: Takeaways + CTA
        { t: S['08'], d: END - S['08'], src: 'media_drop/maity_live.png', fit: 'cover', dim: 0.16 },
      ],

      slams: [
        { t: S['06'], d: 1.8, kicker: 'GEMINI 4 NEON vs CLAUDE OPUS (MEDIUM)', big: 'LIVE // CROSS-VENDOR A/B', sub: '同段 45 行結帳優惠碼 API · 同廠自審 vs 跨廠商無情挑錯' },
      ],

      glitches: [
        { t: tLive }, { t: S['02'] }, { t: S['03'] }, { t: S['04'] }, { t: S['05'] }, { t: S['05b'] }, { t: S['07'] }, { t: S['08'] },
      ],

      reticles: [
        // Highlight "2 people · 24 agents online" on maity_live.png
        { t: tLive + 0.5, d: S['02'] - tLive - 0.7, x: 1245, y: 495, w: 430, h: 215, label: 'LIVE // 24 AGENTS ONLINE', variant: 'cyan' },
        // Highlight "The shared machine ran out of disk; review artefacts filled it" on maity_incidents.png
        { t: S['04'] + 2.5, d: 10.5, x: 455, y: 695, w: 1005, h: 95, label: 'context/incidents.md // 公開翻車紀錄', variant: 'alert' },
      ],

      dataTags: [
        { t: S['03'] + 0.8, d: 7.8, x: 1120, y: 115, variant: 'cyan', lines: ['MAITY.TEAM // LIVE ORG', '3 HUMANS · 53 AI AGENTS', 'COORDINATOR: LOTSE', '2 CROSS-VENDOR APPROVALS + CI'] },
      ],

      stamps: [
        { t: tA3, d: 4.5, text: 'NaN / Infinity 繞過', x: 1080, y: 520, color: '#38BDF8', runner: false },
        { t: tB6, d: 3.5, text: '6.79s 揪出 6 漏洞', x: 960, y: 210, color: '#10B981', runner: true },
        { t: tB6enum + 0.6, d: 4.2, text: '404/410/409 暴力枚舉 ❌', x: 940, y: 530, color: '#FF6A00', runner: true },
      ],

      ep06Panels: [
        // 01: Hero stats (disappears when switching to live maity.team board)
        { kind: 'hookStats', t: 0.4, d: tLive - 0.6, x: 74, y: 190, w: 1480 },
        // 02: Roadmap
        { kind: 'roadmap', t: S['02'] + 0.3, d: E['02'] - S['02'] - 0.5, x: 74, y: 210, w: 1480, litTimes: [1.5, 9.5, 17.5] },
        // 03: Governance Architecture (after 9s live org chart view)
        { kind: 'governance', t: S['03'] + 9.0, d: E['03'] - (S['03'] + 9.0) - 0.2, x: 74, y: 125, w: 1480, litTimes: [0.2, 1.5, 8.0, 11.5] },
        // 04: Keep-the-Why Analogy (after 13.5s full-screen incidents.md view)
        { kind: 'whyAnalogy', t: S['04'] + 13.5, d: E['04'] - (S['04'] + 13.5) - 0.2, x: 74, y: 250, w: 1480 },
        // 05: Honest Critique
        { kind: 'critique', t: S['05'] + 0.3, d: E['05'] - S['05'] - 0.5, x: 74, y: 195, w: 1480, litTimes: [3.0, 14.5, 21.5] },
        // 05b: Anvil 3-Metric Traffic-Light Audit Card
        { kind: 'auditCard', t: S['05b'] + 0.2, d: E['05b'] - S['05b'] - 0.4, x: 74, y: 135, w: 1480, litTimes: [tAudit1 - S['05b'], tAudit2 - S['05b'], tAudit3 - S['05b']] },
        // 06: Code + Group A (Gemini 4 Neon self-review) after slam
        { kind: 'abGroupA', t: S['06'] + 1.8, d: E['06'] - (S['06'] + 1.8) - 0.2, x: 64, y: 108, w: 1510, litTimes: [tA1 - (S['06'] + 1.8), tA2 - (S['06'] + 1.8), tA3 - (S['06'] + 1.8)] },
        // 07: Group B (Claude Opus medium ruthless review) + 7-bug verdict
        { kind: 'abGroupB', t: S['07'] + 0.2, d: E['07'] - S['07'] - 0.4, x: 64, y: 102, w: 1510, litTimes: [tB6 - S['07'] + 0.4, tB6 - S['07'] + 2.2, tB6 - S['07'] + 3.6, tB6 - S['07'] + 5.0, tB5 - S['07'], tB6enum - S['07'], tBVerdict - S['07']] },
        // 08: 3 Engineering Rules -> Non-Coder Formula & CTA
        { kind: 'takeaways', t: S['08'] + 0.2, d: END - S['08'] - 0.2, x: 74, y: 170, w: 1480, litTimes: [7.5, 12.5, 16.5], formulaAt: tFormula - S['08'] },
      ],

      moods: [
        { t: 0, d: 6, mood: 'glasses_glint' },
        { t: tLive, d: 5, mood: 'hype' },
        { t: S['02'], d: 5, mood: 'talk' },
        { t: S['03'], d: 6, mood: 'hype' },
        { t: S['04'], d: 6, mood: 'stamp' },
        { t: S['05'], d: 7, mood: 'facepalm' },
        { t: S['05b'], d: 5, mood: 'think' },
        { t: tAudit2, d: 5, mood: 'thumbs_up' },
        { t: tAudit3, d: 5, mood: 'sus' },
        { t: S['06'], d: 5, mood: 'sip_coffee' },
        { t: tA3, d: 4, mood: 'glasses_glint' },
        { t: tB6, d: 5, mood: 'hype' },
        { t: tB6enum, d: 5, mood: 'alert_red' },
        { t: tBVerdict, d: 4, mood: 'laugh' },
        { t: S['08'], d: 6, mood: 'talk' },
        { t: tFormula, d: 6, mood: 'glasses_glint' },
        { t: END - 4.5, d: 4.5, mood: 'thumbs_up' },
      ],

      subs: segs.flatMap((s) => window.alignedSubs(s, {})),

      sfx: [
        ['whoosh', 0.1], ['pop', tLive], ['whoosh', S['02']],
        ['whoosh', S['03']], ['pop', S['03'] + 9.2], ['success', S['03'] + 10.5],
        ['whoosh', S['04']], ['pop', S['04'] + 13.5],
        ['whoosh', S['05']], ['buzz', S['05'] + 3.0],
        ['whoosh', S['05b']], ['ding', tAudit1], ['success', tAudit2], ['ding', tAudit3],
        ['whoosh', S['06']], ['pop', tA1], ['pop', tA2], ['ding', tA3],
        ['whoosh', S['07']], ['success', tB6], ['buzz', tB5], ['buzz', tB6enum], ['success', tBVerdict],
        ['whoosh', S['08']], ['ding', tFormula], ['ding', END - 2.0],
      ].map(([name, t]) => ({ name, t })),
    };

    const { from, to } = window.PART || { from: 0, to: END };
    const shifted = { fps: FPS, duration: to - from, progressOffset: from, progressTotal: END, tag: 'ANVIL_LAB', ep: 'EP.06', slime: true, amplitude: frames.slice(Math.round(from * FPS)) };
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
