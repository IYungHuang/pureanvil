import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';

const CHROME_BIN = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const mediaDir = '/Users/appgongyong/pureanvil/episodes/ep02-orikata/media_drop';
const dragonDir = path.join(mediaDir, 'orikata_dragon_frames');
const rawTmpDir = path.join(mediaDir, '_dragon_raw_tmp');
fs.rmSync(rawTmpDir, { recursive: true, force: true });
fs.mkdirSync(rawTmpDir, { recursive: true });
fs.mkdirSync(dragonDir, { recursive: true });

const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pa-rec2-'));
const chrome = spawn(CHROME_BIN, [
  '--headless=new',
  '--remote-debugging-port=0',
  `--user-data-dir=${userDataDir}`,
  '--window-size=1280,820',
  '--enable-webgl',
  '--use-gl=angle',
  '--use-angle=metal',
  '--no-first-run',
  'https://orikata.deeksharungta.com/',
], { stdio: ['ignore', 'pipe', 'pipe'] });

const wsEndpoint = await new Promise((resolve) => {
  let buf = '';
  chrome.stderr.on('data', (c) => {
    buf += c.toString();
    const m = buf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
    if (m) resolve(m[1]);
  });
});
const httpBase = wsEndpoint.replace(/^ws:\/\//, 'http://').replace(/\/devtools\/browser\/.*$/, '');
let pageWs = null;
for (let i = 0; i < 40; i++) {
  const list = await fetch(`${httpBase}/json/list`).then((r) => r.json());
  const p = list.find((t) => t.type === 'page');
  if (p?.webSocketDebuggerUrl) { pageWs = p.webSocketDebuggerUrl; break; }
  await new Promise((r) => setTimeout(r, 100));
}
const ws = new WebSocket(pageWs);
await new Promise((r, rej) => { ws.addEventListener('open', r, { once: true }); ws.addEventListener('error', rej, { once: true }); });
let idSeq = 1;
const pending = new Map();
ws.addEventListener('message', (ev) => {
  const msg = JSON.parse(ev.data.toString());
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    if (msg.error) reject(new Error(JSON.stringify(msg.error)));
    else resolve(msg.result);
  }
});
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = idSeq++;
  pending.set(id, { resolve, reject });
  ws.send(JSON.stringify({ id, method, params }));
});

await send('Page.enable');
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 820, deviceScaleFactor: 1, mobile: false });
await new Promise((r) => setTimeout(r, 2500));

const heroFrames = [];
const foldFrames = [];

async function snapTo(arr) {
  const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 92 });
  arr.push(Buffer.from(shot.data, 'base64'));
}

// === PART A: Hero Finished 3D Dragon ===
console.log('Part A: Switching Hero to DRAGON...');
// Click NEXT until DRAGON appears in Hero (index ~27)
for (let attempt = 0; attempt < 35; attempt++) {
  const titleText = await send('Runtime.evaluate', {
    expression: `document.body.innerText.slice(0, 120)`,
    returnByValue: true,
  });
  if (titleText.result.value.includes('DRAGON')) break;
  await send('Runtime.evaluate', {
    expression: `(() => {
      const b = [...document.querySelectorAll('button.hero__step')].find(el => el.innerText.includes('NEXT'));
      if (b) b.click();
    })()`,
  });
  await new Promise((r) => setTimeout(r, 380));
}

// Dismiss "Tap anywhere for sound" toast cleanly
await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: 80, y: 80, button: 'left', clickCount: 1 });
await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 80, y: 80, button: 'left', clickCount: 1 });
await new Promise((r) => setTimeout(r, 500));

const heroCheck = await send('Runtime.evaluate', {
  expression: `document.body.innerText.slice(0, 120)`,
  returnByValue: true,
});
console.log('Hero check:', heroCheck.result.value.replace(/\n/g, ' | '));

// Gently sweep mouse over Hero 3D Dragon for parallax/lighting showcase (55 frames)
for (let i = 0; i < 55; i++) {
  const ang = (i / 55) * Math.PI * 2;
  const mx = 640 + Math.cos(ang) * 180;
  const my = 420 + Math.sin(ang) * 110;
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: mx, y: my });
  await new Promise((r) => setTimeout(r, 50));
  await snapTo(heroFrames);
}
console.log(`Captured ${heroFrames.length} Part A Hero Dragon frames.`);

// === PART B: Multi-Step Dragon Folding Timelapse ===
console.log('Part B: Navigating to /m/dragon ...');
await send('Page.navigate', { url: 'https://orikata.deeksharungta.com/m/dragon' });
await new Promise((r) => setTimeout(r, 2800));

const box = (await send('Runtime.evaluate', {
  expression: `(() => { const r = document.getElementById('stage').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; })()`,
  returnByValue: true,
})).result.value;

async function dragFold(x0, y0, x1, y1, steps = 22) {
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x0, y: y0 });
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: x0, y: y0, button: 'left', clickCount: 1 });
  for (let s = 1; s <= steps; s++) {
    const t = s / steps;
    const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x0 + (x1 - x0) * ease, y: y0 + (y1 - y0) * ease, button: 'left' });
    await new Promise((r) => setTimeout(r, 45));
    await snapTo(foldFrames);
  }
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: x1, y: y1, button: 'left', clickCount: 1 });
  for (let k = 0; k < 10; k++) {
    await new Promise((r) => setTimeout(r, 50));
    await snapTo(foldFrames);
  }
}

async function clickHelpFold(frames = 42) {
  await send('Runtime.evaluate', { expression: `document.querySelector('.help-btn')?.click()` });
  for (let k = 0; k < frames; k++) {
    await new Promise((r) => setTimeout(r, 55));
    await snapTo(foldFrames);
  }
}

const cx = box.x + box.w * 0.5, cy = box.y + box.h * 0.45;
// Step 1: Fold top corner down to bottom corner
await dragFold(cx, cy - 150, cx, cy + 160, 22);
// Step 2: Fold left corner over to right
await dragFold(cx - 180, cy - 35, cx + 180, cy - 35, 22);

// Steps 3, 4, 5 via "Fold it for me" (3 uses)
for (let i = 0; i < 3; i++) {
  await clickHelpFold(42);
  const st = await send('Runtime.evaluate', { expression: `document.body.innerText.slice(0, 180)`, returnByValue: true });
  console.log(`Fold progress ${i + 1}:`, st.result.value.replace(/\n/g, ' | '));
}

// Flip over to show 3D rotation
await send('Runtime.evaluate', { expression: `document.querySelector('button[title="Flip over"]')?.click()` });
for (let k = 0; k < 28; k++) {
  await new Promise((r) => setTimeout(r, 55));
  await snapTo(foldFrames);
}

console.log(`Captured ${foldFrames.length} Part B Folding frames.`);

// Pack into exactly 239 frames: 55 Part A (Finished 3D Dragon) + 184 Part B (Active Folding Timelapse)
for (const old of fs.readdirSync(dragonDir)) {
  if (old.endsWith('.jpg')) fs.unlinkSync(path.join(dragonDir, old));
}
let outIdx = 1;
for (let i = 0; i < 55; i++) {
  const buf = heroFrames[Math.min(heroFrames.length - 1, i)];
  fs.writeFileSync(path.join(dragonDir, `f_${String(outIdx++).padStart(4, '0')}.jpg`), buf);
}
for (let i = 0; i < 184; i++) {
  const srcIdx = Math.min(foldFrames.length - 1, Math.floor((i / 184) * foldFrames.length));
  fs.writeFileSync(path.join(dragonDir, `f_${String(outIdx++).padStart(4, '0')}.jpg`), foldFrames[srcIdx]);
}
console.log(`Packed ${outIdx - 1} combined Dragon frames -> ${dragonDir}`);

const dragonMp4 = path.join(mediaDir, 'orikata_dragon_demo.mp4');
execFileSync('ffmpeg', [
  '-y', '-framerate', '15', '-i', path.join(dragonDir, 'f_%04d.jpg'),
  '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-r', '30',
  '-movflags', '+faststart',
  dragonMp4,
], { stdio: 'pipe' });
console.log('Rebuilt standalone MP4 ->', dragonMp4);

ws.close();
chrome.kill('SIGKILL');
setTimeout(() => {
  try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
  try { fs.rmSync(rawTmpDir, { recursive: true, force: true }); } catch {}
}, 300);
