/**
 * Face Sculpt Two-Layer Pipeline
 * Chains: WebGLWarper (60 FPS mesh warp) -> OpticalSculptPass (tear-trough/lid/bridge/nasolabial)
 * Maintains bareCanvas + sculptedCanvas cache for 120fps split-curtain dragging.
 */

import { clamp, detectCtxFilterSupport } from '../../makeup-ar/js/core/canvas-utils.js';
import { WebGLWarper } from './webgl-warper.js?v=13';
import { OpticalSculptPass } from './optical-sculpt-pass.js?v=13';
import { getEffectiveParams } from './sculpt-presets.js?v=13';
import { drawAestheticGuides } from './aesthetic-guides.js?v=13';

export class SculptPipeline {
  constructor() {
    this.bareCanvas = document.createElement('canvas');
    this.bareCtx = this.bareCanvas.getContext('2d');
    this.sculptCanvas = document.createElement('canvas');
    this.sculptCtx = this.sculptCanvas.getContext('2d');
    this.layerCanvas = document.createElement('canvas');
    this.warper = new WebGLWarper(72, 96);
    this.optical = new OpticalSculptPass(this.layerCanvas);
    this.supportsCtxFilter = detectCtxFilterSupport();
    this.cacheKey = null;
    this.lastLm = null;
    this.lastEff = null;
  }

  invalidateCache() {
    this.cacheKey = null;
  }

  syncBuffers(w, h) {
    for (const c of [this.bareCanvas, this.sculptCanvas, this.layerCanvas]) {
      if (c.width !== w || c.height !== h) {
        c.width = w;
        c.height = h;
      }
    }
  }

  render({
    targetCtx,
    source,
    width,
    height,
    detection,
    params,
    master = 1,
    mirror = false,
    splitRatio = 0,
    showGuides = false,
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

      this.sculptCtx.save();
      this.sculptCtx.clearRect(0, 0, width, height);

      if (detection && detection.landmarks?.length >= 468) {
        const lm = mirror
          ? detection.landmarks.map((p) => ({ x: 1 - p.x, y: p.y, z: p.z }))
          : detection.landmarks;
        const eff = params && master > 0.01 ? getEffectiveParams(params, master) : null;
        this.lastLm = lm;
        this.lastEff = eff;
        if (eff) {
          this.warper.render({
            dstCtx: this.sculptCtx,
            srcCanvas: this.bareCanvas,
            width,
            height,
            landmarks: lm,
            params: eff,
          });
          this.optical.apply({
            ctx: this.sculptCtx,
            w: width,
            h: height,
            lm,
            params: eff,
            supportsCtxFilter: this.supportsCtxFilter,
          });
        } else {
          this.sculptCtx.drawImage(this.bareCanvas, 0, 0);
        }
      } else {
        this.lastLm = null;
        this.lastEff = null;
        this.sculptCtx.drawImage(this.bareCanvas, 0, 0);
      }
      this.sculptCtx.restore();
      this.cacheKey = reuseCacheKey;
    }

    this.renderCompositeOnly(targetCtx, width, height, splitRatio, showGuides);
  }

  renderCompositeOnly(targetCtx, width, height, splitRatio = 0, showGuides = false) {
    targetCtx.save();
    targetCtx.clearRect(0, 0, width, height);
    if (splitRatio <= 0.001) {
      targetCtx.drawImage(this.sculptCanvas, 0, 0);
    } else if (splitRatio >= 0.999) {
      targetCtx.drawImage(this.bareCanvas, 0, 0);
    } else {
      targetCtx.drawImage(this.bareCanvas, 0, 0);
      const splitX = Math.round(clamp(splitRatio, 0, 1) * width);
      targetCtx.beginPath();
      targetCtx.rect(splitX, 0, width - splitX, height);
      targetCtx.clip();
      targetCtx.drawImage(this.sculptCanvas, 0, 0);
    }
    targetCtx.restore();

    if (showGuides && splitRatio < 0.999 && this.lastLm) {
      drawAestheticGuides({
        ctx: targetCtx,
        w: width,
        h: height,
        lm: this.lastLm,
        params: this.lastEff,
        warper: this.warper,
      });
    }
  }
}
