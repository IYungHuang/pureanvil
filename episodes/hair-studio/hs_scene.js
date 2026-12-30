/* PureAnvil Hair & Beard Studio — 16:9 Director-Approved Dynamic Scene Builder */
window.buildScene = function (tl, amp) {
  const part = window.PART;
  const S = Object.fromEntries(part.segments.map((s) => [s.id, s]));
  const media = [];
  const hsPanels = [];
  const moods = [];
  const glitches = [];
  const sfx = [];
  const actors = [];

  const subs = part.segments.flatMap((s) => window.alignedSubs(s, { maxLen: 22, stepLen: 20 }));

  // Helper: loop a dynamic seq cleanly across [tStart, tEnd] without ever exceeding (seqCount-1)/seqFps
  function pushSeqLoop(tStart, tEnd, seqPath, seqCount, seqFps, zoomObj, seqStart = 1) {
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
        zoom: zoomObj || { from: 1.40, to: 1.46, at: 0, dur: Number(d.toFixed(3)), focus: [38, 48] },
      });
      cur += d;
    }
  }

  if (part.name === 'part_01') {
    // === COLD OPEN (seg_01_hook): 4-combo live dynamic cuts + $300 vs $0 + 6.2 roast stamp ===
    const s1 = S['seg_01_hook'];
    const t0 = 0;
    // 0-5s: Star extract wipe (male)
    pushSeqLoop(t0, 5.0, 'broll/seq_star_extract/frame_%04d.jpg', 75, 15, { from: 1.42, to: 1.48, at: 0, dur: 5.0, focus: [38, 48] });
    // 5-10s: Beard grow live
    pushSeqLoop(5.0, 10.0, 'broll/seq_beard_grow/frame_%04d.jpg', 75, 15, { from: 1.44, to: 1.50, at: 0, dur: 5.0, focus: [38, 52] });
    // 10-15s: Dye wipe live
    pushSeqLoop(10.0, 15.0, 'broll/seq_dye_wipe/frame_%04d.jpg', 75, 15, { from: 1.42, to: 1.48, at: 0, dur: 5.0, focus: [38, 48] });
    // 15-21s: Hair parade live (female & male)
    pushSeqLoop(15.0, 21.0, 'broll/seq_hair_parade/frame_%04d.jpg', 96, 15, { from: 1.40, to: 1.46, at: 0, dur: 6.0, focus: [38, 48] });
    // 21-end: Star extract + $300 vs $0 + 6.2 roast tease
    pushSeqLoop(21.0, part.dur, 'broll/seq_star_extract/frame_%04d.jpg', 75, 15, { from: 1.38, to: 1.44, at: 0, dur: 5.0, focus: [38, 48] });

    hsPanels.push({
      t: 0.2, d: part.dur - 0.3, kind: 'hookBanner',
      pipImg: './media/star_male_ref.jpg', pipStart: 2.0, pipEnd: 9.0,
      vsAt: 18.0, roastAt: 31.0,
    });
    moods.push(
      { t: 0, mood: 'hype' },
      { t: 18.0, mood: 'sus' },
      { t: 31.0, mood: 'shock' }
    );
    glitches.push({ t: 5.0 }, { t: 10.0 }, { t: 15.0 }, { t: 21.0 });
    sfx.push({ t: 0.2, name: 'whoosh' }, { t: 18.0, name: 'ding' }, { t: 31.0, name: 'buzz' });
    actors.push({ t: 1.0, d: 6.0, action: 'inspect', fromX: 120, toX: 280, y: 905, size: 88 });
  } else {
    // === PART 02 (Main Gates 1-3 + Stylist Roast + Audit + Checklist + 9s Endscreen) ===
    const s2 = S['seg_02_gate1_3d_fail'];
    const s3 = S['seg_03_gate1_dye'];
    const s4 = S['seg_04_gate2_beard'];
    const s5 = S['seg_05_gate2_hair_hell'];
    const s6 = S['seg_06_gate3_star'];
    const s7 = S['seg_07_stylist_roast'];
    const s8 = S['seg_08_honest_audit'];
    const s9 = S['seg_09_takeaways'];
    const s10 = S['seg_10_outro'];

    // seg_02: 3D plastic hair fail + 2.2x magnifier + OUT stamp
    media.push({
      t: 0, d: s3.startSec, src: 'media/cc0_3d_hair_test.jpg',
      zoom: { from: 1.0, to: 1.0, at: 0, dur: s3.startSec, focus: [50, 50] },
    });
    hsPanels.push({ t: s2.startSec, d: s2.durationSec, kind: 'mag3dFail' });
    moods.push({ t: s2.startSec, mood: 'facepalm' });
    sfx.push({ t: s2.startSec + 11.0, name: 'buzz' });
    actors.push({ t: s2.startSec + 8.0, d: 5.0, action: 'panic', fromX: 1400, toX: 220, y: 905, size: 88 });

    // seg_03: Real-time 763KB dye wipe live seq
    glitches.push({ t: s3.startSec });
    pushSeqLoop(s3.startSec, s4.startSec, 'broll/seq_dye_wipe/frame_%04d.jpg', 75, 15, { from: 1.42, to: 1.48, at: 0, dur: 4.9, focus: [38, 48] });
    hsPanels.push({ t: s3.startSec, d: s3.durationSec, kind: 'dyeCue', levelsAt: 16.0 });
    moods.push({ t: s3.startSec, mood: 'glasses_glint' }, { t: s3.startSec + 16.0, mood: 'hype' });
    sfx.push({ t: s3.startSec + 0.2, name: 'success' }, { t: s3.startSec + 16.0, name: 'ding' });

    // seg_04: Beard — 8s SVG 5-zone 3-layer diagram -> live seq_beard_grow!
    glitches.push({ t: s4.startSec });
    const beardLiveStart = s4.startSec + 9.5;
    media.push({
      t: s4.startSec, d: beardLiveStart - s4.startSec, src: 'media/qa_v2_male_hair_beard.png',
      zoom: { from: 1.35, to: 1.42, at: 0, dur: beardLiveStart - s4.startSec, focus: [38, 52] },
    });
    hsPanels.push({ t: s4.startSec + 1.2, d: 8.2, kind: 'beardSvg' });
    pushSeqLoop(beardLiveStart, s5.startSec, 'broll/seq_beard_grow/frame_%04d.jpg', 75, 15, { from: 1.46, to: 1.52, at: 0, dur: 4.9, focus: [38, 52] });
    moods.push({ t: s4.startSec, mood: 'think' }, { t: beardLiveStart, mood: 'hype' });
    sfx.push({ t: beardLiveStart, name: 'pop' });

    // seg_05: 17-version hair fit hell — v12 vs v16 side-by-side + live 12-style parade!
    glitches.push({ t: s5.startSec });
    const paradeStart = s5.startSec + 22.0;
    pushSeqLoop(s5.startSec, s6.startSec, 'broll/seq_hair_parade/frame_%04d.jpg', 96, 15, { from: 1.40, to: 1.46, at: 0, dur: 6.3, focus: [38, 48] });
    hsPanels.push({ t: s5.startSec + 2.0, d: 19.5, kind: 'gapCompare' });
    moods.push({ t: s5.startSec, mood: 'facepalm' }, { t: paradeStart, mood: 'hype' });
    sfx.push({ t: s5.startSec + 2.0, name: 'buzz' }, { t: paradeStart, name: 'success' });
    actors.push({ t: paradeStart + 2.0, d: 5.5, action: 'cheer', fromX: 160, toX: 160, y: 905, size: 88 });

    // seg_06: Celebrity 1-click hair extraction — strictly synced: male half (frames 1..40) -> female half (frames 43..75)
    glitches.push({ t: s6.startSec });
    const s6FemaleAt = s6.startSec + 20.0;
    pushSeqLoop(s6.startSec, s6FemaleAt, 'broll/seq_star_extract/frame_%04d.jpg', 40, 15, { from: 1.40, to: 1.46, at: 0, dur: 2.55, focus: [38, 48] }, 1);
    pushSeqLoop(s6FemaleAt, s7.startSec, 'broll/seq_star_extract/frame_%04d.jpg', 33, 15, { from: 1.40, to: 1.46, at: 0, dur: 2.05, focus: [38, 48] }, 43);
    hsPanels.push({ t: s6.startSec + 0.5, d: s6.durationSec - 0.6, kind: 'starPip', femaleAt: 19.5 });
    moods.push({ t: s6.startSec, mood: 'hype' });
    sfx.push({ t: s6.startSec + 0.3, name: 'ding' }, { t: s6.startSec + 20.0, name: 'pop' });

    // seg_07: 12-yr East District Hair Stylist Roast (6.2 -> 7.6) + live Salon Card seq
    glitches.push({ t: s7.startSec });
    pushSeqLoop(s7.startSec, s8.startSec, 'broll/seq_salon_card/frame_%04d.jpg', 45, 15, { from: 1.18, to: 1.24, at: 0, dur: 2.9, focus: [50, 50] });
    hsPanels.push({ t: s7.startSec + 0.5, d: s7.durationSec - 0.6, kind: 'stylistRoast', upgradeAt: 29.0 });
    moods.push({ t: s7.startSec, mood: 'shock' }, { t: s7.startSec + 29.0, mood: 'thumbs_up' });
    sfx.push({ t: s7.startSec + 4.0, name: 'buzz' }, { t: s7.startSec + 29.0, name: 'success' });

    // seg_08: Honest Anvil 3-Metric Audit
    glitches.push({ t: s8.startSec });
    pushSeqLoop(s8.startSec, s9.startSec, 'broll/seq_hair_parade/frame_%04d.jpg', 96, 15, { from: 1.25, to: 1.32, at: 0, dur: 6.3, focus: [38, 48] });
    hsPanels.push({ t: s8.startSec + 0.4, d: s8.durationSec - 0.6, kind: 'anvilAudit' });
    moods.push({ t: s8.startSec, mood: 'glasses_glint' });
    sfx.push({ t: s8.startSec + 0.3, name: 'ding' });

    // seg_09 + seg_10 + 3.5s hold + 9s Endscreen over dynamic anvil sparks loop
    glitches.push({ t: s9.startSec });
    pushSeqLoop(s9.startSec, part.dur, 'broll/vid_anvil_outro/f_%04d.jpg', 150, 15, { from: 1.02, to: 1.08, at: 0, dur: 9.8, focus: [50, 50] });
    hsPanels.push({ t: s9.startSec + 0.3, d: (part.endscreenStart - s9.startSec) - 0.4, kind: 'checklist' });
    moods.push({ t: s9.startSec, mood: 'thumbs_up' }, { t: s10.startSec, mood: 'laugh' });
    sfx.push({ t: s9.startSec + 0.3, name: 'success' });
  }

  return {
    width: 1920,
    height: 1080,
    duration: part.dur,
    slime: false,
    slimeProgress: true,
    progressOffset: part.globalStart,
    progressTotal: tl.fullVideoDur,
    recOffset: part.globalStart,
    amplitude: amp,
    hudTitle: 'ANVIL_LAB // GIFT #05 HAIR & BEARD',
    media,
    subs,
    moods,
    glitches,
    sfx,
    actors,
    hsPanels,
    subOutro: part.endscreenDur > 0 ? {
      t: part.endscreenStart,
      d: part.endscreenDur,
      endscreen: true,
      title: '免費髮型與鬍型模擬器｜網址在說明欄',
    } : null,
  };
};
