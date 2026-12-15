// EP.08 Wrapped for Claude Code — Real HTTP Privacy A/B Test
// Proves with a real local HTTP server + real Chrome browser:
//   Group A: ?cc=<payload> (Query String) -> 100% leaked into server access logs
//   Group B: #cc=<payload> (URL Fragment) -> 0 bytes sent to server, 100% readable in browser
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const DIR = import.meta.dirname;

const sampleSummary = {
  year: 2026,
  sessions: 412,
  prompts: 6890,
  apiValueUsd: 1842.5,
  topTool: 'Bash',
  streakDays: 37,
  cleanupPeriodDays: 30,
  note: 'SYNTHETIC_DEMO_DATA_NO_REAL_LOGS',
};
const payload = Buffer.from(JSON.stringify(sampleSummary)).toString('base64url');

const serverLogs = [];
const clientReports = {};

const htmlPage = `<!doctype html><html><body><script>
const hash = location.hash || '';
const qs = location.search || '';
const mode = hash.startsWith('#cc=') ? 'B_fragment' : 'A_query';
const raw = mode === 'B_fragment' ? hash.slice(4) : new URLSearchParams(qs).get('cc') || '';
let parsed = null;
try { parsed = JSON.parse(atob(raw.replace(/-/g,'+').replace(/_/g,'/'))); } catch {}
if (mode === 'B_fragment') history.replaceState(null, '', location.pathname);
fetch('/client-check?mode=' + mode + '&browserReadBytes=' + raw.length + '&urlAfter=' + encodeURIComponent(location.href) + '&parsedSessions=' + (parsed?.sessions || 0));
</script></body></html>`;

const server = http.createServer((req, res) => {
  if (req.url === '/favicon.ico') { res.writeHead(204); res.end(); return; }
  if (req.url.startsWith('/client-check')) {
    const u = new URL(req.url, 'http://127.0.0.1');
    clientReports[u.searchParams.get('mode')] = {
      browserReadBytes: Number(u.searchParams.get('browserReadBytes')),
      urlAfterReplaceState: u.searchParams.get('urlAfter'),
      parsedSessions: Number(u.searchParams.get('parsedSessions')),
    };
    res.writeHead(200);
    res.end('ok');
    return;
  }
  serverLogs.push({
    rawRequestUrl: req.url,
    urlBytesReceivedByServer: Buffer.byteLength(req.url),
    containsPayload: req.url.includes(payload),
    leakedPayloadBytes: req.url.includes('cc=') ? req.url.split('cc=')[1].length : 0,
  });
  res.writeHead(200, { 'Content-Type': 'text/html' });
  res.end(htmlPage);
});

await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

async function visit(url) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pa-ep08-'));
  const proc = spawn(CHROME, [
    '--headless=new',
    '--no-first-run',
    `--user-data-dir=${tmp}`,
    '--virtual-time-budget=2000',
    '--dump-dom',
    url,
  ], { stdio: 'ignore' });
  await new Promise((r) => proc.on('exit', r));
  fs.rmSync(tmp, { recursive: true, force: true });
}

await visit(`http://127.0.0.1:${port}/wrapped?cc=${payload}`);
await visit(`http://127.0.0.1:${port}/wrapped#cc=${payload}`);
server.close();

const results = {
  date: '2026-12-15',
  payloadChars: payload.length,
  sampleSummary,
  groupA_queryString: {
    urlPattern: `/wrapped?cc=<${payload.length} chars>`,
    serverLog: serverLogs[0],
    clientCheck: clientReports.A_query || null,
  },
  groupB_urlFragment: {
    urlPattern: `/wrapped#cc=<${payload.length} chars>`,
    serverLog: serverLogs[1],
    clientCheck: clientReports.B_fragment || null,
  },
};

fs.writeFileSync(path.join(DIR, 'results.json'), JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));
