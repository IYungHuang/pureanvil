import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const CHROME_BIN = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const OUT_DIR = path.join(import.meta.dirname, 'gp_frames');
fs.mkdirSync(OUT_DIR, { recursive: true });

async function cdpSession(url, width = 1920, height = 1080) {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pa-nc-'));
  const chrome = spawn(CHROME_BIN, [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${userDataDir}`,
    `--window-size=${width},${height}`,
    '--force-device-scale-factor=1',
    '--hide-scrollbars',
    '--force-dark-mode',
    '--no-first-run',
    '--autoplay-policy=no-user-gesture-required',
    url,
  ], { stdio: ['ignore', 'pipe', 'pipe'] });

  const wsEndpoint = await new Promise((resolve, reject) => {
    let buf = '';
    chrome.stderr.on('data', (c) => {
      buf += c.toString();
      const m = buf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) resolve(m[1]);
    });
    chrome.on('exit', (code) => reject(new Error(`Chrome exited (${code}): ${buf}`)));
  });

  const httpBase = wsEndpoint.replace(/^ws:\/\//, 'http://').replace(/\/devtools\/browser\/.*$/, '');
  let pageWs = null;
  for (let i = 0; i < 60; i++) {
    const list = await fetch(`${httpBase}/json/list`).then((r) => r.json());
    const p = list.find((t) => t.type === 'page');
    if (p?.webSocketDebuggerUrl) { pageWs = p.webSocketDebuggerUrl; break; }
    await new Promise((r) => setTimeout(r, 100));
  }

  const ws = new WebSocket(pageWs);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let id = 1;
  const pending = new Map();
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message));
      else resolve(msg.result);
    }
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const myId = id++;
    pending.set(myId, { resolve, reject });
    ws.send(JSON.stringify({ id: myId, method, params }));
  });

  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  return {
    send,
    evalJs: async (expression) => {
      const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      return r.result?.value;
    },
    shot: async (filePath, quality = 88) => {
      const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality });
      fs.writeFileSync(filePath, Buffer.from(data, 'base64'));
    },
    close: () => {
      try { ws.close(); } catch {}
      try { chrome.kill('SIGKILL'); } catch {}
      fs.rmSync(userDataDir, { recursive: true, force: true });
    },
  };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function captureNanocodecDemo() {
  console.log('Opening https://cribbinsb.github.io/nanocodec/ ...');
  const s = await cdpSession('https://cribbinsb.github.io/nanocodec/', 1920, 1080);
  try {
    // Wait for WASM demo to finish "Starting..."
    for (let i = 0; i < 40; i++) {
      await sleep(500);
      const ready = await s.evalJs(`(() => {
        const txt = document.body.innerText || '';
        const canvases = [...document.querySelectorAll('canvas')].filter(c => c.width > 100 && c.height > 100);
        return { starting: txt.includes('Starting…'), canvasCount: canvases.length, buttons: [...document.querySelectorAll('button')].map(b => b.innerText.trim()).filter(Boolean).slice(0, 25) };
      })()`);
      if (!ready.starting && ready.canvasCount > 0) {
        console.log('Demo ready:', JSON.stringify(ready));
        break;
      }
      if (i === 39) console.log('Demo timeout state:', JSON.stringify(ready));
    }

    await sleep(1500);
    // Scroll down slightly so the comparison stage fills the 1920x1080 viewport cleanly
    await s.evalJs(`(() => {
      const canvases = [...document.querySelectorAll('canvas')].filter(c => c.width > 100);
      if (canvases[0]) canvases[0].scrollIntoView({ behavior: 'instant', block: 'center' });
    })()`);
    await sleep(600);

    // Click "Blocks & PSNR map" or "Analysis" preset if available
    const clickedBlocks = await s.evalJs(`(() => {
      const els = [...document.querySelectorAll('button, [role="button"], a, label')];
      const target = els.find(e => /blocks|psnr/i.test(e.innerText || ''));
      if (target) { target.click(); return target.innerText.trim(); }
      return null;
    })()`);
    console.log('Clicked Blocks/PSNR:', clickedBlocks);
    await sleep(1500);

    // Capture 45 live frames of D1 (Blocks & PSNR map / side-by-side comparison)
    for (let i = 1; i <= 45; i++) {
      await s.shot(path.join(OUT_DIR, `d1_${String(i).padStart(4, '0')}.jpg`));
      await sleep(90);
    }
    console.log('Captured 45 frames of D1 (Blocks & PSNR)');

    // Click "Packet loss + LTR" if available
    const clickedLoss = await s.evalJs(`(() => {
      const els = [...document.querySelectorAll('button, [role="button"], a, label')];
      const target = els.find(e => /packet loss|ltr/i.test(e.innerText || ''));
      if (target) { target.click(); return target.innerText.trim(); }
      return null;
    })()`);
    console.log('Clicked Packet loss + LTR:', clickedLoss);
    await sleep(1500);

    // Capture 45 live frames of D2 (Packet loss + LTR)
    for (let i = 1; i <= 45; i++) {
      await s.shot(path.join(OUT_DIR, `d2_${String(i).padStart(4, '0')}.jpg`));
      await sleep(90);
    }
    console.log('Captured 45 frames of D2 (Packet loss + LTR)');
  } finally {
    s.close();
  }
}

async function captureThreeDaysDoc() {
  console.log('Opening three-days.md on GitHub ...');
  const s = await cdpSession('https://github.com/cribbinsb/nanocodec/blob/main/docs/three-days.md', 1440, 900);
  try {
    await sleep(3000);
    await s.evalJs(`(() => {
      const el = [...document.querySelectorAll('pre, code, p, h2')].find(e => (e.innerText || '').includes('dcpu or 0.0'));
      if (el) el.scrollIntoView({ behavior: 'instant', block: 'center' });
    })()`);
    await sleep(800);
    await s.shot(path.join(OUT_DIR, 'three_days.jpg'), 92);
    console.log('Captured three_days.jpg');
  } finally {
    s.close();
  }
}

await captureNanocodecDemo();
await captureThreeDaysDoc();
process.exit(0);
