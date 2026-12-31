/**
 * One-Euro Filter for smooth, low-latency face landmark stabilization.
 * High stability while still, responsive tracking during fast head turns.
 */

function smoothingFactor(te, cutoff) {
  const r = 2 * Math.PI * cutoff * te;
  return r / (r + 1);
}

function exponentialSmoothing(a, x, xPrev) {
  return a * x + (1 - a) * xPrev;
}

class OneEuroScalar {
  constructor(minCutoff = 1.4, beta = 0.015, dCutoff = 1.0) {
    this.minCutoff = minCutoff;
    this.beta = beta;
    this.dCutoff = dCutoff;
    this.xPrev = null;
    this.dxPrev = 0;
    this.tPrev = null;
  }

  filter(x, tSec) {
    if (this.tPrev === null || this.xPrev === null) {
      this.xPrev = x;
      this.dxPrev = 0;
      this.tPrev = tSec;
      return x;
    }
    const te = Math.max(tSec - this.tPrev, 1 / 240);
    const aD = smoothingFactor(te, this.dCutoff);
    const dx = (x - this.xPrev) / te;
    const dxHat = exponentialSmoothing(aD, dx, this.dxPrev);

    const cutoff = this.minCutoff + this.beta * Math.abs(dxHat);
    const a = smoothingFactor(te, cutoff);
    const xHat = exponentialSmoothing(a, x, this.xPrev);

    this.xPrev = xHat;
    this.dxPrev = dxHat;
    this.tPrev = tSec;
    return xHat;
  }

  reset() {
    this.xPrev = null;
    this.dxPrev = 0;
    this.tPrev = null;
  }
}

export class LandmarkStabilizer {
  constructor({ minCutoff = 1.4, beta = 0.015, dCutoff = 1.0 } = {}) {
    this.minCutoff = minCutoff;
    this.beta = beta;
    this.dCutoff = dCutoff;
    this.filters = [];
  }

  filter(landmarks, timestampMs) {
    const tSec = timestampMs / 1000;
    if (this.filters.length !== landmarks.length) {
      this.filters = landmarks.map(() => ({
        x: new OneEuroScalar(this.minCutoff, this.beta, this.dCutoff),
        y: new OneEuroScalar(this.minCutoff, this.beta, this.dCutoff),
        z: new OneEuroScalar(this.minCutoff, this.beta, this.dCutoff),
      }));
    }
    return landmarks.map((pt, i) => {
      const f = this.filters[i];
      return {
        x: f.x.filter(pt.x, tSec),
        y: f.y.filter(pt.y, tSec),
        z: f.z.filter(pt.z ?? 0, tSec),
      };
    });
  }

  reset() {
    this.filters = [];
  }
}
