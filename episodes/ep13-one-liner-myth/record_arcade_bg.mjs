import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const CHROME_BIN = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const OUT_DIR = path.resolve('episodes/ep13-one-liner-myth/media_drop/arcade_raw');
fs.mkdirSync(OUT_DIR, { recursive: true });

const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pa-arcade-'));
const chrome = spawn(CHROME_BIN, [
  '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${userDataDir}`,
  '--window-size=1920,1080', '--force-device-scale-factor=1', '--hide-scrollbars',
  '--mute-audio', '--no-first-run', '--no-default-browser-check',
  '--autoplay-policy=no-user-gesture-required',
  '--enable-webgl', '--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist',
  'about:blank',
], { stdio: ['ignore', 'pipe', 'pipe'] });

const ws0 = await new Promise((resolve, reject) => {
  let buf = '';
  chrome.stderr.on('data', (c) => { buf += c; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) resolve(m[1]); });
  chrome.on('exit', (c) => reject(new Error('chrome exited ' + c)));
});
const base = ws0.replace('ws://', 'http://').replace(/\/devtools\/browser\/.*/, '');
let pageWs;
for (let i = 0; i < 50 && !pageWs; i++) {
  const list = await fetch(`${base}/json/list`).then((r) => r.json());
  pageWs = list.find((t) => t.type === 'page')?.webSocketDebuggerUrl;
  if (!pageWs) await new Promise((r) => setTimeout(r, 100));
}

const ws = new WebSocket(pageWs);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let seq = 0;
const pending = new Map();
ws.addEventListener('message', (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
  }
});
const cdp = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++seq;
  pending.set(id, { resolve, reject });
  ws.send(JSON.stringify({ id, method, params }));
});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const evalJs = async (expression) => {
  const r = await cdp('Runtime.evaluate', { expression, returnByValue: true });
  return r?.result?.value;
};
const clickByText = async (words) => evalJs(`(() => {
  const list = ${JSON.stringify(words)};
  const els = [...document.querySelectorAll('button, [role="button"], a')];
  for (const w of list) {
    const el = els.find((e) => e.offsetParent !== null && (e.innerText || '').trim().includes(w));
    if (el) { el.click(); return (el.innerText || '').trim(); }
  }
  return null;
})()`);

const keyEvt = (type, key, code, keyCode) => cdp('Input.dispatchKeyEvent', { type, key, code, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode });

await cdp('Page.enable');
await cdp('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
await cdp('Page.navigate', { url: 'http://localhost:8081/arcade' });
await sleep(2500);

// 1. Racing
console.log('Clicking Racing tab:', await clickByText(['城市競速', '賽車']));
await sleep(3000);
console.log('Clicking start:', await clickByText(['3-2-1 開跑', '單人試玩', '開始']));
await sleep(4200);
// Try fullscreen icon button in racing HUD (top-right of canvas)
console.log('Fullscreen:', await evalJs(`(() => { const b = [...document.querySelectorAll('button')].find(x => x.title && x.title.includes('全螢幕')); if (b) { b.click(); return b.title; } return null; })()`));
await sleep(400);

await keyEvt('keyDown', 'ArrowUp', 'ArrowUp', 38);
for (let i = 0; i < 120; i++) {
  if (i % 30 === 10) await keyEvt('keyDown', 'ArrowLeft', 'ArrowLeft', 37);
  if (i % 30 === 18) await keyEvt('keyUp', 'ArrowLeft', 'ArrowLeft', 37);
  if (i % 30 === 20) await keyEvt('keyDown', 'ArrowRight', 'ArrowRight', 39);
  if (i % 30 === 28) await keyEvt('keyUp', 'ArrowRight', 'ArrowRight', 39);
  const { data } = await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 88 });
  fs.writeFileSync(path.join(OUT_DIR, `racing_${String(i + 1).padStart(4, '0')}.jpg`), Buffer.from(data, 'base64'));
  await sleep(45);
}
await keyEvt('keyUp', 'ArrowUp', 'ArrowUp', 38);
await keyEvt('keyUp', 'ArrowLeft', 'ArrowLeft', 37);
await keyEvt('keyUp', 'ArrowRight', 'ArrowRight', 39);
console.log('Captured 120 racing frames (keeping existing tetris frames)');
chrome.kill('SIGKILL');
fs.rmSync(userDataDir, { recursive: true, force: true });
process.exit(0);

// 2. Tetris (already captured)
await cdp('Page.navigate', { url: 'http://localhost:8081/arcade' });
await sleep(2000);
console.log('Clicking Tetris tab:', await clickByText(['方塊Effect', '方塊', 'Tetris']));
await sleep(1800);
console.log('Clicking start if any:', await clickByText(['開始 / 重來', '開始', 'PLAY']));
await sleep(800);
await clickByText(['全螢幕']);
await sleep(400);

const tetrisKeys = [
  ['ArrowLeft', 'ArrowLeft', 37],
  ['ArrowRight', 'ArrowRight', 39],
  ['ArrowUp', 'ArrowUp', 38],
  ['ArrowDown', 'ArrowDown', 40],
  [' ', 'Space', 32],
];
for (let i = 0; i < 120; i++) {
  if (i % 6 === 0) {
    const [k, c, kc] = tetrisKeys[Math.floor(i / 6) % tetrisKeys.length];
    await keyEvt('keyDown', k, c, kc);
    await sleep(30);
    await keyEvt('keyUp', k, c, kc);
  }
  const { data } = await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 88 });
  fs.writeFileSync(path.join(OUT_DIR, `tetris_${String(i + 1).padStart(4, '0')}.jpg`), Buffer.from(data, 'base64'));
  await sleep(45);
}
console.log('Captured 120 tetris frames');

chrome.kill('SIGKILL');
fs.rmSync(userDataDir, { recursive: true, force: true });
process.exit(0);
