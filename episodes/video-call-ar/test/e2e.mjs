#!/usr/bin/env node
// E2E smoke test: two headless Chrome instances with fake webcams -> host/join call via PeerJS -> screenshots.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE = process.env.BASE || 'http://127.0.0.1:8787/video-call-ar/';
const DIR = path.join(import.meta.dirname);
const OUT = path.join(DIR, 'shots');
fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function launch(y4m, w = 1280, h = 860) {
  const ud = fs.mkdtempSync(path.join(os.tmpdir(), 'pa-vc-'));
  const ch = spawn(CHROME, [
    '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${ud}`, `--window-size=${w},${h}`,
    '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', `--use-file-for-fake-video-capture=${y4m}`,
    '--autoplay-policy=no-user-gesture-required', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-first-run', 'about:blank',
  ], { stdio: ['ignore', 'pipe', 'pipe'] });
  const ws = await new Promise((res) => { let b = ''; ch.stderr.on('data', (c) => { b += c; const m = b.match(/DevTools listening on (ws:\/\/\S+)/); if (m) res(m[1]); }); });
  const base = ws.replace('ws://', 'http://').replace(/\/devtools\/browser\/.*/, '');
  let pws;
  for (let i = 0; i < 40 && !pws; i++) { pws = (await (await fetch(`${base}/json/list`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl; await sleep(100); }
  const sock = new WebSocket(pws);
  await new Promise((r) => (sock.onopen = r));
  let id = 0; const pend = new Map(); const logs = [];
  sock.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pend.has(m.id)) { pend.get(m.id)(m.result); pend.delete(m.id); }
    if (m.method === 'Runtime.consoleAPICalled') logs.push(m.params.args.map((a) => a.value ?? a.description).join(' '));
    if (m.method === 'Runtime.exceptionThrown') logs.push('EXC ' + JSON.stringify(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
  };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); sock.send(JSON.stringify({ id: i, method, params })); });
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  const ev = async (expr) => (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }))?.result?.value;
  const shot = async (name) => { const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 85 }); fs.writeFileSync(path.join(OUT, name), Buffer.from(data, 'base64')); };
  const kill = () => { sock.close(); ch.kill(); };
  return { send, ev, shot, kill, logs };
}

const waitReady = async (P) => { for (let i = 0; i < 60; i++) { if (await P.ev('window.__vcReady === true')) return; await sleep(250); } throw new Error('app not ready'); };
const A = await launch(path.join(DIR, 'face_a.y4m'));
await A.send('Page.navigate', { url: BASE + '?v=t1' });
await waitReady(A);
await A.shot('00_lobby_desktop.jpg');
const M = await launch(path.join(DIR, 'face_a.y4m'), 390, 844);
await M.send('Page.navigate', { url: BASE + '?v=m' });
await waitReady(M);
await M.shot('00_lobby_mobile.jpg');
await M.ev(`document.getElementById('soloBtn').click()`);
await sleep(6000);
await M.shot('00_mobile_solo.jpg');
await M.ev(`document.querySelector('[data-tab="games"]').click(); document.querySelector('[data-game="catch"]').click()`);
await sleep(1200);
await M.shot('00_mobile_countdown.jpg');
await sleep(5000);
await M.shot('00_mobile_catch.jpg');
M.kill();
// Solo test
await A.ev(`document.getElementById('soloBtn').click()`);
await sleep(6000);
await A.shot('01_solo_cat.jpg');
await A.ev(`document.querySelector('[data-fx="crown"]').click()`);
await sleep(800);
await A.shot('02_solo_crown.jpg');
await A.ev(`document.querySelector('[data-tab="games"]').click(); document.querySelector('[data-game="catch"]').click()`);
await sleep(6500);
await A.shot('03_solo_catch.jpg');
console.log('A logs:', A.logs.slice(-10));

// Host / guest call test
await A.send('Page.navigate', { url: BASE + '?v=t2' });
await waitReady(A);
await A.ev(`document.getElementById('createBtn').click()`);
let code = null;
for (let i = 0; i < 40 && !/^\d{6}$/.test(code || ''); i++) { await sleep(500); code = await A.ev(`document.getElementById('roomCode').textContent`); }
console.log('Room code:', code);
await A.shot('04_host_waiting.jpg');

const B = await launch(path.join(DIR, 'face_b.y4m'));
await B.send('Page.navigate', { url: BASE + '?room=' + code });
await waitReady(B);
await B.ev(`document.getElementById('joinBtn').click()`);
let ok = false;
for (let i = 0; i < 40 && !ok; i++) { await sleep(500); ok = await A.ev(`document.getElementById('remoteVideo').videoWidth > 0`); }
console.log('Remote connected on host:', ok);
await sleep(2500);
await A.shot('05_host_live.jpg');
await B.shot('06_guest_live.jpg');
await B.ev(`document.querySelector('[data-fx="bunny"]').click(); document.querySelector('[data-tab="games"]').click(); document.querySelector('[data-game="rps"]').click()`);
await sleep(5200);
await A.shot('07_host_rps.jpg');
await B.shot('08_guest_rps.jpg');
await sleep(2000);
await A.shot('07b_host_rps.jpg');
console.log('A logs:', A.logs.slice(-12));
console.log('B logs:', B.logs.slice(-12));
A.kill(); B.kill();
process.exit(0);
