// EP.11 AETHER 16:9 Long-form Scene
// 2.1 CRT + Grounded Stage Theater (y: 905 right above subtitles!) + Official-Avatar R.subOutro
function buildScene(tl, amp) {
  const P = window.PART || { from: 0, to: tl.longEndSec };
  const S = (k) => tl.segments.find((s) => s.id.startsWith(k));
  const T = {}, E = {};
  for (const k of ['01', '02', '03', '04', '05', '06', '07', '08', '09']) {
    const s = S(k + '_');
    T[k] = s.startSec;
    E[k] = s.sceneEndSec;
  }

  const subs = [];
  for (const s of tl.segments) {
    if (s.id.startsWith('10_') || s.id.startsWith('11_') || s.id.startsWith('12_')) continue;
    const aligned = window.alignedSubs(s);
    for (const row of aligned) {
      if (row.t >= P.from - 0.05 && row.t < P.to) {
        subs.push({ ...row, t: Number((row.t - P.from).toFixed(3)) });
      }
    }
  }

  const clip = (arr) => arr
    .filter((x) => x.t + (x.d || 0.01) > P.from && x.t < P.to)
    .map((x) => ({
      ...x,
      t: Number(Math.max(0, x.t - P.from).toFixed(3)),
      d: x.d != null ? Number((Math.min(P.to, x.t + x.d) - Math.max(P.from, x.t)).toFixed(3)) : undefined,
    }));

  const rawMedia = [
    { t: 0, d: E['01'], src: 'media_drop/aether_home.png', zoom: [1.01, 1.07] },
    { t: T['02'], d: E['04'] - T['02'], src: 'media_drop/aether_dashboard.png', zoom: [1.00, 1.05] },
    { t: T['05'], d: E['06'] - T['05'], src: 'media_drop/aether_home.png', zoom: [1.02, 1.06] },
    { t: T['07'], d: E['07'] - T['07'], src: 'ab/screenshot_a.png', zoom: [1.00, 1.04] },
    { t: T['08'], d: E['08'] - T['08'], src: 'ab/screenshot_b.png', zoom: [1.00, 1.04] },
    { t: T['09'], d: E['09'] - T['09'], src: 'media_drop/aether_dashboard.png', zoom: [1.01, 1.06] },
  ];

  const rawMoods = [
    { t: 0, d: E['01'], mood: 'hype' },
    { t: T['02'], d: E['02'] - T['02'], mood: 'glasses_glint' },
    { t: T['03'], d: E['03'] - T['03'], mood: 'think' },
    { t: T['04'], d: E['04'] - T['04'], mood: 'laugh' },
    { t: T['05'], d: 12, mood: 'facepalm' },
    { t: T['05'] + 12, d: E['05'] - (T['05'] + 12), mood: 'alert_red' },
    { t: T['06'], d: E['06'] - T['06'], mood: 'glasses_glint' },
    { t: T['07'], d: E['07'] - T['07'], mood: 'sip_coffee' },
    { t: T['08'], d: E['08'] - T['08'], mood: 'hype' },
    { t: T['09'], d: E['09'] - T['09'], mood: 'thumbs_up' },
  ];

  const subOutroStart = Number((E['09'] - 5.8).toFixed(3));
  const rawPanels = [
    { t: T['01'] + 3.2, d: E['01'] - T['01'] - 3.6, kind: 'heroCard', left: 64, top: 140, width: 1460 },
    { t: T['02'] + 0.8, d: E['02'] - T['02'] - 1.2, kind: 'heroCard', left: 64, top: 140, width: 1460 },
    { t: T['03'] + 0.5, d: E['03'] - T['03'] - 1.0, kind: 'governance', left: 64, top: 140, width: 1480 },
    { t: T['04'] + 0.5, d: E['04'] - T['04'] - 1.0, kind: 'routing', left: 64, top: 140, width: 1480 },
    { t: T['05'] + 0.5, d: E['05'] - T['05'] - 1.0, kind: 'critique', left: 64, top: 140, width: 1480 },
    { t: T['06'] + 0.5, d: E['06'] - T['06'] - 1.0, kind: 'anvilAudit', left: 64, top: 120, width: 1460 },
    { t: T['07'] + 0.5, d: E['07'] - T['07'] - 0.8, kind: 'abGroupA', left: 64, top: 105, width: 1480 },
    { t: T['08'] + 0.5, d: E['08'] - T['08'] - 0.8, kind: 'abGroupB', left: 64, top: 105, width: 1480 },
    { t: T['09'] + 0.5, d: subOutroStart - T['09'] - 0.8, kind: 'takeaways', left: 64, top: 110, width: 1480 },
  ];

  const rawSubOutro = [
    { t: subOutroStart, d: 5.8, smashAt: 1.55 },
  ];

  // Grounded 6-Scene 8-bit Stage Theater — standing cleanly at y=905 right above subtitles!
  const rawActors = [
    // Act 1: Cold Open — blacksmith inspects along subtitle floor + orange slime hops behind
    { t: T['01'] + 7.5, d: 10.0, action: 'inspect', fromX: 160, toX: 620, y: 905, size: 116, fps: 8 },
    { t: T['01'] + 8.5, d: 9.0, action: 'slime_hop', fromX: 70, toX: 520, y: 905, size: 84, fps: 8 },
    // Act 2: Governance & Routing — grounded idle_breathe + green slime guarding
    { t: T['03'] + 4.0, d: 14.0, action: 'idle_breathe', x: 1380, y: 905, size: 112, fps: 6 },
    { t: T['04'] + 3.0, d: 14.0, action: 'slime_green_idle', x: 1460, y: 905, size: 84, fps: 6 },
    // Act 3: Reality Check — panic running across subtitle floor chased by red dash slime!
    { t: T['05'] + 4.0, d: 9.0, action: 'panic', fromX: 1460, toX: 160, y: 905, size: 118, flipX: true, fps: 10 },
    { t: T['05'] + 4.8, d: 8.2, action: 'slime_dash', fromX: 1560, toX: 280, y: 905, size: 88, flipX: true, fps: 10 },
    // Act 4: Anvil 3-Metric Traffic-Light Audit (🟡 / 🟢 / 🟢 aligned to exact rows!)
    { t: T['06'] + 3.0, d: E['06'] - T['06'] - 3.6, action: 'slime_yellow_idle', x: 1538, y: 274, size: 82, fps: 6 },
    { t: T['06'] + 13.5, d: E['06'] - T['06'] - 14.1, action: 'slime_green_idle', x: 1538, y: 400, size: 82, fps: 6 },
    { t: T['06'] + 23.5, d: E['06'] - T['06'] - 24.1, action: 'slime_green_idle', x: 1538, y: 526, size: 82, fps: 6 },
    // Act 5: A/B Test — Group A sit_coffee perched on card corner; Group B grounded cheer + celebrate!
    { t: T['07'] + 2.0, d: E['07'] - T['07'] - 2.5, action: 'sit_coffee', x: 110, y: 120, size: 104, fps: 6 },
    { t: T['07'] + 3.0, d: E['07'] - T['07'] - 3.5, action: 'slime_red_idle', x: 1450, y: 905, size: 84, fps: 6 },
    { t: T['08'] + 2.5, d: E['08'] - T['08'] - 3.0, action: 'cheer', x: 1360, y: 905, size: 116, fps: 8 },
    { t: T['08'] + 3.0, d: E['08'] - T['08'] - 3.5, action: 'slime_celebrate', x: 1460, y: 905, size: 86, fps: 8 },
    // Act 6: Takeaways (before subOutro) — grounded peaceful nap with green slime
    { t: T['09'] + 4.0, d: Math.max(2, subOutroStart - T['09'] - 5.0), action: 'nap', x: 1310, y: 905, size: 112, fps: 5 },
    { t: T['09'] + 4.0, d: Math.max(2, subOutroStart - T['09'] - 5.0), action: 'slime_green_nap', x: 1425, y: 905, size: 80, fps: 5 },
  ];

  const rawSfx = [
    { t: T['01'] + 3.2, name: 'whoosh' },
    { t: T['03'] + 0.5, name: 'pop' },
    { t: T['04'] + 0.5, name: 'pop' },
    { t: T['05'] + 0.5, name: 'buzz' },
    { t: T['06'] + 3.0, name: 'ding' },
    { t: T['06'] + 13.5, name: 'success' },
    { t: T['06'] + 23.5, name: 'success' },
    { t: T['07'] + 0.5, name: 'buzz' },
    { t: T['08'] + 0.5, name: 'success' },
    { t: T['09'] + 0.5, name: 'ding' },
    { t: subOutroStart, name: 'whoosh' },
    { t: subOutroStart + 1.55, name: 'ding' },
    { t: subOutroStart + 1.65, name: 'success' },
  ];

  return {
    fps: 30,
    duration: Number((P.to - P.from).toFixed(3)),
    tag: 'ANVIL_LAB',
    ep: 'EP.11',
    amplitude: amp,
    progressOffset: P.from,
    progressTotal: tl.longEndSec,
    media: clip(rawMedia),
    moods: clip(rawMoods),
    ep11Panels: clip(rawPanels),
    subOutro: clip(rawSubOutro),
    actors: clip(rawActors),
    subs,
    sfx: clip(rawSfx),
  };
}
window.buildScene = buildScene;
