#!/usr/bin/env node
// Glove placement QA: inject synthetic fist landmarks (upright, tilted, thumbs both sides) and screenshot.
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import { spawn } from 'node:child_process';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const DIR = import.meta.dirname;
const OUT = path.join(DIR, 'shots');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ud = fs.mkdtempSync(path.join(os.tmpdir(), 'pa-glove-'));
const ch = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${ud}`, '--window-size=1280,860',
  '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', `--use-file-for-fake-video-capture=${path.join(DIR, 'face_a.y4m')}`,
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader', 'about:blank'], { stdio: ['ignore', 'pipe', 'pipe'] });
const ws = await new Promise((res) => { let b = ''; ch.stderr.on('data', (c) => { b += c; const m = b.match(/DevTools listening on (ws:\/\/\S+)/); if (m) res(m[1]); }); });
const base = ws.replace('ws://', 'http://').replace(/\/devtools\/browser\/.*/, '');
let pws; for (let i = 0; i < 40 && !pws; i++) { pws = (await (await fetch(`${base}/json/list`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl; await sleep(100); }
const s = new WebSocket(pws); await new Promise((r) => (s.onopen = r));
let id = 0; const pend = new Map(); const errs = [];
s.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m.result); pend.delete(m.id); } if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception?.description); };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); s.send(JSON.stringify({ id: i, method, params })); });
const ev = async (e) => (await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }))?.result?.value;
const shot = async (n) => { const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 85 }); fs.writeFileSync(path.join(OUT, n), Buffer.from(data, 'base64')); };
await send('Runtime.enable'); await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 860, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: 'http://127.0.0.1:8787/video-call-ar/?v=glove' });
for (let i = 0; i < 60 && !(await ev('window.__vcReady === true')); i++) await sleep(250);
await ev(`document.getElementById('soloBtn').click()`);
await sleep(6000);
await ev(`document.querySelector('[data-tab="games"]').click()`);
await sleep(2500);
await ev(`document.querySelector('[data-game="boxing"]').click()`);
await sleep(1500);

// build a fist in raw (unmirrored) normalized coords; thumbRight = index knuckle on +x raw side
const fist = `(cx, cy, size, tiltDeg, thumbPlusX) => {
  const t = tiltDeg * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
  const sx = thumbPlusX ? 1 : -1;
  const local = {0:[0,0.9],1:[0.35*sx,0.7],2:[0.45*sx,0.45],3:[0.38*sx,0.25],4:[0.2*sx,0.15],
    5:[0.3*sx,0],6:[0.3*sx,-0.2],7:[0.28*sx,-0.05],8:[0.26*sx,0.1],9:[0.08*sx,-0.05],10:[0.08*sx,-0.25],11:[0.08*sx,-0.1],12:[0.08*sx,0.05],
    13:[-0.12*sx,-0.02],14:[-0.12*sx,-0.2],15:[-0.12*sx,-0.06],16:[-0.12*sx,0.08],17:[-0.3*sx,0.05],18:[-0.3*sx,-0.1],19:[-0.3*sx,0],20:[-0.3*sx,0.1]};
  const out = [];
  for (let i = 0; i < 21; i++) { const [x, y] = local[i]; out.push({ x: cx + (x*c - y*s) * size, y: cy + (x*s + y*c) * size, z: 0 }); }
  return out;
}`;
const cases = [
  ['g1_guard_upright', `[F(0.30,0.62,0.11,0,true), F(0.70,0.62,0.11,0,false)]`],
  ['g2_tilted', `[F(0.28,0.6,0.12,-35,true), F(0.72,0.6,0.12,35,false)]`],
  ['g3_big_punch', `[F(0.40,0.55,0.22,-10,true)]`],
  ['g4_sideways', `[F(0.25,0.4,0.1,-80,true), F(0.75,0.45,0.1,80,false)]`],
];
for (const [name, expr] of cases) {
  await ev(`(() => { const F = ${fist}; window.__fakeHands = ${expr}; })()`);
  await sleep(700);
  await shot(`${name}.jpg`);
}
console.log('errors:', errs);
s.close(); ch.kill(); process.exit(0);
