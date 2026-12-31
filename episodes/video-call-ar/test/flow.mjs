#!/usr/bin/env node
// End-to-end flow: boxing hit + finish, catch, rps on desktop and mobile, then a two-peer boxing call.
import assert from 'node:assert';
import { launch, sleep, camInit } from './harness.mjs';

const click = (P, s) => P.ev(`document.querySelector('${s}').click()`);
const fists = `__cam.fists = [{ x: 150, y: 340, s: 0.75 }, { x: 490, y: 340, s: 0.75, flip: true }];`;
const jab = `(() => { const t0 = performance.now(); __cam.drive = (t, c) => { const e = t - t0; const k = e < 200 ? e / 200 : e < 350 ? 1 : Math.max(0, 1 - (e - 350) / 250); c.fists[0].s = 0.75 * (1 + 0.5 * k); c.fists[0].y = 340 - 40 * k; }; })()`;

for (const [w, h] of process.env.ONLY_CALL ? [] : [[1280, 860], [390, 844]]) {
  const P = await launch({ w, h, init: camInit('face_a.png') });
  await P.solo(); await sleep(800);
  await click(P, '[data-tab="games"]');
  await P.ev(fists);
  await click(P, '[data-game="boxing"]');
  await P.waitFor(`/回合　/.test(document.getElementById('gameCenter').textContent)`);
  await sleep(1000);
  assert.equal(await P.ev('__vc.box().gloves.length'), 2, 'two gloves');
  await P.shot(`flow_${w}_box.jpg`);
  await P.ev(jab); await sleep(260);
  await P.shot(`flow_${w}_hit.jpg`);
  await sleep(500);
  assert.ok(await P.ev('__vc.box().themHp') < 100, 'hit landed');
  await P.ev(`Object.assign(__vc.box().swell, { cheekL: 0.9, eyeR: 0.8, eyeL: 0.5 }); __vc.box().themHp = 3;`);
  await sleep(600); await P.shot(`flow_${w}_swell.jpg`);
  await P.ev(jab);
  await P.waitFor(`!document.getElementById('result').hidden`, 8000);
  assert.match(await P.ev(`document.getElementById('resultTitle').textContent`), /K\.O\./);
  await click(P, '#closeResultBtn');
  await P.ev('__cam.drive = null; __cam.fists = []');
  await click(P, '[data-game="catch"]'); await sleep(6000);
  await P.shot(`flow_${w}_catch.jpg`);
  await P.ev('__vc.games.active.t0 -= 30000');
  await P.waitFor(`!document.getElementById('result').hidden`, 5000);
  await click(P, '#closeResultBtn');
  await P.ev(fists);
  await click(P, '[data-game="rps"]'); await sleep(2500);
  await P.shot(`flow_${w}_rps.jpg`);
  await P.waitFor(`!document.getElementById('reveal').hidden`, 8000);
  assert.equal(await P.ev(`document.getElementById('rvMeName').textContent`), '石頭');
  assert.deepEqual(P.errs, []);
  console.log(w, 'ok');
  P.kill();
}

const A = await launch({ init: camInit('face_a.png') });
await click(A, '#createBtn');
await A.waitFor(`/^\\d{6}$/.test(document.getElementById('roomCode').textContent)`);
const code = await A.ev(`document.getElementById('roomCode').textContent`);
const B = await launch({ init: camInit('face_b.png') });
await B.ev(`document.getElementById('joinInput').value = '${code}'`);
await click(B, '#joinBtn');
await A.waitFor(`document.getElementById('remoteVideo').videoWidth > 0`);
await B.waitFor(`document.getElementById('remoteVideo').videoWidth > 0`);
await A.waitFor('__vc.call.connected'); await A.ev(fists);
await click(A, '[data-tab="games"]'); await click(A, '[data-game="boxing"]');
await B.waitFor(`/回合　/.test(document.getElementById('gameCenter').textContent)`);
await sleep(1200);
await A.ev(jab); await sleep(300);
await A.shot('flow_call_hit.jpg');
await B.waitFor('__vc.box().hp < 100', 5000);
await A.waitFor('__vc.box().themHp < 100', 5000);
assert.deepEqual([...A.errs, ...B.errs], []);
console.log('call ok');
A.kill(); B.kill(); await sleep(500); process.exit(0);
