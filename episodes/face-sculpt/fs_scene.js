/* PureAnvil Face Sculpt v19 — 16:9 Long Video Scene (100% Live 15fps Interactive B-Roll + Causal Sync) */
window.buildScene = function (tl, amp) {
  const part = window.PART;
  const isPart1 = part.name === 'part_01';
  const S = Object.fromEntries(part.segments.map((s) => [s.id, s]));
  const gOff = part.globalStart || 0;

  const media = [];
  function pushSeqLoop(tStart, tEnd, seqPath, seqCount, seqFps, opts = {}) {
    const { seqStart = 1, zoomFrom = 1.02, zoomTo = 1.06, focus = [38, 48] } = opts;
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
        zoom: { from: zoomFrom, to: zoomTo, at: 0, dur: Number(d.toFixed(3)), focus },
      });
      cur += d;
    }
  }

  const fsPanels = [];
  const moods = [];
  const glitches = [];
  const sfx = [];

  if (isPart1) {
    // Seg 01 Cold Open (32.2s): 4-shot live dynamic hook!
    const s1 = S['seg_01_hook'];
    const t0 = 0;
    const t1 = s1.startSec + 8.5;
    const t2 = s1.startSec + 17.5;
    const t3 = s1.startSec + 24.5;
    const tEnd = part.dur;

    pushSeqLoop(t0, t1, 'broll/seq_02_optical_wipe/frame_%04d.jpg', 60, 15, { seqStart: 46, zoomFrom: 1.32, zoomTo: 1.38, focus: [34, 46] });
    pushSeqLoop(t1, t2, 'broll/seq_04_3d_rotate_eline/frame_%04d.jpg', 105, 15, { seqStart: 1, zoomFrom: 1.15, zoomTo: 1.22, focus: [36, 48] });
    pushSeqLoop(t2, t3, 'broll/seq_05_3d_clay_heatmap/frame_%04d.jpg', 75, 15, { seqStart: 1, zoomFrom: 1.18, zoomTo: 1.24, focus: [36, 48] });
    pushSeqLoop(t3, tEnd, 'broll/seq_07_consult_card_and_collage/frame_%04d.jpg', 42, 15, { seqStart: 1, zoomFrom: 1.0, zoomTo: 1.03, focus: [50, 48] });

    fsPanels.push(
      { t: 0.2, d: 8.2, kind: 'dualHookTag' },
      { t: t1, d: 8.5, kind: 'cornerPill', pos: 'tl', tone: 'cyan', text: '🔄 3D 頭模・轉 90° 看側臉線條' },
      { t: t2, d: 6.5, kind: 'cornerPill', pos: 'tl', tone: 'gold', text: '🔥 石膏＋熱力圖・直看立體變化' },
      { t: t3, d: tEnd - t3 - 0.3, kind: 'cornerPill', pos: 'tr', tone: 'green', text: '🩺 醫美護理師 AI 狠審至 v19' },
    );
    moods.push(
      { t: 0, mood: 'shock' },
      { t: t1, mood: 'hype' },
      { t: t2, mood: 'glasses_glint' },
      { t: t3, mood: 'thumbs_up' },
    );
    glitches.push({ t: t1 }, { t: t2 }, { t: t3 });
    sfx.push({ t: 0.15, name: 'whoosh' }, { t: t1, name: 'ding' }, { t: t2, name: 'pop' }, { t: t3, name: 'success' });
  } else {
    // Part 2: Seg 02..09 + 9s clean End Screen!
    const s2 = S['seg_02_gate1_proportion'];
    const s3 = S['seg_03_gate2a_pores'];
    const s4 = S['seg_04_gate2b_nose'];
    const s5 = S['seg_05_gate3_3d'];
    const s6 = S['seg_06_nurse_v19'];
    const s7 = S['seg_07_honest_audit'];
    const s8 = S['seg_08_takeaways'];
    const s9 = S['seg_09_outro'];

    // Seg 02: Gate 1 Proportion (45.7s) + 3s 3D heatmap teaser at tail
    const s2Teaser = s2.endSec - 3.5;
    pushSeqLoop(0, s2Teaser, 'broll/seq_01_proportion/frame_%04d.jpg', 90, 15, { seqStart: 1, zoomFrom: 1.0, zoomTo: 1.04, focus: [52, 48] });
    pushSeqLoop(s2Teaser, s3.startSec, 'broll/seq_05_3d_clay_heatmap/frame_%04d.jpg', 35, 15, { seqStart: 40, zoomFrom: 1.25, zoomTo: 1.32, focus: [36, 48] });
    fsPanels.push(
      { t: s2.startSec, d: 14, kind: 'cornerPill', pos: 'tl', tone: 'gold', text: '第一關｜0% 原圖起手・絕不亂套美顏濾鏡' },
      { t: s2.startSec + 14.5, d: s2Teaser - (s2.startSec + 14.5) - 0.3, kind: 'cornerPill', pos: 'tl', tone: 'green', text: '📊 本機量三庭五眼・均衡部位堅決不動' },
      { t: s2Teaser, d: 3.3, kind: 'cornerPill', pos: 'tr', tone: 'cyan', text: '👀 預告：稍後直轉 3D 熱力圖！' },
    );

    // Seg 03: Gate 2A Pores preserved (29.8s) — result-first wipe + 2.5x magnifier + 3s SVG dual-layer!
    const s3Mid = s3.startSec + 13.5;
    pushSeqLoop(s3.startSec, s3Mid, 'broll/seq_02_optical_wipe/frame_%04d.jpg', 60, 15, { seqStart: 46, zoomFrom: 1.32, zoomTo: 1.38, focus: [34, 46] });
    pushSeqLoop(s3Mid, s4.startSec, 'broll/seq_02_optical_wipe/frame_%04d.jpg', 105, 15, { seqStart: 1, zoomFrom: 1.12, zoomTo: 1.18, focus: [34, 46] });
    fsPanels.push(
      { t: s3.startSec + 1.5, d: 11.5, kind: 'poreMagnifier', src: './media/hero_2d_sculpt.jpg', x: 1080, y: 120, r: 165, imgX: -200, imgY: -310, imgW: 900, caption: '陰影淡了，毛孔一根沒糊！' },
      { t: s3Mid + 0.5, d: s4.startSec - s3Mid - 1.0, kind: 'dualLayerSvg' },
    );

    // Seg 04: Gate 2B Nose bone convergence + bipolar sliders + guides + 3D clay inset (46.4s)
    const s4Clay = s4.startSec + 12.0;
    const s4Guides = s4.startSec + 22.0;
    pushSeqLoop(s4.startSec, s4Guides, 'broll/seq_03_nose_and_contour_guides/frame_%04d.jpg', 46, 15, { seqStart: 1, zoomFrom: 1.16, zoomTo: 1.24, focus: [36, 48] });
    pushSeqLoop(s4Guides, s5.startSec, 'broll/seq_03_nose_and_contour_guides/frame_%04d.jpg', 30, 15, { seqStart: 46, zoomFrom: 1.05, zoomTo: 1.12, focus: [44, 48] });
    fsPanels.push(
      { t: s4.startSec + 1.0, d: 10.5, kind: 'nosePaintFail' },
      { t: s4Clay, d: 9.5, kind: 'clayNoseInset' },
      { t: s4Guides, d: s5.startSec - s4Guides - 0.5, kind: 'cornerPill', pos: 'tl', tone: 'cyan', text: '📐 雙向滑桿＋虛實比例線對照' },
    );

    // Seg 05: Gate 3 Local 3D Head 0->45->90 E-Line + Clay + Heatmap (40.6s)
    const s5Mid = s5.startSec + 20.0;
    pushSeqLoop(s5.startSec, s5Mid, 'broll/seq_04_3d_rotate_eline/frame_%04d.jpg', 105, 15, { seqStart: 1, zoomFrom: 1.04, zoomTo: 1.10, focus: [40, 48] });
    pushSeqLoop(s5Mid, s6.startSec, 'broll/seq_05_3d_clay_heatmap/frame_%04d.jpg', 75, 15, { seqStart: 1, zoomFrom: 1.06, zoomTo: 1.12, focus: [40, 48] });
    fsPanels.push(
      { t: s5.startSec + 0.5, d: 19.0, kind: 'cornerPill', pos: 'tl', tone: 'cyan', text: '第三關｜本機 3D 頭模・轉 90° 看側臉 E-Line' },
      { t: s5Mid, d: s6.startSec - s5Mid - 0.5, kind: 'cornerPill', pos: 'tl', tone: 'gold', text: '🗿 膚質 → 石膏 → 熱力圖即時檢視' },
    );

    // Seg 06: Nurse v19 Red-Team Audit (53.2s): Guardrail toast -> Consult card & 4-grid collage
    const s6Mid = s6.startSec + 26.0;
    pushSeqLoop(s6.startSec, s6Mid, 'broll/seq_06_guardrail_and_mobile/frame_%04d.jpg', 75, 15, { seqStart: 1, zoomFrom: 1.0, zoomTo: 1.04, focus: [50, 48] });
    pushSeqLoop(s6Mid, s7.startSec, 'broll/seq_07_consult_card_and_collage/frame_%04d.jpg', 75, 15, { seqStart: 1, zoomFrom: 1.0, zoomTo: 1.03, focus: [50, 48] });
    fsPanels.push({
      t: s6.startSec + 1.0,
      d: s7.startSec - s6.startSec - 1.5,
      kind: 'nurseCard',
      cues: [s6.startSec + 9.0, s6.startSec + 24.0, s6.startSec + 40.0],
    });

    // Seg 07: Anvil 3-Metric Honest Audit (43.7s) over subtle moving 3D background
    pushSeqLoop(s7.startSec, s8.startSec, 'broll/seq_04_3d_rotate_eline/frame_%04d.jpg', 105, 15, { seqStart: 1, zoomFrom: 1.0, zoomTo: 1.04, focus: [50, 50] });
    fsPanels.push({
      t: s7.startSec + 0.5,
      d: s8.startSec - s7.startSec - 0.8,
      kind: 'anvilAudit',
      cues: [s7.startSec + 4.0, s7.startSec + 10.0, s7.startSec + 18.0],
    });

    // Seg 08: Screenshot Takeaways Cheat Sheet (38.9s) over subtle moving toolbox background
    pushSeqLoop(s8.startSec, s9.startSec, 'broll/seq_01_proportion/frame_%04d.jpg', 90, 15, { seqStart: 1, zoomFrom: 1.0, zoomTo: 1.03, focus: [50, 50] });
    fsPanels.push({
      t: s8.startSec + 0.5,
      d: s9.startSec - s8.startSec - 0.8,
      kind: 'takeawayTable',
      cues: [s8.startSec + 5.0, s8.startSec + 19.0, s8.startSec + 28.0],
    });

    // Seg 09: Outro — Live 3-in-1 Toolbox Hub -> Clean 9s Anvil End Screen!
    pushSeqLoop(s9.startSec, part.endscreenStart, 'broll/seq_08_toolbox_hub/frame_%04d.jpg', 60, 15, { seqStart: 1, zoomFrom: 1.0, zoomTo: 1.04, focus: [50, 46] });
    fsPanels.push({
      t: s9.startSec + 0.2,
      d: part.endscreenStart - s9.startSec - 0.4,
      kind: 'cornerPill', pos: 'tl', tone: 'green', text: '🎁 免費連結在說明欄與置頂留言・留言敲碗許願！',
    });

    // Clean 9s Anvil Forge End Screen (3-slot safe zone)
    pushSeqLoop(part.endscreenStart, part.dur, 'broll/vid_anvil_outro/f_%04d.jpg', 150, 30, { seqStart: 1, zoomFrom: 1.0, zoomTo: 1.02, focus: [50, 50] });

    moods.push(
      { t: 0, mood: 'think' },
      { t: s3.startSec, mood: 'hype' },
      { t: s4.startSec, mood: 'sus' },
      { t: s4Clay, mood: 'glasses_glint' },
      { t: s5.startSec, mood: 'hype' },
      { t: s6.startSec, mood: 'shock' },
      { t: s6Mid, mood: 'thumbs_up' },
      { t: s7.startSec, mood: 'think' },
      { t: s8.startSec, mood: 'glasses_glint' },
      { t: s9.startSec, mood: 'thumbs_up' },
    );
    glitches.push({ t: s3.startSec }, { t: s4.startSec }, { t: s5.startSec }, { t: s6.startSec }, { t: s7.startSec }, { t: s8.startSec }, { t: s9.startSec });
    sfx.push(
      { t: s2.startSec, name: 'ding' },
      { t: s3.startSec, name: 'success' },
      { t: s4.startSec, name: 'buzz' },
      { t: s5.startSec, name: 'whoosh' },
      { t: s6.startSec, name: 'ding' },
      { t: s7.startSec, name: 'pop' },
      { t: s8.startSec, name: 'success' },
      { t: s9.startSec, name: 'ding' },
    );
  }

  const subs = part.segments.flatMap((s) => window.alignedSubs(s, { maxLen: 22, stepLen: 19 }));

  return {
    width: 1920,
    height: 1080,
    duration: part.dur,
    timeOffset: gOff,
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
