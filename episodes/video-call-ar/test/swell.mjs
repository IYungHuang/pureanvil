#!/usr/bin/env node
// Land one and then several punches on the local face and capture the resulting bruises.
import { launch, sleep } from './harness.mjs';
const P = await launch();
await P.solo();
await P.ev(`document.querySelector('[data-game="boxing"]').click()`);
await P.waitFor(`/回合　/.test(document.getElementById('gameCenter').textContent)`);
await P.ev(`__vc.box().botNext = 1e12`);
const hit = (i) => P.ev(`(() => { const q = __vc.state.face.lm[${i}]; __vc.box().onMessage({ t: 'punch', x: 1 - q.x, y: q.y, power: 0.5 }); })()`);
const grab = async (n) => { await sleep(2500); P.save(n, await P.ev(`document.getElementById('localCanvas').toDataURL('image/jpeg', 0.92)`)); };
await hit(205); await hit(473); await grab('swell15_1.jpg');
await hit(205); await hit(473); await hit(425); await grab('swell15_2.jpg');
console.log(await P.ev('__vc.box().swell'), P.errs);
P.kill(); process.exit(0);
