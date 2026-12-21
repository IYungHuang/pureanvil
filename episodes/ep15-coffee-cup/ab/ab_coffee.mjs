import fs from 'node:fs';
import vm from 'node:vm';

const engineSrc = fs.readFileSync('/tmp/coffee_engine.js', 'utf8');

function loadEngine(patchFn = (s) => s) {
  const ctx = {
    console,
    Math,
    Float32Array,
    Float64Array,
    Array,
    Object,
    String,
    Number,
    isFinite,
    isNaN,
    parseInt,
    parseFloat,
  };
  vm.createContext(ctx);
  const patched = patchFn(engineSrc);
  vm.runInContext(
    patched +
      '\n;globalThis.__api = { G, TAU, DT, NB, CUPS, LID, DRINKS, XI, cupGeom, Slosh, motion, runOnce, walk, drive };',
    ctx
  );
  return ctx.__api;
}

const fullApi = loadEngine();

// Stripped physics: remove higher sloshing modes (n=2,3), Coriolis term, and lid-slap/wave-breaking extra damping
const strippedApi = loadEngine((src) => {
  let s = src;
  // 1. Remove lid slap + wave breaking extra damping
  s = s.replace(
    'const extra = 0.8 * over + 0.5 * steep;     // lid slap + wave breaking eat energy',
    'const extra = 0;'
  );
  // 2. Remove Coriolis term (+/- 2 * Om * v[1/0])
  s = s.replace('+ 2 * Om * v[1]', '');
  s = s.replace('- 2 * Om * v[0]', '');
  // 3. Remove higher modes contribution to surface height
  s = s.replace(
    'const mix = (k, i) => k[0] * this.S[i] + k[1] * q[i] + k[2] * q[i + 2] + k[3] * this.A[i];',
    'const mix = (k, i) => k[0] * this.S[i] + k[3] * this.A[i];'
  );
  if (s === src) throw new Error('Patch failed to match engine source');
  return s;
});

function bestIn(L, P, a, b, NB) {
  const at = (i) => (i + NB) % NB;
  const f = (i) =>
    L[at(i - 1)] + L[at(i)] + L[at(i + 1)] + (P ? 1e-3 * (P[at(i - 1)] + P[i] + P[at(i + 1)]) : 0);
  let m = a;
  for (let i = a; i <= b; i++) if (f(i) < f(m) - 1e-12) m = i;
  return { i: m, s: f(m) };
}

function solveScenario(api, c) {
  const NB = api.NB;
  const g = api.cupGeom(c.oz, c.gap, c.drink);
  const N = c.mode === 'walk' ? 24 : 120;
  const M = c.mode === 'walk' ? [0, 1] : [c.lht ? 1 : 0];
  const L = new Float64Array(NB);
  const P = new Float64Array(NB);
  for (let k = 1; k <= N; k++) {
    const m = api.motion(c, k);
    for (const side of M) {
      const s = api.runOnce(g, m, side);
      for (let i = 0; i < NB; i++) {
        L[i] += (s.lost[i] * 1e6) / (M.length * N);
        P[i] += (s.peak[i] * 1e3) / (M.length * N);
      }
    }
  }
  const stb = bestIn(L, P, 0, 36, NB);
  const port = bestIn(L, P, 36, 71, NB);
  const bestIdx = port.s <= stb.s + 1e-9 ? port.i : stb.i;
  let worstIdx = 0;
  for (let i = 1; i < NB; i++) if (L[i] > L[worstIdx]) worstIdx = i;
  return {
    L: Array.from(L),
    P: Array.from(P),
    bestIdx,
    bestDeg: bestIdx * 5,
    bestMl: L[bestIdx],
    worstDeg: worstIdx * 5,
    worstMl: L[worstIdx],
    frontMl: L[0],
    backMl: L[36],
    stbDeg: stb.i * 5,
    stbMl: L[stb.i],
    portDeg: port.i * 5,
    portMl: L[port.i],
  };
}

const scenarios = [
  { name: 'walk_1.3_black', mode: 'walk', v: 1.3, grip: 0.5, style: 1.3, lht: 0, oz: 16, gap: 8.5, drink: 'black' },
  { name: 'walk_1.3_latte', mode: 'walk', v: 1.3, grip: 0.5, style: 1.3, lht: 0, oz: 16, gap: 8.5, drink: 'latte' },
  { name: 'walk_1.3_phone_black', mode: 'walk', v: 1.3, grip: 0.8, style: 1.3, lht: 0, oz: 16, gap: 8.5, drink: 'black' },
  { name: 'walk_1.9_fast_black', mode: 'walk', v: 1.9, grip: 0.5, style: 1.3, lht: 0, oz: 16, gap: 8.5, drink: 'black' },
  { name: 'city_1.3_black', mode: 'city', v: 1.3, grip: 0.5, style: 1.3, lht: 0, oz: 16, gap: 8.5, drink: 'black' },
  { name: 'city_1.3_latte', mode: 'city', v: 1.3, grip: 0.5, style: 1.3, lht: 0, oz: 16, gap: 8.5, drink: 'latte' },
  { name: 'panic_squirrel_black', mode: 'panic', v: 1.3, grip: 0.5, style: 1.3, lht: 0, oz: 16, gap: 8.5, drink: 'black' },
  { name: 'panic_squirrel_latte', mode: 'panic', v: 1.3, grip: 0.5, style: 1.3, lht: 0, oz: 16, gap: 8.5, drink: 'latte' },
];

const results = [];
for (const c of scenarios) {
  const t0 = Date.now();
  const full = solveScenario(fullApi, c);
  const t1 = Date.now();
  const strip = solveScenario(strippedApi, c);
  const t2 = Date.now();
  const ratio = full.bestMl > 0.001 ? full.worstMl / full.bestMl : full.worstMl > 0 ? Infinity : 1;
  // Angular difference circular
  let degDiff = Math.abs(full.bestDeg - strip.bestDeg);
  if (degDiff > 180) degDiff = 360 - degDiff;
  // Also evaluate how much Full engine spills if you follow Stripped engine's "best" bearing
  const stripChoiceSpillOnFull = full.L[strip.bestIdx];
  const row = {
    name: c.name,
    fullMs: t1 - t0,
    stripMs: t2 - t1,
    full: {
      bestDeg: full.bestDeg,
      bestMl: +full.bestMl.toFixed(3),
      worstDeg: full.worstDeg,
      worstMl: +full.worstMl.toFixed(3),
      frontMl: +full.frontMl.toFixed(3),
      backMl: +full.backMl.toFixed(3),
      ratio: Number.isFinite(ratio) ? +ratio.toFixed(2) : 'inf',
    },
    stripped: {
      bestDeg: strip.bestDeg,
      bestMl: +strip.bestMl.toFixed(3),
      worstDeg: strip.worstDeg,
      worstMl: +strip.worstMl.toFixed(3),
      degDiff,
      spillOnFullIfFollowStripped: +stripChoiceSpillOnFull.toFixed(3),
    },
  };
  results.push(row);
  console.log(
    `${c.name.padEnd(22)} | FULL best=${String(row.full.bestDeg).padStart(3)}° (${row.full.bestMl}mL) worst=${String(row.full.worstDeg).padStart(3)}° (${row.full.worstMl}mL) [0°:${row.full.frontMl} 180°:${row.full.backMl}] ratio=${row.full.ratio}x | STRIP best=${String(row.stripped.bestDeg).padStart(3)}° (${row.stripped.bestMl}mL) Δdeg=${degDiff}°`
  );
}

fs.mkdirSync('/Users/appgongyong/pureanvil/episodes/ep15-coffee-cup/ab', { recursive: true });
fs.writeFileSync(
  '/Users/appgongyong/pureanvil/episodes/ep15-coffee-cup/ab/physics_results.json',
  JSON.stringify(results, null, 2)
);
console.log('Saved physics_results.json');
