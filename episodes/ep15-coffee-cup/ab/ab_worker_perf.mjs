import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const URL_ = 'https://suvakov.github.io/vibes/CoffeeCupNavigation/index.html';
const OUT_DIR = '/Users/appgongyong/pureanvil/episodes/ep15-coffee-cup/ab';
fs.mkdirSync(OUT_DIR, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function runMode(modeName, disableWorker) {
  const udd = fs.mkdtempSync(path.join(os.tmpdir(), `coffee-${modeName}-`));
  const chrome = spawn(
    CHROME,
    [
      '--headless=new',
      '--remote-debugging-port=0',
      `--user-data-dir=${udd}`,
      '--window-size=1440,1000',
      '--hide-scrollbars',
      '--mute-audio',
      'about:blank',
    ],
    { stdio: ['ignore', 'pipe', 'pipe'] }
  );

  const wsBrowserUrl = await new Promise((res, rej) => {
    let b = '';
    chrome.stderr.on('data', (c) => {
      b += c;
      const m = b.match(/DevTools listening on (ws:\/\/\S+)/);
      if (m) res(m[1]);
    });
    chrome.on('exit', rej);
  });

  const port = new URL(wsBrowserUrl).port;
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const pageTarget = targets.find((t) => t.type === 'page') || targets[0];
  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  await new Promise((res) => ws.addEventListener('open', res, { once: true }));

  let id = 0;
  const pend = new Map();
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pend.has(msg.id)) {
      const { res, rej } = pend.get(msg.id);
      pend.delete(msg.id);
      if (msg.error) rej(msg.error);
      else res(msg.result);
    }
  });
  const cdp = (method, params = {}) =>
    new Promise((res, rej) => {
      const i = ++id;
      pend.set(i, { res, rej });
      ws.send(JSON.stringify({ id: i, method, params }));
    });
  const ev = async (expression) => {
    const r = await cdp('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    return r.result?.value;
  };

  await cdp('Page.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });

  if (disableWorker) {
    await cdp('Page.addScriptToEvaluateOnNewDocument', {
      source: 'Object.defineProperty(window, "Worker", { value: undefined, configurable: false });',
    });
  }

  await cdp('Page.navigate', { url: URL_ });
  await sleep(2500);

  // Start rAF jank monitor, then trigger heavy City drive (N=120) solve
  const metrics = await ev(`(async () => {
    const gaps = [];
    const longTasks = [];
    let running = true;
    let last = performance.now();
    const obs = new PerformanceObserver((list) => {
      for (const e of list.getEntries()) longTasks.push(e.duration);
    });
    try { obs.observe({ type: 'longtask', buffered: false }); } catch {}
    function tick(now) {
      if (!running) return;
      gaps.push(now - last);
      last = now;
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);

    const t0 = performance.now();
    const btn = document.querySelector('button[data-v="city"]');
    if (btn) btn.click();

    // Wait up to 8s for progress bar to hit 100%
    while (performance.now() - t0 < 8000) {
      const w = parseFloat(document.getElementById('prog')?.style.width || '0');
      if (w >= 99.9 && performance.now() - t0 > 500) break;
      await new Promise(r => setTimeout(r, 40));
    }
    const solveMs = performance.now() - t0;
    await new Promise(r => setTimeout(r, 300));
    running = false;
    try { obs.disconnect(); } catch {}

    const sorted = gaps.slice(1).sort((a, b) => a - b);
    const maxGap = sorted.length ? sorted[sorted.length - 1] : 0;
    const p95Gap = sorted.length ? sorted[Math.floor(sorted.length * 0.95)] : 0;
    const medianGap = sorted.length ? sorted[Math.floor(sorted.length * 0.5)] : 0;
    const framesOver50 = sorted.filter(g => g > 50).length;
    const totalFrames = sorted.length;
    const progWidth = document.getElementById('prog')?.style.width || '';
    const bestText = document.getElementById('best')?.textContent || '';
    const ansText = document.getElementById('anstext')?.textContent || '';
    return {
      workerAvailable: typeof Worker !== 'undefined',
      solveMs: +solveMs.toFixed(1),
      progWidth,
      totalFrames,
      medianGapMs: +medianGap.toFixed(1),
      p95GapMs: +p95Gap.toFixed(1),
      maxGapMs: +maxGap.toFixed(1),
      framesOver50,
      longTaskCount: longTasks.length,
      maxLongTaskMs: longTasks.length ? +Math.max(...longTasks).toFixed(1) : 0,
      totalLongTaskMs: +longTasks.reduce((a, b) => a + b, 0).toFixed(1),
      bestText,
      ansText,
    };
  })()`);

  if (!disableWorker) {
    // Capture live UI screenshot with Worker enabled (City drive finished)
    await sleep(400);
    const { data } = await cdp('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(OUT_DIR, 'coffee_live_ui.png'), Buffer.from(data, 'base64'));
  }

  ws.close();
  chrome.kill('SIGKILL');
  fs.rmSync(udd, { recursive: true, force: true });
  return metrics;
}

const groupA = await runMode('main-thread', true);
console.log('Group A (Main-Thread fallback):', JSON.stringify(groupA, null, 2));
const groupB = await runMode('web-worker', false);
console.log('Group B (Web Worker enabled):', JSON.stringify(groupB, null, 2));

fs.writeFileSync(
  path.join(OUT_DIR, 'worker_perf_results.json'),
  JSON.stringify({ groupA_mainThread: groupA, groupB_webWorker: groupB }, null, 2)
);
process.exit(0);
