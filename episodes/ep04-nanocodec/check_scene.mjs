import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';

const DIR = import.meta.dirname;
const J = (f) => JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));

export function loadScene(from, to) {
  const window = { SPOKEN: J('subs_spoken.json'), CHARTIMES: J('chartimes.json'), PAUSES: J('pauses.json'), PART: { from, to } };
  const ctx = vm.createContext({ window, console });
  for (const f of ['subs_align.js', 'ep04_scene.js']) vm.runInContext(fs.readFileSync(path.join(DIR, f), 'utf8'), ctx);
  return window.buildScene(J('timeline.json'), J('amplitude.json'));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const tl = J('timeline.json');
  const end = tl.segments.find((s) => s.id.startsWith('17')).sceneEndSec;
  const sc = loadScene(0, end);
  console.log(`Loaded EP.04 scene: duration=${sc.duration.toFixed(2)}s, subs=${sc.subs.length}, panels=${sc.ep04Panels.length}, stamps=${sc.stamps.length}, sfx=${sc.sfx.length}`);
  for (const m of sc.media) {
    if (m.seq) {
      const last = m.seqStart + Math.floor(m.d * m.seqFps);
      if (last > 45) console.log(`OVERRUN ${m.seq} t=${m.t.toFixed(2)} last=${last}`);
    }
  }
}
