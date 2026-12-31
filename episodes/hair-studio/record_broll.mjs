#!/usr/bin/env node
/**
 * Record 5 real interactive 15fps 1920x1080 B-roll sequences from live hair-studio v17
 * via headless Chrome CDP (zero npm deps).
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const CHROME_BIN = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const APP_URL = 'http://127.0.0.1:8787/hair-studio/?v=17';
const BROLL_ROOT = '/Users/appgongyong/pureanvil/episodes/hair-studio/broll';
const MEDIA_ROOT = '/Users/appgongyong/pureanvil/episodes/hair-studio/media';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pa-hair-broll-'));
  const chrome = spawn(CHROME_BIN, [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${userDataDir}`,
    '--window-size=1920,1080',
    '--force-device-scale-factor=1',
    '--hide-scrollbars',
    '--no-first-run',
    '--use-gl=angle',
    '--use-angle=swiftshader-webgl',
    '--enable-webgl',
    APP_URL,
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
  let pageWsUrl = null;
  for (let i = 0; i < 40; i++) {
    const list = await fetch(`${httpBase}/json/list`).then((r) => r.json());
    const p = list.find((t) => t.type === 'page');
    if (p?.webSocketDebuggerUrl) { pageWsUrl = p.webSocketDebuggerUrl; break; }
    await sleep(100);
  }
  if (!pageWsUrl) throw new Error('No page websocket found');

  const ws = new WebSocket(pageWsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let msgId = 0;
  const pending = new Map();
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message));
      else resolve(msg.result);
    }
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++msgId;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
  const evalJs = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.text);
    return r.result?.value;
  };

  await send('Page.enable');
  await send('DOM.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });

  // Wait for MediaPipe initial detection to finish
  for (let i = 0; i < 80; i++) {
    const st = await evalJs(`document.querySelector('#statusText')?.textContent || ''`);
    if (st.includes('偵測完成')) break;
    await sleep(250);
  }
  await sleep(400);
  console.log('App ready!');

  const captureFrame = async (outFile) => {
    const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 88 });
    fs.writeFileSync(outFile, Buffer.from(data, 'base64'));
  };

  const recordFrames = async (dirName, count, stepFn) => {
    const outDir = path.join(BROLL_ROOT, dirName);
    fs.rmSync(outDir, { recursive: true, force: true });
    fs.mkdirSync(outDir, { recursive: true });
    for (let i = 0; i < count; i++) {
      if (stepFn) await stepFn(i, count);
      await sleep(30);
      const fname = `frame_${String(i + 1).padStart(4, '0')}.jpg`;
      await captureFrame(path.join(outDir, fname));
    }
    console.log(`Recorded ${dirName}: ${count} frames`);
  };

  const setFileOnInput = async (selector, filePath) => {
    const { root } = await send('DOM.getDocument', { depth: -1 });
    const { nodeId } = await send('DOM.querySelector', { nodeId: root.nodeId, selector });
    await send('DOM.setFileInputFiles', { nodeId, files: [filePath] });
  };

  const waitStatus = async (substr) => {
    for (let i = 0; i < 60; i++) {
      const st = await evalJs(`document.querySelector('#statusText')?.textContent || ''`);
      if (st.includes(substr)) return true;
      await sleep(200);
    }
    return false;
  };

  // === SEQ 1: Real-time Hair Dye + Split Wipe ===
  await evalJs(`document.querySelector('#resetAllBtn').click(); document.querySelector('[data-tab="color"]').click();`);
  await sleep(250);
  const dyeSeq = ['jet-black', 'ash-brown', 'milk-tea', 'honey-blonde', 'midnight-blue'];
  await recordFrames('seq_dye_wipe', 75, async (i) => {
    if (i === 0) await evalJs(`document.querySelector('[data-id="milk-tea"]').click();`);
    if (i === 12) await evalJs(`document.querySelector('#splitCompareBtn').click();`);
    if (i >= 12 && i < 42) {
      const p = 0.18 + 0.64 * (0.5 - 0.5 * Math.cos(((i - 12) / 30) * Math.PI * 2));
      await evalJs(`(() => {
        const c = document.querySelector('#stageCanvas');
        const r = c.getBoundingClientRect();
        const x = r.left + r.width * ${p.toFixed(3)};
        const y = r.top + r.height * 0.5;
        document.querySelector('#stageWrap').dispatchEvent(new PointerEvent('pointerdown', { clientX: x, clientY: y, bubbles: true }));
        window.dispatchEvent(new PointerEvent('pointermove', { clientX: x, clientY: y, bubbles: true }));
        window.dispatchEvent(new PointerEvent('pointerup', { clientX: x, clientY: y, bubbles: true }));
      })()`);
    }
    if (i === 42) await evalJs(`document.querySelector('#splitCompareBtn').click();`);
    if (i === 45) await evalJs(`document.querySelector('[data-id="ash-brown"]').click();`);
    if (i === 55) await evalJs(`document.querySelector('[data-id="honey-blonde"]').click();`);
    if (i === 65) await evalJs(`document.querySelector('[data-id="midnight-blue"]').click();`);
  });

  // === SEQ 2: Beard Growing Live (presets + density/length/gray sliders) ===
  await evalJs(`document.querySelector('#resetAllBtn').click(); document.querySelector('[data-tab="beard"]').click();`);
  await sleep(250);
  await recordFrames('seq_beard_grow', 75, async (i) => {
    if (i === 4) await evalJs(`document.querySelector('.beard-card[data-id="stubble"]').click();`);
    if (i === 16) await evalJs(`document.querySelector('.beard-card[data-id="goatee"]').click();`);
    if (i === 28) await evalJs(`document.querySelector('.beard-card[data-id="short-boxed"]').click();`);
    if (i === 40) await evalJs(`document.querySelector('.beard-card[data-id="full-beard"]').click();`);
    if (i >= 45 && i < 60) {
      const g = Math.round(((i - 45) / 14) * 35);
      await evalJs(`(() => { const s = document.querySelector('#beardGray'); s.value = ${g}; s.dispatchEvent(new Event('input', { bubbles: true })); })()`);
    }
    if (i >= 60) {
      const d = Math.round(92 - ((i - 60) / 14) * 35);
      await evalJs(`(() => { const s = document.querySelector('#beardDensity'); s.value = ${d}; s.dispatchEvent(new Event('input', { bubbles: true })); })()`);
    }
  });

  // === SEQ 3: 24-Style Male + Female Rapid Live Parade ===
  await evalJs(`document.querySelector('#resetAllBtn').click(); document.querySelector('[data-tab="hair"]').click();`);
  await sleep(250);
  const maleParade = ['m-comma', 'm-chestnut', 'm-pompadour', 'm-curtain', 'm-wolf', 'm-shaggy'];
  const femaleParade = ['f-pixie', 'f-tomboy', 'f-clavicle', 'f-hushcut', 'f-waves', 'f-straight'];
  await recordFrames('seq_hair_parade', 96, async (i) => {
    if (i < 48 && i % 8 === 0) {
      const id = maleParade[Math.floor(i / 8)];
      await evalJs(`document.querySelector('.hair-card[data-id="${id}"]')?.click();`);
    }
    if (i === 48) {
      await evalJs(`document.querySelector('#resetAllBtn').click(); document.querySelector('.demo-btn[data-demo="female"]').click();`);
      await waitStatus('偵測完成');
      await sleep(150);
    }
    if (i >= 48 && (i - 48) % 8 === 0) {
      const id = femaleParade[Math.floor((i - 48) / 8)];
      await evalJs(`document.querySelector('.hair-card[data-id="${id}"]')?.click();`);
    }
  });

  // === SEQ 4: Live Celebrity Reference Extraction (Male + Split + Female) ===
  await evalJs(`document.querySelector('#resetAllBtn').click(); document.querySelector('.demo-btn[data-demo="male"]').click(); document.querySelector('[data-tab="hair"]').click();`);
  await waitStatus('偵測完成');
  await sleep(150);
  await recordFrames('seq_star_extract', 75, async (i) => {
    if (i === 6) {
      await setFileOnInput('#refHairInput', path.join(MEDIA_ROOT, 'star_male_ref.jpg'));
      await waitStatus('擷取成功');
      await sleep(150);
    }
    if (i === 18) await evalJs(`document.querySelector('#splitCompareBtn').click();`);
    if (i >= 18 && i < 42) {
      const p = 0.22 + 0.56 * (0.5 - 0.5 * Math.cos(((i - 18) / 24) * Math.PI * 2));
      await evalJs(`(() => {
        const c = document.querySelector('#stageCanvas');
        const r = c.getBoundingClientRect();
        const x = r.left + r.width * ${p.toFixed(3)};
        const y = r.top + r.height * 0.5;
        document.querySelector('#stageWrap').dispatchEvent(new PointerEvent('pointerdown', { clientX: x, clientY: y, bubbles: true }));
        window.dispatchEvent(new PointerEvent('pointermove', { clientX: x, clientY: y, bubbles: true }));
        window.dispatchEvent(new PointerEvent('pointerup', { clientX: x, clientY: y, bubbles: true }));
      })()`);
    }
    if (i === 42) {
      await evalJs(`document.querySelector('#resetAllBtn').click(); document.querySelector('.demo-btn[data-demo="female"]').click();`);
      await waitStatus('偵測完成');
      await sleep(150);
    }
    if (i === 50) {
      await setFileOnInput('#refHairInput', path.join(MEDIA_ROOT, 'star_female_ref.jpg'));
      await waitStatus('擷取成功');
      await sleep(150);
    }
  });

  // === SEQ 5: Face Analysis + Salon Card Modal ===
  await evalJs(`document.querySelector('[data-tab="card"]').click();`);
  await sleep(250);
  await recordFrames('seq_salon_card', 45, async (i) => {
    if (i === 12) await evalJs(`document.querySelector('#hairTextureSelect').value = '細軟扁塌髮'; document.querySelector('#hairTextureSelect').dispatchEvent(new Event('change'));`);
    if (i === 22) await evalJs(`document.querySelector('#exportCardBtn').click();`);
  });

  ws.close();
  chrome.kill();
  fs.rmSync(userDataDir, { recursive: true, force: true });
  console.log('ALL 5 INTERACTIVE B-ROLL SEQUENCES RECORDED!');
}

main().catch((e) => { console.error(e); process.exit(1); });
