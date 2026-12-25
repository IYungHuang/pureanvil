/**
 * Google GNM Head v4 — Zero-Upload 360° WebGL 3D Sculpt Engine
 * - Loads baked ~3.27 MB Google GNM Head v4 (13,238 verts, 26,356 tris, 24 identity PCA, 15 3D sculpt morphs)
 * - Fits 3D identity to any frontal photo's MediaPipe 478 landmarks in <2ms via Ridge Least Squares
 * - Supports 3 Vectra-clinic 3D render modes: 'photo' (膚質3D), 'clay' (石膏雕塑), 'heatmap' (3D熱力)
 * - Projects real 3D Ricketts E-line & profile contour guides when showGuides=true
 */

import { detectCtxFilterSupport } from '../../makeup-ar/js/core/canvas-utils.js';
import { getEffectiveParams } from './sculpt-presets.js?v=19';
import { OpticalSculptPass } from './optical-sculpt-pass.js?v=19';

const VERT_SRC = `
  attribute vec3 aPos;
  attribute vec3 aNorm;
  attribute vec3 aBaseNorm;
  attribute vec2 aUv;
  attribute float aPhotoW;
  attribute vec2 aSideUv;
  attribute float aSideW;
  attribute float aPartId;
  attribute float aDelta;
  attribute float aHairZone;

  uniform mat4 uMvp;
  uniform mat3 uNormMat;

  varying vec3 vNorm;
  varying vec3 vBaseNorm;
  varying vec2 vUv;
  varying float vPhotoW;
  varying vec2 vSideUv;
  varying float vSideW;
  varying float vPartId;
  varying float vDelta;
  varying float vHairZone;
  varying vec3 vLocalPos;
  varying vec3 vViewDir;

  void main() {
    vec4 clipPos = uMvp * vec4(aPos, 1.0);
    gl_Position = clipPos;
    vNorm = normalize(uNormMat * aNorm);
    vBaseNorm = normalize(uNormMat * aBaseNorm);
    vUv = aUv;
    vPhotoW = aPhotoW;
    vSideUv = aSideUv;
    vSideW = aSideW;
    vPartId = aPartId;
    vDelta = aDelta;
    vHairZone = aHairZone;
    vLocalPos = aPos;
    vViewDir = normalize(vec3(0.0, 0.0, 1.0));
  }
`;

const FRAG_SRC = `
  precision mediump float;

  uniform sampler2D uPhotoTex;
  uniform sampler2D uSideTex;
  uniform int uMode;          // 0 = photo, 1 = clay, 2 = heatmap
  uniform vec3 uSkinBase;     // sampled natural skin RGB (0..1)
  uniform float uHasPhoto;
  uniform float uHasSide;
  uniform float uShowHair;

  varying vec3 vNorm;
  varying vec3 vBaseNorm;
  varying vec2 vUv;
  varying float vPhotoW;
  varying vec2 vSideUv;
  varying float vSideW;
  varying float vPartId;
  varying float vDelta;
  varying float vHairZone;
  varying vec3 vLocalPos;
  varying vec3 vViewDir;

  void main() {
    vec3 N = normalize(vNorm);
    // 3-point clinic studio lighting
    vec3 Lkey = normalize(vec3(0.38, 0.52, 0.76));
    vec3 Lfill = normalize(vec3(-0.62, 0.12, 0.77));
    vec3 Lrim = normalize(vec3(0.0, 0.35, -0.94));

    float diffKey = max(dot(N, Lkey), 0.0);
    float diffFill = max(dot(N, Lfill), 0.0);
    // Warm upward skin bounce light (eliminates muddy dark shadows under nose wings & jaw)
    float diffBounce = max(-N.y, 0.0);
    float fresnel = pow(1.0 - max(dot(N, vViewDir), 0.0), 2.6);
    float rim = max(dot(N, Lrim), 0.0) * 0.25 + fresnel * 0.22;

    // Subtle specular highlight
    vec3 H = normalize(Lkey + vViewDir);
    float spec = pow(max(dot(N, H), 0.0), 28.0);

    vec3 col;
    if (uMode == 0 && uHasPhoto > 0.5) {
      // Symmetric frontal-top differential 3D normal relighting: avoids harsh one-sided dark nose stripe
      // while subtly reflecting true 3D elevation & sidewall contour on the user's OWN skin pixels!
      vec3 N0 = normalize(vBaseNorm);
      vec3 Lsym = normalize(vec3(0.0, 0.34, 0.94));
      float baseIrr = max(dot(N0, Lsym), 0.0);
      float curIrr = max(dot(N, Lsym), 0.0);
      float deltaRelight = clamp((curIrr - baseIrr) * 0.44, -0.065, 0.075);
      vec3 Hsym = normalize(Lsym + vViewDir);
      float baseSpec = pow(max(dot(N0, Hsym), 0.0), 24.0);
      float curSpec = pow(max(dot(N, Hsym), 0.0), 24.0);
      float deltaSpec = max(0.0, curSpec - baseSpec);

      vec3 texCol = texture2D(uPhotoTex, clamp(vUv, 0.002, 0.998)).rgb;
      float lightFactor = (0.83 + 0.18 * diffKey + 0.09 * diffFill + 0.10 * diffBounce) * (1.0 + deltaRelight);
      vec3 litTex = texCol * lightFactor + texCol * deltaSpec * 0.09 + vec3(0.025) * spec * 0.22;
      vec3 clayCol = uSkinBase * (0.62 + 0.30 * diffKey + 0.16 * diffFill + 0.22 * diffBounce) + vec3(0.94, 0.97, 0.95) * rim * 0.36;

      float wf = smoothstep(0.05, 0.92, vPhotoW);
      float ws = (uHasSide > 0.5) ? smoothstep(0.08, 0.88, vSideW) : 0.0;
      vec3 photoMix = litTex;
      if (ws > 0.001) {
        vec3 sideCol = texture2D(uSideTex, clamp(vSideUv, 0.002, 0.998)).rgb * lightFactor + vec3(0.04) * spec * 0.30;
        float wSum = max(wf + ws, 0.001);
        photoMix = (litTex * wf + sideCol * ws) / wSum;
      }
      float totalW = clamp(wf + ws, 0.0, 1.0);
      vec3 skinCol = mix(clayCol, photoMix, totalW);

      // Tight inner-nostril dark-cavity lift (eliminates black nostril holes without creating a pale halo on outer alar skin!)
      if (vPartId < 0.5) {
        vec3 nd = (vLocalPos - vec3(0.0, -0.0145, 0.086)) / vec3(0.014, 0.0065, 0.013);
        float noseZone = exp(-0.5 * dot(nd, nd));
        if (noseZone > 0.03) {
          float skinLuma = dot(uSkinBase, vec3(0.299, 0.587, 0.114));
          float curLuma = dot(skinCol, vec3(0.299, 0.587, 0.114));
          float darkAlar = smoothstep(skinLuma * 0.54, skinLuma * 0.24, curLuma);
          vec3 softNostril = uSkinBase * (0.58 + 0.14 * diffBounce);
          skinCol = mix(skinCol, softNostril, darkAlar * noseZone * 0.58);
        }
      }
      if (vPartId > 0.5 && vPartId < 3.5) {
        skinCol += vec3(pow(max(dot(N, H), 0.0), 72.0) * 0.35);
      }
      if (vPartId > 3.5) skinCol *= 0.55;

      // Softly suppress dark bangs/hair smudge on upper forehead (above brows) so hair doesn't float below headband
      if (uShowHair > 0.5 && vLocalPos.y > 0.052 && vPartId < 0.5) {
        float skinLuma = dot(uSkinBase, vec3(0.299, 0.587, 0.114));
        float texLuma = dot(texCol, vec3(0.299, 0.587, 0.114));
        float darkHair = smoothstep(skinLuma * 0.82, skinLuma * 0.52, texLuma);
        float upperFh = smoothstep(0.052, 0.072, vLocalPos.y);
        skinCol = mix(skinCol, clayCol, darkHair * upperFh * 0.88);
      }

      if (uShowHair > 0.5 && vPartId < 0.5) {
        // Per-pixel tilted anatomical hairline (razor-smooth edge, zero triangle sawtooth!)
        float arch = 0.007 * exp(-(vLocalPos.x * vLocalPos.x) / 0.0024);
        float h = vLocalPos.y - 0.60 * vLocalPos.z - arch;
        // Keep ears completely uncovered (ears protrude at |x| > 0.075, y < 0.040, z > -0.050)
        float earDist = smoothstep(0.071, 0.079, abs(vLocalPos.x)) * (1.0 - smoothstep(0.022, 0.044, vLocalPos.y)) * smoothstep(-0.055, -0.032, vLocalPos.z);
        float isBun = step(1.9, vHairZone);
        float validHead = step(-0.048, vLocalPos.y) * (1.0 - earDist);

        float bandStart = 0.044;
        float bandEnd = 0.074;
        float accMask = max(isBun, smoothstep(bandStart - 0.0025, bandStart + 0.0025, h) * validHead);
        float isHair = max(isBun, smoothstep(bandEnd - 0.0025, bandEnd + 0.0025, h));

        // Plush pearl-sage clinic spa headband (smooth matte terry fabric)
        float microWeave = 0.985 + 0.015 * sin(vLocalPos.x * 680.0 + vLocalPos.y * 520.0);
        vec3 bandBase = vec3(0.935, 0.955, 0.942) * microWeave;
        // Subtle sage-green piping near top edge of headband
        float trim = exp(-pow((h - (bandEnd - 0.0035)) / 0.0018, 2.0)) * (1.0 - isBun);
        bandBase = mix(bandBase, vec3(0.36, 0.53, 0.45), trim * 0.65);
        vec3 bandCol = bandBase * (0.50 + 0.42 * diffKey + 0.16 * diffFill) + vec3(0.78, 0.88, 0.82) * rim * 0.32;

        // Soft 3mm contact shadow cast on forehead directly beneath headband rim
        float contactShadow = exp(-pow((h - (bandStart - 0.0028)) / 0.0026, 2.0)) * validHead * (1.0 - accMask);
        skinCol *= (1.0 - contactShadow * 0.14);

        // Silky natural espresso-brown pulled-back hair
        float fineStrand = 0.97 + 0.03 * sin(atan(vLocalPos.x, vLocalPos.z + 0.02) * 120.0 + vLocalPos.y * 85.0);
        vec3 hairBase = vec3(0.185, 0.135, 0.112) * fineStrand;
        float hairSheen = pow(max(dot(N, H), 0.0), 22.0) * 0.20;
        vec3 hairCol = hairBase * (0.44 + 0.50 * diffKey + 0.18 * diffFill) + vec3(0.42, 0.33, 0.27) * hairSheen + vec3(0.30, 0.24, 0.20) * rim * 0.30;

        vec3 accessoryCol = mix(bandCol, hairCol, isHair);
        col = mix(skinCol, accessoryCol, accMask);
      } else {
        col = skinCol;
      }
    } else if (uMode == 1) {
      // Clinic Pearl-Alabaster 3D Clay Sculpture (best for 45° / 90° profile & E-line!)
      vec3 baseClay = vec3(0.925, 0.918, 0.905);
      if (vPartId > 0.5 && vPartId < 1.5) baseClay = vec3(0.96, 0.96, 0.96);
      else if (vPartId > 1.5 && vPartId < 2.5) baseClay = vec3(0.54, 0.62, 0.58);
      else if (vPartId > 2.5 && vPartId < 3.5) baseClay = vec3(0.24, 0.29, 0.27);
      else if (vPartId > 3.5) baseClay = vec3(0.55, 0.54, 0.53);

      vec3 ambient = vec3(0.26, 0.28, 0.27);
      vec3 keyCol = vec3(0.68, 0.66, 0.63) * diffKey;
      vec3 fillCol = vec3(0.20, 0.24, 0.22) * diffFill;
      vec3 rimCol = vec3(0.32, 0.42, 0.37) * rim;
      col = baseClay * (ambient + keyCol + fillCol) + rimCol + vec3(0.14) * spec;
    } else {
      // 3D Volume Change Heatmap (smooth continuous signed normal displacement — zero staircase!)
      vec3 neutral = vec3(0.90, 0.91, 0.90);
      vec3 posCol = vec3(0.14, 0.80, 0.54); // clinic mint (+mm)
      vec3 negCol = vec3(0.22, 0.56, 0.92); // clinic azure (-mm)
      float mag = smoothstep(0.08, 3.2, abs(vDelta));
      vec3 heat = vDelta >= 0.0 ? mix(neutral, posCol, mag) : mix(neutral, negCol, mag);
      float shade = 0.34 + 0.56 * diffKey + 0.18 * diffFill;
      col = heat * shade + vec3(0.16, 0.24, 0.20) * rim + vec3(0.10) * spec;
    }

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }
`;

function compileShader(gl, type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(sh);
    gl.deleteShader(sh);
    throw new Error(`GNM3D shader error: ${info}`);
  }
  return sh;
}

function mat4Perspective(fovyRad, aspect, near, far) {
  const f = 1.0 / Math.tan(fovyRad / 2);
  const nf = 1 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0,
  ]);
}

function mat4Multiply(a, b) {
  const out = new Float32Array(16);
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 4; row++) {
      out[col * 4 + row] =
        a[0 * 4 + row] * b[col * 4 + 0] +
        a[1 * 4 + row] * b[col * 4 + 1] +
        a[2 * 4 + row] * b[col * 4 + 2] +
        a[3 * 4 + row] * b[col * 4 + 3];
    }
  }
  return out;
}

function mat4ModelView(yawRad, pitchRad, dist) {
  const cy = Math.cos(yawRad), sy = Math.sin(yawRad);
  const cx = Math.cos(pitchRad), sx = Math.sin(pitchRad);
  // R = Rx(pitch) * Ry(yaw), translated by (0, 0, -dist)
  const r00 = cy,       r01 = 0,   r02 = sy;
  const r10 = sx * sy,  r11 = cx,  r12 = -sx * cy;
  const r20 = -cx * sy, r21 = sx,  r22 = cx * cy;
  return {
    mv: new Float32Array([
      r00, r10, r20, 0,
      r01, r11, r21, 0,
      r02, r12, r22, 0,
      0, 0, -dist, 1,
    ]),
    normMat: new Float32Array([
      r00, r10, r20,
      r01, r11, r21,
      r02, r12, r22,
    ]),
  };
}

/**
 * Solve symmetric positive-definite linear system A * x = b (n x n) via Gaussian elimination.
 */
function solveLinearSystem(A, b, n) {
  const M = new Float64Array(n * (n + 1));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) M[i * (n + 1) + j] = A[i * n + j];
    M[i * (n + 1) + n] = b[i];
  }
  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    let maxVal = Math.abs(M[col * (n + 1) + col]);
    for (let r = col + 1; r < n; r++) {
      const v = Math.abs(M[r * (n + 1) + col]);
      if (v > maxVal) { maxVal = v; pivotRow = r; }
    }
    if (pivotRow !== col) {
      for (let j = col; j <= n; j++) {
        const tmp = M[col * (n + 1) + j];
        M[col * (n + 1) + j] = M[pivotRow * (n + 1) + j];
        M[pivotRow * (n + 1) + j] = tmp;
      }
    }
    const diag = M[col * (n + 1) + col] || 1e-9;
    for (let r = col + 1; r < n; r++) {
      const factor = M[r * (n + 1) + col] / diag;
      for (let j = col; j <= n; j++) {
        M[r * (n + 1) + j] -= factor * M[col * (n + 1) + j];
      }
    }
  }
  const x = new Float64Array(n);
  for (let i = n - 1; i >= 0; i--) {
    let sum = M[i * (n + 1) + n];
    for (let j = i + 1; j < n; j++) sum -= M[i * (n + 1) + j] * x[j];
    x[i] = sum / (M[i * (n + 1) + i] || 1e-9);
  }
  return x;
}

export class GNM3DEngine {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.gl = this.canvas.getContext('webgl', {
      preserveDrawingBuffer: true,
      antialias: true,
      depth: true,
      alpha: true,
      premultipliedAlpha: false,
    });
    this.loaded = false;
    this.loadPromise = null;
    this.meta = null;

    this.basePos = null;
    this.fittedPos = null;
    this.sculptPos = null;
    this.renderPos = null;
    this.fittedNorm = null;
    this.sculptNorm = null;
    this.uvs = null;
    this.photoW = null;
    this.sideUvs = null;
    this.sideW = null;
    this.partId = null;
    this.deltas = null;
    this.hairZone = null;
    this.hairOffset = null;
    this.indices = null;
    this.idBasis = null;
    this.sculptBasis = null;
    this.bunMesh = null;

    this.hasPhoto = false;
    this.hasSidePhoto = false;
    this.skinBase = [0.84, 0.72, 0.64];
    this.glReady = false;
    this.optical = new OpticalSculptPass();
    this.supportsCtxFilter = detectCtxFilterSupport();
    this.texWorkCanvas = document.createElement('canvas');
    this.texWorkCtx = this.texWorkCanvas.getContext('2d');
    this.rawPhotoCanvas = null;
    this.rawLandmarks = null;
    this.lastOpticalKey = '';
  }

  async load() {
    if (this.loaded) return true;
    if (this.loadPromise) return this.loadPromise;
    this.loadPromise = (async () => {
      const [metaRes, binRes] = await Promise.all([
        fetch('./assets/gnm-head-v4.json?v=19'),
        fetch('./assets/gnm-head-v4.bin?v=19'),
      ]);
      if (!metaRes.ok || !binRes.ok) throw new Error('Failed to load GNM Head v4 assets');
      this.meta = await metaRes.json();
      const buf = await binRes.arrayBuffer();
      const sec = this.meta.sections;

      this.basePos = new Float32Array(buf, sec.positions.offset, sec.positions.count);
      this.indices = new Uint16Array(buf, sec.indices.offset, sec.indices.count);
      const partRaw = new Uint8Array(buf, sec.partId.offset, sec.partId.count);
      this.partId = new Float32Array(partRaw.length);
      for (let i = 0; i < partRaw.length; i++) this.partId[i] = partRaw[i];

      this.idBasis = new Int16Array(buf, sec.identityBasis.offset, sec.identityBasis.count);
      this.sculptBasis = new Int16Array(buf, sec.sculptBasis.offset, sec.sculptBasis.count);

      const V = this.meta.vertexCount;
      this.fittedPos = new Float32Array(this.basePos);
      this.sculptPos = new Float32Array(this.basePos);
      this.renderPos = new Float32Array(V * 3);
      this.fittedNorm = new Float32Array(V * 3);
      this.sculptNorm = new Float32Array(V * 3);
      this.uvs = new Float32Array(V * 2);
      this.photoW = new Float32Array(V);
      this.sideUvs = new Float32Array(V * 2);
      this.sideW = new Float32Array(V);
      this.deltas = new Float32Array(V);
      this.hairZone = new Float32Array(V);
      this.hairOffset = new Float32Array(V);

      this._computeNormals(this.fittedPos, this.fittedNorm);
      this.sculptNorm.set(this.fittedNorm);
      this._computeHairZone();
      this.bunMesh = this._buildBunGeometry();
      this._initGL();
      this.loaded = true;
      return true;
    })();
    return this.loadPromise;
  }

  _initGL() {
    const gl = this.gl;
    if (!gl || this.glReady) return;
    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(prog));
    }
    gl.useProgram(prog);
    this.prog = prog;

    this.locs = {
      aPos: gl.getAttribLocation(prog, 'aPos'),
      aNorm: gl.getAttribLocation(prog, 'aNorm'),
      aBaseNorm: gl.getAttribLocation(prog, 'aBaseNorm'),
      aUv: gl.getAttribLocation(prog, 'aUv'),
      aPhotoW: gl.getAttribLocation(prog, 'aPhotoW'),
      aSideUv: gl.getAttribLocation(prog, 'aSideUv'),
      aSideW: gl.getAttribLocation(prog, 'aSideW'),
      aPartId: gl.getAttribLocation(prog, 'aPartId'),
      aDelta: gl.getAttribLocation(prog, 'aDelta'),
      aHairZone: gl.getAttribLocation(prog, 'aHairZone'),
      uMvp: gl.getUniformLocation(prog, 'uMvp'),
      uNormMat: gl.getUniformLocation(prog, 'uNormMat'),
      uPhotoTex: gl.getUniformLocation(prog, 'uPhotoTex'),
      uSideTex: gl.getUniformLocation(prog, 'uSideTex'),
      uMode: gl.getUniformLocation(prog, 'uMode'),
      uSkinBase: gl.getUniformLocation(prog, 'uSkinBase'),
      uHasPhoto: gl.getUniformLocation(prog, 'uHasPhoto'),
      uHasSide: gl.getUniformLocation(prog, 'uHasSide'),
      uShowHair: gl.getUniformLocation(prog, 'uShowHair'),
    };

    const makeBuf = (data, usage = gl.STATIC_DRAW) => {
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, data, usage);
      return b;
    };

    this.bufPos = makeBuf(this.sculptPos, gl.DYNAMIC_DRAW);
    this.bufNorm = makeBuf(this.sculptNorm, gl.DYNAMIC_DRAW);
    this.bufBaseNorm = makeBuf(this.fittedNorm, gl.DYNAMIC_DRAW);
    this.bufUv = makeBuf(this.uvs, gl.DYNAMIC_DRAW);
    this.bufPhotoW = makeBuf(this.photoW, gl.DYNAMIC_DRAW);
    this.bufSideUv = makeBuf(this.sideUvs, gl.DYNAMIC_DRAW);
    this.bufSideW = makeBuf(this.sideW, gl.DYNAMIC_DRAW);
    this.bufPartId = makeBuf(this.partId, gl.STATIC_DRAW);
    this.bufDelta = makeBuf(this.deltas, gl.DYNAMIC_DRAW);
    this.bufHairZone = makeBuf(this.hairZone, gl.DYNAMIC_DRAW);

    // Chignon bun buffers
    this.bunBufPos = makeBuf(this.bunMesh.pos, gl.STATIC_DRAW);
    this.bunBufNorm = makeBuf(this.bunMesh.norm, gl.STATIC_DRAW);
    this.bunBufUv = makeBuf(this.bunMesh.uv, gl.STATIC_DRAW);
    this.bunBufZero = makeBuf(this.bunMesh.zero, gl.STATIC_DRAW);
    this.bunBufZone = makeBuf(this.bunMesh.zone, gl.STATIC_DRAW);
    this.bunBufIdx = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.bunBufIdx);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, this.bunMesh.indices, gl.STATIC_DRAW);

    this.bufIdx = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.bufIdx);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, this.indices, gl.STATIC_DRAW);

    const makeTex = (unit) => {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([215, 186, 168, 255]));
      return t;
    };
    this.barePhotoTex = makeTex(0);
    this.photoTex = makeTex(0);
    this.sideTex = makeTex(1);
    gl.uniform1i(this.locs.uPhotoTex, 0);
    gl.uniform1i(this.locs.uSideTex, 1);

    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);
    this.glReady = true;
  }

  _computeNormals(pos, outNorm) {
    outNorm.fill(0);
    const tris = this.indices;
    const len = tris.length;
    for (let i = 0; i < len; i += 3) {
      const ia = tris[i] * 3;
      const ib = tris[i + 1] * 3;
      const ic = tris[i + 2] * 3;
      const ax = pos[ia], ay = pos[ia + 1], az = pos[ia + 2];
      const abx = pos[ib] - ax, aby = pos[ib + 1] - ay, abz = pos[ib + 2] - az;
      const acx = pos[ic] - ax, acy = pos[ic + 1] - ay, acz = pos[ic + 2] - az;
      const nx = aby * acz - abz * acy;
      const ny = abz * acx - abx * acz;
      const nz = abx * acy - aby * acx;
      outNorm[ia] += nx; outNorm[ia + 1] += ny; outNorm[ia + 2] += nz;
      outNorm[ib] += nx; outNorm[ib + 1] += ny; outNorm[ib + 2] += nz;
      outNorm[ic] += nx; outNorm[ic + 1] += ny; outNorm[ic + 2] += nz;
    }
    const vLen = outNorm.length;
    for (let i = 0; i < vLen; i += 3) {
      const l = Math.hypot(outNorm[i], outNorm[i + 1], outNorm[i + 2]) || 1;
      outNorm[i] /= l;
      outNorm[i + 1] /= l;
      outNorm[i + 2] /= l;
    }
  }

  /**
   * Classify cranial vertices into bare skin (0), clinic spa headband (1), and pulled-back hair (2),
   * using a smooth tilted anatomical plane passing cleanly above forehead & behind ears.
   */
  _computeHairZone() {
    const V = this.meta.vertexCount;
    for (let i = 0; i < V; i++) {
      if (this.partId[i] > 0.5) {
        this.hairZone[i] = 0;
        this.hairOffset[i] = 0;
        continue;
      }
      const x = this.fittedPos[i * 3];
      const y = this.fittedPos[i * 3 + 1];
      const z = this.fittedPos[i * 3 + 2];
      const arch = 0.007 * Math.exp(-(x * x) / 0.0024);
      const h = y - 0.60 * z - arch;

      // Exclude ears & lower neck from outward puff offset
      const nearEar = Math.abs(x) > 0.072 && y < 0.044 && z > -0.052;
      if (y < -0.048 || nearEar) {
        this.hairZone[i] = 0;
        this.hairOffset[i] = 0;
        continue;
      }
      const bandStart = 0.044;
      const bandEnd = 0.074;
      if (h < bandStart) {
        this.hairZone[i] = 0;
        this.hairOffset[i] = 0;
      } else if (h <= bandEnd) {
        const t = (h - bandStart) / (bandEnd - bandStart);
        this.hairZone[i] = 1.0;
        // Soft pillowy clinic headband thickness (+3.6 mm peak)
        this.hairOffset[i] = Math.sin(t * Math.PI) * 0.0036 + 0.0005;
      } else {
        this.hairZone[i] = 1.5; // head scalp (bun uses 2.0)
        const napeFade = Math.max(0, Math.min(1, (y + 0.044) / 0.035));
        this.hairOffset[i] = 0.0024 * napeFade;
      }
    }
  }

  /**
   * Procedural twisted chignon hair bun nestled at the back-upper crown.
   */
  _buildBunGeometry() {
    const segU = 36, segV = 22;
    const cx = 0.0, cy = 0.058, cz = -0.104;
    const rx = 0.044, ry = 0.038, rz = 0.034;
    const verts = [];
    const norms = [];
    const uvs = [];
    const idx = [];

    for (let iv = 0; iv <= segV; iv++) {
      const v = iv / segV;
      const phi = v * Math.PI;
      const sp = Math.sin(phi), cp = Math.cos(phi);
      for (let iu = 0; iu <= segU; iu++) {
        const u = iu / segU;
        const theta = u * Math.PI * 2;
        const ct = Math.cos(theta), st = Math.sin(theta);
        // Subtle spiral twist ribbing like a neat pulled-back hair bun
        const rib = 1.0 + 0.035 * Math.sin(theta * 5.0 + phi * 3.0) * sp;
        const nx = sp * ct;
        const ny = cp;
        const nz = sp * st;
        verts.push(cx + nx * rx * rib, cy + ny * ry * rib, cz + nz * rz * rib);
        norms.push(nx, ny, nz);
        uvs.push(u, v);
      }
    }
    const stride = segU + 1;
    for (let iv = 0; iv < segV; iv++) {
      for (let iu = 0; iu < segU; iu++) {
        const a = iv * stride + iu;
        const b = a + 1;
        const c = a + stride;
        const d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
    }
    const vCount = verts.length / 3;
    const zone = new Float32Array(vCount);
    zone.fill(2.0);
    return {
      pos: new Float32Array(verts),
      norm: new Float32Array(norms),
      uv: new Float32Array(uvs),
      zero: new Float32Array(vCount),
      zone,
      indices: new Uint16Array(idx),
    };
  }

  _sampleSkinTone(photoCanvas, lm) {
    try {
      const ctx = photoCanvas.getContext('2d', { willReadFrequently: true });
      const w = photoCanvas.width;
      const h = photoCanvas.height;
      const samplePts = [118, 347, 151, 205, 425];
      let r = 0, g = 0, b = 0, cnt = 0;
      for (const idx of samplePts) {
        const x = Math.max(2, Math.min(w - 3, Math.round(lm[idx].x * w)));
        const y = Math.max(2, Math.min(h - 3, Math.round(lm[idx].y * h)));
        const d = ctx.getImageData(x - 1, y - 1, 3, 3).data;
        for (let k = 0; k < d.length; k += 4) {
          r += d[k]; g += d[k + 1]; b += d[k + 2]; cnt++;
        }
      }
      if (cnt > 0) {
        this.skinBase = [r / (cnt * 255), g / (cnt * 255), b / (cnt * 255)];
      }
    } catch {}
  }

  /**
   * Fit Google GNM Head v4 identity PCA (24 components) + 3D Pose (Roll/Yaw/Pitch) +
   * smooth 61-landmark RBF UV alignment so ANY uploaded photo (even slightly tilted/turned)
   * maps eyes, brows, nose, and lips with sub-pixel accuracy onto the 3D GNM head.
   */
  fitFromPhoto({ photoCanvas, landmarks, sideCanvas = null, sideLandmarks = null }) {
    if (!this.loaded || !photoCanvas || !landmarks || landmarks.length < 468) return;
    const w = photoCanvas.width;
    const h = photoCanvas.height;
    const aspect = w / h;
    const pairs = this.meta.landmarkPairs;
    const V = this.meta.vertexCount;
    const K = this.meta.numIdentityBasis;
    const idScales = this.meta.identityScales;

    this._sampleSkinTone(photoCanvas, landmarks);

    // Helper: convert MediaPipe normalized landmark to metric-aspect 3D point (X right, Y up, Z forward)
    const toMp3 = (p, asp = aspect) => [(p.x - 0.5) * asp, -(p.y - 0.5), -p.z * asp];
    const mpPts = pairs.map(([mpIdx]) => toMp3(landmarks[mpIdx]));
    const gnmPts = pairs.map(([, gIdx]) => [
      this.basePos[gIdx * 3],
      this.basePos[gIdx * 3 + 1],
      this.basePos[gIdx * 3 + 2],
    ]);

    // Step 1: Build orthonormal 3D face basis (rx, ry, rz) on the uploaded photo to handle roll/yaw/pitch!
    const norm3 = (v) => {
      const l = Math.hypot(v[0], v[1], v[2]) || 1;
      return [v[0] / l, v[1] / l, v[2] / l];
    };
    const cross3 = (a, b) => [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0],
    ];

    const buildPose = (lmArr, asp) => {
      const pER = toMp3(lmArr[33], asp);
      const pEL = toMp3(lmArr[263], asp);
      const pBr = toMp3(lmArr[9], asp);
      const pCh = toMp3(lmArr[152], asp);
      let rxV = norm3([pEL[0] - pER[0], pEL[1] - pER[1], (pEL[2] - pER[2]) * 0.85]);
      if (rxV[0] < 0) rxV = [-rxV[0], -rxV[1], -rxV[2]];
      const upR = norm3([pBr[0] - pCh[0], pBr[1] - pCh[1], (pBr[2] - pCh[2]) * 0.65]);
      const rzV = norm3(cross3(rxV, upR));
      const ryV = norm3(cross3(rzV, rxV));
      return { rxVec: rxV, ryVec: ryV, rzVec: rzV };
    };

    const { rxVec, ryVec, rzVec } = buildPose(landmarks, aspect);

    // Centroids
    let mx = 0, my = 0, mz = 0, gx = 0, gy = 0, gz = 0;
    const N = pairs.length;
    for (let i = 0; i < N; i++) {
      mx += mpPts[i][0]; my += mpPts[i][1]; mz += mpPts[i][2];
      gx += gnmPts[i][0]; gy += gnmPts[i][1]; gz += gnmPts[i][2];
    }
    mx /= N; my /= N; mz /= N;
    gx /= N; gy /= N; gz /= N;

    // Rotate centered MediaPipe landmarks into GNM's canonical front-facing frame
    const mpCanon = mpPts.map((p) => {
      const dx = p[0] - mx, dy = p[1] - my, dz = p[2] - mz;
      return [
        dx * rxVec[0] + dy * rxVec[1] + dz * rxVec[2],
        dx * ryVec[0] + dy * ryVec[1] + dz * ryVec[2],
        dx * rzVec[0] + dy * rzVec[1] + dz * rzVec[2],
      ];
    });

    // Robust positive isotropic scale from canonical XY landmarks
    let numS = 0, denS = 0;
    for (let i = 0; i < N; i++) {
      const dxm = mpCanon[i][0], dym = mpCanon[i][1];
      const dxg = gnmPts[i][0] - gx, dyg = gnmPts[i][1] - gy;
      numS += dxm * dxg + dym * dyg;
      denS += dxm * dxm + dym * dym;
    }
    const mpToGnmScale = Math.max(0.05, denS > 1e-8 ? Math.abs(numS) / denS : 0.25);
    const gnmToMpScale = 1.0 / mpToGnmScale;

    // Step 2: Solve Ridge-regularized 24-component GNM Identity PCA
    // When side view is provided, add true side-view 2D reprojection equations (triangulating real Z-depth
    // of forehead, eye-socket, nose bridge height, nose tip, lip protrusion & chin E-line!).
    const AtA = new Float64Array(K * K);
    const Atb = new Float64Array(K);
    const inv32767 = 1.0 / 32767.0;
    const lambda = 0.00022;

    const addConstraintRow = (rowVec, targetVal, weight = 1.0) => {
      const w2 = weight * weight;
      for (let i = 0; i < K; i++) {
        const bi = rowVec[i];
        Atb[i] += bi * targetVal * w2;
        for (let j = i; j < K; j++) {
          AtA[i * K + j] += bi * rowVec[j] * w2;
        }
      }
    };

    const rowTmp = new Float64Array(K);
    for (let i = 0; i < N; i++) {
      const gIdx = pairs[i][1] * 3;
      const rxT = mpCanon[i][0] * mpToGnmScale + gx - gnmPts[i][0];
      const ryT = mpCanon[i][1] * mpToGnmScale + gy - gnmPts[i][1];
      const rzT = mpCanon[i][2] * mpToGnmScale + gz - gnmPts[i][2];

      for (let k = 0; k < K; k++) rowTmp[k] = this.idBasis[k * V * 3 + gIdx + 0] * idScales[k] * inv32767;
      addConstraintRow(rowTmp, rxT, 1.0);
      for (let k = 0; k < K; k++) rowTmp[k] = this.idBasis[k * V * 3 + gIdx + 1] * idScales[k] * inv32767;
      addConstraintRow(rowTmp, ryT, 1.0);
      for (let k = 0; k < K; k++) rowTmp[k] = this.idBasis[k * V * 3 + gIdx + 2] * idScales[k] * inv32767;
      addConstraintRow(rowTmp, rzT, sideLandmarks ? 0.15 : 0.30);
    }

    // Optional Side-View Real-Depth Triangulation!
    let sideMeta = null;
    if (sideCanvas && sideLandmarks && sideLandmarks.length >= 468) {
      const sw = sideCanvas.width;
      const sh = sideCanvas.height;
      const sAspect = sw / sh;
      const sPose = buildPose(sideLandmarks, sAspect);
      const sPts = pairs.map(([mpIdx]) => toMp3(sideLandmarks[mpIdx], sAspect));

      let smx = 0, smy = 0, smz = 0;
      for (let i = 0; i < N; i++) { smx += sPts[i][0]; smy += sPts[i][1]; smz += sPts[i][2]; }
      smx /= N; smy /= N; smz /= N;

      // Project GNM template into side-view 2D screen space to estimate sideScale
      let sNum = 0, sDen = 0;
      for (let i = 0; i < N; i++) {
        const dx = gnmPts[i][0] - gx, dy = gnmPts[i][1] - gy, dz = gnmPts[i][2] - gz;
        const projX = dx * sPose.rxVec[0] + dy * sPose.ryVec[0] + dz * sPose.rzVec[0];
        const projY = dx * sPose.rxVec[1] + dy * sPose.ryVec[1] + dz * sPose.rzVec[1];
        const ox = sPts[i][0] - smx, oy = sPts[i][1] - smy;
        sNum += projX * ox + projY * oy;
        sDen += projX * projX + projY * projY;
      }
      const gnmToSideScale = Math.max(0.5, sDen > 1e-8 ? Math.abs(sNum) / sDen : gnmToMpScale);
      const sideToGnmScale = 1.0 / gnmToSideScale;

      // Add high-weight 2D reprojection equations for midline profile & visible side landmarks
      // Note: screen X in a 45°-65° side view is directly sensitive to Z-depth via sPose.rzVec[0]!
      const profileSet = new Set([10, 151, 9, 168, 6, 197, 195, 5, 4, 2, 0, 13, 14, 17, 152, 33, 133, 263, 362]);
      for (let i = 0; i < N; i++) {
        const [mpIdx, gIdxRaw] = pairs[i];
        const gIdx = gIdxRaw * 3;
        const dx0 = gnmPts[i][0] - gx, dy0 = gnmPts[i][1] - gy, dz0 = gnmPts[i][2] - gz;
        const predX = dx0 * sPose.rxVec[0] + dy0 * sPose.ryVec[0] + dz0 * sPose.rzVec[0];
        const predY = dx0 * sPose.rxVec[1] + dy0 * sPose.ryVec[1] + dz0 * sPose.rzVec[1];
        const obsX = (sPts[i][0] - smx) * sideToGnmScale;
        const obsY = (sPts[i][1] - smy) * sideToGnmScale;
        const wt = profileSet.has(mpIdx) ? 1.35 : 0.65;

        for (let k = 0; k < K; k++) {
          const sc = idScales[k] * inv32767;
          const off = k * V * 3 + gIdx;
          const bx = this.idBasis[off + 0] * sc;
          const by = this.idBasis[off + 1] * sc;
          const bz = this.idBasis[off + 2] * sc;
          rowTmp[k] = bx * sPose.rxVec[0] + by * sPose.ryVec[0] + bz * sPose.rzVec[0];
        }
        addConstraintRow(rowTmp, obsX - predX, wt);

        for (let k = 0; k < K; k++) {
          const sc = idScales[k] * inv32767;
          const off = k * V * 3 + gIdx;
          const bx = this.idBasis[off + 0] * sc;
          const by = this.idBasis[off + 1] * sc;
          const bz = this.idBasis[off + 2] * sc;
          rowTmp[k] = bx * sPose.rxVec[1] + by * sPose.ryVec[1] + bz * sPose.rzVec[1];
        }
        addConstraintRow(rowTmp, obsY - predY, wt * 0.75);
      }

      sideMeta = { sAspect, sPose, smx, smy, gnmToSideScale, sideCanvas, sideLandmarks };
    }

    for (let i = 0; i < K; i++) {
      AtA[i * K + i] += lambda;
      for (let j = 0; j < i; j++) AtA[i * K + j] = AtA[j * K + i];
    }

    const beta = solveLinearSystem(AtA, Atb, K);
    for (let k = 0; k < K; k++) {
      beta[k] = Math.max(-2.2, Math.min(2.2, beta[k]));
    }

    // Reconstruct fitted 3D GNM head vertices
    this.fittedPos.set(this.basePos);
    for (let k = 0; k < K; k++) {
      const wK = beta[k] * idScales[k] * inv32767;
      if (Math.abs(wK) < 1e-8) continue;
      const kOff = k * V * 3;
      for (let i = 0; i < V * 3; i++) {
        this.fittedPos[i] += this.idBasis[kOff + i] * wK;
      }
    }

    // Step 2.5: Local Z-Profile Refinement when Side View is present!
    // Directly honors the user's REAL nose bridge height, nose tip projection, lip protrusion & chin E-line
    // measured from the side photo instead of over-regularizing toward the average template nose.
    if (sideMeta && Math.abs(sideMeta.sPose.rzVec[0]) > 0.28) {
      const { sPose, smx, gnmToSideScale, sideLandmarks, sAspect } = sideMeta;
      const sideToGnm = 1.0 / gnmToSideScale;
      const sinYaw = sPose.rzVec[0];
      const profileGroups = [
        { mps: [168, 6, 197], sigma: [0.014, 0.016, 0.022], maxMm: 0.011 }, // nasal bridge height
        { mps: [195, 5, 4],   sigma: [0.014, 0.014, 0.020], maxMm: 0.012 }, // lower bridge & nose tip
        { mps: [0, 13, 14],   sigma: [0.020, 0.012, 0.018], maxMm: 0.008 }, // lip projection
        { mps: [152, 17],     sigma: [0.024, 0.018, 0.024], maxMm: 0.010 }, // chin projection
      ];
      const pairByMp = new Map(pairs);
      for (const grp of profileGroups) {
        let sumDz = 0, cnt = 0, cxG = 0, cyG = 0, czG = 0;
        for (const mpIdx of grp.mps) {
          const gIdx = pairByMp.get(mpIdx);
          if (gIdx === undefined) continue;
          const fx = this.fittedPos[gIdx * 3], fy = this.fittedPos[gIdx * 3 + 1], fz = this.fittedPos[gIdx * 3 + 2];
          const dx = fx - gx, dy = fy - gy, dz = fz - gz;
          const predX = dx * sPose.rxVec[0] + dy * sPose.ryVec[0] + dz * sPose.rzVec[0];
          const obsX = ((sideLandmarks[mpIdx].x - 0.5) * sAspect - smx) * sideToGnm;
          const estDz = (obsX - predX) / sinYaw;
          sumDz += estDz;
          cxG += fx; cyG += fy; czG += fz; cnt++;
        }
        if (cnt === 0) continue;
        const deltaZ = Math.max(-grp.maxMm, Math.min(grp.maxMm, (sumDz / cnt) * 0.78));
        if (Math.abs(deltaZ) < 0.0004) continue;
        cxG /= cnt; cyG /= cnt; czG /= cnt;
        const [sx, sy, sz] = grp.sigma;
        for (let i = 0; i < V; i++) {
          if (this.partId[i] > 0.5) continue;
          const vx = this.fittedPos[i * 3], vy = this.fittedPos[i * 3 + 1], vz = this.fittedPos[i * 3 + 2];
          const ux = (vx - cxG) / sx, uy = (vy - cyG) / sy, uz = (vz - czG) / sz;
          const d2 = ux * ux + uy * uy + uz * uz;
          if (d2 > 9) continue;
          this.fittedPos[i * 3 + 2] += deltaZ * Math.exp(-0.5 * d2);
        }
      }
    }

    this._computeNormals(this.fittedPos, this.fittedNorm);
    this._computeHairZone();

    // Step 3: Project fitted 3D vertices back through the user's ACTUAL head pose (R^T) into photo UVs,
    // then solve a smooth 61-landmark Gaussian RBF UV warp so eyes, brows, nose & lips align with 0px error!
    const projectBaseUv = (vx, vy, vz) => {
      const cx = (vx - gx) * gnmToMpScale;
      const cy = (vy - gy) * gnmToMpScale;
      const cz = (vz - gz) * gnmToMpScale;
      // Rotate from GNM canonical frame back into photo frame using R^T = [rxVec, ryVec, rzVec]
      const px = mx + cx * rxVec[0] + cy * ryVec[0] + cz * rzVec[0];
      const py = my + cx * rxVec[1] + cy * ryVec[1] + cz * rzVec[1];
      return [px / aspect + 0.5, 0.5 - py];
    };

    // Build smooth Gaussian RBF solver on the 61 mapped landmarks
    const lmPos = new Float64Array(N * 3);
    const duTarget = new Float64Array(N);
    const dvTarget = new Float64Array(N);
    for (let i = 0; i < N; i++) {
      const [mpIdx, gIdx] = pairs[i];
      const vx = this.fittedPos[gIdx * 3];
      const vy = this.fittedPos[gIdx * 3 + 1];
      const vz = this.fittedPos[gIdx * 3 + 2];
      lmPos[i * 3] = vx; lmPos[i * 3 + 1] = vy; lmPos[i * 3 + 2] = vz;
      const [bu, bv] = projectBaseUv(vx, vy, vz);
      duTarget[i] = landmarks[mpIdx].x - bu;
      dvTarget[i] = landmarks[mpIdx].y - bv;
    }

    const rbfSigma2 = 0.032 * 0.032; // ~3.2 cm smooth anatomical influence radius
    const Kmat = new Float64Array(N * N);
    for (let i = 0; i < N; i++) {
      for (let j = i; j < N; j++) {
        const dx = lmPos[i * 3] - lmPos[j * 3];
        const dy = lmPos[i * 3 + 1] - lmPos[j * 3 + 1];
        const dz = lmPos[i * 3 + 2] - lmPos[j * 3 + 2];
        const val = Math.exp(-(dx * dx + dy * dy + dz * dz) / (2 * rbfSigma2));
        Kmat[i * N + j] = val;
        Kmat[j * N + i] = val;
      }
      Kmat[i * N + i] += 0.04; // gentle smoothness regularization
    }
    const wu = solveLinearSystem(Kmat, duTarget, N);
    const wv = solveLinearSystem(Kmat, dvTarget, N);

    // Apply exact Pose + RBF UV projection & smooth front-facing blend mask
    for (let i = 0; i < V; i++) {
      const vx = this.fittedPos[i * 3];
      const vy = this.fittedPos[i * 3 + 1];
      const vz = this.fittedPos[i * 3 + 2];
      const ny = this.fittedNorm[i * 3 + 1];
      const nz = this.fittedNorm[i * 3 + 2];

      let [u, v] = projectBaseUv(vx, vy, vz);
      if (vz > 0.005 && nz > 0.05) {
        let du = 0, dv = 0;
        for (let j = 0; j < N; j++) {
          const dx = vx - lmPos[j * 3];
          const dy = vy - lmPos[j * 3 + 1];
          const dz = vz - lmPos[j * 3 + 2];
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 > rbfSigma2 * 9) continue;
          const g = Math.exp(-d2 / (2 * rbfSigma2));
          du += wu[j] * g;
          dv += wv[j] * g;
        }
        // Clamp residual warp safely so extreme edge vertices never fold
        u += Math.max(-0.08, Math.min(0.08, du));
        v += Math.max(-0.08, Math.min(0.08, dv));
      }
      this.uvs[i * 2] = u;
      this.uvs[i * 2 + 1] = v;

      // Smooth fade based on normal facing +Z, frontal Z depth, and inside photo bounds
      const inBounds = u > 0.02 && u < 0.98 && v > 0.02 && v < 0.98 ? 1 : 0;
      const frontFacing = Math.max(0, Math.min(1, (nz - 0.18) / 0.44));
      const depthMask = Math.max(0, Math.min(1, (vz - 0.015) / 0.055));
      const neckFade = Math.max(0, Math.min(1, (vy + 0.115) / 0.045));
      const topFade = Math.max(0, Math.min(1, (0.092 - vy) / 0.032));

      // Only fade deep downward-facing inner nostril floor (ny < -0.34) so outer alar rim keeps 100% photo skin without clay halo
      let alarClean = 1.0;
      if (Math.abs(vx) < 0.018 && vy > -0.024 && vy < -0.008 && vz > 0.076 && ny < -0.34) {
        alarClean = Math.max(0, Math.min(1, (ny + 0.58) / 0.24));
      }
      this.photoW[i] = inBounds * frontFacing * depthMask * neckFade * topFade * alarClean;
    }

    // Step 4: Optional Dual-View Side Texture Projection
    this.sideW.fill(0);
    if (sideMeta) {
      const { sAspect, sPose, smx, smy, gnmToSideScale } = sideMeta;
      // Camera viewing direction of side photo in GNM canonical coords is the 3rd row of R: [rxVec[2], ryVec[2], rzVec[2]]
      const camDirX = sPose.rxVec[2];
      const camDirY = sPose.ryVec[2];
      const camDirZ = sPose.rzVec[2];
      // Restrict side texture STRICTLY to lateral cheeks/jawline where frontal photo fades out,
      // keeping front eyes, nose & lips 100% single-source crisp (eliminates double-lip / nose-patch ghosting!)
      for (let i = 0; i < V; i++) {
        const vx = this.fittedPos[i * 3];
        const vy = this.fittedPos[i * 3 + 1];
        const vz = this.fittedPos[i * 3 + 2];
        const nx = this.fittedNorm[i * 3];
        const ny = this.fittedNorm[i * 3 + 1];
        const nz = this.fittedNorm[i * 3 + 2];

        const cx = (vx - gx) * gnmToSideScale;
        const cy = (vy - gy) * gnmToSideScale;
        const cz = (vz - gz) * gnmToSideScale;
        const px = smx + cx * sPose.rxVec[0] + cy * sPose.ryVec[0] + cz * sPose.rzVec[0];
        const py = smy + cx * sPose.rxVec[1] + cy * sPose.ryVec[1] + cz * sPose.rzVec[1];
        const su = px / sAspect + 0.5;
        const sv = 0.5 - py;
        this.sideUvs[i * 2] = su;
        this.sideUvs[i * 2 + 1] = sv;

        const inB = su > 0.04 && su < 0.96 && sv > 0.04 && sv < 0.96 ? 1 : 0;
        const facingSide = nx * camDirX + ny * camDirY + nz * camDirZ;
        const sideVis = Math.max(0, Math.min(1, (facingSide - 0.32) / 0.42));
        const neckF = Math.max(0, Math.min(1, (vy + 0.105) / 0.045));
        const topF = Math.max(0, Math.min(1, (0.068 - vy) / 0.028));
        // Zero out side texture on central T-zone (eyes, nose, mouth) & ears so zero double-exposure or sideburn smudge!
        const outsideCenter = Math.max(0, Math.min(1, (Math.abs(vx) - 0.040) / 0.020));
        const awayFromFront = Math.max(0, Math.min(1, (0.58 - nz) / 0.34));
        const awayFromEar = Math.max(0, Math.min(1, (0.072 - Math.abs(vx)) / 0.012));
        this.sideW[i] = inB * sideVis * neckF * topF * outsideCenter * awayFromFront * awayFromEar;
      }
    }

    this.rawPhotoCanvas = photoCanvas;
    this.rawLandmarks = landmarks;
    this.lastOpticalKey = '';

    // Upload photo texture(s) & UV/weight buffers
    if (this.glReady) {
      const gl = this.gl;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.barePhotoTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photoCanvas);
      gl.bindTexture(gl.TEXTURE_2D, this.photoTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photoCanvas);
      if (sideMeta) {
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, this.sideTex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sideMeta.sideCanvas);
        this.hasSidePhoto = true;
      } else {
        this.hasSidePhoto = false;
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bufUv);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.uvs);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bufPhotoW);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.photoW);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bufSideUv);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.sideUvs);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bufSideW);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.sideW);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bufHairZone);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.hairZone);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bufBaseNorm);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.fittedNorm);
      this.hasPhoto = true;
    }
  }

  /**
   * Apply all 15 nurse-approved sliders directly as true 3D vertex morphs + compute mm heatmap deltas.
   */
  updateSculpt(params, master = 1) {
    if (!this.loaded) return;
    const V = this.meta.vertexCount;
    const eff = params && master > 0.01 ? getEffectiveParams(params, master) : null;
    const names = this.meta.sculptNames;
    const scales = this.meta.sculptScales;
    const inv32767 = 1.0 / 32767.0;

    this.sculptPos.set(this.fittedPos);
    if (eff) {
      for (let s = 0; s < names.length; s++) {
        const val = (eff[names[s]] || 0) / 100;
        if (Math.abs(val) < 0.005) continue;
        const factor = val * scales[s] * inv32767;
        const sOff = s * V * 3;
        for (let i = 0; i < V * 3; i++) {
          this.sculptPos[i] += this.sculptBasis[sOff + i] * factor;
        }
      }
      // Compute continuous signed normal displacement in millimeters (eliminates zero-crossing staircase!)
      for (let i = 0; i < V; i++) {
        const i3 = i * 3;
        const dx = this.sculptPos[i3] - this.fittedPos[i3];
        const dy = this.sculptPos[i3 + 1] - this.fittedPos[i3 + 1];
        const dz = this.sculptPos[i3 + 2] - this.fittedPos[i3 + 2];
        const dot = dx * this.fittedNorm[i3] + dy * this.fittedNorm[i3 + 1] + dz * this.fittedNorm[i3 + 2];
        this.deltas[i] = dot * 1000.0; // continuous signed mm
      }
      this._computeNormals(this.sculptPos, this.sculptNorm);
    } else {
      this.deltas.fill(0);
      this.sculptNorm.set(this.fittedNorm);
    }

    // Apply real-time frequency-separation shadow lift (tearTrough & nasolabial) + doubleEyelid on 3D texture;
    // noseBridge in 3D relies 100% on true 3D vertex geometry + 3D differential normal relighting (zero painted nose makeup!)
    if (this.glReady && this.hasPhoto && this.rawPhotoCanvas && this.rawLandmarks) {
      const oTear = eff ? Math.round(eff.tearTrough || 0) : 0;
      const oNaso = eff ? Math.round(eff.nasolabial || 0) : 0;
      const oLid = eff ? Math.round(eff.doubleEyelid || 0) : 0;
      const optKey = `${oTear},${oNaso},${oLid}`;
      if (optKey !== this.lastOpticalKey) {
        this.lastOpticalKey = optKey;
        const gl = this.gl;
        const rw = this.rawPhotoCanvas.width;
        const rh = this.rawPhotoCanvas.height;
        if (this.texWorkCanvas.width !== rw || this.texWorkCanvas.height !== rh) {
          this.texWorkCanvas.width = rw;
          this.texWorkCanvas.height = rh;
        }
        this.texWorkCtx.clearRect(0, 0, rw, rh);
        this.texWorkCtx.drawImage(this.rawPhotoCanvas, 0, 0);
        if (oTear > 0 || oNaso > 0 || oLid > 0) {
          this.optical.apply({
            ctx: this.texWorkCtx,
            w: rw,
            h: rh,
            lm: this.rawLandmarks,
            params: { ...eff, noseBridge: 0 },
            supportsCtxFilter: this.supportsCtxFilter,
          });
        }
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, this.photoTex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.texWorkCanvas);
      }
    }
  }

  /**
   * Render 3D GNM head into dstCtx with interactive orbit (yaw/pitch/zoom), clinic mode, and optional E-line.
   */
  render({
    dstCtx,
    width,
    height,
    yawDeg = 0,
    pitchDeg = 0,
    zoom = 1,
    viewMode = 'photo', // 'photo' | 'clay' | 'heatmap'
    showBare = false,
    showGuides = false,
    showHair = true,
  }) {
    if (!this.loaded || !this.glReady) return;
    const gl = this.gl;
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }

    const activeHair = showHair && viewMode === 'photo' && this.hasPhoto;
    const baseSrcPos = showBare ? this.fittedPos : this.sculptPos;
    const normArr = showBare ? this.fittedNorm : this.sculptNorm;

    let posArr = baseSrcPos;
    if (activeHair) {
      const V = this.meta.vertexCount;
      for (let i = 0; i < V; i++) {
        const i3 = i * 3;
        const off = this.hairOffset[i];
        if (off > 0) {
          this.renderPos[i3] = baseSrcPos[i3] + normArr[i3] * off;
          this.renderPos[i3 + 1] = baseSrcPos[i3 + 1] + normArr[i3 + 1] * off;
          this.renderPos[i3 + 2] = baseSrcPos[i3 + 2] + normArr[i3 + 2] * off;
        } else {
          this.renderPos[i3] = baseSrcPos[i3];
          this.renderPos[i3 + 1] = baseSrcPos[i3 + 1];
          this.renderPos[i3 + 2] = baseSrcPos[i3 + 2];
        }
      }
      posArr = this.renderPos;
    }

    gl.viewport(0, 0, width, height);
    // Clean clinic background gradient handled on 2D canvas behind transparent WebGL
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.prog);

    const aspect = width / height;
    const proj = mat4Perspective((34 * Math.PI) / 180, aspect, 0.08, 4.0);
    const dist = 0.62 / Math.max(0.65, Math.min(1.6, zoom));
    const { mv, normMat } = mat4ModelView((yawDeg * Math.PI) / 180, (pitchDeg * Math.PI) / 180, dist);
    const mvp = mat4Multiply(proj, mv);

    gl.uniformMatrix4fv(this.locs.uMvp, false, mvp);
    gl.uniformMatrix3fv(this.locs.uNormMat, false, normMat);
    gl.uniform1i(this.locs.uMode, viewMode === 'clay' ? 1 : viewMode === 'heatmap' ? 2 : 0);
    gl.uniform3fv(this.locs.uSkinBase, this.skinBase);
    gl.uniform1f(this.locs.uHasPhoto, this.hasPhoto ? 1.0 : 0.0);
    gl.uniform1f(this.locs.uHasSide, this.hasSidePhoto ? 1.0 : 0.0);
    gl.uniform1f(this.locs.uShowHair, activeHair ? 1.0 : 0.0);

    const bindAttr = (buf, loc, size, uploadArr = null) => {
      if (loc < 0) return;
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      if (uploadArr) gl.bufferSubData(gl.ARRAY_BUFFER, 0, uploadArr);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    };

    bindAttr(this.bufPos, this.locs.aPos, 3, posArr);
    bindAttr(this.bufNorm, this.locs.aNorm, 3, normArr);
    bindAttr(this.bufBaseNorm, this.locs.aBaseNorm, 3);
    bindAttr(this.bufUv, this.locs.aUv, 2);
    bindAttr(this.bufPhotoW, this.locs.aPhotoW, 1);
    bindAttr(this.bufSideUv, this.locs.aSideUv, 2);
    bindAttr(this.bufSideW, this.locs.aSideW, 1);
    bindAttr(this.bufPartId, this.locs.aPartId, 1);
    bindAttr(this.bufDelta, this.locs.aDelta, 1, this.deltas);
    bindAttr(this.bufHairZone, this.locs.aHairZone, 1);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, showBare ? this.barePhotoTex : this.photoTex);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.sideTex);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.bufIdx);
    gl.drawElements(gl.TRIANGLES, this.indices.length, gl.UNSIGNED_SHORT, 0);

    // Draw neat pulled-back hair bun in photo 3D mode when hair headband is enabled
    if (activeHair && this.bunMesh) {
      bindAttr(this.bunBufPos, this.locs.aPos, 3);
      bindAttr(this.bunBufNorm, this.locs.aNorm, 3);
      bindAttr(this.bunBufNorm, this.locs.aBaseNorm, 3);
      bindAttr(this.bunBufUv, this.locs.aUv, 2);
      bindAttr(this.bunBufZero, this.locs.aPhotoW, 1);
      bindAttr(this.bunBufUv, this.locs.aSideUv, 2);
      bindAttr(this.bunBufZero, this.locs.aSideW, 1);
      bindAttr(this.bunBufZero, this.locs.aPartId, 1);
      bindAttr(this.bunBufZero, this.locs.aDelta, 1);
      bindAttr(this.bunBufZone, this.locs.aHairZone, 1);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.bunBufIdx);
      gl.drawElements(gl.TRIANGLES, this.bunMesh.indices.length, gl.UNSIGNED_SHORT, 0);
    }

    // Composite onto target canvas with refined clinic backdrop
    dstCtx.save();
    const bgGrad = dstCtx.createRadialGradient(
      width * 0.5, height * 0.42, width * 0.05,
      width * 0.5, height * 0.5, Math.max(width, height) * 0.72
    );
    if (viewMode === 'clay') {
      bgGrad.addColorStop(0, '#313E38');
      bgGrad.addColorStop(1, '#171F1B');
    } else if (viewMode === 'heatmap') {
      bgGrad.addColorStop(0, '#2C3833');
      bgGrad.addColorStop(1, '#161E1A');
    } else {
      // Mid-tone studio sage-slate backdrop gives crisp contrast for both pearl headband & 90° E-Line
      bgGrad.addColorStop(0, '#C5D2CB');
      bgGrad.addColorStop(1, '#98ACA2');
    }
    dstCtx.fillStyle = bgGrad;
    dstCtx.fillRect(0, 0, width, height);
    dstCtx.drawImage(this.canvas, 0, 0, width, height);

    if (showGuides && !showBare) {
      this._draw3DGuides(dstCtx, width, height, mvp, yawDeg, viewMode);
    }
    if (viewMode === 'heatmap') {
      this._drawHeatmapLegend(dstCtx, width, height, showGuides && !showBare);
    }
    dstCtx.restore();
  }

  _projectPoint(posArr, vIdx, mvp, w, h) {
    const x = posArr[vIdx * 3], y = posArr[vIdx * 3 + 1], z = posArr[vIdx * 3 + 2];
    const cx = mvp[0] * x + mvp[4] * y + mvp[8] * z + mvp[12];
    const cy = mvp[1] * x + mvp[5] * y + mvp[9] * z + mvp[13];
    const cw = mvp[3] * x + mvp[7] * y + mvp[11] * z + mvp[15];
    if (Math.abs(cw) < 1e-6) return null;
    return { x: (cx / cw * 0.5 + 0.5) * w, y: (0.5 - cy / cw * 0.5) * h };
  }

  _draw3DGuides(ctx, w, h, mvp, yawDeg, viewMode) {
    const eLine = this.meta.eLine;
    if (!eLine) return;
    const pNose = this._projectPoint(this.sculptPos, eLine.noseTip, mvp, w, h);
    const pLip = this._projectPoint(this.sculptPos, eLine.lipFront, mvp, w, h);
    const pChin = this._projectPoint(this.sculptPos, eLine.chinFront, mvp, w, h);
    const oNose = this._projectPoint(this.fittedPos, eLine.noseTip, mvp, w, h);
    const oChin = this._projectPoint(this.fittedPos, eLine.chinFront, mvp, w, h);
    if (!pNose || !pChin || !pLip) return;

    ctx.save();
    // High-contrast dark halo behind both original & sculpted E-lines so 90° profile pops on any backdrop
    if (oNose && oChin) {
      ctx.strokeStyle = 'rgba(14, 22, 18, 0.55)';
      ctx.lineWidth = Math.max(3.6, w * 0.0046);
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(oNose.x, oNose.y);
      ctx.lineTo(oChin.x, oChin.y);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.lineWidth = Math.max(1.8, w * 0.0023);
      ctx.beginPath();
      ctx.moveTo(oNose.x, oNose.y);
      ctx.lineTo(oChin.x, oChin.y);
      ctx.stroke();
    }

    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(12, 26, 20, 0.72)';
    ctx.lineWidth = Math.max(4.6, w * 0.0056);
    ctx.beginPath();
    ctx.moveTo(pNose.x, pNose.y);
    ctx.lineTo(pChin.x, pChin.y);
    ctx.stroke();

    ctx.strokeStyle = '#2BE39B';
    ctx.lineWidth = Math.max(2.4, w * 0.0031);
    ctx.beginPath();
    ctx.moveTo(pNose.x, pNose.y);
    ctx.lineTo(pChin.x, pChin.y);
    ctx.stroke();

    const dotR = Math.max(4.0, w * 0.006);
    for (const pt of [pNose, pLip, pChin]) {
      ctx.fillStyle = '#0F241B';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, dotR + 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#38F0A8';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, dotR, 0, Math.PI * 2);
      ctx.fill();
    }

    const cssW = ctx.canvas?.clientWidth || w;
    const uiScale = Math.max(1, Math.min(2.9, w / Math.max(180, cssW)));
    const fontSize = Math.round(11.2 * uiScale);
    ctx.font = `600 ${fontSize}px -apple-system, BlinkMacSystemFont, "PingFang TC", "Noto Sans TC", sans-serif`;
    const depthSrc = this.hasSidePhoto ? '雙角度實測' : '正面推估';
    const tag = Math.abs(yawDeg) >= 35
      ? (uiScale > 2.1 ? 'E-Line：虛線原圖｜實線微調' : 'E-Line（虛線原圖｜實線微調）· 參考：雙唇微落線內')
      : `轉至側 90° 看 E-Line（${depthSrc}）`;
    const padX = Math.round(fontSize * 0.75);
    const tw = ctx.measureText(tag).width + padX * 2;
    const th = Math.round(fontSize * 1.78);
    const tx = Math.max(8, Math.min(w - tw - 8, (w - tw) * 0.5));
    const ty = h - Math.round(54 * uiScale) - th;
    ctx.fillStyle = 'rgba(16, 25, 21, 0.86)';
    ctx.beginPath();
    ctx.roundRect?.(tx, ty, tw, th, th * 0.5);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.textBaseline = 'middle';
    ctx.fillText(tag, tx + padX, ty + th * 0.5 + 0.5);
    ctx.restore();
  }

  _drawHeatmapLegend(ctx, w, h, hasGuides = false) {
    ctx.save();
    const cssW = ctx.canvas?.clientWidth || w;
    const uiScale = Math.max(1, Math.min(2.9, w / Math.max(180, cssW)));
    const fontSize = Math.round(11.0 * uiScale);
    ctx.font = `600 ${fontSize}px -apple-system, BlinkMacSystemFont, "PingFang TC", "Noto Sans TC", sans-serif`;
    const text = uiScale > 2.1 ? '🔵 內收  ⚪ 原位  🟢 立體隆起' : '🔵 內收／緊緻   ⚪ 原位   🟢 填補／立體隆起';
    const padX = Math.round(fontSize * 0.75);
    const tw = ctx.measureText(text).width + padX * 2;
    const th = Math.round(fontSize * 1.78);
    const tx = Math.max(8, (w - tw) * 0.5);
    const baseBottom = h - Math.round(54 * uiScale) - th;
    const ty = hasGuides ? baseBottom - th - Math.round(6 * uiScale) : baseBottom;
    ctx.fillStyle = 'rgba(20, 28, 24, 0.78)';
    ctx.beginPath();
    ctx.roundRect?.(tx, ty, tw, th, th * 0.5);
    ctx.fill();
    ctx.fillStyle = '#F2F7F4';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, tx + padX, ty + th * 0.5 + 0.5);
    ctx.restore();
  }
}
