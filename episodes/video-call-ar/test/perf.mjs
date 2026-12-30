#!/usr/bin/env node
// Frame pacing of the live app: rAF intervals while wearing props and during boxing.
import { launch, sleep } from './harness.mjs';

const P = await launch({ y4m: process.env.Y4M || 'face_a.y4m' });
if (process.env.CPU) await P.send('Emulation.setCPUThrottlingRate', { rate: Number(process.env.CPU) });
const measure = (ms) => P.ev(`new Promise((res) => {
  const d = []; let last = performance.now(); const t0 = last;
  const f = (t) => { d.push(t - last); last = t; if (t - t0 < ${ms}) requestAnimationFrame(f); else {
    d.shift(); d.sort((a, b) => a - b);
    res({ fps: +(d.length / ((t - t0) / 1000)).toFixed(1), med: +d[d.length >> 1].toFixed(1), p95: +d[Math.floor(d.length * 0.95)].toFixed(1), max: +d[d.length - 1].toFixed(1), over25: d.filter((x) => x > 25).length });
  } };
  requestAnimationFrame(f);
})`);
const t0 = Date.now();
await P.solo();
console.log('load ms', Date.now() - t0);
console.log(await P.ev(`(() => { const g = document.createElement('canvas').getContext('webgl2'); const e = g.getExtension('WEBGL_debug_renderer_info'); return g.getParameter(e.UNMASKED_RENDERER_WEBGL); })()`));
await sleep(2000);
for (const f of ['none', 'cat', 'bunny', 'flower']) {
  await P.ev(`document.querySelector('[data-fx="${f}"]').click()`);
  await sleep(600);
  console.log(f, JSON.stringify(await measure(3000)));
}
await P.ev(`document.querySelector('[data-tab="games"]').click()`);
await sleep(2500);
await P.ev(`document.querySelector('[data-game="boxing"]').click()`);
await sleep(9000);
console.log('boxing', JSON.stringify(await measure(6000)));
console.log('stats', JSON.stringify(await P.ev('window.__vc?.stats?.() ?? null')));
console.log('errors', P.errs);
P.kill(); await sleep(500); process.exit(0);
