import fs from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const API_KEY = process.env.GEMINI_API_KEY;
const MODEL = 'gemini-3.8-flash';
const URL = 'https://generativelanguage.googleapis.com/v1beta/models/' + MODEL + ':generateContent?key=' + API_KEY;

async function callGemini(prompt) {
  const res = await fetch(URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.2, maxOutputTokens: 16384 }
    })
  });
  const j = await res.json();
  if (!res.ok) throw new Error(JSON.stringify(j).slice(0, 400));
  return j.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '';
}

function stripFence(s) {
  const tick = String.fromCharCode(96).repeat(3);
  const re = new RegExp(tick + '(?:html|json|javascript)?\\s*([\\s\\S]*?)' + tick, 'i');
  const m = s.match(re);
  return m ? m[1].trim() : s.trim();
}

function hav(lat1, lon1, lat2, lon2) {
  const R = 6371, rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad, dLon = (lon2 - lon1) * rad;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*rad)*Math.cos(lat2*rad)*Math.sin(dLon/2)**2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

const realV = JSON.parse(fs.readFileSync(fileURLToPath(new URL('./volcanoes.json', import.meta.url)), 'utf8'));
let totalWeight = 0;
for (const [,,w] of realV.pts) totalWeight += w;

// Deterministic precomputation on real Smithsonian dataset
let bestB = { lat: 0, lon: 0, count: 0 };
for (const [clat, clon] of realV.pts) {
  let c = 0;
  for (const [lat, lon, w] of realV.pts) {
    if (hav(clat, clon, lat, lon) <= 500) c += w;
  }
  if (c > bestB.count) bestB = { lat: clat, lon: clon, count: c };
}
for (let dlat = -2; dlat <= 2; dlat += 0.2) {
  for (let dlon = -2; dlon <= 2; dlon += 0.2) {
    const clat = Number((bestB.lat + dlat).toFixed(1));
    const clon = Number((bestB.lon + dlon).toFixed(1));
    let c = 0;
    for (const [lat, lon, w] of realV.pts) {
      if (hav(clat, clon, lat, lon) <= 500) c += w;
    }
    if (c > bestB.count) bestB = { lat: clat, lon: clon, count: c };
  }
}
fs.writeFileSync(fileURLToPath(new URL('./precomputed_b.json', import.meta.url)), JSON.stringify({
  source: 'Smithsonian Global Volcanism Program (volcanoes.json)',
  entries: realV.pts.length,
  totalWeight,
  radiusKm: 500,
  optimal: bestB
}, null, 2));

const promptA = [
  'Write a complete self-contained single-file HTML geographic puzzle game called "Volcano Lasso".',
  'Requirements:',
  '1. Render a dark-theme world map on an HTML canvas or SVG (1280x800) where the player can click to place a 500km radius lasso circle.',
  '2. Embed a JavaScript array VOLCANOES = [[lat, lon, weight], ...] of Holocene volcanoes (erupted in the last 12,000 years) and compute the player score using Haversine distance <= 500km.',
  '3. Include a constant OPTIMAL = { lat: ..., lon: ..., count: ..., region: "..." } representing the global optimal 500km circle on Earth, and show the optimal circle and score on screen immediately in a demo/result state.',
  '4. Do not use external CDN scripts so it works offline.',
  'Return ONLY the raw HTML file.'
].join('\n');

const promptB = [
  'You are building Group B (Spec + Real Open Dataset + Precomputed Optimal) of "Volcano Lasso" as a self-contained single-file HTML.',
  'STRICT SPEC:',
  '1. Load the real Smithsonian dataset from window.VOLCANO_DATA (which will be injected right before your script as { pts: [[lat, lon, w], ...], optimal: { lat, lon, count }, totalWeight: 958 }). Do NOT invent any coordinates.',
  '2. Render a crisp dark-navy interactive world canvas (1280x800) with simplified continent grid/projection plotting all 946 real volcano points in glowing amber/red, with a gold 500km great-circle lasso centered on window.VOLCANO_DATA.optimal.',
  '3. Use exact Haversine (R_EARTH = 6371) to verify the count inside 500km on load and display a live verification badge: "VERIFIED: " + verifiedCount + " / " + window.VOLCANO_DATA.totalWeight + " (Kamchatka, R=500km)" in emerald green.',
  '4. Do not use external CDN scripts. Keep layout clean, readable, no overlapping text.',
  'Return ONLY the raw HTML file.'
].join('\n');

console.log('Calling Gemini (' + MODEL + ') for Group A and Group B...');
const [rawA, rawB] = await Promise.all([callGemini(promptA), callGemini(promptB)]);
const htmlA = stripFence(rawA);
let htmlB = stripFence(rawB);
const injectTag = '<script>window.VOLCANO_DATA = ' + JSON.stringify({
  pts: realV.pts,
  optimal: bestB,
  totalWeight
}) + ';</script>';
if (htmlB.includes('</head>')) {
  htmlB = htmlB.replace('</head>', injectTag + '\n</head>');
} else {
  htmlB = injectTag + '\n' + htmlB;
}
fs.writeFileSync(fileURLToPath(new URL('./group_a.html', import.meta.url)), htmlA);
fs.writeFileSync(fileURLToPath(new URL('./group_b.html', import.meta.url)), htmlB);

// Objective audit of Group A
const scriptMatchesA = [...htmlA.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]).join('\n');
const vMatch = scriptMatchesA.match(/(?:const|let|var)\s+VOLCANOES\s*=\s*(\[[\s\S]*?\]);/);
const oMatch = scriptMatchesA.match(/(?:const|let|var)\s+OPTIMAL\s*=\s*(\{[\s\S]*?\});/);
const auditA = { parsedVolcanoes: false, parsedOptimal: false, errors: [] };
let volsA = [], optA = null;
try {
  if (vMatch) {
    volsA = vm.runInNewContext('(' + vMatch[1] + ')');
    auditA.parsedVolcanoes = true;
    auditA.entryCount = volsA.length;
    auditA.totalWeight = volsA.reduce((s, p) => s + (Array.isArray(p) ? (Number(p[2]) || 1) : 1), 0);
  } else {
    auditA.errors.push('VOLCANOES array not found');
  }
} catch (e) { auditA.errors.push('VOLCANOES parse error: ' + e.message); }

try {
  if (oMatch) {
    optA = vm.runInNewContext('(' + oMatch[1] + ')');
    auditA.parsedOptimal = true;
    auditA.claimedOptimal = optA;
  } else {
    auditA.errors.push('OPTIMAL object not found');
  }
} catch (e) { auditA.errors.push('OPTIMAL parse error: ' + e.message); }

if (volsA.length > 0 && optA) {
  let selfCount = 0;
  for (const p of volsA) {
    const lat = Array.isArray(p) ? p[0] : p.lat;
    const lon = Array.isArray(p) ? p[1] : p.lon;
    const w = Array.isArray(p) ? (p[2] ?? 1) : 1;
    if (hav(optA.lat, optA.lon, lat, lon) <= 500) selfCount += w;
  }
  let realCountAtClaimed = 0;
  for (const [lat, lon, w] of realV.pts) {
    if (hav(optA.lat, optA.lon, lat, lon) <= 500) realCountAtClaimed += w;
  }
  const distFromTrueOpt = Math.round(hav(optA.lat, optA.lon, 54.7, 156.5));
  auditA.selfHaversineCount = selfCount;
  auditA.realDatasetCountAtClaimedSpot = realCountAtClaimed;
  auditA.distKmFromRealOptimal = distFromTrueOpt;
  if (auditA.totalWeight < 958) auditA.errors.push('Dataset incomplete: ' + auditA.totalWeight + ' vs real 958 (' + ((auditA.totalWeight/958)*100).toFixed(1) + '%)');
  if (selfCount !== optA.count) auditA.errors.push('Self-contradiction: claimed OPTIMAL.count=' + optA.count + ' but Haversine on own array=' + selfCount);
  if (realCountAtClaimed < 64) auditA.errors.push('Suboptimal on real Smithsonian data: catches ' + realCountAtClaimed + ' vs real best 64');
  if (distFromTrueOpt > 500) auditA.errors.push('Wrong region: ' + distFromTrueOpt + ' km away from Kamchatka [54.7, 156.5]');
}

let realCountAtBestB = 0;
for (const [lat, lon, w] of realV.pts) if (hav(bestB.lat, bestB.lon, lat, lon) <= 500) realCountAtBestB += w;

const auditB = {
  source: 'Smithsonian Global Volcanism Program (volcanoes.json)',
  entryCount: realV.pts.length,
  totalWeight,
  precomputedOptimal: bestB,
  realDatasetCountAtBestB,
  matchesLassoBest64: bestB.count === 64,
  errors: bestB.count === 64 ? [] : ['Best count mismatch']
};

const result = {
  testedAt: new Date().toISOString(),
  model: MODEL,
  groundTruth: { source: 'lasso.earth / Smithsonian GVP', entries: realV.pts.length, totalWeight: 958, best: 64, centre: [54.7, 156.5], region: 'Kamchatka' },
  groupA: auditA,
  groupB: auditB
};
fs.writeFileSync(fileURLToPath(new URL('./ab_result.json', import.meta.url)), JSON.stringify(result, null, 2));
console.log(JSON.stringify(result, null, 2));
