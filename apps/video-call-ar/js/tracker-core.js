/**
 * MediaPipe setup shared by the worker and the main-thread fallback.
 * Results are packed into Float32Arrays so they can be transferred without copying objects.
 */
import { MotionSensor } from './motion.js?v=16';

export const BLENDS = ['jawOpen', 'mouthSmileLeft', 'mouthSmileRight', 'eyeBlinkLeft', 'eyeBlinkRight', 'browInnerUp', 'browOuterUpLeft', 'browOuterUpRight'];
export const HAND_STRIDE = 21 * 3 + 2; // xyz + metric scale + handedness

export class Core {
  constructor(mp, base) {
    this.mp = mp;
    this.base = base;
    this.ts = 0;
    this.delegate = '';
  }

  async #create(Cls, model, opts, prefer) {
    this.vision = this.vision || await this.mp.FilesetResolver.forVisionTasks(this.base + 'wasm');
    const make = (delegate) => Cls.createFromOptions(this.vision, {
      ...opts, runningMode: 'VIDEO', baseOptions: { modelAssetPath: this.base + model, delegate },
    });
    if (prefer !== 'CPU') {
      try { const t = await make('GPU'); this.delegate = 'GPU'; return t; } catch (e) { console.warn('GPU delegate failed', e); }
    }
    this.delegate = 'CPU';
    return make('CPU');
  }

  async initFace(prefer) {
    this.face = await this.#create(this.mp.FaceLandmarker, 'face_landmarker.task', { numFaces: 1, outputFaceBlendshapes: true }, prefer);
  }

  async initHand(prefer) {
    // Relaxed thresholds: fast, motion-blurred fists otherwise drop out mid-punch.
    this.hand = await this.#create(this.mp.HandLandmarker, 'hand_landmarker.task', {
      numHands: 2, minHandDetectionConfidence: 0.35, minHandPresenceConfidence: 0.35, minTrackingConfidence: 0.3,
    }, prefer);
  }

  /** motion: undefined to skip, or { face } to also look for a motion burst. */
  detectMotion(img, t, motion) {
    if (!motion) return null;
    this.motion = this.motion || new MotionSensor();
    return this.motion.sample(img, t, motion.face);
  }

  #next(t) { this.ts = Math.max(t, this.ts + 1); return this.ts; }

  detectFace(img, t) {
    const r = this.face.detectForVideo(img, this.#next(t));
    const lm = r.faceLandmarks?.[0];
    if (!lm) return null;
    const out = new Float32Array(lm.length * 3 + BLENDS.length);
    for (let i = 0; i < lm.length; i++) { out[i * 3] = lm[i].x; out[i * 3 + 1] = lm[i].y; out[i * 3 + 2] = lm[i].z; }
    for (const c of r.faceBlendshapes?.[0]?.categories || []) {
      const k = BLENDS.indexOf(c.categoryName);
      if (k >= 0) out[lm.length * 3 + k] = c.score;
    }
    return out;
  }

  detectHands(img, t, aspect) {
    const r = this.hand.detectForVideo(img, this.#next(t));
    const n = r.landmarks?.length || 0;
    const out = new Float32Array(n * HAND_STRIDE);
    for (let h = 0; h < n; h++) {
      const lm = r.landmarks[h], wl = r.worldLandmarks?.[h], o = h * HAND_STRIDE;
      for (let i = 0; i < 21; i++) { out[o + i * 3] = lm[i].x; out[o + i * 3 + 1] = lm[i].y; out[o + i * 3 + 2] = lm[i].z; }
      // Apparent scale (image heights per metre) from the rigid palm: independent of fist rotation and finger curl.
      let si = 0, sw = 0;
      if (wl) {
        for (const [a, b] of [[0, 5], [0, 9], [0, 17], [5, 17], [5, 9], [2, 13], [0, 13]]) {
          si += ((lm[a].x - lm[b].x) * aspect) ** 2 + (lm[a].y - lm[b].y) ** 2;
          sw += (wl[a].x - wl[b].x) ** 2 + (wl[a].y - wl[b].y) ** 2;
        }
      }
      out[o + 63] = sw > 1e-6 ? Math.sqrt(si / sw) : 0;
      out[o + 64] = r.handedness?.[h]?.[0]?.categoryName === 'Left' ? -1 : 1;
    }
    return out;
  }
}
