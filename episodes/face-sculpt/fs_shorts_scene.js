/* PureAnvil Face Sculpt v19 — 9:16 52s Shorts Scene (100% Live 15fps B-Roll + Centered Face Framing) */
window.buildShortsScene = function (tl, amp) {
  const S = Object.fromEntries(tl.segments.map((s) => [s.id, s]));
  const s1 = S['s01_hook'];
  const s2 = S['s02_pores'];
  const s3 = S['s03_3d_guard'];
  const s4 = S['s04_card_cta'];

  const media = [];
  function pushSeqLoop(tStart, tEnd, seqPath, seqCount, seqFps, opts = {}) {
    const { seqStart = 1, pos = '26% 50%', fit = 'cover', zoomFrom = 1.02, zoomTo = 1.08, focus = [50, 48] } = opts;
    const maxChunk = Math.max(0.5, (seqCount - 1) / seqFps - 0.05);
    let cur = tStart;
    while (cur < tEnd - 0.05) {
      const d = Math.min(maxChunk, tEnd - cur);
      media.push({
        t: Number(cur.toFixed(3)),
        d: Number(d.toFixed(3)),
        seq: seqPath,
        seqStart,
        seqCount,
        seqFps,
        fit,
        pos,
        zoom: { from: zoomFrom, to: zoomTo, at: 0, dur: Number(d.toFixed(3)), focus },
      });
      cur += d;
    }
  }

  // s01: 2D optical wipe -> 3D rotate preview (centered face at 26% 50%)
  const s1Mid = s1.startSec + s1.durationSec * 0.50;
  pushSeqLoop(0, s1Mid, 'broll/seq_02_optical_wipe/frame_%04d.jpg', 55, 15, { seqStart: 48, pos: '26% 50%' });
  pushSeqLoop(s1Mid, s2.startSec, 'broll/seq_04_3d_rotate_eline/frame_%04d.jpg', 80, 15, { seqStart: 15, pos: '26% 50%' });

  // s02: Three-thirds proportion -> optical pores wipe
  const s2Mid = s2.startSec + s2.durationSec * 0.45;
  pushSeqLoop(s2.startSec, s2Mid, 'broll/seq_01_proportion/frame_%04d.jpg', 60, 15, { seqStart: 15, pos: '26% 50%' });
  pushSeqLoop(s2Mid, s3.startSec, 'broll/seq_02_optical_wipe/frame_%04d.jpg', 60, 15, { seqStart: 46, pos: '26% 50%' });

  // s03: 3D 90° E-Line -> Clay & Heatmap -> Guardrail warning
  const s3Mid = s3.startSec + s3.durationSec * 0.58;
  pushSeqLoop(s3.startSec, s3Mid, 'broll/seq_05_3d_clay_heatmap/frame_%04d.jpg', 75, 15, { seqStart: 1, pos: '26% 50%' });
  pushSeqLoop(s3Mid, s4.startSec, 'broll/seq_06_guardrail_and_mobile/frame_%04d.jpg', 40, 15, { seqStart: 1, pos: '26% 50%' });

  // s04: Full Consultation Card & 4-grid Collage modal cleanly visible (fit: contain)
  pushSeqLoop(s4.startSec, tl.dur, 'broll/seq_07_consult_card_and_collage/frame_%04d.jpg', 75, 15, {
    seqStart: 1, fit: 'contain', pos: '50% 44%', zoomFrom: 1.0, zoomTo: 1.03, focus: [50, 44],
  });

  const fsPanels = [
    { t: 0.1, d: s2.startSec - 0.2, kind: 'shortsBanner', text: '拿美顏照諮詢怕變塑膠臉？$0 免費 3D 先模擬！', border: '#ef4444', bg: 'rgba(69,10,10,0.92)' },
    { t: s2.startSec, d: s3.startSec - s2.startSec, kind: 'shortsBanner', text: '去淚溝法令紋・毛孔 100% 不糊！', border: '#34d399' },
    { t: s3.startSec, d: s4.startSec - s3.startSec, kind: 'shortsBanner', text: '轉 90° 看 3D 側臉＋石膏熱力圖＋防過度護欄', border: '#38bdf8' },
    { t: s4.startSec, d: tl.dur - s4.startSec, kind: 'shortsBanner', text: '醫美護理師狠審 19 版溝通卡・免費送你', border: '#fde047', ctaBottom: true },
  ];

  const subs = tl.segments.flatMap((s) => window.alignedSubs(s, { maxLen: 15, stepLen: 13 }));
  const moods = [
    { t: 0, mood: 'shock' },
    { t: s2.startSec, mood: 'glasses_glint' },
    { t: s3.startSec, mood: 'hype' },
    { t: s4.startSec, mood: 'thumbs_up' },
  ];
  const glitches = [{ t: s1Mid }, { t: s2.startSec }, { t: s3.startSec }, { t: s4.startSec }];
  const sfx = [
    { t: 0.1, name: 'whoosh' },
    { t: s2.startSec, name: 'ding' },
    { t: s3.startSec, name: 'success' },
    { t: s4.startSec, name: 'ding' },
  ];

  return {
    width: 1080,
    height: 1920,
    duration: tl.dur,
    slime: false,
    slimeProgress: true,
    amplitude: amp,
    hudTitle: 'ANVIL_LAB // $0 3D FACE SCULPT',
    media,
    subs,
    moods,
    glitches,
    sfx,
    fsPanels,
  };
};
