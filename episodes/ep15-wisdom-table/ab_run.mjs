// One-shot A/B on wisdomtable.ai: Haiku (default) vs Sonnet (?model=sonnet).
// Records model actually requested, timings, final text, and screenshots.
// Usage: node ab_run.mjs <A|B>
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const group = process.argv[2];
const URL_ = group === 'B' ? 'https://wisdomtable.ai/?model=sonnet' : 'https://wisdomtable.ai/';
const OUT = path.resolve(import.meta.dirname, 'ab', group);
fs.mkdirSync(path.join(OUT, 'frames'), { recursive: true });
const QUESTION = "I'm 45 and thinking about quitting a stable job to start something of my own. How do I know if it's courage or just running away?";
const VOICES = ['Marcus Aurelius', 'A hospice nurse', 'Hannah Arendt'];

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const udd = fs.mkdtempSync(path.join(os.tmpdir(), 'wt-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${udd}`, '--window-size=1920,1080', '--hide-scrollbars', '--mute-audio', 'about:blank'], { stdio: ['ignore', 'pipe', 'pipe'] });
const ws0 = await new Promise((res, rej) => { let b = ''; chrome.stderr.on('data', (c) => { b += c; const m = b.match(/DevTools listening on (ws:\/\/\S+)/); if (m) res(m[1]); }); chrome.on('exit', rej); });
const base = ws0.replace('ws://', 'http://').replace(/\/devtools\/browser\/.*/, '');
let pageWs; for (let i = 0; i < 50 && !pageWs; i++) { const l = await fetch(`${base}/json/list`).then((r) => r.json()); pageWs = l.find((t) => t.type === 'page')?.webSocketDebuggerUrl; if (!pageWs) await new Promise((r) => setTimeout(r, 100)); }
const ws = new WebSocket(pageWs); await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let id = 0; const pend = new Map(); const reqs = [];
ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pend.has(m.id)) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); }
  if (m.method === 'Network.requestWillBeSent' && /workers\.dev/.test(m.params.request.url) && m.params.request.method === 'POST') {
    let model = null; try { model = JSON.parse(m.params.request.postData || '{}').model; } catch {}
    reqs.push({ t: Date.now(), model });
  }
});
const cdp = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expr) => (await cdp('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result?.value;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

await cdp('Page.enable'); await cdp('Network.enable');
await cdp('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
await cdp('Page.navigate', { url: URL_ }); await sleep(3000);

// Clear any default selection, then add our three voices via the custom input.
await ev(`(()=>{document.querySelectorAll('#voices .chip.on, #voices [aria-pressed="true"], #voices .selected').forEach(e=>e.click());})()`);
for (const v of VOICES) {
  await ev(`(()=>{const i=document.getElementById('custom');i.value=${JSON.stringify(v)};i.dispatchEvent(new Event('input',{bubbles:true}));document.getElementById('addBtn').click();})()`);
  await sleep(300);
}
await ev(`(()=>{const q=document.getElementById('q');q.value=${JSON.stringify(QUESTION)};q.dispatchEvent(new Event('input',{bubbles:true}));})()`);
await sleep(500);
const count = await ev(`document.getElementById('count')?.innerText||''`);

const t0 = Date.now();
await ev(`document.getElementById('goBtn').click()`);
let firstText = null, last = '', stableSince = Date.now(), n = 0;
while (Date.now() - t0 < 180000) {
  const txt = await ev(`document.getElementById('results')?.innerText||''`);
  if (!firstText && txt.trim().length > 20) firstText = Date.now() - t0;
  if (txt !== last) { last = txt; stableSince = Date.now(); }
  const { data } = await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 85 });
  fs.writeFileSync(path.join(OUT, 'frames', `${String(++n).padStart(4, '0')}.jpg`), Buffer.from(data, 'base64'));
  if (firstText && Date.now() - stableSince > 6000) break;
  await sleep(1000);
}
const total = stableSince - t0;
// Full-page screenshot of results
await ev(`document.getElementById('results')?.scrollIntoView()`);
const out = { group, url: URL_, question: QUESTION, voices: VOICES, countLabel: count, requests: reqs.map((r) => ({ dtMs: r.t - t0, model: r.model })), firstTextMs: firstText, totalMs: total, chars: last.length, text: last };
fs.writeFileSync(path.join(OUT, 'result.json'), JSON.stringify(out, null, 2));
console.log(JSON.stringify({ group, requests: out.requests, firstTextMs: firstText, totalMs: total, chars: last.length, countLabel: count }));
chrome.kill('SIGKILL'); process.exit(0);
