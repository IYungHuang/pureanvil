/**
 * Local MediaPipe Face + Hand landmarker (VIDEO mode), GPU with CPU fallback.
 * Hand landmarker is lazy-loaded only when a hand game starts.
 */
import { FaceLandmarker, HandLandmarker, FilesetResolver } from '../vendor/mediapipe/vision_bundle.mjs';

const WASM = './vendor/mediapipe/wasm';

export class Tracker {
  constructor() {
    this.vision = null;
    this.face = null;
    this.hand = null;
    this.handPromise = null;
    this.lastTs = 0;
  }

  async init() {
    this.vision = await FilesetResolver.forVisionTasks(WASM);
    this.face = await this.#create(FaceLandmarker, {
      baseOptions: { modelAssetPath: './vendor/mediapipe/face_landmarker.task' },
      runningMode: 'VIDEO',
      numFaces: 1,
      outputFaceBlendshapes: true,
    });
  }

  async #create(Cls, opts) {
    try {
      return await Cls.createFromOptions(this.vision, { ...opts, baseOptions: { ...opts.baseOptions, delegate: 'GPU' } });
    } catch {
      return Cls.createFromOptions(this.vision, { ...opts, baseOptions: { ...opts.baseOptions, delegate: 'CPU' } });
    }
  }

  ensureHand() {
    if (this.hand) return Promise.resolve(this.hand);
    if (!this.handPromise) {
      this.handPromise = this.#create(HandLandmarker, {
        baseOptions: { modelAssetPath: './vendor/mediapipe/hand_landmarker.task' },
        runningMode: 'VIDEO',
        numHands: 2,
      }).then((h) => { this.hand = h; return h; });
    }
    return this.handPromise;
  }

  /** Run one throwaway inference so GPU shaders compile before the game starts. */
  async warmHand(video) {
    await this.ensureHand();
    try { if (video.readyState >= 2) this.detectHands(video); } catch {}
  }

  #ts() {
    let ts = performance.now();
    if (ts <= this.lastTs) ts = this.lastTs + 1;
    this.lastTs = ts;
    return ts;
  }

  detectFace(video) {
    if (!this.face || video.readyState < 2) return null;
    const r = this.face.detectForVideo(video, this.#ts());
    if (!r.faceLandmarks?.length) return null;
    const bs = {};
    for (const c of r.faceBlendshapes?.[0]?.categories || []) bs[c.categoryName] = c.score;
    return { lm: r.faceLandmarks[0], bs };
  }

  detectHand(video) {
    return this.detectHands(video)[0] || null;
  }

  detectHands(video) {
    if (!this.hand || video.readyState < 2) return [];
    const r = this.hand.detectForVideo(video, this.#ts());
    return r.landmarks || [];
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
