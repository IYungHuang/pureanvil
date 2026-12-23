import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawn, execFileSync } from 'node:child_process';

const CHROME_BIN = '/usr/bin/google-chrome';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SKILL_DIR = fileURLToPath(new URL('../../.agents/skills/pureanvil-video-producer', import.meta.url));
const PROJECT_ROOT = fileURLToPath(new URL('../..', import.meta.url));

function mimeFor(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.html') return 'text/html; charset=utf-8';
  if (ext === '.css') return 'text/css; charset=utf-8';
  if (ext === '.js' || ext === '.mjs') return 'application/javascript; charset=utf-8';
  if (ext === '.json') return 'application/json; charset=utf-8';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.png') return 'image/png';
  if (ext === '.svg') return 'image/svg+xml';
  return 'application/octet-stream';
}

export async function renderHtmlToVideo({
  rootDir,
  htmlFile,
  gpFramesDir = path.join(rootDir, 'gp_frames'),
  width,
  height,
  fps = 30,
  durationSec,
  outSilentMp4,
}) {
  const server = http.createServer((req, res) => {
    const cleanUrl = decodeURIComponent(req.url.split('?')[0]);
    let filePath;
    if (cleanUrl.startsWith('/skill-res/')) {
      filePath = path.join(SKILL_DIR, 'resources', cleanUrl.slice('/skill-res/'.length));
    } else if (cleanUrl.startsWith('/project-assets/')) {
      filePath = path.join(PROJECT_ROOT, 'docs/assets', cleanUrl.slice('/project-assets/'.length));
    } else if (cleanUrl.startsWith('/gp/')) {
      filePath = path.join(gpFramesDir, path.basename(cleanUrl));
    } else {
      filePath = path.join(rootDir, cleanUrl === '/' ? htmlFile : cleanUrl.slice(1));
    }

    if (!fs.existsSync(filePath)) {
      res.writeHead(404);
      res.end('Not found: ' + cleanUrl);
      return;
    }
    res.writeHead(200, {
      'Content-Type': mimeFor(filePath),
      'Cache-Control': 'public, max-age=3600',
    });
    fs.createReadStream(filePath).pipe(res);
  });

  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;

  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pureanvil-chrome-'));
  const chrome = spawn(CHROME_BIN, [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--disable-dev-shm-usage',
    '--remote-debugging-port=0',
    `--user-data-dir=${userDataDir}`,
    `--window-size=${width},${height}`,
    '--force-device-scale-factor=1',
    '--hide-scrollbars',
    '--mute-audio',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
    `http://127.0.0.1:${port}/${htmlFile}`,
  ], { stdio: ['ignore', 'pipe', 'pipe'] });

  const wsEndpoint = await new Promise((resolve, reject) => {
    let stderrBuf = '';
    chrome.stderr.on('data', (chunk) => {
      stderrBuf += chunk.toString();
      const m = stderrBuf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) resolve(m[1]);
    });
    chrome.on('exit', (code) => reject(new Error(`Chrome exited early (${code}):\n${stderrBuf}`)));
  });

  const httpBase = wsEndpoint.replace(/^ws:\/\//, 'http://').replace(/\/devtools\/browser\/.*$/, '');
  let pageWsUrl = null;
  for (let attempt = 0; attempt < 40; attempt++) {
    const targets = await fetch(`${httpBase}/json/list`).then((r) => r.json());
    const page = targets.find((t) => t.type === 'page' && t.url.includes(htmlFile));
    if (page?.webSocketDebuggerUrl) {
      pageWsUrl = page.webSocketDebuggerUrl;
      break;
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  if (!pageWsUrl) throw new Error('Could not find Chrome page target');

  const ws = new WebSocket(pageWsUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', reject, { once: true });
  });

  let nextId = 1;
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

  function send(method, params = {}) {
    const id = nextId++;
    return new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
  }

  // macOS can route a clicked link into this Chrome as a new tab. The render tab then
  // goes hidden, requestAnimationFrame stops firing and the frame never resolves.
  // Pull the tab back to front when a call stalls, and fail loudly if that doesn't help.
  async function sendFrame(method, params) {
    const started = Date.now();
    const watchdog = setInterval(() => {
      console.warn(`  [${htmlFile}] ${method} stalled ${((Date.now() - started) / 1000).toFixed(0)}s, bringing tab to front`);
      send('Page.bringToFront').catch(() => {});
    }, 3000);
    let deadline;
    try {
      return await Promise.race([
        send(method, params),
        new Promise((_, reject) => {
          deadline = setTimeout(() => reject(new Error(`${method} stalled for 60s in ${htmlFile}`)), 60000);
        }),
      ]);
    } finally {
      clearInterval(watchdog);
      clearTimeout(deadline);
    }
  }

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: false,
  });

  for (let i = 0; i < 50; i++) {
    const res = await send('Runtime.evaluate', {
      expression: 'typeof window.setTime === "function" && document.readyState === "complete"',
      returnByValue: true,
    });
    if (res?.result?.value === true) break;
    await new Promise((r) => setTimeout(r, 100));
  }

  const ffmpeg = spawn('ffmpeg', [
    '-y',
    '-f', 'image2pipe',
    '-vcodec', 'mjpeg',
    '-framerate', String(fps),
    '-i', '-',
    '-c:v', 'libx264',
    '-pix_fmt', 'yuv420p',
    '-crf', '17',
    '-preset', 'fast',
    '-r', String(fps),
    outSilentMp4,
  ], { stdio: ['pipe', 'ignore', 'pipe'] });

  let ffErr = '';
  ffmpeg.stderr.on('data', (d) => { ffErr += d.toString(); });

  const totalFrames = Math.ceil(durationSec * fps);
  const t0 = Date.now();
  for (let f = 0; f < totalFrames; f++) {
    const t = f / fps;
    await sendFrame('Runtime.evaluate', {
      expression: `(async () => { await window.setTime(${t.toFixed(5)}); await new Promise(r => requestAnimationFrame(() => r())); })()`,
      awaitPromise: true,
    });
    const shot = await sendFrame('Page.captureScreenshot', {
      format: 'jpeg',
      quality: 94,
      optimizeForSpeed: true,
    });
    const buf = Buffer.from(shot.data, 'base64');
    if (!ffmpeg.stdin.write(buf)) {
      await new Promise((r) => ffmpeg.stdin.once('drain', r));
    }
    if (f % 300 === 0 || f === totalFrames - 1) {
      const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
      console.log(`  [${htmlFile}] frame ${f + 1}/${totalFrames} (${elapsed}s)`);
    }
  }

  ffmpeg.stdin.end();
  await new Promise((resolve, reject) => {
    ffmpeg.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg exited ${code}:\n${ffErr}`));
    });
  });

  ws.close();
  chrome.kill('SIGKILL');
  server.close();
  try { fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch {}
}

/**
 * Mix voiceover + SFX + optional Flow Music BGM (looped, ducked, faded out) and mux into MP4
 */
export function mixAudioAndMux({
  silentMp4,
  durationSec,
  events = [],
  bgmPath = null,
  bgmGain = 0.11,
  outMp4,
}) {
  const hasBgm = bgmPath && fs.existsSync(bgmPath);
  if (events.length === 0 && !hasBgm) {
    execFileSync('ffmpeg', [
      '-y', '-i', silentMp4,
      '-f', 'lavfi', '-t', String(durationSec), '-i', 'anullsrc=r=24000:cl=mono',
      '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart',
      outMp4,
    ], { stdio: 'pipe' });
    return;
  }

  const args = ['-y', '-i', silentMp4];
  args.push('-f', 'lavfi', '-t', String(durationSec), '-i', 'anullsrc=r=24000:cl=mono');

  const filterParts = ['[1:a]volume=1.0[bed]'];
  const mixInputs = ['[bed]'];
  let nextInputIdx = 2;

  if (hasBgm) {
    args.push('-stream_loop', '-1', '-t', String(durationSec), '-i', bgmPath);
    const fadeOutStart = Math.max(0, durationSec - 2.0).toFixed(2);
    filterParts.push(
      `[${nextInputIdx}:a]aresample=24000,pan=mono|c0=0.5*c0+0.5*c1,volume=${bgmGain},afade=t=in:st=0:d=0.8,afade=t=out:st=${fadeOutStart}:d=2.0[bgm]`
    );
    mixInputs.push('[bgm]');
    nextInputIdx++;
  }

  events.forEach((ev, idx) => {
    args.push('-i', ev.path);
    const delayMs = Math.max(0, Math.round(ev.startSec * 1000));
    const gain = ev.gain ?? 1.0;
    const tag = `a${idx}`;
    filterParts.push(`[${nextInputIdx}:a]aresample=24000,volume=${gain},adelay=${delayMs}|${delayMs}[${tag}]`);
    mixInputs.push(`[${tag}]`);
    nextInputIdx++;
  });

  filterParts.push(
    `${mixInputs.join('')}amix=inputs=${mixInputs.length}:duration=first:dropout_transition=0:normalize=0,alimiter=limit=0.96[aout]`
  );

  args.push(
    '-filter_complex', filterParts.join(';'),
    '-map', '0:v',
    '-map', '[aout]',
    '-c:v', 'copy',
    '-c:a', 'aac',
    '-b:a', '192k',
    '-movflags', '+faststart',
    outMp4
  );

  execFileSync('ffmpeg', args, { stdio: 'pipe' });
}
