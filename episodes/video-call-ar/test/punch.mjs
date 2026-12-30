#!/usr/bin/env node
// Real-detector punch test: photographic fists move in a scripted webcam; counts landed hits per gesture.
import { launch, sleep, camInit } from './harness.mjs';

const tag = process.env.TAG || 'v12';
const P = await launch({ init: camInit(process.env.FACE || 'face_a.png') });
await P.solo();
await sleep(1000);
await P.ev(`document.querySelector('[data-tab="games"]').click()`);
await sleep(2500);
await P.ev(`
  window.__hits = 0;
  new MutationObserver(() => { window.__hits++; }).observe(document.getElementById('scoreThem'), { childList: true, characterData: true, subtree: true });
  __cam.fists = [{ x: 130, y: 330, s: 0.8, flip: false }, { x: 510, y: 330, s: 0.8, flip: true }];
  document.querySelector('[data-game="boxing"]').click();`);
await P.waitFor(`/回合　/.test(document.getElementById('gameCenter').textContent)`);
await sleep(1200);
await P.shot(`${tag}_guard.jpg`);

const run = async (name, body, ms = 3000) => {
  await P.ev(`__cam.drive = null; __cam.fists = [{ x: 130, y: 330, s: 0.8 }, { x: 510, y: 330, s: 0.8, flip: true }]; if (window.__vc?.box) { __vc.box().themHp = 100; __vc.box().hp = 100; }`);
  await sleep(900);
  const a = await P.ev('__hits');
  await P.ev(`(() => { const t0 = performance.now(); __cam.drive = (t, cam) => { const e = t - t0; ${body} }; })()`);
  await sleep(ms);
  await P.ev('__cam.drive = null');
  const b = await P.ev('__hits');
  console.log(name.padEnd(22), b - a, 'hits');
  return b - a;
};
// one jab every 1000 ms: 130 ms out, 80 ms hold, 250 ms back
const env = `const ph = e % 1000; const k = ph < 200 ? ph / 200 : ph < 350 ? 1 : ph < 650 ? 1 - (ph - 350) / 300 : 0; const f = cam.fists[Math.floor(e / 1000) % 2]; const o = cam.fists[1 - Math.floor(e / 1000) % 2]; o.s = 0.8; o.y = 330; o.x = o.flip ? 510 : 130; o.blur = 0; const bx = f.flip ? 510 : 130;`;
const r = {};
r.idle = await run('idle (expect 0)', `cam.fists[0].x = 130 + Math.sin(e / 300) * 4;`);
r.sway = await run('casual sway (expect 0)', `const f = cam.fists[0]; f.x = 130 + Math.sin(e / 350) * 35; f.y = 330 + Math.cos(e / 400) * 25; f.s = 0.8 * (1 + 0.06 * Math.sin(e / 300));`);
r.slow = await run('slow reach (expect 0)', `const f = cam.fists[1]; const k = Math.min(1, e / 2000); f.x = 510 - 120 * k; f.y = 330 - 80 * k; f.s = 0.8 * (1 + 0.3 * k);`);
r.jab = await run('jab x3', `${env} f.s = 0.8 * (1 + 0.45 * k); f.y = 330 - 30 * k;`);
r.swing = await run('swing x3', `${env} f.x = bx + (f.flip ? -1 : 1) * 170 * k; f.y = 330 - 80 * k;`);
r.blur = await run('blurred jab x3', `${env} f.s = 0.8 * (1 + 0.5 * k); f.y = 330 - 50 * k; f.blur = ph < 200 ? 4 : 0;`);
console.log(JSON.stringify(r));
console.log('errors', P.errs);
P.kill(); await sleep(500); process.exit(0);
