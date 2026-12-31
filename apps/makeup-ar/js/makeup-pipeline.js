/**
 * Pragmatic VisualPipeline orchestrator (no DI container, no over-abstraction).
 * Owns scratch buffers, two-layer photo cache (120fps split-curtain drag), and ordered VisualPass execution.
 */

import {
  applyDownsampledBlur,
  clamp,
  detectCtxFilterSupport,
  dist,
  getBlendshapeScore,
  pt,
} from './core/canvas-utils.js';
import { FoundationPass } from './passes/foundation-pass.js';
import { CheekSculptPass } from './passes/cheek-sculpt-pass.js';
import { EyePass } from './passes/eye-pass.js';
import { LipPass } from './passes/lip-pass.js';
import { AccentPass } from './passes/accent-pass.js';

export class VisualPipeline {
  /**
   * @param {import('./core/visual-pass.js').VisualPass[]} passes
   */
  constructor(passes = []) {
    this.passes = passes;
    this.bareCanvas = document.createElement('canvas');
    this.bareCtx = this.bareCanvas.getContext('2d');
    this.makeupCanvas = document.createElement('canvas');
    this.makeupCtx = this.makeupCanvas.getContext('2d');
    this.layerCanvas = document.createElement('canvas');
    this.layerCtx = this.layerCanvas.getContext('2d');
    this.smallCanvas = document.createElement('canvas');
    this.smallCtx = this.smallCanvas.getContext('2d');
    this.smallBlurCanvas = document.createElement('canvas');
    this.smallBlurCtx = this.smallBlurCanvas.getContext('2d');
    this.supportsCtxFilter = detectCtxFilterSupport();
    this.cacheKey = null;
  }

  invalidateCache() {
    this.cacheKey = null;
  }

  syncBuffers(w, h) {
    for (const c of [this.bareCanvas, this.makeupCanvas, this.layerCanvas]) {
      if (c.width !== w || c.height !== h) {
        c.width = w;
        c.height = h;
      }
    }
    const sw = Math.max(1, Math.round(w / 4));
    const sh = Math.max(1, Math.round(h / 4));
    for (const c of [this.smallCanvas, this.smallBlurCanvas]) {
      if (c.width !== sw || c.height !== sh) {
        c.width = sw;
        c.height = sh;
      }
    }
  }

  /**
   * @param {import('./core/types.js').PipelineFrameInput} input
   */
  render({
    targetCtx,
    source,
    width,
    height,
    detection,
    preset,
    controls,
    mirror = false,
    splitRatio = 0,
    reuseCacheKey = null,
  }) {
    this.syncBuffers(width, height);
    const needsRebuild = !reuseCacheKey || this.cacheKey !== reuseCacheKey;

    if (needsRebuild) {
      this.bareCtx.save();
      this.bareCtx.clearRect(0, 0, width, height);
      if (mirror) {
        this.bareCtx.translate(width, 0);
        this.bareCtx.scale(-1, 1);
      }
      this.bareCtx.drawImage(source, 0, 0, width, height);
      this.bareCtx.restore();

      this.makeupCtx.save();
      this.makeupCtx.clearRect(0, 0, width, height);
      this.makeupCtx.drawImage(this.bareCanvas, 0, 0);
      this.makeupCtx.restore();

      const master = clamp(controls.intensity ?? 0.85, 0, 1.35);
      if (detection && preset && master > 0.01) {
        const lm = mirror
          ? detection.landmarks.map((p) => ({ x: 1 - p.x, y: p.y, z: p.z }))
          : detection.landmarks;
        const faceWidth = Math.max(dist(pt(lm, 234, width, height), pt(lm, 454, width, height)), width * 0.12);
        const rc = {
          ctx: this.makeupCtx,
          srcCanvas: this.bareCanvas,
          layerCanvas: this.layerCanvas,
          layerCtx: this.layerCtx,
          smallCanvas: this.smallCanvas,
          smallCtx: this.smallCtx,
          smallBlurCanvas: this.smallBlurCanvas,
          smallBlurCtx: this.smallBlurCtx,
          w: width,
          h: height,
          lm,
          blendshapes: detection.blendshapes,
          faceWidth,
          blurUnit: faceWidth / 300,
          preset,
          controls,
          master,
          strengths: {
            base: (controls.enableBase ? clamp(controls.base ?? 1, 0, 1.3) : 0) * master,
            coverage: (controls.enableBase ? clamp(controls.coverage ?? 0.65, 0, 1.3) : 0) * master,
            concealer: (controls.enableBase ? clamp(controls.concealer ?? 0.55, 0, 1.3) : 0) * master,
            brow: (controls.enableBrow ? clamp(controls.brow ?? 1, 0, 1.3) : 0) * master,
            blush: (controls.enableBlush ? clamp(controls.blush ?? 1, 0, 1.3) : 0) * master,
            eye: (controls.enableEye ? clamp(controls.eye ?? 1, 0, 1.3) : 0) * master,
            lip: (controls.enableLip ? clamp(controls.lip ?? 1, 0, 1.3) : 0) * master,
            lens: (controls.enableLens ? clamp(controls.lens ?? 0.75, 0, 1.3) : 0) * master,
            openSubjRight: clamp(1 - getBlendshapeScore(detection.blendshapes, 'eyeBlinkRight') * 1.15, 0.15, 1),
            openSubjLeft: clamp(1 - getBlendshapeScore(detection.blendshapes, 'eyeBlinkLeft') * 1.15, 0.15, 1),
          },
          setFilter: (c, px) => {
            c.filter = this.supportsCtxFilter ? `blur(${px.toFixed(1)}px)` : 'none';
          },
          applyDownsampledBlur: (src, dst, passes = 2) => {
            applyDownsampledBlur({
              srcCanvas: src,
              targetCanvas: dst,
              smallCanvas: this.smallCanvas,
              smallCtx: this.smallCtx,
              smallBlurCanvas: this.smallBlurCanvas,
              smallBlurCtx: this.smallBlurCtx,
              supportsCtxFilter: this.supportsCtxFilter,
              passes,
            });
          },
        };

        for (const pass of this.passes) {
          if (pass.isEnabled(rc)) {
            pass.apply(rc);
          }
        }
      }
      this.cacheKey = reuseCacheKey;
    }

    this.renderCompositeOnly(targetCtx, width, height, splitRatio);
  }

  renderCompositeOnly(targetCtx, width, height, splitRatio = 0) {
    targetCtx.save();
    targetCtx.clearRect(0, 0, width, height);
    if (splitRatio <= 0.001) {
      targetCtx.drawImage(this.makeupCanvas, 0, 0);
    } else if (splitRatio >= 0.999) {
      targetCtx.drawImage(this.bareCanvas, 0, 0);
    } else {
      targetCtx.drawImage(this.bareCanvas, 0, 0);
      const splitX = Math.round(clamp(splitRatio, 0, 1) * width);
      targetCtx.beginPath();
      targetCtx.rect(splitX, 0, width - splitX, height);
      targetCtx.clip();
      targetCtx.drawImage(this.makeupCanvas, 0, 0);
    }
    targetCtx.restore();
  }
}

export function createMakeupPipeline() {
  return new VisualPipeline([
    new FoundationPass(),
    new CheekSculptPass(),
    new EyePass(),
    new LipPass(),
    new AccentPass(),
  ]);
}
