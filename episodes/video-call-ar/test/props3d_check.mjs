#!/usr/bin/env node
// Render every 3D prop on the fake webcam face (Y4M env var picks frontal/tilted) and screenshot each.
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import { spawn } from 'node:child_process';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const DIR = import.meta.dirname;
const OUT = path.join(DIR, 'shots');
const tag = process.env.TAG || 'a';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ud = fs.mkdtempSync(path.join(os.tmpdir(), 'pa-fx-'));
const ch = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${ud}`, '--window-size=900,900',
  '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', `--use-file-for-fake-video-capture=${path.join(DIR, process.env.Y4M || 'face_a.y4m')}`,
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', 'about:blank'], { stdio: ['ignore', 'pipe', 'pipe'] });
const ws = await new Promise((res) => { let b = ''; ch.stderr.on('data', (c) => { b += c; const m = b.match(/DevTools listening on (ws:\/\/\S+)/); if (m) res(m[1]); }); });
const base = ws.replace('ws://', 'http://').replace(/\/devtools\/browser\/.*/, '');
let pws; for (let i = 0; i < 40 && !pws; i++) { pws = (await (await fetch(`${base}/json/list`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl; await sleep(100); }
const s = new WebSocket(pws); await new Promise((r) => (s.onopen = r));
let id = 0; const pend = new Map(); const errs = [];
s.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pend.has(m.id)) { pend.get(m.id)(m.result); pend.delete(m.id); }
  if (m.method === 'Runtime.exceptionThrown') errs.push('EXC ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
  if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) errs.push(m.params.type + ' ' + m.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 200));
};
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); s.send(JSON.stringify({ id: i, method, params })); });
const ev = async (e) => (await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }))?.result?.value;
const shot = async (n) => { const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 88 }); fs.writeFileSync(path.join(OUT, n), Buffer.from(data, 'base64')); };
await send('Runtime.enable'); await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 900, height: 900, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: 'http://127.0.0.1:8787/video-call-ar/?v=fx' });
for (let i = 0; i < 60 && !(await ev('window.__vcReady === true')); i++) await sleep(250);
await ev(`document.getElementById('soloBtn').click()`);
for (let i = 0; i < 60; i++) { if (await ev(`document.getElementById('loading').hidden`)) break; await sleep(500); }
await sleep(2500);
for (const f of ['cat', 'bunny', 'dog', 'crown', 'flower', 'shades', 'hearteyes']) {
  await ev(`document.querySelector('[data-fx="${f}"]').click()`);
  await sleep(900);
  await shot(`fx3d_${tag}_${f}.jpg`);
}
console.log('errors:', errs.slice(0, 8));
s.close(); ch.kill(); process.exit(0);
