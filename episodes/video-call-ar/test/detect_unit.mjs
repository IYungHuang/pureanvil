#!/usr/bin/env node
// Deterministic punch-detector check: feeds synthetic landmark tracks at 20 Hz into a Boxing instance.
import assert from 'node:assert';
import { launch } from './harness.mjs';
const P = await launch();
const r = await P.ev(`(async () => {
  const { Boxing } = await import('./js/boxing.js?v=16');
  const c = document.createElement('canvas'); c.width = 640; c.height = 480; const ctx = c.getContext('2d');
  const noop = () => {};
  const hand = (x, y, s) => { const L = 60 * s; const lm = [];
    for (let i = 0; i < 21; i++) { const f = i === 0 ? 0 : i < 5 ? 0.5 : 1; const col = i === 0 ? 0 : ((Math.floor((i - 1) / 4)) - 2) * 0.2;
      lm.push({ x: 1 - (x + col * L) / 640, y: (y - f * L) / 480, z: 0 }); }
    lm.scale = L / 480 / 0.09; return lm; };
  let seed = 1; const noise = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * 2;
  const env = (e) => { const p = e % 1200; return p < 200 ? p / 200 : p < 300 ? 1 : Math.max(0, 1 - (p - 300) / 300); };
  const cases = {
    jitter: (e) => [150 + noise() * 5, 380 + noise() * 5, 1 + noise() * 0.06],
    sway: (e) => [150 + Math.sin(e / 300) * 40, 380 + Math.cos(e / 350) * 25, 1 + 0.07 * Math.sin(e / 250)],
    slowReach: (e) => { const k = Math.min(1, e / 2500); return [150 + 150 * k, 380 - 120 * k, 1 + 0.4 * k]; },
    lower: (e) => [150, 250 + 150 * Math.min(1, e / 200), 1],
    jab: (e) => [150, 380 - 20 * env(e), 1 + 0.4 * env(e)],
    swing: (e) => [150 + 150 * env(e), 380 - 60 * env(e), 1],
  };
  const out = {};
  for (const [name, f] of Object.entries(cases)) {
    let hits = 0;
    const b = new Boxing({ send: () => hits++, hud: noop, countdown: noop, sfx: noop, toast: noop, result: noop, done: noop, themName: () => 'x', face: () => null, size: () => ({ W: 640, H: 480 }) }, false, 1, 640, 480);
    let t = b.t0 + 10; const start = f(0);
    for (let e = -1000; e < 3600; e += 50, t += 50) { const hs = [hand(...(e < 0 ? start : f(e)))]; hs.t = t; b.frame(ctx, null, hs, 640, 480, t); }
    out[name] = hits;
  }
  return out;
})()`);
console.log(r);
P.kill();
for (const k of ['jitter', 'sway', 'slowReach', 'lower']) assert.equal(r[k], 0, k);
for (const k of ['jab', 'swing']) assert.equal(r[k], 3, k);
process.exit(0);
