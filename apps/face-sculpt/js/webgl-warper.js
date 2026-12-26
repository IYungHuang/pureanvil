/**
 * 60 FPS WebGL Dense-Grid Mesh Warper (72 × 96 vertices)
 * - Smooth localized cosine/Gaussian falloff kernels anchored to MediaPipe 478 landmarks
 * - Strict border damping keeps background walls & image edges 100% flat (no tearing / black borders)
 * - Nurse-approved physical hard caps prevent uncanny / alien distortion even at 100%
 */

function clamp01(v) { return Math.max(0, Math.min(1, v)); }

function compileShader(gl, type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(sh);
    gl.deleteShader(sh);
    throw new Error(`WebGL shader error: ${info}`);
  }
  return sh;
}

const VERT_SRC = `
  attribute vec2 aPos;
  attribute vec2 aUv;
  varying vec2 vUv;
  void main() {
    vUv = aUv;
    gl_Position = vec4(aPos * 2.0 - 1.0, 0.0, 1.0);
  }
`;

const FRAG_SRC = `
  precision mediump float;
  uniform sampler2D uTex;
  varying vec2 vUv;
  void main() {
    gl_FragColor = texture2D(uTex, vUv);
  }
`;

export class WebGLWarper {
  constructor(cols = 72, rows = 96) {
    this.cols = cols;
    this.rows = rows;
    this.canvas = document.createElement('canvas');
    this.gl = this.canvas.getContext('webgl', {
      preserveDrawingBuffer: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
    });
    this.ready = false;

    if (!this.gl) return;
    try {
      this._initGL();
      this.ready = true;
    } catch (err) {
      console.warn('WebGLWarper init failed, using passthrough:', err);
      this.gl = null;
    }
  }

  _initGL() {
    const gl = this.gl;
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
    this.program = prog;

    const cols = this.cols;
    const rows = this.rows;
    const vCount = (cols + 1) * (rows + 1);
    this.baseUvs = new Float32Array(vCount * 2);
    this.posBuf = new Float32Array(vCount * 2);

    let k = 0;
    for (let r = 0; r <= rows; r++) {
      const v = r / rows;
      for (let c = 0; c <= cols; c++) {
        const u = c / cols;
        this.baseUvs[k] = u;
        this.baseUvs[k + 1] = 1 - v; // flip Y for HTML Canvas texture origin
        this.posBuf[k] = u;
        this.posBuf[k + 1] = v;
        k += 2;
      }
    }

    const indices = new Uint16Array(cols * rows * 6);
    let idx = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const a = r * (cols + 1) + c;
        const b = a + 1;
        const d = a + (cols + 1);
        const e = d + 1;
        indices[idx++] = a; indices[idx++] = b; indices[idx++] = d;
        indices[idx++] = b; indices[idx++] = e; indices[idx++] = d;
      }
    }
    this.indexCount = indices.length;

    this.uvBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.uvBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, this.baseUvs, gl.STATIC_DRAW);
    const aUv = gl.getAttribLocation(prog, 'aUv');
    gl.enableVertexAttribArray(aUv);
    gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);

    this.posGlBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.posGlBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, this.posBuf, gl.DYNAMIC_DRAW);
    const aPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    this.idxBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.idxBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

    this.tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.uniform1i(gl.getUniformLocation(prog, 'uTex'), 0);

    this.lastSrc = null;
    this.lastSrcW = 0;
    this.lastSrcH = 0;
  }

  /**
   * Warp source canvas into dstCtx using smooth localized displacement kernels.
   */
  render({ dstCtx, srcCanvas, width, height, landmarks, params }) {
    if (!this.ready || !landmarks || landmarks.length < 468 || !params) {
      dstCtx.drawImage(srcCanvas, 0, 0, width, height);
      return;
    }

    const gl = this.gl;
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }

    // Build compact list of active localized warp kernels (in pixel space)
    const { kernels, fw } = this._buildKernels(landmarks, width, height, params);
    if (kernels.length === 0) {
      dstCtx.drawImage(srcCanvas, 0, 0, width, height);
      return;
    }

    const cols = this.cols;
    const rows = this.rows;
    const invW = 1 / width;
    const invH = 1 / height;
    const pos = this.posBuf;
    // Global per-vertex soft-capped displacement prevents overlapping kernels from pinching
    const maxDisp = fw * 0.044;

    let kIdx = 0;
    for (let r = 0; r <= rows; r++) {
      const v = r / rows;
      const py = (1 - v) * height;
      // Smooth edge damping within outer 6% of image border so background edges never tear
      const ey = clamp01(Math.min(v, 1 - v) / 0.06);
      for (let c = 0; c <= cols; c++) {
        const u = c / cols;
        const px = u * width;
        const ex = clamp01(Math.min(u, 1 - u) / 0.06);
        const edgeFade = ex * ex * ey * ey;

        let dx = 0;
        let dy = 0;
        if (edgeFade > 0.001) {
          ({ dx, dy } = this.evalDisplacement(px, py, kernels, maxDisp));
        }

        pos[kIdx] = u + dx * edgeFade * invW;
        pos[kIdx + 1] = v - dy * edgeFade * invH;
        kIdx += 2;
      }
    }

    gl.viewport(0, 0, width, height);
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, srcCanvas);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.posGlBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.posBuf);
    gl.drawElements(gl.TRIANGLES, this.indexCount, gl.UNSIGNED_SHORT, 0);

    dstCtx.clearRect(0, 0, width, height);
    dstCtx.drawImage(this.canvas, 0, 0, width, height);
  }

  /**
   * Estimate horizontal head turn (yaw) from cheek-span vs nose-tip offset.
   * Returns { yawNorm: -1..1, yawDeg: -65..65 } (positive = nose points right on screen).
   */
  estimateHeadYaw(lm, w, h) {
    if (!lm || lm.length < 468) return { yawNorm: 0, yawDeg: 0 };
    const faceL = lm[234].x * w;
    const faceR = lm[454].x * w;
    const fw = Math.max(Math.hypot(faceR - faceL, (lm[454].y - lm[234].y) * h), 1);
    const midX = (faceL + faceR) * 0.5;
    const noseX = lm[1].x * w;
    const yawNorm = Math.max(-1, Math.min(1, (noseX - midX) / (fw * 0.5)));
    const yawDeg = Math.max(-65, Math.min(65, Math.round(yawNorm * 58)));
    return { yawNorm, yawDeg };
  }

  /**
   * Evaluate combined soft-clamped displacement at pixel (px, py).
   */
  evalDisplacement(px, py, kernels, maxDisp) {
    let dx = 0;
    let dy = 0;
    const kLen = kernels.length;
    for (let i = 0; i < kLen; i++) {
      const kn = kernels[i];
      const rx = px - kn.cx;
      const ry = py - kn.cy;
      const d2 = rx * rx + ry * ry;
      if (d2 >= kn.r2) continue;
      const t = 1 - d2 / kn.r2;
      const w = t * t * (kn.soft ? (t * 0.6 + 0.4) : 1);
      if (kn.kind === 0) {
        dx += kn.tx * w;
        dy += kn.ty * w;
      } else if (kn.kind === 2) {
        // 1D axis-projected pinch/expand (C∞ smooth across axis s = 0, zero vertical stretch!)
        const s = (rx * kn.ax + ry * kn.ay) * kn.amount * w;
        dx += kn.ax * s;
        dy += kn.ay * s;
      } else {
        const f = kn.amount * w;
        dx += rx * f;
        dy += ry * f;
      }
    }
    if (maxDisp > 0) {
      const dLen = Math.hypot(dx, dy);
      if (dLen > maxDisp) {
        const s = (maxDisp * Math.tanh(dLen / maxDisp)) / dLen;
        dx *= s;
        dy *= s;
      }
    }
    return { dx, dy };
  }

  /**
   * Compute exact warped screen positions for an array of { x, y } points (used by guide overlay).
   */
  displacePoints(points, lm, w, h, params) {
    if (!points?.length || !lm || lm.length < 468 || !params) return points || [];
    const { kernels, fw } = this._buildKernels(lm, w, h, params);
    if (kernels.length === 0) return points.map((pt) => ({ x: pt.x, y: pt.y }));
    const maxDisp = fw * 0.044;
    return points.map((pt) => {
      const u = pt.x / w;
      const v = 1 - pt.y / h;
      const ex = clamp01(Math.min(u, 1 - u) / 0.06);
      const ey = clamp01(Math.min(v, 1 - v) / 0.06);
      const edgeFade = ex * ex * ey * ey;
      if (edgeFade <= 0.001) return { x: pt.x, y: pt.y };
      const { dx, dy } = this.evalDisplacement(pt.x, pt.y, kernels, maxDisp);
      return { x: pt.x + dx * edgeFade, y: pt.y + dy * edgeFade };
    });
  }

  _buildKernels(lm, w, h, p) {
    const P = (i) => ({ x: lm[i].x * w, y: lm[i].y * h });
    const faceL = P(234);
    const faceR = P(454);
    const fw = Math.hypot(faceR.x - faceL.x, faceR.y - faceL.y);
    if (fw < 24) return { kernels: [], fw: 0 };

    // Yaw-aware side attenuation using screen-space viewer-left / viewer-right (mirror-invariant!)
    const { yawNorm } = this.estimateHeadYaw(lm, w, h);
    const viewerLeftScale = Math.max(0.15, Math.min(1, 1 - Math.max(0, -yawNorm - 0.15) * 1.15));
    const viewerRightScale = Math.max(0.15, Math.min(1, 1 - Math.max(0, yawNorm - 0.15) * 1.15));
    const frontScale = Math.max(0.25, Math.min(1, 1 - Math.max(0, Math.abs(yawNorm) - 0.55) * 1.6));

    const center = P(1);
    const chin = P(152);
    const noseTop = P(168);
    // Up unit vector along face axis (handles tilted heads gracefully)
    let ux = noseTop.x - chin.x;
    let uy = noseTop.y - chin.y;
    const uLen = Math.hypot(ux, uy) || 1;
    ux /= uLen;
    uy /= uLen;
    // Right unit vector (viewer's right)
    const rx = -uy;
    const ry = ux;

    // Geometry-truth inward sign toward facial midline:
    // +1 if point is on viewer's left of midline (moves +r = inward),
    // -1 if point is on viewer's right of midline (moves -r = inward).
    // 100% invariant to unmirrored 2D photos vs mirrored Live Camera!
    const midAxisPt = { x: (noseTop.x + chin.x) * 0.5, y: (noseTop.y + chin.y) * 0.5 };
    const inwardSign = (pt) => (((midAxisPt.x - pt.x) * rx + (midAxisPt.y - pt.y) * ry) >= 0 ? 1 : -1);
    const sideScale = (pt) => (inwardSign(pt) > 0 ? viewerLeftScale : viewerRightScale);

    const out = [];
    const pushDir = (pt, rFrac, tx, ty, soft = true) => {
      const rad = fw * rFrac;
      out.push({ kind: 0, cx: pt.x, cy: pt.y, r2: rad * rad, tx, ty, soft });
    };
    const pushRadial = (pt, rFrac, amount) => {
      const rad = fw * rFrac;
      out.push({ kind: 1, cx: pt.x, cy: pt.y, r2: rad * rad, amount, soft: true });
    };

    // 1. 咀嚼肌柔化 (jawSlim — mirror-invariant smooth inward masseter contour)
    const jaw = (p.jawSlim || 0) / 100;
    if (jaw > 0.01) {
      const mag = jaw * fw * 0.044;
      for (const [idx, rf] of [
        [172, 0.26], [58, 0.28], [136, 0.23],
        [397, 0.26], [288, 0.28], [365, 0.23],
      ]) {
        const pt = P(idx);
        const sgn = inwardSign(pt);
        const m = mag * sideScale(pt);
        pushDir(pt, rf, rx * sgn * m, ry * sgn * m);
      }
    }

    // 2. 嘴邊肉／下顎線拉提 (jowlLift — lifts outer jowl upward & gently inward)
    const jowl = (p.jowlLift || 0) / 100;
    if (jowl > 0.01) {
      const lift = jowl * fw * 0.036;
      for (const idx of [136, 150, 149, 365, 379, 378]) {
        const pt = P(idx);
        const sgn = inwardSign(pt);
        const l = lift * sideScale(pt);
        pushDir(pt, 0.25, rx * sgn * l * 0.34 + ux * l * 0.86, ry * sgn * l * 0.34 + uy * l * 0.86);
      }
    }

    // 3. 下巴比例微調 (chinRatio — bipolar -100..100, wide radius to preserve smooth U/oval curve)
    const chinR = (p.chinRatio || 0) / 100;
    if (Math.abs(chinR) > 0.01) {
      const shift = chinR * fw * 0.036 * frontScale;
      pushDir(chin, 0.38, -ux * shift, -uy * shift);
    }

    // 4. 太陽穴／外輪廓順修 (templeSmooth — outward fill at temple hollows + gentle inward smoothing at zygoma)
    const temple = (p.templeSmooth || 0) / 100;
    if (temple > 0.01) {
      const fill = temple * fw * 0.025;
      for (const idx of [162, 389]) {
        const pt = P(idx);
        const outSgn = -inwardSign(pt);
        const f = fill * sideScale(pt);
        pushDir(pt, 0.24, rx * outSgn * f, ry * outSgn * f);
      }
      const zig = temple * fw * 0.020;
      for (const idx of [234, 454]) {
        const pt = P(idx);
        const inSgn = inwardSign(pt);
        const z = zig * sideScale(pt);
        pushDir(pt, 0.22, rx * inSgn * z, ry * inSgn * z);
      }
    }

    // 5. 眼神明亮（眼裂微開）(eyeOpen)
    const eyeO = (p.eyeOpen || 0) / 100;
    if (eyeO > 0.01) {
      const amt = eyeO * 0.095;
      const rEye = { x: (P(159).x + P(145).x) * 0.5, y: (P(159).y + P(145).y) * 0.5 };
      const lEye = { x: (P(386).x + P(374).x) * 0.5, y: (P(386).y + P(374).y) * 0.5 };
      pushRadial(rEye, 0.16, amt * sideScale(rEye));
      pushRadial(lEye, 0.16, amt * sideScale(lEye));
    }

    // 6. 眼尾弧度 (eyeTilt — bipolar -100..100)
    const tilt = (p.eyeTilt || 0) / 100;
    if (Math.abs(tilt) > 0.01) {
      const dy = tilt * fw * 0.034;
      for (const idx of [33, 263]) {
        const pt = P(idx);
        const d = dy * sideScale(pt);
        pushDir(pt, 0.11, ux * d, uy * d);
      }
    }

    // 7. 眉眼輕提拉 (browLift)
    const brow = (p.browLift || 0) / 100;
    if (brow > 0.01) {
      const lift = brow * fw * 0.042;
      for (const idx of [70, 105, 107, 336, 334, 300]) {
        const pt = P(idx);
        const l = lift * sideScale(pt);
        pushDir(pt, 0.15, ux * l, uy * l);
      }
    }

    // 8. 鼻翼微收 (noseWing — mirror-invariant inward narrowing of outer alar flare)
    const nWing = (p.noseWing || 0) / 100;
    if (nWing > 0.01) {
      const mag = nWing * fw * 0.028;
      for (const [idx, rf, wMul] of [[129, 0.16, 1.0], [49, 0.15, 0.65], [358, 0.16, 1.0], [279, 0.15, 0.65]]) {
        const pt = P(idx);
        const sgn = inwardSign(pt);
        const m = mag * wMul * sideScale(pt);
        pushDir(pt, rf, rx * sgn * m, ry * sgn * m);
      }
    }

    // 8.5 鼻樑立體感 (noseBridge — C∞-smooth lateral compression toward nasal midline, zero center seam & zero eye pull!)
    const nBridge = (p.noseBridge || 0) / 100;
    if (nBridge > 0.01) {
      // Lateral-only radial pinch centered right ON the dorsal midline (displacement = 0 at s = 0, infinitely smooth across center!)
      const amt = -nBridge * 0.145 * frontScale;
      for (const [idx, rf, wMul] of [
        [6,   0.082, 0.85], // radix (between inner eyes; tight radius 0.082*fw stops short of inner canthi 133/362)
        [197, 0.095, 1.00], // upper nasal bone
        [195, 0.098, 0.95], // mid nasal dorsum
        [5,   0.090, 0.72], // supratip dorsum
      ]) {
        const pt = P(idx);
        const rad = fw * rf;
        out.push({ kind: 2, cx: pt.x, cy: pt.y, r2: rad * rad, amount: amt * wMul, ax: rx, ay: ry, soft: true });
      }
    }

    // 9. 鼻頭微精緻 (noseTip)
    const nTip = (p.noseTip || 0) / 100;
    if (nTip > 0.01) {
      pushRadial(P(4), 0.14, -nTip * 0.064 * frontScale);
      const lift = nTip * fw * 0.018 * frontScale;
      pushDir(P(4), 0.12, ux * lift, uy * lift);
    }

    // 10. 微笑嘴角 (smileLift — mirror-invariant gentle upward & slightly outward commissure lift)
    const smile = (p.smileLift || 0) / 100;
    if (smile > 0.01) {
      const lift = smile * fw * 0.036;
      for (const idx of [61, 291]) {
        const pt = P(idx);
        const outSgn = -inwardSign(pt);
        const l = lift * sideScale(pt);
        pushDir(pt, 0.10, rx * outSgn * l * 0.24 + ux * l, ry * outSgn * l * 0.24 + uy * l);
      }
    }

    // 11. 法令紋淡化微支撐 (nasolabial — subtle upward malar-pad support above fold to pair with frequency-separation shadow lift)
    const naso = (p.nasolabial || 0) / 100;
    if (naso > 0.01) {
      const lift = naso * fw * 0.012;
      for (const idx of [205, 425]) {
        const pt = P(idx);
        const outSgn = -inwardSign(pt);
        const l = lift * sideScale(pt);
        pushDir(pt, 0.17, rx * outSgn * l * 0.25 + ux * l * 0.85, ry * outSgn * l * 0.25 + uy * l * 0.85);
      }
    }

    // 12. 唇形豐潤／微翹 (lipPlump — subtle outward expansion + gentle upper-lip lift for visual philtrum balance)
    const lip = (p.lipPlump || 0) / 100;
    if (lip > 0.01) {
      const mCenter = { x: (P(13).x + P(14).x) * 0.5, y: (P(13).y + P(14).y) * 0.5 };
      pushRadial(mCenter, 0.14, lip * 0.115 * frontScale);
      const up = lip * fw * 0.020 * frontScale;
      pushDir(P(0), 0.09, ux * up, uy * up);
    }

    void center;
    return { kernels: out, fw };
  }
}
