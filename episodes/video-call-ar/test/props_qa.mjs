#!/usr/bin/env node
// Capture every prop at native canvas resolution, plus a motion strip showing spring follow-through.
import { launch, sleep, camInit } from './harness.mjs';
const tag = process.env.TAG || 'v11';
const list = (process.env.FX || 'cat,bunny,dog,crown,flower,shades,hearteyes').split(',');
const P = await launch({ init: camInit(process.env.FACE || 'face_a_wide.png') });
await P.solo(); await sleep(800);
if (P.errs.length) { console.log(P.errs); P.kill(); process.exit(1); }
const grab = (n) => P.ev(`new Promise((r) => requestAnimationFrame(() => r(document.getElementById('localCanvas').toDataURL('image/jpeg', 0.92))))`).then((d) => P.save(n, d));
for (const f of list) {
  await P.ev(`document.querySelector('[data-fx="${f}"]').click()`);
  await sleep(1300);
  await grab(`${tag}_fx_${f}.jpg`);
  if (process.env.MOTION) {
    await P.ev(`(() => { const t0 = performance.now(); __cam.drive = (t, c) => { const e = (t - t0) / 1000; c.fx = Math.sin(Math.min(e, 0.5) * Math.PI * 2) * 70; }; })()`);
    for (let i = 0; i < 6; i++) { await sleep(110); await grab(`${tag}_mv_${f}_${i}.jpg`); }
    await P.ev('__cam.drive = null; __cam.fx = 0');
  }
}
if (process.env.JAW) {
  await P.ev(`document.querySelector('[data-fx="dog"]').click(); const p = __vc.fx.p3d, o = p.render.bind(p); p.render = (c, f, i, n) => o(c, { lm: f.lm, bs: { ...f.bs, jawOpen: 0.7 } }, i, n);`);
  await sleep(1200); await grab(`${tag}_fx_dogjaw.jpg`);
}
console.log('errors:', P.errs.slice(0, 3));
P.kill(); await sleep(500); process.exit(0);
