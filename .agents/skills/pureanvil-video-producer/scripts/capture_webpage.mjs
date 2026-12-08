import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const CHROME_BIN = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

export async function captureWebpage({ url, outPng, width = 1440, height = 900, waitMs = 2500 }) {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pa-cap-'));
  const chrome = spawn(CHROME_BIN, [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${userDataDir}`,
    `--window-size=${width},${height}`,
    '--force-device-scale-factor=2',
    '--hide-scrollbars',
    '--force-dark-mode',
    '--no-first-run',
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
  for (let i = 0; i < 40; i++) {
    const list = await fetch(`${httpBase}/json/list`).then((r) => r.json());
    const p = list.find((t) => t.type === 'page');
    if (p?.webSocketDebuggerUrl) { pageWs = p.webSocketDebuggerUrl; break; }
    await new Promise((r) => setTimeout(r, 100));
  }

  const ws = new WebSocket(pageWs);
  await new Promise((r, rej) => {
    ws.addEventListener('open', r, { once: true });
    ws.addEventListener('error', rej, { once: true });
  });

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
  await send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-color-scheme', value: 'dark' }],
  });
  await new Promise((r) => setTimeout(r, waitMs));

  const shot = await send('Page.captureScreenshot', { format: 'png' });
  fs.mkdirSync(path.dirname(outPng), { recursive: true });
  fs.writeFileSync(outPng, Buffer.from(shot.data, 'base64'));

  ws.close();
  chrome.kill('SIGKILL');
  fs.rmSync(userDataDir, { recursive: true, force: true });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [url, outPng] = process.argv.slice(2);
  if (!url || !outPng) {
    console.error('Usage: node capture_webpage.mjs <url> <out.png>');
    process.exit(1);
  }
  await captureWebpage({ url, outPng: path.resolve(outPng) });
  console.log('Captured screenshot ->', path.resolve(outPng));
}
