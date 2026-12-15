// Evaluate the EP.05 scene in Node (no browser): used by the build for SFX and gap/overrun checks.
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
const DIR = import.meta.dirname, J = (f) => JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
export function loadScene(from, to) {
  const window = { SPOKEN: J('subs_spoken.json'), CHARTIMES: J('chartimes.json'), PAUSES: J('pauses.json'), PART: { from, to } };
  const ctx = vm.createContext({ window, console });
  for (const f of ['subs_align.js', 'ep05_scene.js']) vm.runInContext(fs.readFileSync(path.join(DIR, f), 'utf8'), ctx);
  return window.buildScene(J('timeline.json'), J('amplitude.json'));
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const tl = J('timeline.json'), sc = loadScene(0, tl.longEndSec);
  const cover = [...sc.media, ...sc.slams].map((e) => [e.t, e.t + e.d]).sort((a, b) => a[0] - b[0]);
  let end = 0;
  for (const [a, b] of cover) { if (a > end + 0.04) console.log(`GAP ${end.toFixed(2)}-${a.toFixed(2)}`); end = Math.max(end, b); }
  for (const m of sc.media) if (m.seq) {
    const last = m.seqStart + Math.floor(m.d * m.seqFps);
    const max = m.seq.includes('/f_') ? 6123 : (m.seq.includes('/a_') ? 300 : 240);
    if (last > max) console.log(`OVERRUN ${m.seq} t=${m.t.toFixed(2)} last=${last} > ${max}`);
  }
  for (const k of Object.keys(sc)) if (Array.isArray(sc[k])) for (const e of sc[k]) if (e.d !== undefined && e.d <= 0.05) console.log('SHORT', k, e.t, e.d);
  console.log(`Checked EP.05 scene OK: duration=${sc.duration.toFixed(2)}s, subs=${sc.subs.length}, sfx=${sc.sfx.length}`);
}
