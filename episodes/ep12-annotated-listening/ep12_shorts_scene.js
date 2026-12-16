// EP.12 Annotated Listening 9:16 Shorts Scene (2.1 CRT + Grounded Theater y=1470)
function buildShorts(tl, amp) {
  const S = (k) => tl.segments.find((s) => s.id.startsWith(k));
  const s10 = S('10_'), s11 = S('11_'), s12 = S('12_');
  const subs = [];
  for (const s of tl.segments) {
    const aligned = window.alignedSubs(s);
    for (const row of aligned) subs.push(row);
  }

  return {
    fps: 30,
    duration: tl.totalDurationSec,
    tag: 'ANVIL_LAB',
    ep: 'EP.12',
    amplitude: amp,
    progressOffset: 0,
    progressTotal: tl.totalDurationSec,
    media: [
      { t: 0, d: s11.startSec, src: 'media_drop/antar_live.png', zoom: [1.03, 1.10] },
      { t: s11.startSec, d: s12.startSec - s11.startSec, src: 'media_drop/antar_repo.png', zoom: [1.02, 1.08] },
      { t: s12.startSec, d: tl.totalDurationSec - s12.startSec, src: 'media_drop/antar_live.png', zoom: [1.04, 1.10] },
    ],
    moods: [
      { t: 0, d: s11.startSec, mood: 'hype' },
      { t: s11.startSec, d: s12.startSec - s11.startSec, mood: 'glasses_glint' },
      { t: s12.startSec, d: tl.totalDurationSec - s12.startSec, mood: 'thumbs_up' },
    ],
    ep12Panels: [
      { t: 0.4, d: s10.endSec - 0.5, kind: 'heroCardSh', left: 48, top: 420, width: 984 },
      { t: s11.startSec + 0.2, d: s12.startSec - s11.startSec - 0.3, kind: 'shortsAB', left: 40, top: 400, width: 1000, height: 1030, noScrim: true },
      { t: s12.startSec, d: tl.totalDurationSec - s12.startSec - 0.2, kind: 'takeaways', left: 48, top: 440, width: 984 },
    ],
    actors: [
      { t: 1.5, d: s10.endSec - 2.0, action: 'inspect', fromX: 90, toX: 460, y: 1470, size: 118, fps: 8 },
      { t: 2.0, d: s10.endSec - 2.5, action: 'slime_hop', fromX: 30, toX: 360, y: 1470, size: 84, fps: 8 },
      { t: s12.startSec + 0.3, d: tl.totalDurationSec - s12.startSec - 0.6, action: 'cheer', x: 140, y: 1470, size: 118, fps: 8 },
      { t: s12.startSec + 0.3, d: tl.totalDurationSec - s12.startSec - 0.6, action: 'slime_celebrate', x: 250, y: 1470, size: 86, fps: 8 },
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
