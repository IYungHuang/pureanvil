import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const CHROME_BIN = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SKILL_DIR = path.resolve(__dirname, '..');
const PROJECT_ROOT = path.resolve(SKILL_DIR, '../../..');

function mimeFor(p) {
  const ext = path.extname(p).toLowerCase();
  if (ext === '.html') return 'text/html; charset=utf-8';
  if (ext === '.css') return 'text/css; charset=utf-8';
  if (ext === '.png') return 'image/png';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.svg') return 'image/svg+xml';
  return 'application/octet-stream';
}

export async function renderThumbnail({ workDir, htmlFile, outFile, width = 1920, height = 1080 }) {
  const server = http.createServer((req, res) => {
    const cleanUrl = decodeURIComponent(req.url.split('?')[0]);
    let filePath;
    if (cleanUrl.startsWith('/skill-res/')) {
      filePath = path.join(SKILL_DIR, 'resources', cleanUrl.slice('/skill-res/'.length));
    } else if (cleanUrl.startsWith('/project-assets/')) {
      filePath = path.join(PROJECT_ROOT, 'docs/assets', cleanUrl.slice('/project-assets/'.length));
    } else {
      filePath = path.join(workDir, cleanUrl === '/' ? htmlFile : cleanUrl.slice(1));
    }
    if (!fs.existsSync(filePath)) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': mimeFor(filePath) });
    fs.createReadStream(filePath).pipe(res);
  });

  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pa-thumb-'));

  const chrome = spawn(CHROME_BIN, [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${userDataDir}`,
    `--window-size=${width},${height}`,
    '--force-device-scale-factor=1',
    '--hide-scrollbars',
    '--no-first-run',
    `http://127.0.0.1:${port}/${htmlFile}`,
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
    const p = list.find((t) => t.type === 'page' && t.url.includes(htmlFile));
    if (p?.webSocketDebuggerUrl) { pageWs = p.webSocketDebuggerUrl; break; }
    await new Promise((r) => setTimeout(r, 100));
  }

  const ws = new WebSocket(pageWs);
  await new Promise((r, rej) => {
    ws.addEventListener('open', r, { once: true });
    ws.addEventListener('error', rej, { once: true });
  });

  let seq = 1;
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
    const id = seq++;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });

  // Wait for all images & fonts
  await send('Runtime.evaluate', {
    expression: `Promise.all([
      document.fonts.ready,
      ...Array.from(document.images).map(img => img.complete ? Promise.resolve() : new Promise(r => { img.onload = r; img.onerror = r; }))
    ])`,
    awaitPromise: true,
  });
  await new Promise((r) => setTimeout(r, 150));

  const isPng = outFile.toLowerCase().endsWith('.png');
  const shot = await send('Page.captureScreenshot', isPng
    ? { format: 'png' }
    : { format: 'jpeg', quality: 94 });
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, Buffer.from(shot.data, 'base64'));

  ws.close();
  chrome.kill('SIGKILL');
  server.close();
  try { fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch {}
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [workDir, htmlFile, outFile] = process.argv.slice(2);
  if (!workDir || !htmlFile || !outFile) {
    console.error('Usage: node render_thumbnail.mjs <workDir> <htmlFile> <outFile.jpg|png>');
    process.exit(1);
  }
  await renderThumbnail({
    workDir: path.resolve(workDir),
    htmlFile,
    outFile: path.resolve(outFile),
  });
  const sz = (fs.statSync(path.resolve(outFile)).size / 1024).toFixed(1);
  console.log(`Rendered YouTube thumbnail (${sz} KB) -> ${path.resolve(outFile)}`);
}
