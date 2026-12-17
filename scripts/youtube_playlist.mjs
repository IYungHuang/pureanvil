#!/usr/bin/env node
/**
 * Find or create a YouTube playlist by title and add video IDs to it.
 * Usage: node scripts/youtube_playlist.mjs --title "頻道初衷" --videos id1,id2,...
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT_DIR = process.cwd();
const CLIENT_SECRET_PATH = path.join(ROOT_DIR, '.secrets', 'youtube_client_secret.json');
const TOKEN_PATH = path.join(ROOT_DIR, '.secrets', 'youtube_token.json');

function arg(k, d) {
  const i = process.argv.indexOf(`--${k}`);
  return i >= 0 && i + 1 < process.argv.length ? process.argv[i + 1] : d;
}

const title = arg('title');
const videos = (arg('videos', '') || '').split(',').map((s) => s.trim()).filter(Boolean);
if (!title || videos.length === 0) {
  console.error('Usage: node scripts/youtube_playlist.mjs --title "<title>" --videos id1,id2,...');
  process.exit(1);
}

const rawCfg = JSON.parse(fs.readFileSync(CLIENT_SECRET_PATH, 'utf8'));
const cfg = rawCfg.installed || rawCfg.web;
let token = JSON.parse(fs.readFileSync(TOKEN_PATH, 'utf8'));

if (!token.access_token || !token.expires_at || Date.now() >= token.expires_at) {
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
  token = {
    ...token,
    access_token: fresh.access_token,
    expires_at: Date.now() + (fresh.expires_in || 3600) * 1000 - 60_000,
  };
  fs.writeFileSync(TOKEN_PATH, JSON.stringify(token, null, 2));
}

const headers = {
  Authorization: `Bearer ${token.access_token}`,
  'Content-Type': 'application/json',
};

// 1. Find existing playlist
const listRes = await fetch('https://www.googleapis.com/youtube/v3/playlists?part=snippet&mine=true&maxResults=50', { headers });
if (!listRes.ok) throw new Error(`List playlists failed: ${listRes.status} ${await listRes.text()}`);
const listData = await listRes.json();
let playlist = (listData.items || []).find((p) => p.snippet?.title === title);

if (!playlist) {
  const createRes = await fetch('https://www.googleapis.com/youtube/v3/playlists?part=snippet,status', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      snippet: { title, description: 'PureAnvil｜純AI實測室 核心宗旨系列：下限鐵律、模型遊牧民族與 AI 統御力。', defaultLanguage: 'zh-TW' },
      status: { privacyStatus: 'public' },
    }),
  });
  if (!createRes.ok) throw new Error(`Create playlist failed: ${createRes.status} ${await createRes.text()}`);
  playlist = await createRes.json();
  console.log(`Created playlist "${title}": ${playlist.id}`);
} else {
  console.log(`Found existing playlist "${title}": ${playlist.id}`);
}

for (const videoId of videos) {
  const addRes = await fetch('https://www.googleapis.com/youtube/v3/playlistItems?part=snippet', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      snippet: {
        playlistId: playlist.id,
        resourceId: { kind: 'youtube#video', videoId },
      },
    }),
  });
  if (!addRes.ok) {
    console.error(`Failed to add ${videoId}: ${addRes.status} ${await addRes.text()}`);
  } else {
    console.log(`Added ${videoId} -> playlist ${playlist.id}`);
  }
}
console.log(`Playlist URL: https://www.youtube.com/playlist?list=${playlist.id}`);
