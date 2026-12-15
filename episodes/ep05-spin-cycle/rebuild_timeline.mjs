// Rebuild timeline.json with 7.0s silent-host screening windows after 06_ab_group_a and 07_ab_group_b.
import fs from 'node:fs';
import path from 'node:path';

const DIR = import.meta.dirname;
const tlPath = path.join(DIR, 'timeline.json');
const tl = JSON.parse(fs.readFileSync(tlPath, 'utf8'));
const r3 = (x) => Number(x.toFixed(3));

const screenings = [];
let t = 0.2;
for (const s of tl.segments) {
  if (s.id.startsWith('09_') || s.id.startsWith('10_') || s.id.startsWith('11_')) continue;
  s.startSec = r3(t);
  s.endSec = r3(t + s.durationSec);
  s.sceneEndSec = r3(s.endSec + s.gapAfter);
  t = s.sceneEndSec;

  if (s.id === '06_ab_group_a') {
    const scr = { id: 'SCREEN_A', startSec: r3(t), endSec: r3(t + 7.0), durationSec: 7.0 };
    screenings.push(scr);
    t = scr.endSec;
  } else if (s.id === '07_ab_group_b') {
    const scr = { id: 'SCREEN_B', startSec: r3(t), endSec: r3(t + 7.0), durationSec: 7.0 };
    screenings.push(scr);
    t = scr.endSec;
  }
}

tl.screenings = screenings;
tl.longEndSec = r3(t + 2.8); // room for CRT outro card
fs.writeFileSync(tlPath, JSON.stringify(tl, null, 2));
console.log('Updated timeline.json:', { longEndSec: tl.longEndSec, screenings });
