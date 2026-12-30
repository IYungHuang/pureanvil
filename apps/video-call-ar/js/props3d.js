/**
 * Three.js + WebGL face-anchored AR props (replaces the old 2D-canvas vector drawings).
 * - Real 3D geometry with PBR materials, image-based lighting (RoomEnvironment) and fur textures.
 * - Full head pose (roll / yaw / pitch) from 3D face landmarks, smoothed with slerp.
 * - Rendered to an offscreen WebGL canvas, then composited into the 2D video canvas with drawImage,
 *   so canvas.captureStream() still carries the effects to the partner.
 * Local unit = inter-eye distance. Origin = forehead hairline (landmark 10); +x right, +y up, +z toward viewer.
 */
import * as THREE from 'three';
import { RoomEnvironment } from '../vendor/three/RoomEnvironment.js';

const { Vector3, Quaternion, Matrix4, Color } = THREE;

// ---------- procedural textures ----------
function noiseTexture(base, strokes, size = 256, { bump = false, repeat = 2 } = {}) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  g.fillStyle = bump ? '#808080' : base[0];
  g.fillRect(0, 0, size, size);
  for (let i = 0; i < 5200; i++) {
    const x = Math.random() * size, y = Math.random() * size;
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 0.9;
    const l = 5 + Math.random() * 11;
    g.strokeStyle = bump ? (Math.random() < 0.5 ? '#bbb' : '#444') : strokes[Math.floor(Math.random() * strokes.length)];
    g.globalAlpha = bump ? 0.5 : 0.32;
    g.lineWidth = 0.8 + Math.random() * 1.1;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.anisotropy = 4;
  if (!bump) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function furMaterial(hex, light, dark, extra = {}) {
  const base = new Color(hex);
  return new THREE.MeshPhysicalMaterial({
    map: noiseTexture([`#${base.getHexString()}`, light, dark], [light, dark, `#${base.getHexString()}`]),
    bumpMap: noiseTexture(['#808080'], [], 256, { bump: true }),
    bumpScale: 2.2,
    roughness: 0.95,
    metalness: 0,
    sheen: 1,
    sheenRoughness: 0.4,
    sheenColor: new Color(light),
    ...extra,
  });
}

function bend(geo, k, side) {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    p.setX(i, p.getX(i) + side * k * y * y);
  }
  p.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

function heartShape() {
  const s = new THREE.Shape();
  s.moveTo(0, -0.5);
  s.bezierCurveTo(-0.9, 0.05, -0.55, 0.7, 0, 0.32);
  s.bezierCurveTo(0.55, 0.7, 0.9, 0.05, 0, -0.5);
  return s;
}

// ---------- prop builders (each returns THREE.Group, pivots at attachment point) ----------
function buildCat() {
  const g = new THREE.Group();
  const fur = furMaterial(0x34303a, '#6c6574', '#17141a');
  const pink = furMaterial(0xff9fb8, '#ffd0dc', '#d9708d', { sheenColor: new Color('#ffd0dc') });
  const ears = new THREE.Group();
  for (const side of [-1, 1]) {
    const e = new THREE.Group();
    const outer = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.3, 0.64, 44, 8), fur);
    outer.scale.z = 0.5; outer.position.y = 0.32;
    const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.2, 0.46, 36, 6), pink);
    inner.scale.z = 0.3; inner.position.set(0, 0.26, 0.085);
    e.add(outer, inner);
    e.position.set(side * 0.58, 0.02, -0.05);
    e.rotation.z = -side * 0.3;
    ears.add(e);
  }
  g.add(ears);
  g.userData.ears = ears;

  const nose = new THREE.Group();
  const n = new THREE.Mesh(new THREE.SphereGeometry(0.1, 32, 24), new THREE.MeshPhysicalMaterial({ color: 0xff6f93, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1 }));
  n.scale.set(1.2, 0.85, 0.8);
  nose.add(n);
  const wmat = new THREE.MeshStandardMaterial({ color: 0x1b1720, roughness: 0.4 });
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const y0 = -0.02 + (i - 1) * 0.07;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.16, y0, 0.0),
        new THREE.Vector3(side * 0.45, y0 + (i - 1) * 0.06 + 0.04, 0.02),
        new THREE.Vector3(side * 0.82, y0 + (i - 1) * 0.15 + 0.02, -0.04),
      ]);
      nose.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.0075, 6, false), wmat));
    }
  }
  g.add(nose);
  g.userData.nose = nose;
  return g;
}

function buildBunny() {
  const g = new THREE.Group();
  const white = furMaterial(0xfdf6f6, '#ffffff', '#d8cccc');
  const pink = furMaterial(0xffb3c6, '#ffe0e8', '#e08aa3', { sheenColor: new Color('#ffe0e8') });
  for (const side of [-1, 1]) {
    const e = new THREE.Group();
    const o = bend(new THREE.CapsuleGeometry(0.15, 0.8, 10, 28).translate(0, 0.55, 0), 0.22, side);
    const outer = new THREE.Mesh(o, white); outer.scale.z = 0.55;
    const i = bend(new THREE.CapsuleGeometry(0.085, 0.66, 8, 24).translate(0, 0.55, 0), 0.22, side);
    const inner = new THREE.Mesh(i, pink); inner.scale.z = 0.4; inner.position.z = 0.055;
    e.add(outer, inner);
    e.position.set(side * 0.42, 0.0, -0.08);
    e.rotation.z = -side * 0.16;
    e.rotation.x = -0.12;
    g.add(e);
  }
  // tiny nose + front teeth feel
  const nose = new THREE.Group();
  const n = new THREE.Mesh(new THREE.SphereGeometry(0.075, 28, 20), new THREE.MeshPhysicalMaterial({ color: 0xff8fae, roughness: 0.3, clearcoat: 1 }));
  n.scale.set(1.2, 0.8, 0.8);
  nose.add(n);
  g.add(nose);
  g.userData.nose = nose;
  return g;
}

function buildDog() {
  const g = new THREE.Group();
  const brown = furMaterial(0x8b5a36, '#b98558', '#4a2d18');
  const dark = furMaterial(0x5a3820, '#7a5232', '#2e1b0e');
  for (const side of [-1, 1]) {
    const e = new THREE.Group();
    const geo = bend(new THREE.CapsuleGeometry(0.2, 0.46, 10, 28).translate(0, -0.33, 0), 0.5, side * -1);
    const ear = new THREE.Mesh(geo, brown); ear.scale.z = 0.5;
    const inGeo = bend(new THREE.CapsuleGeometry(0.12, 0.36, 8, 24).translate(0, -0.31, 0), 0.5, side * -1);
    const inner = new THREE.Mesh(inGeo, dark); inner.scale.z = 0.35; inner.position.z = 0.05;
    e.add(ear, inner);
    e.position.set(side * 0.66, 0.06, -0.08);
    e.rotation.z = -side * 0.35;
    g.add(e);
  }
  const nose = new THREE.Group();
  const n = new THREE.Mesh(new THREE.SphereGeometry(0.13, 32, 24), new THREE.MeshPhysicalMaterial({ color: 0x15110f, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05 }));
  n.scale.set(1.25, 0.88, 0.85);
  const shine = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  shine.position.set(-0.05, 0.06, 0.1);
  nose.add(n, shine);
  g.add(nose);
  const tongue = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.2, 8, 16), new THREE.MeshPhysicalMaterial({ color: 0xff6f8f, roughness: 0.35, clearcoat: 0.6 }));
  tongue.scale.set(1, 1, 0.45);
  g.add(tongue);
  g.userData.nose = nose; g.userData.tongue = tongue;
  return g;
}

function buildCrown() {
  const g = new THREE.Group();
  const gold = new THREE.MeshStandardMaterial({ color: 0xffc43a, metalness: 1, roughness: 0.22, envMapIntensity: 1.5 });
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.5, 0.26, 56, 1, true), gold);
  band.material.side = THREE.DoubleSide;
  const rim1 = new THREE.Mesh(new THREE.TorusGeometry(0.53, 0.025, 12, 56), gold); rim1.rotation.x = Math.PI / 2; rim1.position.y = -0.13;
  const rim2 = rim1.clone(); rim2.position.y = 0.13; rim2.scale.set(1.06, 1.06, 1);
  const crown = new THREE.Group();
  crown.add(band, rim1, rim2);
  const gems = [0xe0254b, 0x2f7bff, 0x1fbf7a, 0xe0254b, 0x2f7bff, 0x1fbf7a, 0xe0254b];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const x = Math.sin(a) * 0.55, z = Math.cos(a) * 0.55;
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.34, 20), gold);
    spike.position.set(x, 0.3, z);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.045, 20, 16), gold);
    ball.position.set(x, 0.49, z);
    const gem = new THREE.Mesh(new THREE.IcosahedronGeometry(0.052, 1), new THREE.MeshPhysicalMaterial({ color: gems[i], metalness: 0.1, roughness: 0.05, clearcoat: 1, emissive: gems[i], emissiveIntensity: 0.25 }));
    gem.position.set(x * 0.98, 0.0, z * 0.98 + (z > 0 ? 0.03 : -0.03));
    crown.add(spike, ball, gem);
  }
  crown.scale.set(1.0, 1.0, 0.82);
  crown.position.set(0, 0.25, -0.12);
  crown.rotation.x = -0.18;
  g.add(crown);
  return g;
}

function buildFlower() {
  const g = new THREE.Group();
  const palette = [0xff7aa8, 0xfff4f4, 0xffc15e, 0xff9ec4, 0xffffff];
  const petalGeo = new THREE.SphereGeometry(0.075, 20, 16);
  const centerGeo = new THREE.SphereGeometry(0.05, 16, 12);
  const centerMat = new THREE.MeshStandardMaterial({ color: 0xffc928, roughness: 0.6 });
  const leafGeo = new THREE.SphereGeometry(0.06, 14, 10);
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2f9e57, roughness: 0.7 });
  for (let i = 0; i < 9; i++) {
    const th = (i / 8 - 0.5) * 2.7;
    const f = new THREE.Group();
    const mat = new THREE.MeshPhysicalMaterial({ color: palette[i % palette.length], roughness: 0.55, sheen: 1, sheenColor: new Color(0xffffff), sheenRoughness: 0.3 });
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const p = new THREE.Mesh(petalGeo, mat);
      p.position.set(Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0);
      p.scale.set(1, 0.7, 0.45); p.rotation.z = a;
      f.add(p);
    }
    f.add(new THREE.Mesh(centerGeo, centerMat));
    f.position.set(Math.sin(th) * 0.86, 0.16 + Math.cos(th) * 0.1, Math.cos(th) * 0.5 - 0.36);
    f.rotation.set(-0.5, th * 0.7, 0);
    const leaf = new THREE.Mesh(leafGeo, leafMat);
    leaf.scale.set(1.8, 0.7, 0.5); leaf.position.set(0.13, -0.05, -0.02); f.add(leaf);
    g.add(f);
  }
  return g;
}

function buildShades() {
  const g = new THREE.Group();
  const lensMat = new THREE.MeshPhysicalMaterial({ color: 0x0a0b10, metalness: 0.35, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.8 });
  const frameMat = new THREE.MeshPhysicalMaterial({ color: 0x0f0f14, roughness: 0.25, clearcoat: 1 });
  for (const side of [-1, 1]) {
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.03, 48), lensMat);
    lens.rotation.x = Math.PI / 2; lens.scale.set(1, 1, 0.82);
    lens.position.set(side * 0.37, 0, 0);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.03, 14, 56), frameMat);
    rim.scale.set(1, 0.82, 1); rim.position.set(side * 0.37, 0, 0);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, 0.9), frameMat);
    arm.position.set(side * 0.72, 0.02, -0.44);
    g.add(lens, rim, arm);
  }
  const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.12, 12), frameMat);
  bridge.rotation.z = Math.PI / 2; bridge.position.set(0, 0.06, 0);
  g.add(bridge);
  return g;
}

function buildHeartEyes() {
  const g = new THREE.Group();
  const geo = new THREE.ExtrudeGeometry(heartShape(), { depth: 0.12, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 5, curveSegments: 24 });
  geo.center();
  const mat = new THREE.MeshPhysicalMaterial({ color: 0xff2d55, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05, emissive: 0xff1744, emissiveIntensity: 0.28 });
  g.userData.hearts = [];
  for (const side of [-1, 1]) {
    const h = new THREE.Mesh(geo, mat);
    h.position.set(side * 0.34, 0, 0.1);
    h.scale.setScalar(0.34);
    g.add(h);
    g.userData.hearts.push(h);
  }
  return g;
}

// ---------- renderer wrapper ----------
export class Props3D {
  constructor(W, H) {
    this.W = W; this.H = H;
    this.canvas = document.createElement('canvas');
    this.canvas.width = W; this.canvas.height = H;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
    r.setPixelRatio(1);
    r.setSize(W, H, false);
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.05;
    r.setClearColor(0x000000, 0);

    this.scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(r);
    this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x8a7a88, 0.55));
    const key = new THREE.DirectionalLight(0xfff2e0, 2.1);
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
    this._O = new Vector3(); this._tq = new Quaternion(); this._one = new Vector3(1, 1, 1);
    this.warm();
  }

  /** Compile every shader + upload every texture once, so switching props never hitches. */
  warm() {
    this.head.matrix.identity();
    this.head.matrix.makeScale(60, 60, 60);
    this.head.position.set(this.W / 2, -this.H / 2, 0);
    this.head.matrix.setPosition(this.W / 2, -this.H / 2, 0);
    this.head.updateMatrixWorld(true);
    for (const p of Object.values(this.props)) p.visible = true;
    this.renderer.compile(this.scene, this.camera);
    this.renderer.render(this.scene, this.camera);
    for (const p of Object.values(this.props)) p.visible = false;
  }

  /** Returns true if something was drawn. */
  render(ctx, face, id, now) {
    const prop = this.props[id];
    if (!prop || !face) { this.have = false; return false; }
    const { W, H } = this;
    const lm = face.lm;
    const P3 = (i, out) => out.set((1 - lm[i].x) * W, -lm[i].y * H, -lm[i].z * W);
    const a = new Vector3(), b = new Vector3(), c = new Vector3();

    // head basis
    const R = this._R.copy(P3(234, a)).sub(P3(454, b));
    if (R.x < 0) R.negate();
    const U = this._U.copy(P3(10, a)).sub(P3(152, b));
    R.normalize();
    U.addScaledVector(R, -R.dot(U)).normalize();
    const F = this._F.crossVectors(R, U).normalize();
    const faceW = P3(234, a).distanceTo(P3(454, b));
    const s = faceW * 0.62;
    const O = P3(10, this._O);

    this._M.makeBasis(R, U, F);
    this._tq.setFromRotationMatrix(this._M);
    if (!this.have) { this.pos.copy(O); this.quat.copy(this._tq); this.scale = s; this.have = true; }
    else {
      this.pos.lerp(O, 0.6); this.quat.slerp(this._tq, 0.55); this.scale += (s - this.scale) * 0.5;
    }
    this.head.matrix.compose(this.pos, this.quat, this._one.set(this.scale, this.scale, this.scale));
    this.head.updateMatrixWorld(true);

    // landmark in head-local units (dedicated vectors — never alias!)
    const inv = this._M.copy(this.head.matrix).invert();
    const loc = (i, out) => P3(i, out).applyMatrix4(inv);
    const eyeMid = loc(33, new Vector3()).add(loc(263, new Vector3())).multiplyScalar(0.5);
    const noseL = loc(4, new Vector3());
    const mouthL = loc(13, new Vector3());

    prop.visible = true;
    const ud = prop.userData;
    if (id === 'shades') prop.position.set(eyeMid.x, eyeMid.y, eyeMid.z + 0.12);
    else if (id === 'hearteyes') {
      prop.position.set(eyeMid.x, eyeMid.y, eyeMid.z + 0.1);
      const pulse = 0.34 * (1 + Math.sin(now / 150) * 0.09);
      ud.hearts.forEach((h) => h.scale.setScalar(pulse));
    } else if (ud.nose) {
      ud.nose.position.set(noseL.x, noseL.y, noseL.z + 0.06);
    }
    if (ud.tongue) {
      const open = Math.min(1, (face.bs.jawOpen || 0) * 1.7);
      ud.tongue.visible = open > 0.15;
      ud.tongue.position.set(mouthL.x, mouthL.y - 0.08 - open * 0.1, mouthL.z + 0.02);
      ud.tongue.scale.set(1, 0.5 + open, 0.45);
    }
    this.renderer.render(this.scene, this.camera);
    prop.visible = false;
    ctx.drawImage(this.canvas, 0, 0);
    return true;
  }
}
