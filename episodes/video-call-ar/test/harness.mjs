// Shared headless-Chrome harness (hardware GPU by default; set SW=1 for SwiftShader).
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import { spawn } from 'node:child_process';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
export const DIR = import.meta.dirname;
export const OUT = path.join(DIR, 'shots');
export const BASE = process.env.BASE || 'http://127.0.0.1:8787/video-call-ar/';
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(OUT, { recursive: true });

/** Scripted webcam built from real photos, so the real MediaPipe models see moving faces and fists. */
export function camInit(face = 'face_a_wide.png') {
  const url = (f) => 'data:image/png;base64,' + fs.readFileSync(path.join(OUT, 'src', f)).toString('base64');
  return `(() => {
  const cam = window.__cam = { fx: 0, fy: 0, fists: [], drive: null, blur: 0 };
  const load = (u) => { const i = new Image(); i.src = u; return i; };
  const face = load('${url(face)}'), fist = load('${url('fist_cut.png')}');
  const c = document.createElement('canvas'); c.width = 640; c.height = 480;
  const g = c.getContext('2d');
  setInterval(() => {
    cam.drive?.(performance.now(), cam);
    g.fillStyle = '#d8d2c8'; g.fillRect(0, 0, 640, 480);
    g.drawImage(face, cam.fx, cam.fy);
    for (const f of cam.fists) {
      g.save(); g.translate(f.x, f.y); g.rotate(f.r || 0); g.scale((f.flip ? -1 : 1) * f.s, f.s);
      if (f.blur) g.filter = 'blur(' + f.blur + 'px)';
      g.drawImage(fist, -95, -95); g.restore();
    }
  }, 33);
  navigator.mediaDevices.getUserMedia = async (o) => { await face.decode(); await fist.decode(); const s = c.captureStream(30); if (o.audio) s.addTrack(new AudioContext().createMediaStreamDestination().stream.getAudioTracks()[0]); return s; };
})();`;
}

export async function launch({ w = 1280, h = 860, y4m = 'face_a.y4m', init } = {}) {
  const ud = fs.mkdtempSync(path.join(os.tmpdir(), 'pa-qa-'));
  const gpu = process.env.SW ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--use-angle=metal', '--enable-gpu'];
  const ch = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${ud}`, `--window-size=${w},${h}`,
    '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', `--use-file-for-fake-video-capture=${path.resolve(DIR, y4m)}`,
    '--autoplay-policy=no-user-gesture-required', '--ignore-gpu-blocklist', '--no-first-run', '--mute-audio', ...gpu, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const ws = await new Promise((res, rej) => {
    let b = '';
    ch.stderr.on('data', (c) => { b += c; const m = b.match(/DevTools listening on (ws:\/\/\S+)/); if (m) res(m[1]); });
    ch.on('exit', () => rej(new Error('chrome exited: ' + b)));
  });
  const base = ws.replace('ws://', 'http://').replace(/\/devtools\/browser\/.*/, '');
  let pws;
  for (let i = 0; i < 40 && !pws; i++) { pws = (await (await fetch(`${base}/json/list`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl; await sleep(100); }
  const s = new WebSocket(pws); await new Promise((r) => (s.onopen = r));
  let id = 0; const pend = new Map(); const errs = []; const logs = [];
  s.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pend.has(m.id)) { pend.get(m.id)(m.result); pend.delete(m.id); }
    if (m.method === 'Runtime.exceptionThrown') errs.push('EXC ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
    if (m.method === 'Runtime.consoleAPICalled') {
      const t = m.params.args.map((a) => a.value ?? a.description).join(' ');
      logs.push(t);
      if (/Shader Error|VALIDATE_STATUS|unavailable|warm failed/.test(t)) errs.push(t.slice(0, 1500));
    }
  };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); s.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (e) => {
    const r = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true });
    if (r?.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r?.result?.value;
  };
  const shot = async (n) => { const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 88 }); fs.writeFileSync(path.join(OUT, n), Buffer.from(data, 'base64')); };
  const save = (n, dataUrl) => fs.writeFileSync(path.join(OUT, n), Buffer.from(dataUrl.split(',')[1], 'base64'));
  const waitFor = async (e, ms = 30000) => {
    const t = Date.now();
    while (Date.now() - t < ms) { if (await ev(e)) return; if (errs.some((x) => x.startsWith('EXC'))) break; await sleep(200); }
    throw new Error(`timeout waiting for ${e}: ${errs.join('\n')} ${await ev(`document.getElementById('loadingText')?.textContent`)}`);
  };
  await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 600 });
  if (init) await send('Page.addScriptToEvaluateOnNewDocument', { source: init });
  await send('Page.navigate', { url: BASE });
  await waitFor('window.__vcReady === true');
  const solo = async () => { await ev(`document.getElementById('soloBtn').click()`); await waitFor(`document.getElementById('loading').hidden`, 60000); };
  process.on('exit', () => ch.kill());
  const kill = () => { s.close(); ch.kill(); setTimeout(() => { try { fs.rmSync(ud, { recursive: true, force: true }); } catch {} }, 300); };
  return { send, ev, shot, save, waitFor, solo, kill, errs, logs };
}
