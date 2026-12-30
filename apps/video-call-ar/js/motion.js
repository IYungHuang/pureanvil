/**
 * Low-resolution frame differencing used only as a safety net in boxing:
 * when a fast punch is too blurred for the hand model, the burst of motion still counts.
 * Runs beside inference (in the worker). Output coordinates are normalised, mirrored screen space.
 */
const GW = 48, GH = 36;

export class MotionSensor {
  constructor() {
    const c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(GW, GH) : Object.assign(document.createElement('canvas'), { width: GW, height: GH });
    this.g = c.getContext('2d', { willReadFrequently: true });
    this.prev = new Float32Array(GW * GH);
    this.cur = new Float32Array(GW * GH);
    this.floor = 0.01;
    this.last = -1e9;
  }

  /** face = {x, y, rx, ry}: region ignored so head movement does not count. */
  sample(img, now, face) {
    const gap = now - this.last;
    if (gap < 50) return null;
    this.last = now;
    this.g.drawImage(img, 0, 0, GW, GH);
    const d = this.g.getImageData(0, 0, GW, GH).data;
    let n = 0, sx = 0, sy = 0, all = 0;
    for (let y = 0; y < GH; y++) {
      for (let x = 0; x < GW; x++) {
        const i = y * GW + x, o = i * 4;
        const v = d[o] * 0.3 + d[o + 1] * 0.59 + d[o + 2] * 0.11;
        this.cur[i] = v;
        if (Math.abs(v - this.prev[i]) < 28) continue;
        all++;
        const u = 1 - (x + 0.5) / GW, w = (y + 0.5) / GH;
        if (face && Math.abs(u - face.x) < face.rx && Math.abs(w - face.y) < face.ry) continue;
        n++; sx += u; sy += w;
      }
    }
    [this.prev, this.cur] = [this.cur, this.prev];
    if (gap > 500) { this.floor = 0.01; return null; }
    const energy = n / (GW * GH);
    // Whole-frame change (camera shake, exposure jump) is not a punch.
    const burst = energy > Math.max(0.08, this.floor * 5) && all / (GW * GH) < 0.6;
    this.floor += (Math.min(energy, 0.05) - this.floor) * 0.08;
    return burst ? { energy, x: sx / n, y: sy / n } : null;
  }
}
