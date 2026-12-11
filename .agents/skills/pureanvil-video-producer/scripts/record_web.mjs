#!/usr/bin/env node
/**
 * record_web.mjs — real-time screen recording of a live web page (games, scrolling pages)
 * via Chrome DevTools screencast, with scripted mouse / keyboard / scroll input.
 *
 * Telemetry-safe by default: blocks any URL matching --block patterns (default *\/api/*)
 * so automated play never counts as real player time on benchmark sites.
 *
 * Usage:
 *   node record_web.mjs --url <url> --out <file.mp4> --sec 15 [--actions actions.json]
 *        [--block "*\/api/*,*beacon*"] [--headed] [--size 1920x1080] [--wait 4]
 *
 * actions.json: [{ "t": 1.0, "type": "key", "key": "ArrowRight", "hold": 0.4 },
 *                { "t": 2.0, "type": "click", "x": 960, "y": 540 },
 *                { "t": 3.0, "type": "move", "x": 800, "y": 400 },
 *                { "t": 3.0, "type": "scroll", "dy": 600, "dur": 2.0 },
 *                { "t": 0,   "type": "mash", "keys": ["w","a","s","d"," "], "until": 12, "every": 0.25,
 *                  "clickArea": [400, 200, 1500, 900] }]
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';

const CHROME_BIN = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const args = process.argv.slice(2);
const arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const url = arg('--url');
const out = path.resolve(arg('--out', 'record.mp4'));
const sec = Number(arg('--sec', 10));
const waitSec = Number(arg('--wait', 4));
const headed = args.includes('--headed');
const [W, H] = arg('--size', '1920x1080').split('x').map(Number);
const block = arg('--block', '*/api/*').split(',').map((s) => s.trim()).filter(Boolean);
const actions = arg('--actions') ? JSON.parse(fs.readFileSync(arg('--actions'), 'utf8')) : [];
if (!url) { console.error('need --url'); process.exit(1); }

// Deterministic PRNG so "mash" runs are reproducible
let seed = 1234567;
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);

const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pa-rec-'));
const chrome = spawn(CHROME_BIN, [
  ...(headed ? [] : ['--headless=new']),
  '--remote-debugging-port=0', `--user-data-dir=${userDataDir}`, `--window-size=${W},${H}`,
  '--force-device-scale-factor=1', '--hide-scrollbars', '--mute-audio', '--no-first-run',
  '--no-default-browser-check', '--autoplay-policy=no-user-gesture-required',
  '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl',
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
let id = 1; const pending = new Map(); const handlers = {};
ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data.toString());
  if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result); }
  else if (m.method && handlers[m.method]) handlers[m.method](m.params);
});
const send = (method, params = {}) => new Promise((res, rej) => { const i = id++; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });

await send('Network.enable');
if (block.length) await send('Network.setBlockedURLs', { urls: block });
let blockedHits = 0;
handlers['Network.loadingFailed'] = (p) => { if (p.blockedReason) blockedHits++; };
await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url });
await new Promise((r) => setTimeout(r, waitSec * 1000));

// ---- capture ----
const frameDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pa-rec-frames-'));
const frames = [];
handlers['Page.screencastFrame'] = async (p) => {
  const f = path.join(frameDir, `f${String(frames.length).padStart(6, '0')}.jpg`);
  fs.writeFileSync(f, Buffer.from(p.data, 'base64'));
  frames.push({ f, ts: p.metadata.timestamp });
  send('Page.screencastFrameAck', { sessionId: p.sessionId }).catch(() => {});
};
await send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: W, maxHeight: H, everyNthFrame: 1 });

const mouse = { x: W / 2, y: H / 2 };
const key = async (k, type) => {
  const code = k.length === 1 ? (k === ' ' ? 'Space' : 'Key' + k.toUpperCase()) : k;
  const vk = k.length === 1 ? k.toUpperCase().charCodeAt(0) : ({ ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, Enter: 13, Escape: 27, Space: 32 }[k] || 0);
  await send('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: vk, text: type === 'keyDown' && k.length === 1 ? k : undefined });
};
const mouseEv = (type, x, y, extra = {}) => send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1, ...extra });

const t0 = Date.now();
const now = () => (Date.now() - t0) / 1000;
const sleepUntil = async (t) => { const d = t - now(); if (d > 0) await new Promise((r) => setTimeout(r, d * 1000)); };

// expand "mash" into concrete events
const queue = [];
for (const a of actions) {
  if (a.type !== 'mash') { queue.push(a); continue; }
  for (let t = a.t; t < (a.until ?? sec); t += a.every ?? 0.3) {
    const k = a.keys[Math.floor(rnd() * a.keys.length)];
    queue.push({ t, type: 'key', key: k, hold: (a.every ?? 0.3) * (0.6 + rnd() * 0.9) });
    if (a.clickArea && rnd() < (a.clickRate ?? 0.35)) {
      const [x0, y0, x1, y1] = a.clickArea;
      queue.push({ t: t + 0.05, type: 'click', x: x0 + rnd() * (x1 - x0), y: y0 + rnd() * (y1 - y0) });
    }
  }
}
queue.sort((a, b) => a.t - b.t);

const running = [];
for (const a of queue) {
  if (a.t > sec) break;
  await sleepUntil(a.t);
  if (a.type === 'key') {
    await key(a.key, 'keyDown');
    running.push(new Promise((r) => setTimeout(async () => { await key(a.key, 'keyUp'); r(); }, (a.hold ?? 0.12) * 1000)));
  } else if (a.type === 'move' || a.type === 'click') {
    const steps = 8, sx = mouse.x, sy = mouse.y;
    for (let i = 1; i <= steps; i++) await mouseEv('mouseMoved', sx + (a.x - sx) * i / steps, sy + (a.y - sy) * i / steps, { button: 'none' });
    mouse.x = a.x; mouse.y = a.y;
    if (a.type === 'click') { await mouseEv('mousePressed', a.x, a.y); await new Promise((r) => setTimeout(r, 60)); await mouseEv('mouseReleased', a.x, a.y); }
  } else if (a.type === 'drag') {
    // { "t": 3, "type": "drag", "x": 700, "y": 400, "x2": 1100, "y2": 600, "dur": 1.0 }
    await mouseEv('mouseMoved', a.x, a.y, { button: 'none' });
    await mouseEv('mousePressed', a.x, a.y);
    const n = Math.max(2, Math.round((a.dur ?? 0.8) * 30));
    for (let i = 1; i <= n; i++) {
      await mouseEv('mouseMoved', a.x + (a.x2 - a.x) * i / n, a.y + (a.y2 - a.y) * i / n, { buttons: 1 });
      await new Promise((r) => setTimeout(r, ((a.dur ?? 0.8) * 1000) / n));
    }
    await mouseEv('mouseReleased', a.x2, a.y2);
    mouse.x = a.x2; mouse.y = a.y2;
  } else if (a.type === 'scroll') {
    const n = Math.max(1, Math.round((a.dur ?? 1) * 30));
    for (let i = 0; i < n; i++) {
      await mouseEv('mouseWheel', a.x ?? mouse.x, a.y ?? mouse.y, { deltaX: 0, deltaY: a.dy / n, button: 'none' });
      await new Promise((r) => setTimeout(r, ((a.dur ?? 1) * 1000) / n));
    }
  } else if (a.type === 'eval') {
    const r = await send('Runtime.evaluate', { expression: a.js, returnByValue: true, awaitPromise: true });
    if (a.log) console.error(`[eval t=${a.t}]`, JSON.stringify(r?.result?.value ?? r?.exceptionDetails?.text));
  } else if (a.type === 'shot') {
    // debug snapshot: { "t": 5, "type": "shot", "file": "/abs/path.png" }
    const r = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(a.file, Buffer.from(r.data, 'base64'));
  } else if (a.type === 'clickText') {
    // click the visible element whose text matches a.text (case-insensitive substring)
    const js = `(() => { const want = ${JSON.stringify(a.text)}.toLowerCase();
      const els = [...document.querySelectorAll('button,a,[role=button],div,span,li,label')]
        .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && (e.innerText || '').trim().toLowerCase().includes(want); })
        .sort((p, q) => (p.innerText || '').length - (q.innerText || '').length);
      const e = els[0]; if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`;
    const r = await send('Runtime.evaluate', { expression: js, returnByValue: true });
    const p = r?.result?.value;
    if (!p) { console.error(`[clickText t=${a.t}] not found: ${a.text}`); continue; }
    const steps = 8, sx = mouse.x, sy = mouse.y;
    for (let i = 1; i <= steps; i++) await mouseEv('mouseMoved', sx + (p[0] - sx) * i / steps, sy + (p[1] - sy) * i / steps, { button: 'none' });
    mouse.x = p[0]; mouse.y = p[1];
    await mouseEv('mousePressed', p[0], p[1]); await new Promise((r2) => setTimeout(r2, 60)); await mouseEv('mouseReleased', p[0], p[1]);
  }
}
await Promise.all(running);
await sleepUntil(sec);
await send('Page.stopScreencast');
await new Promise((r) => setTimeout(r, 300));
ws.close(); chrome.kill('SIGKILL');

if (frames.length < 2) { console.error('no frames captured'); process.exit(1); }
// variable-rate frames -> constant 30fps via concat durations
const list = frames.map((fr, i) => {
  const next = frames[i + 1]?.ts ?? fr.ts + 1 / 30;
  return `file '${fr.f}'\nduration ${Math.max(0.001, next - fr.ts).toFixed(4)}`;
}).join('\n') + `\nfile '${frames.at(-1).f}'\n`;
const listFile = path.join(frameDir, 'list.txt');
fs.writeFileSync(listFile, list);
fs.mkdirSync(path.dirname(out), { recursive: true });
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', listFile,
  '-vf', `scale=${W}:${H}:force_original_aspect_ratio=decrease,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2,fps=30`,
  '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'fast', out]);
const span = frames.at(-1).ts - frames[0].ts;
console.log(`Recorded ${out}: ${frames.length} frames over ${span.toFixed(1)}s (~${(frames.length / span).toFixed(1)} fps captured), blocked requests: ${blockedHits}`);
fs.rmSync(frameDir, { recursive: true, force: true });
try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
