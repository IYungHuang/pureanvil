// EP.07 GREEN ROOM 16:9 Long-form Scene (2.1 CRT + 6-Scene Chunky 8-bit Theater + Fullscreen Screening Windows)
function buildScene(tl, amp) {
  const P = window.PART || { from: 0, to: tl.longEndSec };
  const S = (k) => tl.segments.find((s) => s.id.startsWith(k));
  const SCR = (id) => tl.screenings.find((s) => s.id === id);
  const T = {}, E = {};
  for (const k of ['01', '02', '03', '04', '05', '06', '07', '08', '09']) {
    const s = S(k + '_');
    T[k] = s.startSec;
    E[k] = s.sceneEndSec;
  }
  const scA = SCR('SCREEN_A');
  const scB = SCR('SCREEN_B');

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

  const rawClips = [
    { t: 0, d: E['02'], src: 'media_drop/green_room_hero.jpg', zoom: [1.02, 1.08] },
    { t: T['03'], d: E['04'] - T['03'], src: 'media_drop/ab_b_room_plate.jpg', zoom: [1.00, 1.06] },
    { t: T['05'], d: E['06'] - T['05'], src: 'media_drop/yt_greenroom_page.png', zoom: [1.01, 1.05] },
    { t: T['07'], d: scA.endSec - T['07'], src: 'verify/a_3.5s.jpg', zoom: [1.02, 1.08] },
    { t: T['08'], d: scB.endSec - T['08'], src: 'media_drop/ab_b_room_plate.jpg', zoom: [1.00, 1.05] },
    { t: T['09'], d: E['09'] - T['09'], src: 'media_drop/green_room_hero.jpg', zoom: [1.02, 1.07] },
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

  const rawScreenings = [
    { t: scA.startSec, d: scA.durationSec },
    { t: scB.startSec, d: scB.durationSec },
  ];

  const rawPanels = [
    { t: T['01'] + 3.0, d: E['01'] - T['01'] - 3.5, kind: 'heroCard', left: 64, top: 150, width: 1460 },
    { t: T['02'] + 1.0, d: E['02'] - T['02'] - 1.5, kind: 'heroCard', left: 64, top: 150, width: 1460 },
    { t: T['03'] + 0.5, d: E['03'] - T['03'] - 1.0, kind: 'plateChain', left: 64, top: 140, width: 1480 },
    { t: T['04'] + 0.5, d: E['04'] - T['04'] - 1.0, kind: 'offscreenAudio', left: 64, top: 140, width: 1480 },
    { t: T['05'] + 0.5, d: E['05'] - T['05'] - 1.0, kind: 'critique', left: 64, top: 150, width: 1480 },
    { t: T['06'] + 0.5, d: E['06'] - T['06'] - 1.0, kind: 'anvilAudit', left: 64, top: 120, width: 1460 },
    { t: T['07'] + 0.5, d: E['07'] - T['07'] - 0.6, kind: 'abIntroA', left: 64, top: 160, width: 1460 },
    { t: scA.startSec, d: scA.durationSec, kind: 'screening', fullscreen: true, framesDir: 'frames_a', totalFrames: 195, good: false, badge: 'GROUP A｜正面硬拍大場面（原畫原音・BGM 0%）' },
    { t: T['08'] + 0.5, d: E['08'] - T['08'] - 0.6, kind: 'abIntroB', left: 64, top: 160, width: 1460 },
    { t: scB.startSec, d: scB.durationSec, kind: 'screening', fullscreen: true, framesDir: 'frames_b', totalFrames: 270, good: true, badge: 'GROUP B｜鎖單一墨綠房間＋牆外原生音效（BGM 0%）' },
    { t: T['09'] + 0.5, d: E['09'] - T['09'] - 6.3, kind: 'takeaways', left: 64, top: 110, width: 1480 },
  ];

  const subOutroStart = Number((E['09'] - 5.8).toFixed(3));
  const rawSubOutro = [
    { t: subOutroStart, d: 5.8, smashAt: 1.55 },
  ];

  // 2.1 6-Scene Chunky 8-bit Stage Theater (R.actors)
  const rawActors = [
    // Act 1: Cold Open / Thesis — blacksmith inspects with magnifying glass + orange slime follows
    { t: T['01'] + 8.0, d: 9.0, action: 'inspect', fromX: 120, toX: 520, y: 740, size: 116, fps: 8 },
    { t: T['01'] + 9.0, d: 8.0, action: 'slime_hop', fromX: 40, toX: 420, y: 740, size: 84, fps: 8 },
    // Act 2: Locked room plate — idle breathe + green slime guarding the door
    { t: T['03'] + 4.0, d: 14.0, action: 'idle_breathe', x: 1380, y: 740, size: 112, fps: 6 },
    { t: T['04'] + 3.0, d: 14.0, action: 'slime_green_idle', x: 1420, y: 740, size: 86, fps: 6 },
    // Act 3: Critique limits — blacksmith panics & runs while red slime chases!
    { t: T['05'] + 4.0, d: 8.5, action: 'panic', fromX: 1480, toX: 120, y: 740, size: 118, flipX: true, fps: 10 },
    { t: T['05'] + 4.8, d: 7.7, action: 'slime_dash', fromX: 1580, toX: 240, y: 740, size: 88, flipX: true, fps: 10 },
    // Act 4: Anvil 3-Metric Traffic-Light Audit (🟡 / 🟡 / 🟢 exact color match!)
    { t: T['06'] + 3.0, d: E['06'] - T['06'] - 3.6, action: 'slime_yellow_idle', x: 1538, y: 274, size: 82, fps: 6 },
    { t: T['06'] + 14.0, d: E['06'] - T['06'] - 14.6, action: 'slime_yellow_idle', x: 1538, y: 400, size: 82, fps: 6 },
    { t: T['06'] + 25.0, d: E['06'] - T['06'] - 25.6, action: 'slime_green_idle', x: 1538, y: 526, size: 82, fps: 6 },
    // Act 5: A/B Test — Group A sit_coffee watching chaos; Group B cheer + celebrate!
    { t: T['07'] + 2.0, d: E['07'] - T['07'] - 2.5, action: 'sit_coffee', x: 96, y: 170, size: 108, fps: 6 },
    { t: T['07'] + 3.0, d: E['07'] - T['07'] - 3.5, action: 'slime_red_idle', x: 1440, y: 740, size: 84, fps: 6 },
    { t: T['08'] + 2.0, d: E['08'] - T['08'] - 2.5, action: 'cheer', x: 1360, y: 740, size: 118, fps: 8 },
    { t: T['08'] + 2.5, d: E['08'] - T['08'] - 3.0, action: 'slime_celebrate', x: 1455, y: 740, size: 88, fps: 8 },
    // Act 6: Takeaways CTA — peaceful nap then idle_breathe finale
    { t: T['09'] + 4.0, d: 12.0, action: 'nap', x: 1300, y: 748, size: 112, fps: 5 },
    { t: T['09'] + 4.0, d: 12.0, action: 'slime_green_nap', x: 1410, y: 748, size: 80, fps: 5 },
    { t: T['09'] + 22.0, d: Math.max(2, E['09'] - T['09'] - 28.0), action: 'idle_breathe', x: 1340, y: 748, size: 116, fps: 6 },
    { t: T['09'] + 22.0, d: Math.max(2, E['09'] - T['09'] - 28.0), action: 'slime_hop', fromX: 1440, toX: 1490, y: 748, size: 82, fps: 8 },
  ];

  const rawSfx = [
    { t: T['01'] + 3.0, name: 'whoosh' },
    { t: T['03'] + 0.5, name: 'pop' },
    { t: T['04'] + 0.5, name: 'pop' },
    { t: T['05'] + 0.5, name: 'buzz' },
    { t: T['06'] + 3.0, name: 'ding' },
    { t: T['06'] + 14.0, name: 'ding' },
    { t: T['06'] + 25.0, name: 'success' },
    { t: T['07'] + 0.5, name: 'whoosh' },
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
    ep: 'EP.07',
    amplitude: amp,
    progressOffset: P.from,
    progressTotal: tl.longEndSec,
    media: clip(rawClips),
    moods: clip(rawMoods),
    screenings: clip(rawScreenings),
    ep07Panels: clip(rawPanels),
    subOutro: clip(rawSubOutro),
    actors: clip(rawActors),
    subs,
    sfx: clip(rawSfx),
  };
}
window.buildScene = buildScene;
