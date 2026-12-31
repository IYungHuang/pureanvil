/* PureAnvil Hair & Beard Studio — 9:16 60s Shorts Scene (100% Live Dynamic B-Roll) */
window.buildShortsScene = function (tl, amp) {
  const S = Object.fromEntries(tl.segments.map((s) => [s.id, s]));
  const s1 = S['s01_hook'];
  const s2 = S['s02_dye_beard'];
  const s3 = S['s03_star_extract'];
  const s4 = S['s04_card_loop'];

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

  // s01 (0..12.8s): Live star extract split wipe (male, centered on face in 16:9 app stage)
  pushSeqLoop(0, s2.startSec, 'broll/seq_star_extract/frame_%04d.jpg', 40, 15, { seqStart: 1, pos: '26% 50%' });
  // s02 (12.8..30.1s): First half dye wipe -> second half beard grow live!
  const s2Mid = s2.startSec + s2.durationSec * 0.48;
  pushSeqLoop(s2.startSec, s2Mid, 'broll/seq_dye_wipe/frame_%04d.jpg', 75, 15, { seqStart: 1, pos: '26% 50%' });
  pushSeqLoop(s2Mid, s3.startSec, 'broll/seq_beard_grow/frame_%04d.jpg', 75, 15, { seqStart: 1, pos: '26% 52%' });
  // s03 (30.1..46.2s): Celebrity star extraction strictly synced (male -> female)
  const s3Mid = s3.startSec + s3.durationSec * 0.52;
  pushSeqLoop(s3.startSec, s3Mid, 'broll/seq_star_extract/frame_%04d.jpg', 40, 15, { seqStart: 1, pos: '26% 50%' });
  pushSeqLoop(s3Mid, s4.startSec, 'broll/seq_star_extract/frame_%04d.jpg', 33, 15, { seqStart: 43, pos: '26% 50%' });
  // s04 (46.2..end): Live Salon Card modal fully visible (contain + gentle zoom)
  pushSeqLoop(s4.startSec, tl.dur, 'broll/seq_salon_card/frame_%04d.jpg', 45, 15, {
    seqStart: 1, fit: 'contain', pos: '50% 44%', zoomFrom: 1.0, zoomTo: 1.03, focus: [50, 44],
  });

  const hsPanels = [
    { t: 0.1, d: s2.startSec - 0.2, kind: 'shortsBanner', text: '剪髮說修一點點變戴帽子？$0 免費先試戴！', border: '#ef4444', bg: 'rgba(69,10,10,0.92)' },
    { t: s2.startSec, d: s2Mid - s2.startSec, kind: 'shortsBanner', text: '763 KB 本機染髮・高光不沾臉！', border: '#f2b544' },
    { t: s2Mid, d: s3.startSec - s2Mid, kind: 'shortsBanner', text: '8 款高密度毛流鬍型・即時拉灰白！', border: '#38bdf8' },
    { t: s3.startSec, d: s3Mid - s3.startSec, kind: 'shortsBanner', pipImg: './media/star_male_ref.jpg', text: '傳男星照 → 1 秒本機摳戴！', border: '#22c55e' },
    { t: s3Mid, d: s4.startSec - s3Mid, kind: 'shortsBanner', pipImg: './media/star_female_ref.jpg', text: '女生大波浪也能 1 秒摳戴！', border: '#22c55e' },
    { t: s4.startSec, d: tl.dur - s4.startSec, kind: 'shortsBanner', text: '12 年美髮師監修溝通卡・免費送你', border: '#f2b544', ctaBottom: true },
  ];

  const subs = tl.segments.flatMap((s) => window.alignedSubs(s, { maxLen: 15, stepLen: 13 }));
  const moods = [
    { t: 0, mood: 'shock' },
    { t: s2.startSec, mood: 'glasses_glint' },
    { t: s3.startSec, mood: 'hype' },
    { t: s4.startSec, mood: 'thumbs_up' },
  ];
  const glitches = [{ t: s2.startSec }, { t: s2Mid }, { t: s3.startSec }, { t: s4.startSec }];
  const sfx = [
    { t: 0.1, name: 'whoosh' },
    { t: s2.startSec, name: 'ding' },
    { t: s2Mid, name: 'pop' },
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
    hudTitle: 'ANVIL_LAB // $0 HAIR STUDIO',
    media,
    subs,
    moods,
    glitches,
    sfx,
    hsPanels,
  };
};
