/**
 * Three.js + WebGL face-anchored AR props.
 * - Animal parts are sculpted surfaces with layered fur, bent on the GPU by damped springs (fur.js).
 * - Rigid props are merged into a few vertex-coloured PBR meshes.
 * - Rendered offscreen and composited into the video canvas so the partner sees them too.
 * Local unit: face width = 1.62. Origin = forehead (landmark 10); +x right, +y up, +z toward viewer.
 */
import * as THREE from 'three';
import { RoomEnvironment } from '../vendor/three/RoomEnvironment.js';
import { loft, addLocks, softPart, Spring, quality } from './fur.js?v=16';

const { Vector3, Quaternion, Matrix4, Color } = THREE;
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => new Color(a).lerp(new Color(b), clamp(t, 0, 1));
const cap = (t, from = 0.8) => (t > from ? Math.sqrt(Math.max(0, 1 - ((t - from) / (1 - from)) ** 2)) : 1);

// ---------- helpers for rigid props ----------
class Batch {
  constructor() { this.pos = []; this.nor = []; this.col = []; }
  add(geo, color, { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], m = null } = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    const M = new Matrix4().compose(new Vector3(...p), new Quaternion().setFromEuler(new THREE.Euler(...r)), new Vector3(...(typeof s === 'number' ? [s, s, s] : s)));
    if (m) M.premultiply(m);
    g.applyMatrix4(M);
    const P = g.attributes.position, N = g.attributes.normal, c = new Color();
    const O = (geo.index ? geo.toNonIndexed() : geo).attributes.position;
    for (let i = 0; i < P.count; i++) {
      this.pos.push(P.getX(i), P.getY(i), P.getZ(i));
      const nx = N.getX(i), ny = N.getY(i), nz = N.getZ(i);
      if (nx * nx + ny * ny + nz * nz > 0.5) this.nor.push(nx, ny, nz); else this.nor.push(0, 0, 1);
      if (typeof color === 'function') color(c, O.getX(i), O.getY(i), O.getZ(i));
      else c.set(color);
      this.col.push(c.r, c.g, c.b);
    }
    g.dispose();
    return this;
  }
  mesh(mat) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    mat.vertexColors = true;
    return new THREE.Mesh(g, mat);
  }
}

/** Closed ellipsoid-like loft along +Y, centred on the origin. */
function blob(fn, rows = 18, cols = 28) {
  return loft((t, a) => {
    const th = (t - 0.5) * Math.PI, r = Math.cos(th);
    return fn(Math.cos(a) * r, Math.sin(th), Math.sin(a) * r, t, a);
  }, rows, cols);
}

function noseMesh(fn, opts) {
  // Built along +Y then tipped so the sculpted face points at the viewer.
  return softPart(blob(fn, 22, 36), { fur: 0, length: 1, ...opts });
}

function place(m, x, y, z, rz = 0, rx = 0, ry = 0) {
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz, 'ZXY');
  return m;
}

/** Convert a head-space push into the part's own bend axes. */
const _q = new Quaternion(), _v = new Vector3();
function drive(part, dt, f, extraX = 0, extraZ = 0) {
  _v.copy(f).applyQuaternion(_q.copy(part.quaternion).invert());
  part.drive(dt, _v.x + extraX, _v.z + extraZ);
}

// ---------- animals ----------
function earGeo({ L, W, D, cup, profile, outer, inner, innerAmt = 1, lean = 0, curl = 0, stripes = 0, innerFur = 0.25, uv = [0.9, 0.45], locks = {} }) {
  return addLocks(loft((t, a) => {
    const w = W * profile(t), d = D * (0.35 + 0.65 * profile(t)) * cap(t, 0.9);
    const cx = Math.cos(a), cz = Math.sin(a);
    // Front face is scooped inward, leaving a thick rolled rim.
    const scoop = cz > 0 ? cup * d * Math.pow(Math.max(0, 1 - Math.abs(cx) * 1.15), 0.8) * sstep(0.02, 0.2, t) * (1 - sstep(0.7, 0.95, t)) : 0;
    const inside = innerAmt * sstep(0.25, 0.6, cz) * (1 - sstep(0.55, 0.85, Math.abs(cx))) * sstep(0.04, 0.16, t) * (1 - sstep(0.72, 0.92, t));
    let c = outer(t, cx, cz);
    if (stripes) c = c.lerp(new Color(0x5a2c10), stripes * sstep(0.55, 0.9, Math.sin(t * 17 + cx * 1.5)) * sstep(0.3, 0.5, t));
    c = c.lerp(inner(t), inside);
    c.multiplyScalar(0.72 + 0.28 * sstep(0, 0.3, t));
    return { x: cx * w + lean * t * t, y: t * L, z: cz * d - scoop - (typeof curl === 'function' ? curl(t) : curl * t * t), c, fur: (1 - inside * (1 - innerFur)) * (0.5 + 0.5 * sstep(0, 0.15, t)) };
  }, 24, 28, uv), locks);
}

function whisker(L, droop) {
  const g = loft((t, a) => {
    const r = 0.009 * (1 - t * 0.8);
    return { x: Math.cos(a) * r + droop * t * t, y: t * L, z: Math.sin(a) * r - 0.25 * t * t, c: mix(0x2a2226, 0x8a7a74, sstep(0.2, 1, t)) };
  }, 14, 5);
  return softPart(g, { length: L, fur: 0, rim: 0x222222, glow: 0x000000, spring: { k: 110, damp: 5, k2: 70, damp2: 4, gain: 1.5, max: 0.6 } });
}

function animalRig(g, ears, extras = {}) {
  g.userData.ears = ears;
  for (const e of ears) { e.home = e.m.position.clone(); e.rz = e.m.rotation.z; }
  let next = 1.5;
  g.userData.update = (dt, f, s) => {
    next -= dt;
    if (next < 0) { // idle flick
      next = 1.8 + Math.random() * 3;
      const e = ears[Math.random() < 0.5 ? 0 : 1];
      e.m.spring.kick((Math.random() < 0.5 ? -1 : 1) * 9, 7);
    }
    for (const e of ears) {
      const out = e.side;
      // Close-up framing leaves no headroom: slide the ears down and outward so they stay in view.
      const fit = extras.reach ? clamp((s.room - e.home.y) / extras.reach, 0, 1) : 1, lack = 1 - fit;
      e.m.position.y = e.home.y - lack * 0.35;
      e.m.position.x = e.home.x + out * lack * 0.12;
      e.m.rotation.z = e.rz - out * lack * 0.35;
      e.m.scale.setScalar(1 - lack * 0.4);
      // Smile perks the ears up; a blink or open mouth makes them react.
      e.m.spring.rx = out * (e.perk ?? 0.12) * (s.smile - s.brow) ;
      e.m.spring.ry = (e.flop ?? 0) + s.jaw * 0.15;
      if (s.blinkHit) e.m.spring.kick(out * 3, 4);
      const idle = Math.sin(s.t * 1.7 + out) * 0.08;
      drive(e.m, dt, f, idle + (e.bias || 0), Math.sin(s.t * 1.3 + out * 2) * 0.04);
      e.m.u.uShape.value.y = 1 + s.brow * 0.08 + s.pop;
    }
    extras.update?.(dt, f, s);
  };
  return g;
}

function addWhiskers(nose, len, spread = 0.16) {
  const list = [];
  for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
    const w = whisker(len * (i === 1 ? 1 : 0.85), side * (i - 1) * 0.12);
    place(w, side * spread, -0.06 + (1 - i) * 0.035, -0.08, -side * (Math.PI / 2 + (i - 1) * 0.22));
    nose.add(w); list.push(w);
  }
  return list;
}

function buildCat() {
  const g = new THREE.Group();
  const geo = earGeo({
    locks: { count: 360, len: 0.075, lift: 0.35 }, L: 0.86, W: 0.38, D: 0.18, cup: 1.5, stripes: 0.4,
    profile: (t) => Math.pow(1 - t, 0.7) * (0.9 + 0.1 * sstep(0, 0.15, t)) * cap(t, 0.93) + 0.03,
    outer: (t) => mix(0xc4743a, 0x6a3416, sstep(0.45, 1, t)),
    inner: (t) => mix(0x8a3a48, 0xd98a8e, t * 1.2),
  });
  const ears = [-1, 1].map((side) => {
    const m = place(softPart(geo, { length: 0.86, fur: 0.07, fade: 0.2, rim: 0x7a4a28, glow: 0x401008, spring: { k: 130, damp: 7, k2: 90, damp2: 5, gain: 1.2, max: 0.65 } }),
      side * 0.55, 0.0, -0.42, -side * 0.42, 0.05, side * 0.25);
    g.add(m);
    return { m, side, perk: 0.25 };
  });
  const nose = new THREE.Group();
  nose.add(noseMesh((x, y, z) => {
    const taper = 0.62 + 0.38 * sstep(-1, 0.6, y); // rounded inverted triangle
    const nostril = Math.exp(-(((Math.abs(x) - 0.42) ** 2) / 0.03 + ((y + 0.15) ** 2) / 0.04)) * sstep(0, 0.6, z);
    return { x: x * 0.14 * taper, y: y * 0.095, z: z * 0.09 - nostril * 0.03, c: mix(0xf08a9a, 0x7a2c3c, nostril * 1.4) };
  }, { gloss: 0.9, rim: 0x663344, glow: 0x401018 }));
  const ws = addWhiskers(nose, 0.72);
  g.add(nose); g.userData.nose = nose;
  return animalRig(g, ears, { reach: 0.8, update: (dt, f, s) => {
    for (const w of ws) drive(w, dt, f, s.smile * 0.15 * Math.sign(w.position.x));
    nose.scale.setScalar(1 + Math.max(0, Math.sin(s.t * 9)) * 0.03 * (Math.sin(s.t * 1.1) > 0.6 ? 1 : 0));
  } });
}

function buildBunny() {
  const g = new THREE.Group();
  const L = 1.25;
  const geo = earGeo({
    locks: { count: 360, len: 0.08, lift: 0.4 }, L, W: 0.21, D: 0.11, cup: 1.4, uv: [0.7, 0.8],
    profile: (t) => (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.05))) * cap(t, 0.78),
    outer: (t) => mix(0xb8a8a4, 0xd8ccc8, t),
    inner: (t) => mix(0xb8506c, 0xe08a9e, t),
  });
  const ears = [-1, 1].map((side) => {
    const m = place(softPart(geo, { length: L, fur: 0.05, fade: 0.16, rim: 0x554848, glow: 0x401820, comb: [0, 0.9, 0], spring: { k: 70, damp: 5, k2: 45, damp2: 3.6, gain: 1.6, max: 1.2 } }),
      side * 0.36, 0.06, -0.5, -side * 0.2, -0.05, side * 0.15);
    g.add(m);
    return { m, side, perk: 0.2, flop: side > 0 ? 0.7 : 0.05, bias: side > 0 ? 0.3 : 0 };
  });
  const nose = new THREE.Group();
  const tip = noseMesh((x, y, z) => {
    const taper = 0.6 + 0.4 * sstep(-1, 0.6, y);
    const cleft = Math.exp(-(x * x) / 0.01) * sstep(0.2, -0.6, y) * sstep(0, 0.5, z);
    return { x: x * 0.11 * taper, y: y * 0.075, z: z * 0.07 - cleft * 0.02, c: mix(0xf59aae, 0xb04a66, cleft) };
  }, { gloss: 0.8, rim: 0x663344, glow: 0x401018 });
  nose.add(tip);
  const ws = addWhiskers(nose, 0.5, 0.14);
  g.add(nose); g.userData.nose = nose;
  return animalRig(g, ears, { reach: 1.2, update: (dt, f, s) => {
    for (const w of ws) drive(w, dt, f);
    const sniff = Math.sin(s.t * 1.4) > 0.3 ? Math.sin(s.t * 22) : 0;
    tip.position.y = sniff * 0.012;
    tip.scale.set(1 + sniff * 0.06, 1 - sniff * 0.05, 1);
  } });
}

function buildDog() {
  const g = new THREE.Group();
  const L = 1.0;
  const geo = earGeo({
    locks: { count: 460, len: 0.13, width: 0.03, lift: 0.25 }, L, W: 0.28, D: 0.12, cup: 0.4, innerAmt: 0.0, curl: (t) => -0.12 * Math.sin(t * 3), uv: [0.9, 0.6],
    profile: (t) => (0.35 + 0.65 * sstep(0, 0.55, t)) * cap(t, 0.62),
    outer: (t, cx) => mix(0x9a5c2e, 0x5c3016, sstep(0.1, 1, t) * 0.8 + Math.abs(cx) * 0.2),
    inner: () => new Color(0),
  });
  const ears = [-1, 1].map((side) => {
    // Hangs down the side of the head from a root on the crown.
    const m = place(softPart(geo, { length: L, fur: 0.075, fade: 0.2, rim: 0x5a3820, glow: 0x301005, comb: [0, 1.2, 0], spring: { k: 55, damp: 4.2, k2: 40, damp2: 3.2, gain: 1.6, max: 1.0 } }),
      side * 0.6, 0.26, -0.55, side * -(Math.PI - 0.5), 0.1, side * 0.3);
    g.add(m);
    return { m, side, perk: -0.3, bias: side * 0.35, flop: 0.1 };
  });
  const nose = new THREE.Group();
  nose.add(noseMesh((x, y, z) => {
    const taper = 0.7 + 0.3 * sstep(-1, 0.5, y);
    const nx = Math.abs(x) - 0.42, ny = y + 0.12 + nx * 0.5;
    const nostril = Math.exp(-(nx * nx) / 0.035 - (ny * ny) / 0.05) * sstep(0.1, 0.6, z);
    const cleft = Math.exp(-(x * x) / 0.006) * sstep(0.1, -0.5, y) * sstep(0, 0.5, z);
    const pebble = Math.sin(x * 23) * Math.sin(y * 19) * 0.5 + 0.5;
    return { x: x * 0.18 * taper, y: y * 0.125, z: z * 0.12 - nostril * 0.06 - cleft * 0.02, c: mix(0x2a201d, 0x3a2c27, pebble * 0.6).lerp(new Color(0x050303), clamp(nostril * 1.6 + cleft, 0, 1)) };
  }, { gloss: 1.3, rim: 0x4a4048, glow: 0x000000 }));
  g.add(nose); g.userData.nose = nose;

  const TL = 0.5;
  const tongue = softPart(loft((t, a) => {
    const w = 0.13 * (0.85 + 0.15 * Math.sin(t * 3)) * cap(t, 0.7);
    const cx = Math.cos(a), cz = Math.sin(a);
    const groove = cz > 0 ? Math.exp(-(cx * cx) / 0.03) * (1 - sstep(0.7, 0.95, t)) : 0;
    return { x: cx * w, y: t * TL, z: cz * 0.045 * cap(t, 0.7) - groove * 0.025 + 0.08 * t * t, c: mix(0xc8405e, 0xff8098, t).lerp(new Color(0xa02a48), groove * 0.7) };
  }, 20, 24), { length: TL, fur: 0, gloss: 0.7, rim: 0x552233, glow: 0x501020, spring: { k: 80, damp: 5, k2: 55, damp2: 4, gain: 2, max: 0.8 } });
  tongue.rotation.z = Math.PI;
  g.add(tongue); g.userData.tongue = tongue;
  let open = 0;
  return animalRig(g, ears, { update: (dt, f, s) => {
    open += (clamp(s.jaw * 1.8, 0, 1) - open) * (1 - Math.exp(-dt * 14));
    tongue.visible = open > 0.12;
    tongue.u.uShape.value.y = 0.3 + open * 0.8;
    drive(tongue, dt, f, Math.sin(s.t * 8) * 0.08, Math.sin(s.t * 10) * 0.25);
    nose.scale.setScalar(1 + Math.sin(s.t * 14) * 0.025 * (Math.sin(s.t) > 0.5 ? 1 : 0));
  } });
}

// ---------- rigid props ----------
function buildCrown() {
  const g = new THREE.Group();
  const gold = new Batch(), gems = new Batch(), cloth = new Batch();
  const N = 8, R = 0.56;
  // Scalloped wall rising into points.
  const wall = new THREE.CylinderGeometry(R * 1.12, R, 1, 128, 6, true);
  const P = wall.attributes.position;
  for (let i = 0; i < P.count; i++) {
    const a = Math.atan2(P.getX(i), P.getZ(i)), v = P.getY(i) + 0.5;
    const ph = Math.abs((((a / TAU) * N + 0.5) % 1 + 1) % 1 - 0.5) * 2;
    const top = 0.2 + 0.36 * Math.pow(1 - ph, 1.5);
    const r = R + v * top * 0.28;
    P.setXYZ(i, Math.sin(a) * r, v * top, Math.cos(a) * r);
  }
  wall.computeVertexNormals();
  gold.add(wall, (c, x, y) => c.set(0xf0a830).lerp(new Color(0xffdc70), clamp(y / 0.5, 0, 1)));
  const ring = (r, tube, y) => gold.add(new THREE.TorusGeometry(r, tube, 10, 72), 0xffcf5a, { p: [0, y, 0], r: [Math.PI / 2, 0, 0] });
  ring(R + 0.005, 0.035, 0.01); ring(R + 0.05, 0.022, 0.17);
  const pearl = new THREE.SphereGeometry(1, 14, 10), gem = new THREE.OctahedronGeometry(1, 1);
  const pal = [0xd0103a, 0x1f5fe0, 0x0fa860, 0x1f5fe0];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * TAU, sx = Math.sin(a), sz = Math.cos(a), rt = R + 0.56 * 0.28;
    gems.add(pearl, 0xfff3e6, { p: [sx * rt, 0.59, sz * rt], s: 0.045 });
    const b = a + Math.PI / N;
    gems.add(pearl, 0xfff3e6, { p: [Math.sin(b) * (R + 0.06), 0.23, Math.cos(b) * (R + 0.06)], s: 0.028 });
    gems.add(gem, pal[i % 4], { p: [sx * (R + 0.045), 0.09, sz * (R + 0.045)], r: [0, a, 0], s: [0.06, 0.05, 0.035] });
    gold.add(new THREE.TorusGeometry(0.058, 0.012, 6, 20), 0xffcf5a, { p: [sx * (R + 0.035), 0.09, sz * (R + 0.035)], r: [0, a, 0], s: [1.1, 0.95, 1] });
  }
  cloth.add(new THREE.SphereGeometry(R * 0.97, 32, 12, 0, TAU, 0, Math.PI / 2), (c, x, y) => c.set(0x4a0618).lerp(new Color(0xb01838), clamp(y / R, 0, 1)), { p: [0, 0.08, 0], s: [1, 0.62, 1] });
  const crown = new THREE.Group();
  crown.add(
    gold.mesh(new THREE.MeshStandardMaterial({ metalness: 0.85, roughness: 0.3, envMapIntensity: 2.2, emissive: 0x6a3c00, side: THREE.DoubleSide })),
    gems.mesh(new THREE.MeshStandardMaterial({ metalness: 0.2, roughness: 0.12, envMapIntensity: 2, flatShading: false })),
    cloth.mesh(new THREE.MeshStandardMaterial({ roughness: 0.85 })),
  );
  place(crown, 0, 0.16, -0.66, 0, 0.1);
  g.add(crown);
  g.userData.update = (dt, f, s) => {
    const lack = 1 - clamp((s.room - 0.16) / 0.65, 0, 1), k = 1.05 - lack * 0.25;
    crown.position.y = 0.16 - lack * 0.3; crown.scale.set(k, k, k * 1.1);
  };
  return g;
}

function petalGeo() {
  const g = new THREE.PlaneGeometry(1, 1, 6, 8);
  const P = g.attributes.position;
  for (let i = 0; i < P.count; i++) {
    const u = P.getX(i) * 2, v = P.getY(i) + 0.5;
    const w = (0.06 + Math.sqrt(Math.max(0, 1 - ((v - 0.55) / 0.5) ** 2)) * (0.6 + 0.4 * v)) * 0.4;
    P.setXYZ(i, u * w, v, 0.28 * v * v + 0.12 * u * u * v);
  }
  g.computeVertexNormals();
  return g;
}

function buildFlower() {
  const g = new THREE.Group();
  const petal = petalGeo(), dot = new THREE.SphereGeometry(1, 10, 8);
  const shared = new THREE.MeshStandardMaterial({ roughness: 0.65, side: THREE.DoubleSide, vertexColors: true });
  const pal = [[0xc01858, 0xff7aa8], [0xe8a020, 0xfff0e0], [0xe05010, 0xffb050], [0x8030c0, 0xd090f0], [0xd02030, 0xff8a80]];
  const vine = new Batch(), blooms = [];
  const at = (th) => new Vector3(Math.sin(th) * 0.86, 0.02 + 0.1 * Math.cos(th), -0.72 + Math.cos(th) * 0.86);
  const curve = new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => at(-1.6 + (i / 12) * 3.2)));
  vine.add(new THREE.TubeGeometry(curve, 48, 0.025, 6), 0x4a6a2a);
  const frame = (th, tilt = -0.15) => new Matrix4().compose(at(th), new Quaternion().setFromEuler(new THREE.Euler(tilt, th * 0.85, 0, 'YXZ')), new Vector3(1, 1, 1));
  for (let i = 0; i < 22; i++) {
    const th = -1.6 + (i / 21) * 3.2;
    vine.add(petal, (c, x, y) => c.set(0x1f5a2a).lerp(new Color(0x6fb04a), y), { m: frame(th), r: [0.2, 0, (i % 2 ? 0.6 : 2.6) + (i % 3) * 0.3], s: [0.14, 0.28, 0.2] });
  }
  const n = 9;
  for (let i = 0; i < n; i++) {
    const th = (i / (n - 1) - 0.5) * 2.9;
    const [c0, c1] = pal[i % pal.length];
    const b = new Batch(), size = i % 2 ? 0.17 : 0.23;
    for (let layer = 0; layer < 2; layer++) for (let k = 0; k < 6; k++) {
      const sc = size * (layer ? 0.7 : 1);
      b.add(petal, (c, x, y) => c.set(c0).lerp(new Color(c1), sstep(0, 1, y)), { r: [0, 0, (k / 6) * TAU + layer * 0.5], p: [0, 0, layer * 0.02], s: sc });
    }
    b.add(dot, 0xf5b820, { p: [0, 0, 0.04], s: [size * 0.28, size * 0.28, size * 0.18] });
    const holder = new THREE.Group();
    frame(th).decompose(holder.position, holder.quaternion, holder.scale);
    const m = b.mesh(shared);
    holder.add(m); g.add(holder);
    blooms.push({ m, sp: new Spring({ k: 120 + i * 8, damp: 6, gain: 1.4, max: 0.5 }), ph: i });
  }
  g.add(vine.mesh(shared));
  g.userData.update = (dt, f, s) => {
    for (const b of blooms) {
      const [x, y] = b.sp.step(dt, f.x, f.z + f.y);
      b.m.rotation.set(y + Math.sin(s.t * 2 + b.ph) * 0.04, x, x * 0.5);
    }
  };
  return g;
}

function lensShape(k = 1) {
  const s = new THREE.Shape();
  const pts = [[-0.27, 0.13], [-0.1, 0.19], [0.14, 0.2], [0.3, 0.16], [0.29, 0.0], [0.2, -0.15], [0.02, -0.19], [-0.16, -0.14], [-0.25, -0.02]];
  const c = new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x * k, y * k)).concat(new THREE.Vector2(pts[0][0] * k, pts[0][1] * k)));
  s.setFromPoints(c.getPoints(60));
  return s;
}

function buildShades() {
  const g = new THREE.Group();
  const frame = new Batch(), lens = new Batch();
  const outer = lensShape(1.14); outer.holes.push(lensShape(0.97));
  const rim = new THREE.ExtrudeGeometry(outer, { depth: 0.04, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.015, bevelSegments: 3, curveSegments: 8 });
  const glass = new THREE.ExtrudeGeometry(lensShape(1.0), { depth: 0.01, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.02, bevelSegments: 3 });
  for (const side of [-1, 1]) {
    const m = new Matrix4().compose(new Vector3(side * 0.38, 0, 0), new Quaternion().setFromEuler(new THREE.Euler(0, side * 0.16, 0)), new Vector3(side, 1, 1));
    const fix = (geo) => { // mirroring flips winding
      if (side > 0) return geo;
      const q = geo.index ? geo.toNonIndexed() : geo.clone();
      for (const k of ['position', 'normal']) {
        const A = q.attributes[k];
        for (let i = 0; i < A.count; i += 3) for (let c = 0; c < 3; c++) { const t = A.array[(i + 1) * 3 + c]; A.array[(i + 1) * 3 + c] = A.array[(i + 2) * 3 + c]; A.array[(i + 2) * 3 + c] = t; }
      }
      return q;
    };
    frame.add(fix(rim), 0x15131a, { m });
    lens.add(fix(glass), (c, x, y) => c.set(0x3a2a4a).lerp(new Color(0x05060a), sstep(-0.2, 0.1, y)), { m, p: [0, 0, 0.015] });
    frame.add(new THREE.CapsuleGeometry(0.022, 0.8, 4, 8), 0x15131a, { p: [side * 0.74, 0.1, -0.48], r: [Math.PI / 2, 0, 0], s: [0.8, 1, 1.4] });
    frame.add(new THREE.SphereGeometry(0.035, 10, 8), 0x15131a, { p: [side * 0.72, 0.1, -0.07] });
  }
  const bridge = new THREE.CatmullRomCurve3([new Vector3(-0.1, 0.08, 0.05), new Vector3(0, 0.12, 0.08), new Vector3(0.1, 0.08, 0.05)]);
  frame.add(new THREE.TubeGeometry(bridge, 10, 0.025, 8), 0x15131a);
  g.add(frame.mesh(new THREE.MeshStandardMaterial({ roughness: 0.28, metalness: 0.1, envMapIntensity: 1.2 })));
  g.add(lens.mesh(new THREE.MeshStandardMaterial({ roughness: 0.06, metalness: 0.6, envMapIntensity: 2.2 })));
  return g;
}

function buildHeartEyes() {
  const g = new THREE.Group();
  // Puffy heart: inflate the classic curve.
  const geo = blob((x, y, z, t, a) => {
    const u = a + Math.PI / 2, r = Math.sin(t * Math.PI);
    const hx = 16 * Math.sin(u) ** 3 / 17;
    const hy = (13 * Math.cos(u) - 5 * Math.cos(2 * u) - 2 * Math.cos(3 * u) - Math.cos(4 * u) + 2) / 17;
    const depth = Math.cos(t * Math.PI) * -0.45;
    return { x: hx * r * 0.24, y: hy * r * 0.24, z: depth * 0.24, c: mix(0xc80c34, 0xff4a6e, sstep(-0.8, 0.8, hy * r)) };
  }, 24, 64);
  g.userData.hearts = [-1, 1].map((side) => {
    const h = softPart(geo, { fur: 0, gloss: 1.4, rim: 0x883344, glow: 0x600018 });
    h.position.set(side * 0.37, 0, 0.08);
    h.sp = new Spring({ k: 160, damp: 8, gain: 1.5, max: 0.5 });
    g.add(h); return h;
  });
  g.userData.update = (dt, f, s) => {
    const ph = (s.t * 1.3) % 1;
    const beat = Math.exp(-((ph - 0.1) ** 2) / 0.004) + 0.6 * Math.exp(-((ph - 0.3) ** 2) / 0.004);
    for (const h of g.userData.hearts) {
      const [x, y] = h.sp.step(dt, f.x, f.y);
      h.scale.set(1 + beat * 0.16 + x * 0.3, 1 + beat * 0.12 - x * 0.3 + y * 0.3, 1);
      h.rotation.z = -x * 0.6;
    }
  };
  return g;
}

// ---------- renderer wrapper ----------
export class Props3D {
  constructor(W, H) {
    this.W = W; this.H = H;
    const mobile = matchMedia('(pointer: coarse)').matches;
    quality.shells = mobile ? 6 : 10;
    this.canvas = document.createElement('canvas');
    const r = this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
    r.setPixelRatio(1);
    r.setSize(W, H, false);
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.1;
    r.setClearColor(0x000000, 0);

    this.scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(r);
    this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x8a7a88, 0.7));
    const key = new THREE.DirectionalLight(0xfff2e0, 2.0);
    key.position.set(-0.6, 1.4, 2.2);
    this.scene.add(key);

    this.camera = new THREE.OrthographicCamera(0, W, 0, -H, -4000, 4000);
    this.head = new THREE.Group();
    this.head.matrixAutoUpdate = false;
    this.scene.add(this.head);

    this.props = { cat: buildCat(), bunny: buildBunny(), dog: buildDog(), crown: buildCrown(), flower: buildFlower(), shades: buildShades(), hearteyes: buildHeartEyes() };
    for (const p of Object.values(this.props)) { p.visible = false; this.head.add(p); }

    this.pos = new Vector3(); this.quat = new Quaternion(); this.scale = 1; this.have = false;
    this._R = new Vector3(); this._U = new Vector3(); this._F = new Vector3(); this._M = new Matrix4();
    this._O = new Vector3(); this._tq = new Quaternion(); this._s = new Vector3();
    this._a = new Vector3(); this._b = new Vector3(); this._c = new Vector3();
    this.prev = new Vector3(); this.prevUp = new Vector3(); this.prevF = new Vector3();
    this.lead = new Vector3(); this.force = new Vector3(); this.vel = new Vector3();
    this.st = { t: 0, smile: 0, jaw: 0, brow: 0, blinkHit: false, pop: 0, popV: 0, room: 9 };
    this.last = 0; this.lastId = null; this.blinking = false;
    this.warm();
  }

  /** Compile every shader + upload every texture once, so switching props never hitches. */
  warm() {
    this.head.matrix.makeScale(60, 60, 60).setPosition(this.W / 2, -this.H / 2, 0);
    this.head.updateMatrixWorld(true);
    for (const p of Object.values(this.props)) p.visible = true;
    this.renderer.compile(this.scene, this.camera);
    this.renderer.render(this.scene, this.camera);
    for (const p of Object.values(this.props)) p.visible = false;
  }

  #P(lm, i, out) { return out.set((1 - lm[i].x) * this.W, -lm[i].y * this.H, -lm[i].z * this.W); }
  #L(lm, i, out) { return this.#P(lm, i, out).add(this.lead).applyMatrix4(this._M); }

  /** Returns true if something was drawn. */
  render(ctx, face, id, now) {
    const prop = this.props[id];
    if (!prop || !face) { this.have = false; return false; }
    const lm = face.lm, a = this._a, b = this._b, c = this._c;
    const dt = clamp((now - this.last) / 1000, 0.001, 0.05);
    if (now - this.last > 400) this.have = false;
    this.last = now;

    const R = this._R.copy(this.#P(lm, 234, a)).sub(this.#P(lm, 454, b));
    const faceW = R.length();
    if (R.x < 0) R.negate();
    R.normalize();
    const U = this._U.copy(this.#P(lm, 10, a)).sub(this.#P(lm, 152, b));
    U.addScaledVector(R, -R.dot(U)).normalize();
    const F = this._F.crossVectors(R, U).normalize();
    const s = faceW * 0.62;
    const O = this.#P(lm, 10, this._O);
    this.lead.set((face.leadX || 0) * this.W, -(face.leadY || 0) * this.H, 0);
    O.add(this.lead);
    this._tq.setFromRotationMatrix(this._M.makeBasis(R, U, F));

    const fresh = !this.have;
    if (fresh) { this.pos.copy(O); this.quat.copy(this._tq); this.scale = s; this.have = true; this.vel.set(0, 0, 0); this.force.set(0, 0, 0); }
    else {
      // Speed-adaptive smoothing: steady at rest, tight when moving.
      const sp = this.pos.distanceTo(O) / this.scale;
      const k = 1 - Math.exp(-dt * (22 + sp * 400));
      this.pos.lerp(O, k); this.quat.slerp(this._tq, k * 0.8); this.scale += (s - this.scale) * (1 - Math.exp(-dt * 12));
    }
    this.head.matrix.compose(this.pos, this.quat, this._s.setScalar(this.scale));
    this.head.matrixWorldNeedsUpdate = true;
    this._M.copy(this.head.matrix).invert();

    // Inertial push on soft parts, in head space.
    const up = b.set(0, 1, 0).applyQuaternion(this.quat), fw = c.set(0, 0, 1).applyQuaternion(this.quat);
    if (!fresh) {
      a.copy(this.pos).sub(this.prev).divideScalar(this.scale * dt);
      a.x += ((up.x - this.prevUp.x) + (fw.x - this.prevF.x)) / dt * 0.8;
      a.y += (up.y - this.prevUp.y) / dt * 0.8;
      a.z += (fw.z - this.prevF.z) / dt * 0.8 + ((up.z - this.prevUp.z) / dt) * 0.8;
      a.clampLength(0, 12);
      this.vel.lerp(a, 1 - Math.exp(-dt * 18));
      this.force.copy(this.vel).applyQuaternion(_q.copy(this.quat).invert()).multiplyScalar(-0.3);
      // Vertical motion fans the ears out; forward motion sweeps them back.
      this.force.z += this.force.y * 0.8;
      this.force.x += this.force.y * 0.25;
    }
    this.prev.copy(this.pos); this.prevUp.copy(up); this.prevF.copy(fw);

    const st = this.st, bs = face.bs, e = 1 - Math.exp(-dt * 10);
    st.t += dt;
    st.smile += (((bs.mouthSmileLeft || 0) + (bs.mouthSmileRight || 0)) / 2 - st.smile) * e;
    st.jaw += ((bs.jawOpen || 0) - st.jaw) * e;
    st.brow += ((bs.browInnerUp || 0) - st.brow) * e;
    const blink = Math.min(bs.eyeBlinkLeft || 0, bs.eyeBlinkRight || 0) > 0.55;
    st.blinkHit = blink && !this.blinking; this.blinking = blink;
    if (id !== this.lastId) { this.lastId = id; st.pop = -0.6; st.popV = 0; st.born = 0; }
    st.born += dt;
    st.popV += (-st.pop * 220 - st.popV * 13) * dt; st.pop += st.popV * dt;

    const ud = prop.userData;
    if (id === 'shades' || id === 'hearteyes') {
      const m = this.#L(lm, 468, a).add(this.#L(lm, 473, b)).multiplyScalar(0.5);
      const br = this.#L(lm, 168, b);
      prop.position.set(m.x, m.y, Math.max(m.z, br.z) + (id === 'shades' ? 0.02 : 0.1));
      prop.scale.setScalar(1 + st.pop * 0.5);
    } else if (ud.nose) {
      const n = this.#L(lm, 4, a);
      ud.nose.position.set(n.x, n.y - 0.02, n.z + 0.02);
    } else prop.scale.setScalar(1 + st.pop * 0.4);
    if (ud.tongue) { const m = this.#L(lm, 13, a); ud.tongue.position.set(m.x, m.y - 0.03, m.z + 0.04); }
    const room = (-this.pos.y - (this.top || 0)) / this.scale;
    st.room = fresh ? room : st.room + (room - st.room) * (1 - Math.exp(-dt * 4));
    ud.update?.(dt, this.force, st);

    prop.visible = true;
    this.renderer.render(this.scene, this.camera);
    prop.visible = false;
    ctx.drawImage(this.canvas, 0, 0);
    return true;
  }
}
