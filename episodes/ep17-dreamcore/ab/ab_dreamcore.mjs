import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE = 'https://dan-k391.github.io/dreamcore/';
const ULTRA = 'https://dan-k391.github.io/dreamcore/dreamcore-ultra.html';
const OUT_DIR = '/Users/appgongyong/pureanvil/episodes/ep17-dreamcore/ab';
fs.mkdirSync(OUT_DIR, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ASSET_RE = /\.(png|jpe?g|webp|gif|svg|glb|gltf|obj|fbx|hdr|exr|bin|woff2?|ttf|mp3|wav|ogg)(\?|$)/i;

const JOBS = [
  { name: 'pool-hall-full', url: `${BASE}#7.5,-3,0.75,-0.18`, file: 'ab_b_full.png' },
  { name: 'pool-hall-ultra', url: `${ULTRA}#7.5,-3,0.75,-0.18`, file: 'ab_a_ultra.png' },
  { name: 'sea-colonnade', url: `${BASE}#-2,-21.5,-1.35,0.02`, file: 'shot_sea_colonnade.png' },
  { name: 'night-hall', url: `${BASE}#26.5,-12,-1.75,0.1`, file: 'shot_night_hall.png' },
  { name: 'backrooms', url: `${BASE}#1.9,20,0,0`, file: 'shot_backrooms.png' },
];

async function runJob(job) {
  const udd = fs.mkdtempSync(path.join(os.tmpdir(), `dc-${job.name}-`));
  const chrome = spawn(
    CHROME,
    [
      '--headless=new',
      '--remote-debugging-port=0',
      `--user-data-dir=${udd}`,
      '--window-size=1280,720',
      '--hide-scrollbars',
      '--mute-audio',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--disable-gpu-sandbox',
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
    chrome.on('exit', (code) => rej(new Error(`Chrome exited ${code}: ${b}`)));
  });
  const port = new URL(wsBrowserUrl).port;
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const pageTarget = targets.find((t) => t.type === 'page') || targets[0];
  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  await new Promise((res) => ws.addEventListener('open', res, { once: true }));

  let id = 0;
  const pend = new Map();
  const listeners = new Map();
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pend.has(msg.id)) {
      const { res, rej } = pend.get(msg.id);
      pend.delete(msg.id);
      if (msg.error) rej(msg.error);
      else res(msg.result);
    } else if (msg.method && listeners.has(msg.method)) {
      for (const fn of listeners.get(msg.method)) fn(msg.params);
    }
  });
  const cdp = (method, params = {}) =>
    new Promise((res, rej) => {
      const i = ++id;
      pend.set(i, { res, rej });
      ws.send(JSON.stringify({ id: i, method, params }));
    });
  const on = (method, fn) => {
    if (!listeners.has(method)) listeners.set(method, []);
    listeners.get(method).push(fn);
  };
  const ev = async (expression) => {
    const r = await cdp('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    return r.result?.value;
  };

  const requests = new Map();
  on('Network.responseReceived', (p) => {
    requests.set(p.requestId, { url: p.response.url, status: p.response.status, bytes: 0 });
  });
  on('Network.loadingFinished', (p) => {
    if (requests.has(p.requestId)) requests.get(p.requestId).bytes = p.encodedDataLength || 0;
  });

  await cdp('Page.enable');
  await cdp('Network.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });

  const t0 = Date.now();
  await cdp('Page.navigate', { url: job.url });

  let booted = false;
  for (let i = 0; i < 180; i++) {
    await sleep(500);
    const st = await ev(`(() => {
      const menu = document.getElementById('menu');
      const hasBig = Array.from(document.querySelectorAll('canvas')).some(c => c.width >= 300);
      return { isBoot: menu?.hasAttribute('data-boot') ?? false, hasBig };
    })()`);
    if (st && !st.isBoot && st.hasBig) {
      booted = true;
      break;
    }
  }
  const startupMs = Date.now() - t0;

  // Hide UI overlays for clean screenshot
  await ev(`(() => {
    const st = document.createElement('style');
    st.textContent = '#menu,#o,#h,#x,#p,#f,#g,#n { display: none !important; opacity: 0 !important; pointer-events: none !important; }';
    document.head.appendChild(st);
  })()`);
  await sleep(1200);

  const perf = await ev(`(async () => {
    const gaps = [];
    let last = performance.now();
    await new Promise(resolve => {
      let n = 0;
      function tick(now) {
        if (n > 0) gaps.push(now - last);
        last = now;
        if (++n >= 24) resolve();
        else requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
    const sorted = gaps.slice().sort((a, b) => a - b);
    const mainCanvas = Array.from(document.querySelectorAll('canvas')).sort((a, b) => b.width - a.width)[0];
    return {
      medianFrameMs: sorted.length ? +sorted[Math.floor(sorted.length * 0.5)].toFixed(1) : null,
      p95FrameMs: sorted.length ? +sorted[Math.floor(sorted.length * 0.95)].toFixed(1) : null,
      canvasW: mainCanvas?.width || 0,
      canvasH: mainCanvas?.height || 0,
    };
  })()`);

  const { data } = await cdp('Page.captureScreenshot', { format: 'png' });
  const outPath = path.join(OUT_DIR, job.file);
  fs.writeFileSync(outPath, Buffer.from(data, 'base64'));
  const fileBytes = fs.statSync(outPath).size;

  const reqList = Array.from(requests.values());
  const externalAssets = reqList.filter((r) => ASSET_RE.test(r.url)).length;
  const totalBytes = reqList.reduce((a, r) => a + r.bytes, 0);

  ws.close();
  chrome.kill('SIGKILL');
  fs.rmSync(udd, { recursive: true, force: true });

  const row = {
    name: job.name,
    url: job.url,
    file: job.file,
    fileBytes,
    booted,
    startupMs,
    requestCount: reqList.length,
    totalBytes,
    externalAssets,
    ...perf,
  };
  console.log(JSON.stringify(row));
  return row;
}

const results = [];
for (const j of JOBS) {
  results.push(await runJob(j));
}
fs.writeFileSync(path.join(OUT_DIR, 'ab_results.json'), JSON.stringify(results, null, 2));
process.exit(0);
