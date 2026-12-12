// Evaluate the scene in Node (no browser): used by the build for SFX and to list gaps/overlaps in the footage.
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
const DIR = import.meta.dirname, J = (f) => JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
export function loadScene(from, to) {
  const window = { SPOKEN: J('subs_spoken.json'), CHARTIMES: J('chartimes.json'), PAUSES: J('pauses.json'), PART: { from, to } };
  const ctx = vm.createContext({ window, console });
  for (const f of ['subs_align.js', 'ep10_scene.js']) vm.runInContext(fs.readFileSync(path.join(DIR, f), 'utf8'), ctx);
  return window.buildScene(J('timeline.json'), J('amplitude.json'));
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const tl = J('timeline.json'), sc = loadScene(0, tl.longEndSec);
  const cover = [...sc.media, ...sc.slams, ...sc.pulses].map((e) => [e.t, e.t + e.d]).sort((a, b) => a[0] - b[0]);
  let end = 0;
  for (const [a, b] of cover) { if (a > end + 0.04) console.log(`GAP ${end.toFixed(2)}-${a.toFixed(2)}`); end = Math.max(end, b); }
  for (const m of sc.media) if (m.seq) {
    const last = m.seqStart + Math.floor(m.d * m.seqFps), max = m.seq.includes('/f_') ? 8730 : 300;
    if (last > max) console.log(`OVERRUN ${m.seq} t=${m.t.toFixed(2)} last=${last}`);
    if (m.seq.includes('/f_')) console.log(`film ${((m.seqStart - 1) / 30).toFixed(1)}-${((last) / 30).toFixed(1)}  at ${m.t.toFixed(2)} +${m.d.toFixed(2)}`);
  }
  for (const k of Object.keys(sc)) if (Array.isArray(sc[k])) for (const e of sc[k]) if (e.d <= 0.05) console.log('SHORT', k, e.t, e.d);
}
