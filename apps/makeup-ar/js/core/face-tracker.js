/**
 * Shared local MediaPipe Face Landmarker wrapper (IMAGE + VIDEO dual mode).
 * Deduplicates concurrent initialization promises and falls back GPU -> CPU automatically.
 */

import { FaceLandmarker, FilesetResolver } from '../../vendor/mediapipe/vision_bundle.mjs';
import { LandmarkStabilizer } from '../one-euro.js';

export class FaceTracker {
  constructor({
    wasmBase = './vendor/mediapipe/wasm',
    modelPath = './vendor/mediapipe/face_landmarker.task',
  } = {}) {
    this.wasmBase = wasmBase;
    this.modelPath = modelPath;
    this.vision = null;
    this.imageLandmarker = null;
    this.videoLandmarker = null;
    this.visionPromise = null;
    this.imagePromise = null;
    this.videoPromise = null;
    this.stabilizer = new LandmarkStabilizer({ minCutoff: 1.4, beta: 0.015, dCutoff: 1.0 });
  }

  ensureVision() {
    if (this.vision) return Promise.resolve(this.vision);
    if (!this.visionPromise) {
      this.visionPromise = FilesetResolver.forVisionTasks(this.wasmBase)
        .then((v) => { this.vision = v; return v; })
        .catch((err) => { this.visionPromise = null; throw err; });
    }
    return this.visionPromise;
  }

  async createLandmarker(runningMode) {
    const vision = await this.ensureVision();
    const baseOpts = {
      runningMode,
      numFaces: 1,
      outputFaceBlendshapes: true,
      minFaceDetectionConfidence: 0.45,
      minFacePresenceConfidence: 0.45,
      ...(runningMode === 'VIDEO' ? { minTrackingConfidence: 0.45 } : {}),
    };
    try {
      return await FaceLandmarker.createFromOptions(vision, {
        ...baseOpts,
        baseOptions: { modelAssetPath: this.modelPath, delegate: 'GPU' },
      });
    } catch {
      return FaceLandmarker.createFromOptions(vision, {
        ...baseOpts,
        baseOptions: { modelAssetPath: this.modelPath, delegate: 'CPU' },
      });
    }
  }

  initImage() {
    if (this.imageLandmarker) return Promise.resolve(this.imageLandmarker);
    if (!this.imagePromise) {
      this.imagePromise = this.createLandmarker('IMAGE')
        .then((lm) => { this.imageLandmarker = lm; return lm; })
        .catch((err) => { this.imagePromise = null; throw err; });
    }
    return this.imagePromise;
  }

  initVideo() {
    if (this.videoLandmarker) return Promise.resolve(this.videoLandmarker);
    if (!this.videoPromise) {
      this.videoPromise = this.createLandmarker('VIDEO')
        .then((lm) => { this.videoLandmarker = lm; return lm; })
        .catch((err) => { this.videoPromise = null; throw err; });
    }
    return this.videoPromise;
  }

  /**
   * @param {HTMLCanvasElement | HTMLImageElement} sourceEl
   * @returns {Promise<import('./types.js').DetectionResult | null>}
   */
  async detectImage(sourceEl) {
    const lm = await this.initImage();
    const res = lm.detect(sourceEl);
    if (!res.faceLandmarks || !res.faceLandmarks.length) return null;
    return {
      landmarks: res.faceLandmarks[0],
      blendshapes: res.faceBlendshapes?.[0] || null,
    };
  }

  /**
   * @param {HTMLVideoElement} videoEl
   * @param {number} timestampMs strictly monotonic integer timestamp
   * @returns {import('./types.js').DetectionResult | null}
   */
  detectVideo(videoEl, timestampMs) {
    if (!this.videoLandmarker) return null;
    const res = this.videoLandmarker.detectForVideo(videoEl, timestampMs);
    if (!res.faceLandmarks || !res.faceLandmarks.length) {
      this.stabilizer.reset();
      return null;
    }
    return {
      landmarks: this.stabilizer.filter(res.faceLandmarks[0], timestampMs),
      blendshapes: res.faceBlendshapes?.[0] || null,
    };
  }

  resetStabilizer() {
    this.stabilizer.reset();
  }
}
