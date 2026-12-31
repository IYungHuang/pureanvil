import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE = 'https://dan-k391.github.io/dreamcore/';
const OUT_DIR = '/Users/appgongyong/pureanvil/episodes/ep17-dreamcore/ab';
fs.mkdirSync(OUT_DIR, { recursive: true });

const VIEWS = [
  { name: 'pool-hall', file: 'shot_pool_hall.png', hash: '7.5,-3,0.75,-0.18' },
  { name: 'sea-colonnade', file: 'shot_sea_colonnade.png', hash: '-2,-21.5,-1.35,0.02' },
  { name: 'night-hall', file: 'shot_night_hall.png', hash: '26.5,-12,-1.75,0.1' },
  { name: 'backrooms', file: 'shot_backrooms.png', hash: '1.9,20,0,0' },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ASSET_RE = /\.(png|jpe?g|webp|gif|svg|glb|gltf|obj|fbx|hdr|exr|bin|woff2?|ttf|mp3|wav|ogg)(\?|$)/i;

async function launchChrome() {
  const udd = fs.mkdtempSync(path.join(os.tmpdir(), 'dreamcore-cap-'));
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
    if (r.exceptionDetails) {
      return { __error: r.exceptionDetails.text || JSON.stringify(r.exceptionDetails) };
    }
    return r.result?.value;
  };
  return { chrome, ws, udd, cdp, on, ev };
}

const b = await launchChrome();
const requests = new Map();
const consoleErrors = [];

b.on('Network.responseReceived', (p) => {
  requests.set(p.requestId, {
    url: p.response.url,
    status: p.response.status,
    mime: p.response.mimeType,
    bytes: 0,
  });
});
b.on('Network.loadingFinished', (p) => {
  if (requests.has(p.requestId)) {
    requests.get(p.requestId).bytes = p.encodedDataLength || 0;
  }
});
b.on('Runtime.consoleAPICalled', (p) => {
  if (p.type === 'error') consoleErrors.push(p.args.map((a) => a.value || a.description).join(' '));
});

await b.cdp('Page.enable');
await b.cdp('Network.enable');
await b.cdp('Runtime.enable');
await b.cdp('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });

const firstUrl = `${BASE}#${VIEWS[0].hash}`;
const tStart = Date.now();
await b.cdp('Page.navigate', { url: firstUrl });

let lastProg = '';
let booted = false;
for (let i = 0; i < 180; i++) {
  await sleep(500);
  const st = await b.ev(`(() => {
    const menu = document.getElementById('menu');
    const prog = document.getElementById('boot-progress');
    const status = document.getElementById('boot-status')?.textContent || '';
    const oBtn = document.getElementById('o');
    const canvases = Array.from(document.querySelectorAll('canvas')).map(c => ({ w: c.width, h: c.height }));
    return {
      isBoot: menu?.hasAttribute('data-boot') ?? false,
      prog: prog ? prog.value + '/' + prog.max : 'none',
      status,
      oEnabled: oBtn ? !oBtn.disabled : false,
      oHidden: oBtn ? oBtn.hidden : true,
      canvases,
    };
  })()`);
  const key = `${st?.isBoot}|${st?.prog}|${st?.status}|${st?.canvases?.length}`;
  if (key !== lastProg) {
    lastProg = key;
    console.log(`[${((Date.now() - tStart) / 1000).toFixed(1)}s]`, JSON.stringify(st));
  }
  if (st && !st.isBoot && st.canvases?.some((c) => c.w >= 300)) {
    booted = true;
    break;
  }
}
const startupMs = Date.now() - tStart;
console.log(`Boot finished=${booted} in ${startupMs} ms`);

// Hide UI overlays so screenshots show clean 3D view
await b.ev(`(() => {
  const st = document.createElement('style');
  st.textContent = '#menu,#o,#h,#x,#p,#f,#g,#n { display: none !important; opacity: 0 !important; pointer-events: none !important; }';
  document.head.appendChild(st);
})()`);

const viewResults = [];
for (const v of VIEWS) {
  console.log(`\nCapturing ${v.name} (#${v.hash})...`);
  const nav = await b.ev(`(async () => {
    location.hash = ${JSON.stringify(v.hash)};
    // Wait for cold room streaming & shader compile to settle
    await new Promise(r => setTimeout(r, 3500));
    const gaps = [];
    let last = performance.now();
    await new Promise(resolve => {
      let n = 0;
      function tick(now) {
        if (n > 0) gaps.push(now - last);
        last = now;
        if (++n >= 20) resolve();
        else requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
    const sorted = gaps.slice().sort((a, b) => a - b);
    const fpsText = document.querySelector('#f b')?.textContent?.trim() || null;
    const canvases = Array.from(document.querySelectorAll('canvas')).map(c => ({ w: c.width, h: c.height }));
    return {
      url: location.href,
      medianFrameMs: sorted.length ? +sorted[Math.floor(sorted.length * 0.5)].toFixed(1) : null,
      p95FrameMs: sorted.length ? +sorted[Math.floor(sorted.length * 0.95)].toFixed(1) : null,
      fpsText,
      canvases,
    };
  })()`);
  const { data } = await b.cdp('Page.captureScreenshot', { format: 'png' });
  const outPath = path.join(OUT_DIR, v.file);
  fs.writeFileSync(outPath, Buffer.from(data, 'base64'));
  const size = fs.statSync(outPath).size;
  viewResults.push({ ...v, bytes: size, ...nav });
  console.log(`Saved ${v.file} (${size} bytes) |`, JSON.stringify(nav));
}

const reqList = Array.from(requests.values());
const externalAssets = reqList.filter((r) => ASSET_RE.test(r.url));
const totalBytes = reqList.reduce((a, r) => a + r.bytes, 0);

fs.writeFileSync(
  path.join(OUT_DIR, 'capture_telemetry.json'),
  JSON.stringify(
    {
      baseUrl: BASE,
      booted,
      startupMs,
      network: {
        requestCount: reqList.length,
        totalBytes,
        externalAssetCount: externalAssets.length,
        externalAssets,
        topLargest: reqList.slice().sort((a, b) => b.bytes - a.bytes).slice(0, 12),
      },
      consoleErrors,
      views: viewResults,
    },
    null,
    2
  )
);

b.ws.close();
b.chrome.kill('SIGKILL');
fs.rmSync(b.udd, { recursive: true, force: true });
process.exit(0);
