#!/usr/bin/env node
/**
 * PureAnvil Official Meta Threads Graph API Auto-Poster (Zero external dependencies)
 *
 * Parses a docs/threads/threads-XX-*.md draft into thread posts (<= 500 chars each)
 * and publishes them as a chained native Threads thread via reply_to_id.
 *
 * Usage:
 *   node scripts/post_threads.mjs --file docs/threads/threads-03-orikata.md [--image-url <https://...>] [--video-url <https://...>] [--dry-run]
 *   node scripts/post_threads.mjs --refresh-token
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT_DIR = process.cwd();
const CONFIG_PATH = path.join(ROOT_DIR, '.secrets', 'threads_config.json');
const GRAPH_BASE = 'https://graph.threads.net/v1.0';

function parseArgs(argv) {
  const opts = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      if (k === 'dry-run' || k === 'refresh-token') opts[k] = true;
      else if (i + 1 < argv.length) opts[k] = argv[++i];
    }
  }
  return opts;
}

function parseThreadsMarkdown(mdPath) {
  const raw = fs.readFileSync(mdPath, 'utf8');
  const lines = raw.split(/\r?\n/);
  const posts = [];
  let current = null;

  for (const line of lines) {
    if (/^###\s+英文技術提問/.test(line)) {
      if (current) { posts.push(current); current = null; }
      break;
    }
    if (/^###\s+【/.test(line)) {
      if (current) posts.push(current);
      current = { heading: line.replace(/^###\s+/, '').trim(), lines: [] };
      continue;
    }
    if (!current) continue;
    if (/^---+$/.test(line.trim())) continue;
    if (/^（建議附上/.test(line.trim())) continue;
    current.lines.push(line);
  }
  if (current) posts.push(current);

  return posts.map((p, idx) => {
    const cleaned = p.lines
      .join('\n')
      .replace(/\*\*(.*?)\*\*/g, '$1')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    return { index: idx + 1, heading: p.heading, text: cleaned };
  }).filter((p) => p.text.length > 0);
}

function loadConfig() {
  if (!fs.existsSync(CONFIG_PATH)) {
    throw new Error(
      `Missing ${CONFIG_PATH}\n` +
      `Please follow docs/publish/THREADS_API_SETUP.md to save { "userId": "...", "accessToken": "..." }.`
    );
  }
  const cfg = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
  if (!cfg.userId || !cfg.accessToken) {
    throw new Error('Invalid threads_config.json: userId and accessToken are required');
  }
  return cfg;
}

async function createAndPublish({ userId, accessToken, text, replyToId, imageUrl, videoUrl }) {
  const params = new URLSearchParams({ text, access_token: accessToken });
  if (replyToId) params.set('reply_to_id', replyToId);
  if (videoUrl) {
    params.set('media_type', 'VIDEO');
    params.set('video_url', videoUrl);
  } else if (imageUrl) {
    params.set('media_type', 'IMAGE');
    params.set('image_url', imageUrl);
  } else {
    params.set('media_type', 'TEXT');
  }

  const createRes = await fetch(`${GRAPH_BASE}/${userId}/threads`, { method: 'POST', body: params });
  const createJson = await createRes.json();
  if (!createRes.ok || !createJson.id) {
    throw new Error(`Create container failed: ${JSON.stringify(createJson)}`);
  }
  const creationId = createJson.id;

  // Poll container status until FINISHED (especially for video/image)
  for (let i = 0; i < 20; i++) {
    await new Promise((r) => setTimeout(r, videoUrl ? 2500 : 800));
    const stRes = await fetch(
      `${GRAPH_BASE}/${creationId}?fields=status,error_message&access_token=${encodeURIComponent(accessToken)}`
    );
    const stJson = await stRes.json();
    if (stJson.status === 'FINISHED' || !stJson.status) break;
    if (stJson.status === 'ERROR') {
      throw new Error(`Media container error: ${stJson.error_message || JSON.stringify(stJson)}`);
    }
  }

  const pubParams = new URLSearchParams({ creation_id: creationId, access_token: accessToken });
  const pubRes = await fetch(`${GRAPH_BASE}/${userId}/threads_publish`, { method: 'POST', body: pubParams });
  const pubJson = await pubRes.json();
  if (!pubRes.ok || !pubJson.id) {
    throw new Error(`Publish failed: ${JSON.stringify(pubJson)}`);
  }
  return pubJson.id;
}

async function refreshToken() {
  const cfg = loadConfig();
  const url = `https://graph.threads.net/refresh_access_token?grant_type=th_refresh_token&access_token=${encodeURIComponent(cfg.accessToken)}`;
  const res = await fetch(url);
  const data = await res.json();
  if (!res.ok || !data.access_token) {
    throw new Error(`Token refresh failed: ${JSON.stringify(data)}`);
  }
  cfg.accessToken = data.access_token;
  cfg.refreshedAt = new Date().toISOString();
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(cfg, null, 2));
  console.log(`Refreshed Threads long-lived token (expires_in=${data.expires_in}s) -> ${CONFIG_PATH}`);
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts['refresh-token']) {
    await refreshToken();
    return;
  }
  if (!opts.file) {
    console.error(
      'Usage: node scripts/post_threads.mjs --file docs/threads/threads-03-orikata.md [--image-url <https://...>] [--video-url <https://...>] [--dry-run] [--refresh-token]'
    );
    process.exit(1);
  }

  const posts = parseThreadsMarkdown(path.resolve(opts.file));
  if (posts.length === 0) throw new Error(`No posts parsed from ${opts.file}`);

  for (const p of posts) {
    if (p.text.length > 500) {
      throw new Error(`Post #${p.index} (${p.heading}) exceeds 500 chars (${p.text.length} chars)`);
    }
  }

  if (opts['dry-run']) {
    console.log(`[DRY-RUN OK] Parsed ${posts.length} chained posts from ${opts.file}:`);
    for (const p of posts) {
      console.log(`  #${p.index} ${p.heading} | ${p.text.length} chars | preview: ${p.text.slice(0, 48).replace(/\n/g, ' ')}...`);
    }
    return;
  }

  const { userId, accessToken } = loadConfig();
  let replyToId = null;
  for (const p of posts) {
    const isFirst = p.index === 1;
    const postId = await createAndPublish({
      userId,
      accessToken,
      text: p.text,
      replyToId,
      imageUrl: isFirst ? opts['image-url'] : undefined,
      videoUrl: isFirst ? opts['video-url'] : undefined,
    });
    console.log(`Published #${p.index} (${p.heading}) -> id=${postId}`);
    replyToId = postId;
  }
  console.log(`DONE! Full thread published on https://www.threads.com/@pureanvilai`);
}

main().catch((err) => {
  console.error('ERROR:', err.message);
  process.exit(1);
});
