// EP.07 GREEN ROOM 9:16 Shorts Scene (2.1 CRT + 6s Split-Screen Native Audio A/B)
function buildShorts(tl, amp) {
  const S = (k) => tl.segments.find((s) => s.id.startsWith(k));
  const s10 = S('10_'), s11 = S('11_'), s12 = S('12_');
  const scr = tl.screening;
  const subs = [];
  for (const s of tl.segments) {
    const aligned = window.alignedSubs(s);
    for (const row of aligned) subs.push(row);
  }

  return {
    fps: 30,
    duration: tl.totalDurationSec,
    tag: 'ANVIL_LAB',
    ep: 'EP.07',
    amplitude: amp,
    progressOffset: 0,
    progressTotal: tl.totalDurationSec,
    media: [
      { t: 0, d: s11.startSec, src: 'media_drop/green_room_hero.jpg', zoom: [1.05, 1.12] },
      { t: s11.startSec, d: scr.endSec - s11.startSec, src: 'media_drop/ab_b_room_plate.jpg', zoom: [1.02, 1.08] },
      { t: s12.startSec, d: tl.totalDurationSec - s12.startSec, src: 'media_drop/green_room_hero.jpg', zoom: [1.04, 1.10] },
    ],
    moods: [
      { t: 0, d: s11.startSec, mood: 'hype' },
      { t: s11.startSec, d: scr.startSec - s11.startSec, mood: 'glasses_glint' },
      { t: s12.startSec, d: tl.totalDurationSec - s12.startSec, mood: 'thumbs_up' },
    ],
    screenings: [
      { t: scr.startSec, d: scr.durationSec },
    ],
    ep07Panels: [
      { t: 0.4, d: s10.endSec - 0.5, kind: 'heroCard', left: 48, top: 500, width: 984 },
      { t: s11.startSec + 0.2, d: scr.startSec - s11.startSec - 0.2, kind: 'abIntroA', left: 48, top: 500, width: 984 },
      { t: scr.startSec, d: scr.durationSec, kind: 'shortsSplit', left: 40, top: 380, width: 1000, height: 1120, noScrim: true },
      { t: s12.startSec, d: tl.totalDurationSec - s12.startSec - 0.2, kind: 'takeaways', left: 48, top: 440, width: 984 },
    ],
    actors: [
      { t: 1.5, d: s10.endSec - 2.0, action: 'inspect', fromX: 80, toX: 460, y: 1410, size: 118, fps: 8 },
      { t: 2.0, d: s10.endSec - 2.5, action: 'slime_hop', fromX: 20, toX: 360, y: 1410, size: 84, fps: 8 },
      { t: s11.startSec + 1.0, d: scr.startSec - s11.startSec - 1.2, action: 'sit_coffee', x: 860, y: 470, size: 108, fps: 6 },
      { t: s12.startSec + 0.3, d: tl.totalDurationSec - s12.startSec - 0.6, action: 'cheer', x: 140, y: 1410, size: 118, fps: 8 },
      { t: s12.startSec + 0.3, d: tl.totalDurationSec - s12.startSec - 0.6, action: 'slime_celebrate', x: 250, y: 1410, size: 86, fps: 8 },
    ],
    subs,
    sfx: [
      { t: 0.4, name: 'whoosh' },
      { t: s11.startSec, name: 'pop' },
      { t: s12.startSec, name: 'success' },
    ],
  };
}
window.buildShorts = buildShorts;
