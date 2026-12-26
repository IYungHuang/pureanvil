#!/usr/bin/env node
/**
 * Schedule already-uploaded YouTube videos via YouTube Data API v3 videos.update.
 * Usage:
 *   node scripts/youtube_schedule.mjs --items id1=2026-12-21T21:00:00+08:00,id2=2026-12-22T21:00:00+08:00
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

const rawItems = (arg('items', '') || '').split(',').map((s) => s.trim()).filter(Boolean);
if (rawItems.length === 0) {
  console.error('Usage: node scripts/youtube_schedule.mjs --items id1=ISO1,id2=ISO2,...');
  process.exit(1);
}
const items = rawItems.map((pair) => {
  const eq = pair.indexOf('=');
  if (eq <= 0) throw new Error(`Invalid item format (expected id=ISO): ${pair}`);
  return { videoId: pair.slice(0, eq).trim(), publishAt: pair.slice(eq + 1).trim() };
});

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

let hadError = false;
for (const { videoId, publishAt } of items) {
  const getRes = await fetch(`https://www.googleapis.com/youtube/v3/videos?part=status&id=${encodeURIComponent(videoId)}`, { headers });
  if (!getRes.ok) {
    console.error(`FAIL GET ${videoId}: ${getRes.status} ${await getRes.text()}`);
    hadError = true;
    continue;
  }
  const getData = await getRes.json();
  const existing = getData.items?.[0]?.status;
  if (!existing) {
    console.error(`FAIL GET ${videoId}: video not found`);
    hadError = true;
    continue;
  }

  const statusBody = publishAt === 'public'
    ? {
        privacyStatus: 'public',
        embeddable: existing.embeddable ?? true,
        license: existing.license ?? 'youtube',
        publicStatsViewable: existing.publicStatsViewable ?? true,
        selfDeclaredMadeForKids: existing.selfDeclaredMadeForKids ?? false,
      }
    : {
        privacyStatus: 'private',
        publishAt,
        embeddable: existing.embeddable ?? true,
        license: existing.license ?? 'youtube',
        publicStatsViewable: existing.publicStatsViewable ?? true,
        selfDeclaredMadeForKids: existing.selfDeclaredMadeForKids ?? false,
      };

  const putRes = await fetch('https://www.googleapis.com/youtube/v3/videos?part=status', {
    method: 'PUT',
    headers,
    body: JSON.stringify({
      id: videoId,
      status: statusBody,
    }),
  });
  if (!putRes.ok) {
    console.error(`FAIL PUT ${videoId}: ${putRes.status} ${await putRes.text()}`);
    hadError = true;
    continue;
  }
  const updated = await putRes.json();
  console.log(`OK ${videoId} | privacyStatus=${updated.status?.privacyStatus} | publishAt=${updated.status?.publishAt}`);
}
if (hadError) process.exit(1);
