/**
 * Soft, furry, bendable parts for the AR props.
 * - loft(): builds a closed organic surface along a spine.
 * - softPart(): one draw call of instanced fur shells (or a single glossy surface) bent on the GPU.
 * - Spring: damped two-stage spring that drives the bend.
 * Part space: root at the origin, spine running up +Y.
 */
import * as THREE from 'three';

export const LIGHT = { value: new THREE.Vector3(-0.45, 0.75, 0.6).normalize() };
export const quality = { shells: 10 };

let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

let strandTex = null;
function strands() {
  if (strandTex) return strandTex;
  const N = 128, d = new Uint8Array(N * N * 4);
  // Low-frequency clumping so strands gather into tufts.
  const C = 8, clump = Array.from({ length: C * C }, rnd);
  const at = (x, y) => clump[((y + C) % C) * C + ((x + C) % C)];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const fx = (x / N) * C, fy = (y / N) * C, ix = Math.floor(fx), iy = Math.floor(fy);
    const u = fx - ix, v = fy - iy, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v);
    const c = (at(ix, iy) * (1 - su) + at(ix + 1, iy) * su) * (1 - sv) + (at(ix, iy + 1) * (1 - su) + at(ix + 1, iy + 1) * su) * sv;
    const o = (y * N + x) * 4;
    d[o] = 255 * Math.min(1, (0.45 + 0.55 * rnd()) * (0.7 + 0.45 * c));
    d[o + 1] = 255 * c;
    d[o + 2] = 255 * rnd();
    d[o + 3] = 255;
  }
  strandTex = new THREE.DataTexture(d, N, N);
  strandTex.wrapS = strandTex.wrapT = THREE.RepeatWrapping;
  strandTex.magFilter = THREE.LinearFilter;
  strandTex.minFilter = THREE.LinearMipmapLinearFilter;
  strandTex.generateMipmaps = true;
  strandTex.needsUpdate = true;
  return strandTex;
}

/**
 * shape(t, a) -> { x, y, z, c: THREE.Color, fur } for t in 0..1 along the spine and a in 0..2π around it.
 * a = 0 is +X, a = π/2 is +Z (toward the viewer).
 */
export function loft(shape, rows = 28, cols = 32, uvScale = [1, 1]) {
  const pos = [], col = [], uv = [], fur = [], idx = [];
  for (let i = 0; i <= rows; i++) {
    const t = i / rows;
    for (let j = 0; j <= cols; j++) {
      const a = (j / cols) * Math.PI * 2;
      const p = shape(t, a);
      pos.push(p.x, p.y, p.z); col.push(p.c.r, p.c.g, p.c.b);
      uv.push((j / cols) * uvScale[0], t * uvScale[1]); fur.push(t, p.fur ?? 1, 0);
    }
  }
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
    const a = i * (cols + 1) + j, b = a + cols + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('aFur', new THREE.Float32BufferAttribute(fur, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const n = g.attributes.normal, v = new THREE.Vector3(), w = new THREE.Vector3();
  for (let i = 0; i <= rows; i++) { // weld the seam
    const a = i * (cols + 1), b = a + cols;
    v.fromBufferAttribute(n, a).add(w.fromBufferAttribute(n, b)).normalize();
    n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z);
  }
  return g;
}

/** Scatter tapered fur locks over a lofted surface and merge them in, giving a clumpy silhouette. */
export function addLocks(g, { count = 260, len = 0.1, width = 0.022, lift = 0.5, from = 0.1 } = {}) {
  const A = g.attributes, n0 = A.position.count;
  const pos = Array.from(A.position.array), nor = Array.from(A.normal.array), col = Array.from(A.color.array);
  const uv = Array.from(A.uv.array), fur = Array.from(A.aFur.array), idx = Array.from(g.index.array);
  const p = new THREE.Vector3(), n = new THREE.Vector3(), d = new THREE.Vector3(), side = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 0, tries = 0; i < count && tries < count * 6; tries++) {
    const v = Math.floor(rnd() * n0), t = A.aFur.getX(v), f = A.aFur.getY(v);
    if (t < from || f < 0.6 || t > 0.97) continue;
    i++;
    p.fromBufferAttribute(A.position, v); n.fromBufferAttribute(A.normal, v);
    d.set((rnd() - 0.5) * 0.5, 1, (rnd() - 0.5) * 0.3).addScaledVector(n, lift).normalize();
    side.crossVectors(d, n); if (side.lengthSq() < 1e-4) side.set(1, 0, 0); side.normalize();
    const L = len * (0.6 + 0.8 * rnd()), W = width * (0.7 + 0.6 * rnd()), tone = 0.82 + 0.36 * rnd();
    const base = pos.length / 3;
    for (let k = 0; k <= 3; k++) {
      const u = k / 3;
      q.copy(p).addScaledVector(n, -0.01 + L * 0.25 * Math.sin(u * 2.4)).addScaledVector(d, L * u);
      for (const sgn of [-1, 1]) {
        const w = W * (1 - u * 0.92) * sgn;
        pos.push(q.x + side.x * w, q.y + side.y * w, q.z + side.z * w);
        nor.push(n.x, n.y, n.z);
        col.push(A.color.getX(v) * tone, A.color.getY(v) * tone, A.color.getZ(v) * tone);
        uv.push(A.uv.getX(v), A.uv.getY(v)); fur.push(t, 1, 0.01 + u * 0.99);
      }
      if (k < 3) { const b = base + k * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
    }
  }
  const o = new THREE.BufferGeometry();
  o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  o.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  o.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  o.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  o.setAttribute('aFur', new THREE.Float32BufferAttribute(fur, 3));
  o.setIndex(idx);
  o.userData.base = g.index.count;
  return o;
}

const VERT = /* glsl */`
attribute vec3 aFur;
uniform vec4 uBend;     // xy: lower bend, zw: upper bend (radians)
uniform vec3 uShape;    // x: length, y: stretch, z: squash
uniform float uShells, uFurLen, uFade;
uniform vec3 uComb;
varying vec3 vCol, vN;
varying vec2 vUv;
varying float vH, vFur, vT, vLock;

vec3 arc(vec3 p, vec2 b, float L, inout vec3 n) {
  float ang = length(b);
  if (ang < 1e-4) return p;
  vec2 dir = b / ang;
  float k = ang / L;
  float y = max(p.y, 0.0);
  float th = k * y;
  float s = sin(th), c = cos(th);
  float r = dot(p.xz, dir);
  float R = 1.0 / k;
  float along = (R - (R - r) * c);
  float up = (R - r) * s + min(p.y, 0.0);
  vec2 xz = p.xz + dir * (along - r);
  float nr = dot(n.xz, dir);
  float nr2 = nr * c + n.y * s;
  n = vec3(n.x + dir.x * (nr2 - nr), n.y * c - nr * s, n.z + dir.y * (nr2 - nr));
  return vec3(xz.x, up, xz.y);
}

void main() {
  float h = uShells > 1.0 ? float(gl_InstanceID) / (uShells - 1.0) : 0.0;
  vec3 n = normal;
  float len = uFurLen * aFur.y;
  vec3 p = position + n * len * h + uComb * len * h * h;
  vLock = aFur.z;
  if (aFur.z > 0.0) { p = position; h = 0.35 + 0.65 * aFur.z; }
  p.y *= uShape.y;
  p.xz *= uShape.z;
  float L = uShape.x * uShape.y;
  float mid = L * 0.45;
  if (p.y > mid) { p.y -= mid; p = arc(p, uBend.zw, L - mid, n); p.y += mid; }
  p = arc(p, uBend.xy, L, n);
  vN = normalize(mat3(modelMatrix) * n);
  vCol = color; vUv = uv; vH = h; vFur = aFur.y; vT = aFur.x;
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(p, 1.0);
}`;

const FRAG = /* glsl */`
uniform sampler2D uTex;
uniform vec3 uLight, uRim, uGlow;
uniform float uGloss, uFurLen, uFade;
varying vec3 vCol, vN;
varying vec2 vUv;
varying float vH, vFur, vT, vLock;
void main() {
  vec3 N = normalize(vN);
  if (!gl_FrontFacing && vLock <= 0.0) N = -N;
  float wrapL = clamp(dot(N, uLight) * 0.6 + 0.45, 0.0, 1.0);
  float edge = 1.0 - clamp(abs(N.z), 0.0, 1.0);
  vec3 col = vCol;
  float alpha = 1.0;
  if (uFurLen > 0.0) {
    vec3 s = texture2D(uTex, vUv).rgb;
    // Melt the root into the wearer's hair.
    float root = uFade > 0.0 ? smoothstep(0.0, uFade, vT + (s.g - 0.5) * uFade * 0.8 + (s.r - 0.6) * uFade * 0.5) : 1.0;
    if (vLock > 0.0) alpha = 0.85 * (1.0 - smoothstep(0.3, 1.0, vLock));
    else if (vH > 0.0) {
      if (vFur < 0.03) discard;
      alpha = smoothstep(vH - 0.05, vH + 0.25, s.r) * (1.0 - 0.3 * vH);
    }
    alpha *= root;
    if (alpha < 0.03) discard;
    float ao = mix(0.66, 1.12, sqrt(vH));
    ao = mix(1.0, ao, clamp(vFur * 2.5, 0.0, 1.0));
    col *= ao * (0.9 + 0.18 * s.g);
    col = col * (0.36 + 0.74 * wrapL);
    col += uGlow * (1.0 - wrapL) * 0.5;                       // warm light bleeding through thin tissue
    col += uRim * edge * edge * (0.2 + 0.6 * vH) * (0.4 + 0.6 * wrapL);
  } else {
    vec3 H = normalize(uLight + vec3(0.0, 0.0, 1.0));
    float sp = pow(max(dot(N, H), 0.0), 60.0) * uGloss;
    float broad = pow(max(dot(N, H), 0.0), 8.0) * 0.12 * uGloss;
    col = col * (0.38 + 0.8 * wrapL) + uGlow * (1.0 - wrapL) * 0.5 + (sp + broad) + uRim * edge * edge * edge;
  }
  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/** Damped spring pair: the tip lags behind the base, which reads as soft follow-through. */
export class Spring {
  constructor({ k = 90, damp = 7, k2 = 60, damp2 = 5, gain = 1, max = 0.9 } = {}) {
    Object.assign(this, { k, damp, k2, damp2, gain, max });
    this.x = 0; this.y = 0; this.vx = 0; this.vy = 0;
    this.x2 = 0; this.y2 = 0; this.vx2 = 0; this.vy2 = 0;
    this.rx = 0; this.ry = 0; // rest target
  }
  kick(x, y = 0) { this.vx += x; this.vy += y; }
  step(dt, fx, fy) {
    const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n;
    for (let i = 0; i < n; i++) {
      this.vx += ((this.rx + fx * this.gain - this.x) * this.k - this.vx * this.damp) * h;
      this.vy += ((this.ry + fy * this.gain - this.y) * this.k - this.vy * this.damp) * h;
      this.x += this.vx * h; this.y += this.vy * h;
      this.vx2 += ((this.x * 1.1 - this.x2) * this.k2 - this.vx2 * this.damp2) * h;
      this.vy2 += ((this.y * 1.1 - this.y2) * this.k2 - this.vy2 * this.damp2) * h;
      this.x2 += this.vx2 * h; this.y2 += this.vy2 * h;
    }
    const lim = (v) => this.max * Math.tanh(v / this.max);
    const o = this.out || (this.out = [0, 0, 0, 0]);
  o[0] = lim(this.x); o[1] = lim(this.y); o[2] = lim(this.x2); o[3] = lim(this.y2);
  return o;
  }
}

export function softPart(geo, { length = 1, fur = 0.05, comb = [0, 0.6, 0], rim = 0x554433, glow = 0x220a05, gloss = 0, fade = 0, spring = {} } = {}) {
  const shells = fur > 0 ? quality.shells : 1;
  const g = new THREE.InstancedBufferGeometry();
  g.index = geo.index;
  for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]);
  g.instanceCount = shells;
  const split = geo.userData.base;
  const u = {
    uBend: { value: new THREE.Vector4() }, uShape: { value: new THREE.Vector3(length, 1, 1) },
    uShells: { value: shells }, uFurLen: { value: fur }, uComb: { value: new THREE.Vector3(...comb) },
    uTex: { value: strands() }, uLight: LIGHT, uRim: { value: new THREE.Color(rim) }, uGlow: { value: new THREE.Color(glow) },
    uGloss: { value: gloss }, uFade: { value: fade },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: u, vertexShader: VERT, fragmentShader: FRAG, vertexColors: true,
    side: fur > 0 ? THREE.FrontSide : THREE.DoubleSide, transparent: fur > 0,
  });
  const m = new THREE.Mesh(g, mat);
  m.frustumCulled = false;
  if (split) { // locks share the bend uniforms but are drawn in a single pass
    g.setDrawRange(0, split);
    const lg = new THREE.BufferGeometry();
    lg.index = geo.index;
    for (const k in geo.attributes) lg.setAttribute(k, geo.attributes[k]);
    lg.setDrawRange(split, geo.index.count - split);
    const locks = new THREE.Mesh(lg, new THREE.ShaderMaterial({ uniforms: { ...u, uShells: { value: 1 } }, vertexShader: VERT, fragmentShader: FRAG, vertexColors: true, side: THREE.DoubleSide, transparent: true, forceSinglePass: true }));
    locks.frustumCulled = false;
    m.add(locks);
  }
  m.spring = new Spring(spring);
  m.u = u;
  m.drive = (dt, fx, fy) => { const b = m.spring.step(dt, fx, fy); u.uBend.value.set(b[0] * 0.6, b[1] * 0.6, b[2] * 0.8, b[3] * 0.8); };
  return m;
}
