// EP.13 Lasso 16:9 Long-form Scene (2.1 CRT + Grounded Theater y=905 + Official-Avatar R.subOutro)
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
    { t: 0, d: 11.5, src: 'media_drop/screenshot_a.png', zoom: [1.01, 1.06] },
    { t: 11.5, d: E['02'] - 11.5, src: 'media_drop/lasso_live.png', zoom: [1.01, 1.07] },
    { t: T['03'], d: E['04'] - T['03'], src: 'media_drop/lasso_code.png', zoom: [1.00, 1.04] },
    { t: T['05'], d: E['06'] - T['05'], src: 'media_drop/lasso_live.png', zoom: [1.02, 1.07] },
    { t: T['07'], d: E['07'] - T['07'], src: 'media_drop/screenshot_a.png', zoom: [1.00, 1.04] },
    { t: T['08'], d: E['08'] - T['08'], src: 'media_drop/screenshot_b.png', zoom: [1.00, 1.04] },
    { t: T['09'], d: E['09'] - T['09'], src: 'media_drop/lasso_live.png', zoom: [1.01, 1.06] },
  ];

  const rawMoods = [
    { t: 0, d: 11.5, mood: 'facepalm' },
    { t: 11.5, d: E['01'] - 11.5, mood: 'hype' },
    { t: T['02'], d: E['02'] - T['02'], mood: 'glasses_glint' },
    { t: T['03'], d: E['03'] - T['03'], mood: 'think' },
    { t: T['04'], d: E['04'] - T['04'], mood: 'laugh' },
    { t: T['05'], d: 16, mood: 'facepalm' },
    { t: T['05'] + 16, d: E['05'] - (T['05'] + 16), mood: 'alert_red' },
    { t: T['06'], d: E['06'] - T['06'], mood: 'glasses_glint' },
    { t: T['07'], d: E['07'] - T['07'], mood: 'sip_coffee' },
    { t: T['08'], d: E['08'] - T['08'], mood: 'hype' },
    { t: T['09'], d: E['09'] - T['09'], mood: 'thumbs_up' },
  ];

  const subOutroStart = Number((E['09'] - 5.8).toFixed(3));
  const rawPanels = [
    { t: T['01'] + 11.5, d: E['01'] - T['01'] - 11.9, kind: 'heroCard', left: 64, top: 140, width: 1460 },
    { t: T['02'] + 0.6, d: E['02'] - T['02'] - 1.0, kind: 'heroCard', left: 64, top: 140, width: 1460 },
    { t: T['03'] + 0.5, d: E['03'] - T['03'] - 0.9, kind: 'precompute', left: 64, top: 130, width: 1480 },
    { t: T['04'] + 0.5, d: E['04'] - T['04'] - 0.9, kind: 'arch', left: 64, top: 130, width: 1480 },
    { t: T['05'] + 0.5, d: E['05'] - T['05'] - 0.9, kind: 'critique', left: 64, top: 145, width: 1480 },
    { t: T['06'] + 0.5, d: E['06'] - T['06'] - 0.9, kind: 'anvilAudit', left: 64, top: 120, width: 1460 },
    { t: T['07'] + 0.4, d: E['07'] - T['07'] - 0.7, kind: 'abGroupA', left: 64, top: 100, width: 1480 },
    { t: T['08'] + 0.4, d: E['08'] - T['08'] - 0.7, kind: 'abGroupB', left: 64, top: 100, width: 1480 },
    { t: T['09'] + 0.5, d: subOutroStart - T['09'] - 0.8, kind: 'takeaways', left: 64, top: 125, width: 1480 },
  ];

  const rawSubOutro = [
    { t: subOutroStart, d: 5.8, smashAt: 1.55 },
  ];

  const rawActors = [
    { t: T['01'] + 12.0, d: 12.0, action: 'inspect', fromX: 160, toX: 620, y: 905, size: 116, fps: 8 },
    { t: T['01'] + 13.0, d: 11.0, action: 'slime_hop', fromX: 70, toX: 520, y: 905, size: 84, fps: 8 },
    { t: T['03'] + 4.0, d: 16.0, action: 'idle_breathe', x: 1380, y: 905, size: 116, fps: 8 },
    { t: T['04'] + 6.0, d: 14.0, action: 'slime_hop', fromX: 180, toX: 520, y: 905, size: 84, fps: 8 },
    { t: T['07'] + 5.0, d: 12.0, action: 'facepalm', x: 1380, y: 905, size: 116, fps: 8 },
    { t: T['08'] + 4.0, d: 14.0, action: 'cheer', x: 1380, y: 905, size: 116, fps: 8 },
    { t: T['08'] + 4.5, d: 13.5, action: 'slime_celebrate', x: 1260, y: 905, size: 84, fps: 8 },
  ];

  const rawSfx = [
    { t: T['01'] + 11.5, name: 'whoosh' },
    { t: T['02'] + 0.6, name: 'pop' },
    { t: T['03'] + 0.5, name: 'ding' },
    { t: T['04'] + 0.5, name: 'ding' },
    { t: T['05'] + 0.5, name: 'buzz' },
    { t: T['06'] + 0.5, name: 'pop' },
    { t: T['07'] + 0.4, name: 'buzz' },
    { t: T['08'] + 0.4, name: 'success' },
    { t: T['09'] + 0.5, name: 'whoosh' },
    { t: subOutroStart + 1.55, name: 'success' },
  ];

  return {
    fps: 30,
    duration: Number((P.to - P.from).toFixed(3)),
    tag: 'ANVIL_LAB',
    ep: 'EP.13',
    amplitude: amp,
    progressOffset: P.from,
    progressTotal: tl.longEndSec,
    media: clip(rawMedia),
    moods: clip(rawMoods),
    ep12Panels: clip(rawPanels),
    subOutro: clip(rawSubOutro),
    actors: clip(rawActors),
    subs,
    sfx: clip(rawSfx),
  };
}
window.buildScene = buildScene;
