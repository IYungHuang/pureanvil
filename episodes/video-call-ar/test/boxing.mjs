#!/usr/bin/env node
// Solo boxing smoke test: bot punches the static fake-cam face -> verify manga FX + swelling.
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import { spawn } from 'node:child_process';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const DIR = import.meta.dirname;
const OUT = path.join(DIR, 'shots');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const [w, h] = [Number(process.argv[2] || 1280), Number(process.argv[3] || 860)];
const ud = fs.mkdtempSync(path.join(os.tmpdir(), 'pa-box-'));
const ch = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${ud}`, `--window-size=${w},${h}`,
  '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', `--use-file-for-fake-video-capture=${path.join(DIR, process.env.Y4M || 'face_a.y4m')}`,
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader', 'about:blank'], { stdio: ['ignore', 'pipe', 'pipe'] });
const ws = await new Promise((res) => { let b = ''; ch.stderr.on('data', (c) => { b += c; const m = b.match(/DevTools listening on (ws:\/\/\S+)/); if (m) res(m[1]); }); });
const base = ws.replace('ws://', 'http://').replace(/\/devtools\/browser\/.*/, '');
let pws; for (let i = 0; i < 40 && !pws; i++) { pws = (await (await fetch(`${base}/json/list`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl; await sleep(100); }
const s = new WebSocket(pws); await new Promise((r) => (s.onopen = r));
let id = 0; const pend = new Map(); const logs = [];
s.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m.result); pend.delete(m.id); } if (m.method === 'Runtime.exceptionThrown') logs.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); s.send(JSON.stringify({ id: i, method, params })); });
const ev = async (e) => (await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }))?.result?.value;
const shot = async (n) => { const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 85 }); fs.writeFileSync(path.join(OUT, n), Buffer.from(data, 'base64')); };
await send('Runtime.enable'); await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 600 });
await send('Page.navigate', { url: 'http://127.0.0.1:8787/video-call-ar/?v=box' });
for (let i = 0; i < 60 && !(await ev('window.__vcReady === true')); i++) await sleep(250);
await ev(`document.getElementById('soloBtn').click()`);
await sleep(6000);
await ev(`document.querySelector('[data-tab="games"]').click()`);
await sleep(400);
await shot(`box_${w}_0_menu.jpg`);
await ev(`document.querySelector('[data-game="boxing"]').click()`);
await sleep(14000);
// capture rapidly to catch an impact frame
for (let i = 0; i < 16; i++) { await shot(`box_${w}_burst_${String(i).padStart(2, '0')}.jpg`); await sleep(250); }
await sleep(12000);
await shot(`box_${w}_late.jpg`);
console.log('exceptions:', logs);
s.close(); ch.kill();
process.exit(0);
