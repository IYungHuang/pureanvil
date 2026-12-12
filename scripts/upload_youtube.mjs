#!/usr/bin/env node
/**
 * PureAnvil Official YouTube Data API v3 Uploader (Zero external dependencies)
 *
 * Usage:
 *   node scripts/upload_youtube.mjs --meta docs/publish/ep02-orikata/metadata.json \
 *     --video docs/assets/videos/youtube-02-orikata-full-bgm.mp4 \
 *     --thumbnail docs/assets/thumbnails/ep02-orikata-thumbnail-a.jpg \
 *     [--privacy unlisted|private|public] [--publishAt 2026-12-09T12:00:00+08:00] [--dry-run] [--auth-only]
 */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { execFile } from 'node:child_process';

const ROOT_DIR = process.cwd();
const SECRETS_DIR = path.join(ROOT_DIR, '.secrets');
const CLIENT_SECRET_PATH = path.join(SECRETS_DIR, 'youtube_client_secret.json');
const TOKEN_PATH = path.join(SECRETS_DIR, 'youtube_token.json');
const REDIRECT_PORT = 8789;
const REDIRECT_URI = `http://127.0.0.1:${REDIRECT_PORT}/oauth2callback`;
const SCOPES = [
  'https://www.googleapis.com/auth/youtube.upload',
  'https://www.googleapis.com/auth/youtube.readonly',
  // edit titles/descriptions of already-uploaded videos (videos.update)
  'https://www.googleapis.com/auth/youtube.force-ssl',
];

function parseArgs(argv) {
  const opts = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      if (k === 'dry-run' || k === 'auth-only' || k === 'thumb-only' || k === 'reauth') opts[k] = true;
      else if (i + 1 < argv.length) opts[k] = argv[++i];
    }
  }
  return opts;
}

function validateMetadata(meta) {
  if (!meta.title || meta.title.length > 100) {
    throw new Error(`Invalid title length (${meta.title?.length || 0}, max 100)`);
  }
  if (!meta.description || meta.description.length > 5000) {
    throw new Error(`Invalid description length (${meta.description?.length || 0}, max 5000)`);
  }
  const tagsStr = Array.isArray(meta.tags) ? meta.tags.join(',') : '';
  if (tagsStr.length > 500) {
    throw new Error(`Tags exceed 500-char YouTube limit (${tagsStr.length} chars)`);
  }
  return tagsStr.length;
}

function loadClientConfig() {
  if (!fs.existsSync(CLIENT_SECRET_PATH)) {
    throw new Error(
      `Missing ${CLIENT_SECRET_PATH}\n` +
      `Please follow docs/publish/YOUTUBE_API_SETUP.md to download your Desktop OAuth client JSON.`
    );
  }
  const raw = JSON.parse(fs.readFileSync(CLIENT_SECRET_PATH, 'utf8'));
  const cfg = raw.installed || raw.web;
  if (!cfg?.client_id || !cfg?.client_secret) {
    throw new Error('Invalid youtube_client_secret.json: missing client_id or client_secret');
  }
  return cfg;
}

async function refreshAccessToken(cfg, token) {
  const body = new URLSearchParams({
    client_id: cfg.client_id,
    client_secret: cfg.client_secret,
    refresh_token: token.refresh_token,
    grant_type: 'refresh_token',
  });
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  if (!res.ok) throw new Error(`Token refresh failed: ${res.status} ${await res.text()}`);
  const fresh = await res.json();
  const updated = {
    ...token,
    access_token: fresh.access_token,
    expires_at: Date.now() + (fresh.expires_in || 3600) * 1000 - 60_000,
  };
  fs.mkdirSync(SECRETS_DIR, { recursive: true });
  fs.writeFileSync(TOKEN_PATH, JSON.stringify(updated, null, 2));
  return updated;
}

async function authorizeInteractive(cfg) {
  const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  authUrl.searchParams.set('client_id', cfg.client_id);
  authUrl.searchParams.set('redirect_uri', REDIRECT_URI);
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('scope', SCOPES.join(' '));
  authUrl.searchParams.set('access_type', 'offline');
  authUrl.searchParams.set('prompt', 'consent');

  const code = await new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const u = new URL(req.url, `http://127.0.0.1:${REDIRECT_PORT}`);
      if (u.pathname !== '/oauth2callback') {
        res.writeHead(404); res.end('Not found'); return;
      }
      const err = u.searchParams.get('error');
      const authCode = u.searchParams.get('code');
      if (err || !authCode) {
        res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end(`Authorization failed: ${err || 'missing code'}`);
        server.close();
        reject(new Error(`OAuth failed: ${err || 'missing code'}`));
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end('<h2>PureAnvil YouTube 授權成功！可以關閉此分頁回到終端機。</h2>');
      server.close();
      resolve(authCode);
    });
    server.listen(REDIRECT_PORT, '127.0.0.1', () => {
      console.log('\n請在瀏覽器完成 Google 帳號授權：\n' + authUrl.toString() + '\n');
      if (process.platform === 'darwin') execFile('open', [authUrl.toString()], () => {});
    });
  });

  const body = new URLSearchParams({
    code,
    client_id: cfg.client_id,
    client_secret: cfg.client_secret,
    redirect_uri: REDIRECT_URI,
    grant_type: 'authorization_code',
  });
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  if (!res.ok) throw new Error(`Token exchange failed: ${res.status} ${await res.text()}`);
  const tok = await res.json();
  const saved = {
    access_token: tok.access_token,
    refresh_token: tok.refresh_token,
    expires_at: Date.now() + (tok.expires_in || 3600) * 1000 - 60_000,
  };
  fs.mkdirSync(SECRETS_DIR, { recursive: true });
  fs.writeFileSync(TOKEN_PATH, JSON.stringify(saved, null, 2));
  return saved;
}

async function getAccessToken() {
  const cfg = loadClientConfig();
  if (fs.existsSync(TOKEN_PATH)) {
    const tok = JSON.parse(fs.readFileSync(TOKEN_PATH, 'utf8'));
    if (tok.access_token && tok.expires_at && Date.now() < tok.expires_at) {
      return tok.access_token;
    }
    if (tok.refresh_token) {
      const refreshed = await refreshAccessToken(cfg, tok);
      return refreshed.access_token;
    }
  }
  const fresh = await authorizeInteractive(cfg);
  return fresh.access_token;
}

async function uploadVideo({ accessToken, videoPath, meta }) {
  const fileSize = fs.statSync(videoPath).size;
  const payload = {
    snippet: {
      title: meta.title,
      description: meta.description,
      tags: meta.tags || [],
      categoryId: meta.categoryId || '28',
      defaultLanguage: meta.defaultLanguage || 'zh-TW',
      defaultAudioLanguage: meta.defaultLanguage || 'zh-TW',
    },
    status: {
      privacyStatus: meta.privacyStatus || 'unlisted',
      selfDeclaredMadeForKids: false,
      ...(meta.publishAt ? { publishAt: meta.publishAt, privacyStatus: 'private' } : {}),
    },
  };

  const initRes = await fetch(
    'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json; charset=UTF-8',
        'X-Upload-Content-Length': String(fileSize),
        'X-Upload-Content-Type': 'video/mp4',
      },
      body: JSON.stringify(payload),
    }
  );
  if (!initRes.ok) {
    throw new Error(`Resumable init failed: ${initRes.status} ${await initRes.text()}`);
  }
  const uploadUrl = initRes.headers.get('location');
  if (!uploadUrl) throw new Error('Missing resumable upload Location header');

  // Small chunks + resume: flaky links drop long requests (seen as "fetch failed"
  // or HTTP 408), so each chunk is retried after asking the server how many
  // bytes it already has. Chunk size must be a multiple of 256 KiB.
  const CHUNK_SIZE = Number(process.env.YT_CHUNK_MB || 2) * 1024 * 1024;
  console.log(`Uploading ${(fileSize / (1024 * 1024)).toFixed(2)} MB to YouTube in ${CHUNK_SIZE / 1048576} MB chunks...`);
  const videoBuf = fs.readFileSync(videoPath);
  const serverOffset = async () => {
    const r = await fetch(uploadUrl, { method: 'PUT', headers: { 'Content-Length': '0', 'Content-Range': `bytes */${fileSize}` } });
    if (r.status === 200 || r.status === 201) return { done: await r.json() };
    if (r.status !== 308) throw new Error(`Upload status query failed: ${r.status} ${await r.text()}`);
    const range = r.headers.get('range');
    return { offset: range ? Number(range.split('-')[1]) + 1 : 0 };
  };
  let offset = 0;
  let failures = 0;
  while (offset < fileSize) {
    const end = Math.min(fileSize, offset + CHUNK_SIZE);
    const chunk = videoBuf.subarray(offset, end);
    let upRes;
    try {
      upRes = await fetch(uploadUrl, {
        method: 'PUT',
        headers: {
          'Content-Length': String(chunk.length),
          'Content-Range': `bytes ${offset}-${end - 1}/${fileSize}`,
          'Content-Type': 'video/mp4',
        },
        body: chunk,
        signal: AbortSignal.timeout(Number(process.env.YT_CHUNK_TIMEOUT_S || 120) * 1000),
      });
    } catch (err) {
      upRes = null;
      console.log(`  chunk at ${(offset / 1048576).toFixed(1)} MB failed (${err.cause?.code || err.message}), resuming...`);
    }
    if (upRes && (upRes.status === 200 || upRes.status === 201)) return upRes.json();
    if (upRes && upRes.status === 308) {
      const range = upRes.headers.get('range');
      offset = range ? Number(range.split('-')[1]) + 1 : 0;
      failures = 0;
      console.log(`  ${(offset / 1048576).toFixed(1)} / ${(fileSize / 1048576).toFixed(1)} MB (${((offset / fileSize) * 100).toFixed(0)}%)`);
      continue;
    }
    if (upRes && upRes.status < 500 && upRes.status !== 408) {
      throw new Error(`Video chunk upload failed: ${upRes.status} ${await upRes.text()}`);
    }
    if (++failures > Number(process.env.YT_MAX_RETRIES || 8)) throw new Error('Too many consecutive chunk failures');
    await new Promise((r) => setTimeout(r, Math.min(30000, 1000 * 2 ** failures)));
    try {
      const st = await serverOffset();
      if (st.done) return st.done;
      offset = st.offset;
    } catch (err) {
      console.log(`  status query failed (${err.cause?.code || err.message}), retrying chunk`);
    }
  }
  throw new Error('Upload loop ended without 200/201 response');
}

async function uploadThumbnail({ accessToken, videoId, thumbPath }) {
  const ext = path.extname(thumbPath).toLowerCase();
  const mime = ext === '.png' ? 'image/png' : 'image/jpeg';
  const buf = fs.readFileSync(thumbPath);
  const res = await fetch(
    `https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${encodeURIComponent(videoId)}`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': mime,
        'Content-Length': String(buf.length),
      },
      body: buf,
    }
  );
  if (!res.ok) {
    throw new Error(`Thumbnail upload failed: ${res.status} ${await res.text()}`);
  }
  return res.json();
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts['auth-only']) {
    // --reauth: ask for consent again, e.g. after SCOPES gained a new scope
    if (opts.reauth) await authorizeInteractive(loadClientConfig());
    else await getAccessToken();
    console.log(`YouTube OAuth token saved -> ${TOKEN_PATH}`);
    return;
  }
  if (opts['thumb-only']) {
    if (!opts['video-id'] || !opts.thumbnail) {
      throw new Error('Usage with --thumb-only: --thumb-only --video-id <ID> --thumbnail <file.jpg>');
    }
    const thumbPath = path.resolve(opts.thumbnail);
    if (!fs.existsSync(thumbPath)) throw new Error(`Thumbnail not found: ${thumbPath}`);
    const accessToken = await getAccessToken();
    await uploadThumbnail({ accessToken, videoId: opts['video-id'], thumbPath });
    console.log(`Uploaded thumbnail for ${opts['video-id']} -> ${path.basename(thumbPath)}`);
    return;
  }
  if (!opts.meta || !opts.video) {
    console.error(
      'Usage: node scripts/upload_youtube.mjs --meta <metadata.json> --video <file.mp4> [--thumbnail <file.jpg>] [--privacy unlisted|private|public] [--publishAt <ISO8601>] [--dry-run] [--auth-only]'
    );
    process.exit(1);
  }

  const metaPath = path.resolve(opts.meta);
  const videoPath = path.resolve(opts.video);
  const thumbPath = opts.thumbnail ? path.resolve(opts.thumbnail) : null;

  const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
  if (opts.privacy) meta.privacyStatus = opts.privacy;
  if (opts.publishAt) meta.publishAt = opts.publishAt;

  const tagsLen = validateMetadata(meta);
  if (!fs.existsSync(videoPath)) throw new Error(`Video file not found: ${videoPath}`);
  if (thumbPath && !fs.existsSync(thumbPath)) throw new Error(`Thumbnail not found: ${thumbPath}`);

  if (opts['dry-run']) {
    console.log('[DRY-RUN OK]', {
      title: meta.title,
      titleLen: meta.title.length,
      descLen: meta.description.length,
      tagsCount: (meta.tags || []).length,
      tagsChars: tagsLen,
      privacyStatus: meta.privacyStatus,
      videoMB: Number((fs.statSync(videoPath).size / (1024 * 1024)).toFixed(2)),
      thumbnail: thumbPath ? path.basename(thumbPath) : null,
    });
    return;
  }

  const accessToken = await getAccessToken();
  const created = await uploadVideo({ accessToken, videoPath, meta });
  const videoId = created.id;
  console.log(`Uploaded video ID: ${videoId}`);
  console.log(`YouTube Studio: https://studio.youtube.com/video/${videoId}/edit`);

  if (thumbPath) {
    await uploadThumbnail({ accessToken, videoId, thumbPath });
    console.log(`Uploaded thumbnail -> ${path.basename(thumbPath)}`);
  }
}

main().catch((err) => {
  console.error('ERROR:', err.message);
  process.exit(1);
});
