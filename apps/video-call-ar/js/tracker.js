/**
 * On-device MediaPipe face + hand tracking.
 * Inference runs in a Web Worker so the render loop never blocks; at most one frame is in flight.
 * Falls back to throttled main-thread inference where workers / OffscreenCanvas are unavailable.
 */
import { BLENDS, HAND_STRIDE } from './tracker-core.js?v=16';

const points = (n) => Array.from({ length: n }, () => ({ x: 0, y: 0, z: 0 }));

export class Tracker {
  constructor() {
    this.face = false;
    this.hand = false;
    this.busy = false;
    this.handPromise = null;
    this.worker = null;
    this.core = null;
    this.calls = new Map();
    this.seq = 0;
    this.ms = 0;          // smoothed inference cost
    this.count = 0;
    this.delegate = '';
    this.prefer = new URLSearchParams(location.search).get('delegate') === 'cpu' ? 'CPU' : 'GPU';
    this.faceOut = { lm: points(478), bs: {} };
  }

  async init() {
    const forceMain = new URLSearchParams(location.search).has('noworker');
    if (!forceMain && typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined' && typeof createImageBitmap === 'function') {
      try {
        this.worker = new Worker('./js/tracker-worker.js?v=16');
        this.worker.onmessage = ({ data }) => {
          const c = this.calls.get(data.id);
          if (!c) return;
          this.calls.delete(data.id);
          if (data.error) c.rej(new Error(data.error)); else c.res(data);
        };
        this.worker.onerror = (e) => this.#failAll(new Error(e.message || 'worker error'));
        const r = await this.#call({ type: 'face-init', prefer: this.prefer });
        this.delegate = r.delegate;
        this.face = true;
        return;
      } catch (e) {
        console.warn('worker tracking unavailable, using main thread:', e);
        this.worker?.terminate();
        this.worker = null;
      }
    }
    const [mp, { Core }] = await Promise.all([import('../vendor/mediapipe/vision_bundle.mjs'), import('./tracker-core.js?v=16')]);
    this.core = new Core(mp, new URL('./vendor/mediapipe/', location.href).href);
    await this.core.initFace(this.prefer);
    this.delegate = this.core.delegate;
    this.face = true;
  }

  #failAll(e) { for (const c of this.calls.values()) c.rej(e); this.calls.clear(); }

  #call(msg, move = []) {
    return new Promise((res, rej) => {
      msg.id = ++this.seq;
      this.calls.set(msg.id, { res, rej });
      this.worker.postMessage(msg, move);
    });
  }

  ensureHand() {
    if (!this.handPromise) {
      this.handPromise = (this.worker ? this.#call({ type: 'hand-init', prefer: this.prefer }) : this.core.initHand(this.prefer))
        .then(() => { this.hand = true; })
        .catch((e) => { this.handPromise = null; throw e; });
    }
    return this.handPromise;
  }

  /** One throwaway inference so GPU shaders compile before the game starts. */
  async warmHand(video) {
    const fresh = !this.hand;
    await this.ensureHand();
    if (fresh) { try { await this.#run(video, { hand: true, face: false }); } catch {} }
  }

  async #run(video, { face, hand, keep, motion }) {
    const t = performance.now();
    if (this.worker) {
      const img = await createImageBitmap(video);
      return this.#call({ type: 'frame', img, t, face, hand, keep, motion }, [img]);
    }
    const r = {};
    if (hand) r.hands = this.core.detectHands(video, t, video.videoWidth / video.videoHeight);
    r.burst = this.core.detectMotion(video, t, motion);
    if (face) r.face = this.core.detectFace(video, t);
    r.ms = performance.now() - t;
    return r;
  }

  /** Start one inference. `done({ face, hands, img, t })` fires when it lands. */
  request(video, opts, done) {
    if (this.busy || !this.face || video.readyState < 2) return false;
    this.busy = true;
    const t = performance.now();
    this.#run(video, opts, done).then((r) => {
      this.busy = false;
      this.count++;
      const ms = Math.min(r.ms, 150); // ignore one-off kernel compilation
      if (this.count > 2) this.ms = this.ms ? this.ms * 0.9 + ms * 0.1 : ms;
      done({
        t,
        face: opts.face ? this.#unpackFace(r.face) : undefined,
        hands: opts.hand ? this.#unpackHands(r.hands, t) : undefined,
        burst: r.burst || null,
        img: r.img || null,
      });
    }).catch((e) => { this.busy = false; console.warn('inference failed', e); });
    return true;
  }

  #unpackFace(a) {
    if (!a) return null;
    const { lm, bs } = this.faceOut;
    for (let i = 0; i < 478; i++) { const p = lm[i]; p.x = a[i * 3]; p.y = a[i * 3 + 1]; p.z = a[i * 3 + 2]; }
    for (let k = 0; k < BLENDS.length; k++) bs[BLENDS[k]] = a[478 * 3 + k];
    return this.faceOut;
  }

  #unpackHands(a, t) {
    const out = [];
    out.t = t;
    for (let o = 0; o < a.length; o += HAND_STRIDE) {
      const lm = points(21);
      for (let i = 0; i < 21; i++) { lm[i].x = a[o + i * 3]; lm[i].y = a[o + i * 3 + 1]; lm[i].z = a[o + i * 3 + 2]; }
      lm.scale = a[o + 63];
      lm.side = a[o + 64];
      out.push(lm);
    }
    return out;
  }
}

/** Classify rock / paper / scissors from 21 hand landmarks. */
export function classifyGesture(lm) {
  if (!lm) return null;
  const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const w = lm[0];
  const ext = [[8, 6], [12, 10], [16, 14], [20, 18]].map(([tip, pip]) => d(lm[tip], w) > d(lm[pip], w) * 1.12);
  const n = ext.filter(Boolean).length;
  if (n === 0) return 'rock';
  if (ext[0] && ext[1] && !ext[2] && !ext[3]) return 'scissors';
  if (n >= 3) return 'paper';
  return null;
}
