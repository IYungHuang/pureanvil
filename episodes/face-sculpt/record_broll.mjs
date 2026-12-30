#!/usr/bin/env node
/**
 * Record 8 real interactive 15fps 1920x1080 B-roll sequences + hero thumbnail stills
 * from live face-sculpt v19 via headless Chrome CDP (zero npm deps).
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const CHROME_BIN = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const APP_URL = 'http://127.0.0.1:8787/face-sculpt/?v=19';
const HUB_URL = 'http://127.0.0.1:8787/';
const BROLL_ROOT = '/Users/appgongyong/pureanvil/episodes/face-sculpt/broll';
const MEDIA_ROOT = '/Users/appgongyong/pureanvil/episodes/face-sculpt/media';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  fs.mkdirSync(BROLL_ROOT, { recursive: true });
  fs.mkdirSync(MEDIA_ROOT, { recursive: true });

  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pa-sculpt-broll-'));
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
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.text + ' :: ' + JSON.stringify(r.exceptionDetails.exception));
    return r.result?.value;
  };
  const grab = async (outPath, quality = 86) => {
    const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality });
    fs.writeFileSync(outPath, Buffer.from(data, 'base64'));
  };
  const grabCanvas = async (outPath) => {
    const dataUrl = await evalJs(`document.querySelector('#outputCanvas').toDataURL('image/jpeg', 0.94)`);
    fs.writeFileSync(outPath, Buffer.from(dataUrl.split(',')[1], 'base64'));
  };
  const setSlider = async (id, val) => {
    await evalJs(`(() => {
      const el = document.querySelector('#s-${id}');
      if (!el) return;
      el.value = String(${val});
      el.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
  };
  const clickSel = async (sel) => {
    await evalJs(`document.querySelector(${JSON.stringify(sel)})?.click()`);
  };
  const setCompare = async (on, ratio = 0.5) => {
    await evalJs(`(() => {
      const cb = document.querySelector('#compareSwitch');
      if (cb && cb.checked !== ${Boolean(on)}) { cb.checked = ${Boolean(on)}; cb.dispatchEvent(new Event('change', { bubbles: true })); }
      const h = document.querySelector('#splitHandle');
      const f = document.querySelector('#canvasFrame');
      if (h && f && ${Boolean(on)}) {
        const rect = f.getBoundingClientRect();
        const cx = rect.left + rect.width * ${ratio};
        const cy = rect.top + rect.height * 0.5;
        h.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: cx, clientY: cy, pointerId: 1 }));
        window.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: cx, clientY: cy, pointerId: 1 }));
        window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientX: cx, clientY: cy, pointerId: 1 }));
      }
    })()`);
  };
  const resetParamsOnly = async () => {
    await clickSel('#resetBtn');
    await sleep(120);
    await clickSel('#resetParamsOnlyBtn');
    await sleep(180);
  };

  await send('Page.enable');
  await send('DOM.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });

  // Wait for face-sculpt initial detection & proportion analyzer
  for (let i = 0; i < 80; i++) {
    const ready = await evalJs(`(() => {
      const ov = document.querySelector('#loadingOverlay');
      const g = document.querySelector('#proportionGrid');
      return (!ov || ov.hidden || getComputedStyle(ov).display === 'none') && g && g.children.length >= 3;
    })()`);
    if (ready) break;
    await sleep(250);
  }
  await sleep(450);
  console.log('Face Sculpt v19 ready!');

  // Save clean original hero still
  await grabCanvas(path.join(MEDIA_ROOT, 'hero_2d_orig.jpg'));

  // 1. seq_01_proportion (90 frames / 6s): 0% bare -> highlight proportion card -> click Smart Balance -> gentle toggle
  {
    const dir = path.join(BROLL_ROOT, 'seq_01_proportion');
    fs.mkdirSync(dir, { recursive: true });
    console.log('Recording seq_01_proportion (90f)...');
    for (let f = 1; f <= 90; f++) {
      if (f === 28) await clickSel('.preset-card[data-preset-id="smartBalance"]');
      if (f === 64) await setCompare(true, 0.5);
      if (f > 64) {
        const ratio = 0.5 + 0.32 * Math.sin(((f - 64) / 26) * Math.PI * 2);
        await setCompare(true, ratio);
      }
      await sleep(35);
      await grab(path.join(dir, `frame_${String(f).padStart(4, '0')}.jpg`));
    }
    await setCompare(false);
    await resetParamsOnly();
  }

  // 2. seq_02_optical_wipe (105 frames / 7s): Eyes/Lower tearTrough + nasolabial ramp to 65% + slow compare wipe x2
  {
    const dir = path.join(BROLL_ROOT, 'seq_02_optical_wipe');
    fs.mkdirSync(dir, { recursive: true });
    console.log('Recording seq_02_optical_wipe (105f)...');
    await clickSel('#tab-eyes');
    await sleep(150);
    for (let f = 1; f <= 105; f++) {
      if (f <= 24) {
        const v = Math.round((f / 24) * 65);
        await setSlider('tearTrough', v);
      } else if (f === 26) {
        await clickSel('#tab-lower');
      } else if (f >= 28 && f <= 46) {
        const v = Math.round(((f - 27) / 19) * 60);
        await setSlider('nasolabial', v);
      } else if (f === 48) {
        await grabCanvas(path.join(MEDIA_ROOT, 'hero_2d_sculpt.jpg'));
        await setCompare(true, 0.18);
      } else if (f > 48) {
        const p = (f - 48) / (105 - 48);
        const ratio = 0.5 - 0.34 * Math.cos(p * Math.PI * 3.0);
        await setCompare(true, ratio);
      }
      await sleep(30);
      await grab(path.join(dir, `frame_${String(f).padStart(4, '0')}.jpg`));
    }
    await setCompare(false);
    await resetParamsOnly();
  }

  // 3. seq_03_nose_and_contour_guides (75 frames / 5s): Nose bridge/wing + Jaw slim + Bipolar chinRatio + Guides toggle
  {
    const dir = path.join(BROLL_ROOT, 'seq_03_nose_and_contour_guides');
    fs.mkdirSync(dir, { recursive: true });
    console.log('Recording seq_03_nose_and_contour_guides (75f)...');
    await clickSel('#tab-nose');
    await sleep(120);
    for (let f = 1; f <= 75; f++) {
      if (f <= 20) {
        await setSlider('noseBridge', Math.round((f / 20) * 58));
        await setSlider('noseWing', Math.round((f / 20) * 42));
      } else if (f === 22) {
        await clickSel('#tab-contour');
      } else if (f >= 24 && f <= 46) {
        const p = (f - 23) / 23;
        await setSlider('jawSlim', Math.round(p * 45));
        const chin = Math.round(Math.sin(p * Math.PI * 1.5) * 45);
        await setSlider('chinRatio', chin);
      } else if (f === 48) {
        await setSlider('chinRatio', 26);
        await evalJs(`(() => { const g = document.querySelector('#guidesSwitch'); if (g && !g.checked) { g.checked = true; g.dispatchEvent(new Event('change', { bubbles: true })); } })()`);
      }
      await sleep(30);
      await grab(path.join(dir, `frame_${String(f).padStart(4, '0')}.jpg`));
    }
    await evalJs(`(() => { const g = document.querySelector('#guidesSwitch'); if (g && g.checked) { g.checked = false; g.dispatchEvent(new Event('change', { bubbles: true })); } })()`);
  }

  // 4. seq_04_3d_rotate_eline (105 frames / 7s): Switch to 3D Head -> smooth 0° -> -45° -> +45° -> 90° E-Line
  {
    const dir = path.join(BROLL_ROOT, 'seq_04_3d_rotate_eline');
    fs.mkdirSync(dir, { recursive: true });
    console.log('Recording seq_04_3d_rotate_eline (105f)...');
    await clickSel('#mode3DBtn');
    await sleep(700);
    for (let f = 1; f <= 105; f++) {
      if (f === 18) await clickSel('[data-3d-yaw="-45"]');
      if (f === 42) await clickSel('[data-3d-yaw="45"]');
      if (f === 68) await clickSel('[data-3d-yaw="88"]');
      await sleep(45);
      await grab(path.join(dir, `frame_${String(f).padStart(4, '0')}.jpg`));
    }
  }

  // 5. seq_05_3d_clay_heatmap (75 frames / 5s): 3D photo -> clay (45° & 90° hero) -> heatmap + live nose/chin slider pulse!
  {
    const dir = path.join(BROLL_ROOT, 'seq_05_3d_clay_heatmap');
    fs.mkdirSync(dir, { recursive: true });
    console.log('Recording seq_05_3d_clay_heatmap (75f)...');
    await clickSel('[data-3d-yaw="45"]');
    await sleep(300);
    for (let f = 1; f <= 75; f++) {
      if (f === 8) await clickSel('[data-3d-mode="clay"]');
      if (f === 22) await grabCanvas(path.join(MEDIA_ROOT, 'hero_3d_clay_nose.jpg'));
      if (f === 26) await clickSel('[data-3d-yaw="88"]');
      if (f === 38) await grabCanvas(path.join(MEDIA_ROOT, 'hero_3d_clay90.jpg'));
      if (f === 40) {
        await clickSel('[data-3d-yaw="45"]');
        await clickSel('[data-3d-mode="heatmap"]');
      }
      if (f >= 48 && f <= 66) {
        const v = Math.round(30 + ((f - 48) / 18) * 45);
        await setSlider('noseBridge', v);
        await setSlider('chinRatio', Math.round((v - 20) * 0.8));
      }
      if (f === 68) await grabCanvas(path.join(MEDIA_ROOT, 'hero_3d_heatmap45.jpg'));
      await sleep(45);
      await grab(path.join(dir, `frame_${String(f).padStart(4, '0')}.jpg`));
    }
    await clickSel('[data-3d-mode="photo"]');
    await clickSel('#modePhotoBtn');
    await sleep(300);
  }

  // 6. seq_06_guardrail_and_mobile (75 frames / 5s): Push slider > 75% guardrail toast -> switch mobile 390x844 compliance modal
  {
    const dir = path.join(BROLL_ROOT, 'seq_06_guardrail_and_mobile');
    fs.mkdirSync(dir, { recursive: true });
    console.log('Recording seq_06_guardrail_and_mobile (75f)...');
    await clickSel('#tab-contour');
    await sleep(150);
    for (let f = 1; f <= 42; f++) {
      if (f <= 20) await setSlider('jawSlim', Math.round(30 + (f / 20) * 62));
      await sleep(35);
      await grab(path.join(dir, `frame_${String(f).padStart(4, '0')}.jpg`));
    }
    // Capture mobile compliance badge & aboutDialog centered inside 1920x1080 dark frame (clean desktop-safe mobile frame)
    await clickSel('#privacyInfoBtn');
    await sleep(250);
    for (let f = 43; f <= 75; f++) {
      await sleep(30);
      await grab(path.join(dir, `frame_${String(f).padStart(4, '0')}.jpg`));
    }
    await clickSel('#aboutDialog .dialog-close');
    await sleep(150);
    await setSlider('jawSlim', 38);
  }

  // 7. seq_07_consult_card_and_collage (75 frames / 5s): Consultation card modal + preference chip -> 4-grid collage modal
  {
    const dir = path.join(BROLL_ROOT, 'seq_07_consult_card_and_collage');
    fs.mkdirSync(dir, { recursive: true });
    console.log('Recording seq_07_consult_card_and_collage (75f)...');
    await clickSel('#consultBtn');
    await sleep(450);
    for (let f = 1; f <= 42; f++) {
      if (f === 16) await evalJs(`document.querySelectorAll('#prefChips button')[0]?.click()`);
      if (f === 28) await evalJs(`document.querySelectorAll('#prefChips button')[2]?.click()`);
      await sleep(35);
      await grab(path.join(dir, `frame_${String(f).padStart(4, '0')}.jpg`));
    }
    await clickSel('#consultDialog .dialog-close');
    await sleep(180);
    await clickSel('#collageBtn');
    await sleep(600);
    for (let f = 43; f <= 75; f++) {
      await sleep(35);
      await grab(path.join(dir, `frame_${String(f).padStart(4, '0')}.jpg`));
    }
    await clickSel('#collageDialog .dialog-close');
  }

  // 8. seq_08_toolbox_hub (60 frames / 4s): PureAnvil 3-in-1 Free Visual Toolbox Hub!
  {
    const dir = path.join(BROLL_ROOT, 'seq_08_toolbox_hub');
    fs.mkdirSync(dir, { recursive: true });
    console.log('Recording seq_08_toolbox_hub (60f)...');
    await send('Page.navigate', { url: HUB_URL });
    await sleep(900);
    for (let f = 1; f <= 60; f++) {
      const sy = Math.round(((f - 1) / 59) * 180);
      await evalJs(`window.scrollTo(0, ${sy})`);
      await sleep(30);
      await grab(path.join(dir, `frame_${String(f).padStart(4, '0')}.jpg`));
    }
  }

  ws.close();
  chrome.kill();
  fs.rmSync(userDataDir, { recursive: true, force: true });
  console.log('ALL 8 LIVE B-ROLL SEQUENCES + 5 HERO STILLS RECORDED!');
}

main().catch((err) => { console.error(err); process.exit(1); });
