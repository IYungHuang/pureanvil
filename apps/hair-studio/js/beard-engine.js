/**
 * PureAnvil Hair & Beard Studio — Photorealistic Multi-Layer Dense Beard & Stubble Engine (v2)
 * Renders:
 *  1) Soft anatomical follicle skin-shadow bed with feathered cheek falloff
 *  2) High-density micro-stubble follicle grain (realistic 1-3 day stubble pores, not sparse lines)
 *  3) Multi-pass dense curved hair strands (undercoat + midcoat + outer highlight/salt-pepper strands)
 *  4) Smooth lip & inner-mouth exclusion mask
 * Uses deterministic PRNG seeded per strand index so live camera mode has ZERO flicker.
 */
import { BEARD_STYLES, HAIR_COLORS } from './hair-presets.js?v=17';

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Anatomical 5-zone polygons on MediaPipe 478 mesh
const ZONES = {
  mustacheLeft: [164, 167, 165, 92, 186, 57, 61, 185, 40, 39, 37, 0],
  mustacheRight: [164, 0, 267, 269, 270, 409, 291, 287, 410, 322, 391, 393],
  // Connector corners between mustache and chin (used for full/boxed/goatee, skipped for van-dyke)
  cornerLeft: [57, 43, 106, 182, 83, 18, 202, 212, 186],
  cornerRight: [287, 273, 335, 406, 313, 18, 422, 432, 410],
  soul: [17, 314, 405, 321, 200, 199, 175, 18, 91, 181, 84],
  chin: [200, 421, 418, 424, 422, 369, 396, 377, 152, 148, 176, 140, 202, 204, 194, 201],
  jawLeft: [148, 176, 149, 150, 136, 172, 58, 132, 93, 213, 192, 214, 210, 211, 32, 208],
  jawRight: [377, 400, 378, 379, 365, 397, 288, 361, 323, 433, 416, 434, 430, 431, 262, 428],
  cheekLeft: [213, 192, 214, 212, 216, 207, 187, 147, 177, 137, 93, 132],
  cheekRight: [433, 416, 434, 432, 436, 427, 411, 376, 401, 366, 323, 361],
  sideburnLeft: [127, 234, 93, 132, 177, 137, 227, 34],
  sideburnRight: [356, 454, 323, 361, 401, 366, 447, 264],
  lipsOuter: [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 375, 321, 405, 314, 17, 84, 181, 91, 146],
};

function pt(landmarks, idx, w, h) {
  const p = landmarks[idx];
  return [p.x * w, p.y * h];
}

function getPoly(landmarks, indices, w, h) {
  return indices.map((i) => pt(landmarks, i, w, h));
}

function polyBounds(poly) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const [x, y] of poly) {
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  }
  return { minX, minY, maxX, maxY, w: maxX - minX, h: maxY - minY };
}

function pointInPoly(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1];
    const xj = poly[j][0], yj = poly[j][1];
    const intersect = (yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-6) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export class BeardEngine {
  constructor() {
    this.layerCanvas = document.createElement('canvas');
    this.layerCtx = this.layerCanvas.getContext('2d');
    this.zoneCanvas = document.createElement('canvas');
    this.zoneCtx = this.zoneCanvas.getContext('2d');
  }

  resolveBeardColor(state) {
    if (state.beardColorMatch && state.hairColorId && state.hairColorId !== 'natural') {
      const c = HAIR_COLORS.find((x) => x.id === state.hairColorId);
      if (c && c.hex) {
        const [r, g, b] = hexToRgb(c.hex);
        return [Math.max(42, Math.round(r * 0.85)), Math.max(36, Math.round(g * 0.85)), Math.max(32, Math.round(b * 0.85))];
      }
    }
    return [56, 47, 42]; // Natural soft espresso-ash beard (never flat dead black)
  }

  drawZone(ctx, poly, weight, opts) {
    if (weight <= 0.02 || poly.length < 3) return;
    const {
      baseRgb,
      grayRatio,
      density,
      lenRatio,
      lengthPx,
      dirAngle,
      seed,
      strandWidth,
      faceW,
      fadeTop = false,
      densityMult = 1.0,
    } = opts;
    const [br, bg, bb] = baseRgb;
    const b = polyBounds(poly);
    const area = Math.max(1, b.w * b.h);

    // 1. Soft follicle shadow bed (gives skin-to-beard depth so hairs don't float on bare bright skin)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(poly[0][0], poly[0][1]);
    for (let i = 1; i < poly.length; i++) ctx.lineTo(poly[i][0], poly[i][1]);
    ctx.closePath();
    ctx.filter = `blur(${Math.max(2.5, faceW * 0.022)}px)`;
    const shadowAlpha = Math.min(0.62, weight * density * (0.28 + lenRatio * 0.36));
    if (fadeTop) {
      const grad = ctx.createLinearGradient(0, b.minY, 0, b.maxY);
      grad.addColorStop(0, `rgba(${br}, ${bg}, ${bb}, 0.02)`);
      grad.addColorStop(0.45, `rgba(${br}, ${bg}, ${bb}, ${shadowAlpha * 0.65})`);
      grad.addColorStop(1, `rgba(${br}, ${bg}, ${bb}, ${shadowAlpha})`);
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = `rgba(${br}, ${bg}, ${bb}, ${shadowAlpha})`;
    }
    ctx.fill();
    ctx.restore();

    // 2. High-density micro-follicle grain + multi-layer curved hair strands
    // Significantly denser than v1 (~3.5x) so beard reads as real lush facial hair
    const areaUnit = Math.max(8, faceW * faceW * 0.00016);
    const totalCount = Math.min(2600, Math.max(140, Math.round((area / areaUnit) * weight * density * densityMult)));
    const rng = mulberry32(seed);

    ctx.save();
    ctx.lineCap = 'round';
    let drawn = 0;
    let attempts = 0;
    const maxAttempts = totalCount * 2.6;

    // Pass A: Dense short undercoat / stubble root dots (creates fullness & natural follicle skin grain)
    const undercoatRatio = Math.max(0.32, 0.72 - lenRatio * 0.42);
    const undercoatCount = Math.round(totalCount * undercoatRatio);

    while (drawn < totalCount && attempts < maxAttempts) {
      attempts++;
      const rx = b.minX + rng() * b.w;
      const ry = b.minY + rng() * b.h;
      if (!pointInPoly(rx, ry, poly)) continue;

      // Vertical gradient fade on upper cheek so beard line tapers organically into cheek skin
      let posWeight = 1.0;
      if (fadeTop) {
        const yNorm = (ry - b.minY) / Math.max(1, b.h);
        if (rng() > Math.pow(yNorm, 0.75) * 1.15) continue;
        posWeight = 0.4 + yNorm * 0.6;
      }

      drawn++;
      const isUndercoat = drawn <= undercoatCount;
      const isGray = rng() < grayRatio;
      const jitter = (rng() - 0.5) * (isUndercoat ? 0.55 : 0.34);
      const angle = dirAngle + jitter;

      const len = isUndercoat
        ? Math.max(1.2, lengthPx * (0.22 + rng() * 0.35))
        : lengthPx * (0.62 + rng() * 0.78) * (0.72 + weight * 0.35);

      // Slight organic curl using quadratic bezier midpoint
      const curl = (rng() - 0.5) * len * 0.28;
      const mx = rx + Math.cos(angle) * (len * 0.5) - Math.sin(angle) * curl;
      const my = ry + Math.sin(angle) * (len * 0.5) + Math.cos(angle) * curl;
      const ex = rx + Math.cos(angle) * len;
      const ey = ry + Math.sin(angle) * len;

      const shade = isUndercoat ? (0.55 + rng() * 0.3) : (0.75 + rng() * 0.5);
      const baseAlpha = isUndercoat
        ? Math.min(0.85, (0.34 + weight * density * 0.52) * posWeight)
        : Math.min(0.92, (0.38 + weight * density * 0.56) * posWeight);

      if (isGray) {
        const gv = Math.round(178 + rng() * 62);
        ctx.strokeStyle = `rgba(${gv}, ${gv}, ${Math.min(255, gv + 5)}, ${baseAlpha * 0.88})`;
      } else {
        ctx.strokeStyle = `rgba(${Math.min(255, Math.round(br * shade))}, ${Math.min(255, Math.round(bg * shade))}, ${Math.min(255, Math.round(bb * shade))}, ${baseAlpha})`;
      }

      ctx.lineWidth = isUndercoat
        ? strandWidth * (0.65 + rng() * 0.5)
        : strandWidth * (0.72 + rng() * 0.62);

      ctx.beginPath();
      ctx.moveTo(rx, ry);
      if (isUndercoat || len < 3.5) {
        ctx.lineTo(ex, ey);
      } else {
        ctx.quadraticCurveTo(mx, my, ex, ey);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  draw(ctx, w, h, landmarks, state) {
    if (!landmarks || !state.beardId || state.beardId === 'none') return;
    const preset = BEARD_STYLES.find((b) => b.id === state.beardId);
    if (!preset) return;

    if (this.layerCanvas.width !== w || this.layerCanvas.height !== h) {
      this.layerCanvas.width = w;
      this.layerCanvas.height = h;
    }
    const lctx = this.layerCtx;
    lctx.clearRect(0, 0, w, h);

    const lCheek = landmarks[234];
    const rCheek = landmarks[454];
    const lEye = landmarks[33];
    const rEye = landmarks[263];
    const faceW = Math.hypot((rCheek.x - lCheek.x) * w, (rCheek.y - lCheek.y) * h);
    const roll = Math.atan2((rEye.y - lEye.y) * h, (rEye.x - lEye.x) * w);

    const density = Math.max(0.2, Math.min(1.0, state.beardDensity ?? preset.density));
    const lenRatio = Math.max(0.12, Math.min(1.0, state.beardLength ?? preset.length));
    const lengthPx = Math.max(1.8, faceW * (0.011 + lenRatio * 0.046));
    const strandWidth = Math.max(0.6, faceW * 0.0036);
    const baseRgb = this.resolveBeardColor(state);
    const grayRatio = Math.max(0, Math.min(0.85, state.beardGray || 0));

    const common = { baseRgb, grayRatio, density, lenRatio, lengthPx, strandWidth, faceW };
    const z = preset.zones;

    // 1. Mustache
    if (z.mustache > 0) {
      this.drawZone(lctx, getPoly(landmarks, ZONES.mustacheLeft, w, h), z.mustache, {
        ...common,
        dirAngle: Math.PI * 0.62 + roll,
        seed: 101,
        densityMult: 1.25,
      });
      this.drawZone(lctx, getPoly(landmarks, ZONES.mustacheRight, w, h), z.mustache, {
        ...common,
        dirAngle: Math.PI * 0.38 + roll,
        seed: 102,
        densityMult: 1.25,
      });
    }

    // 1b. Mouth-corner connectors for connected beard styles (goatee / boxed / full / stubble)
    if (!preset.separated && z.mustache > 0.5 && z.chin > 0.5) {
      const cw = Math.min(z.mustache, z.chin) * 0.82;
      this.drawZone(lctx, getPoly(landmarks, ZONES.cornerLeft, w, h), cw, {
        ...common,
        dirAngle: Math.PI * 0.56 + roll,
        seed: 151,
        densityMult: 1.0,
      });
      this.drawZone(lctx, getPoly(landmarks, ZONES.cornerRight, w, h), cw, {
        ...common,
        dirAngle: Math.PI * 0.44 + roll,
        seed: 152,
        densityMult: 1.0,
      });
    }

    // 2. Soul patch
    if (z.soul > 0) {
      this.drawZone(lctx, getPoly(landmarks, ZONES.soul, w, h), z.soul, {
        ...common,
        dirAngle: Math.PI * 0.5 + roll,
        seed: 203,
        densityMult: 1.15,
      });
    }

    // 3. Chin (densest anchor zone)
    if (z.chin > 0) {
      this.drawZone(lctx, getPoly(landmarks, ZONES.chin, w, h), z.chin, {
        ...common,
        lengthPx: lengthPx * 1.18,
        dirAngle: Math.PI * 0.5 + roll,
        seed: 304,
        densityMult: 1.35,
      });
    }

    // 4. Jawline
    if (z.jaw > 0) {
      this.drawZone(lctx, getPoly(landmarks, ZONES.jawLeft, w, h), z.jaw, {
        ...common,
        dirAngle: Math.PI * 0.44 + roll,
        seed: 405,
        densityMult: 1.2,
      });
      this.drawZone(lctx, getPoly(landmarks, ZONES.jawRight, w, h), z.jaw, {
        ...common,
        dirAngle: Math.PI * 0.56 + roll,
        seed: 406,
        densityMult: 1.2,
      });
    }

    // 5. Cheek fill with natural upward gradient taper
    if (z.cheek > 0) {
      this.drawZone(lctx, getPoly(landmarks, ZONES.cheekLeft, w, h), z.cheek * 0.82, {
        ...common,
        lengthPx: lengthPx * 0.85,
        dirAngle: Math.PI * 0.42 + roll,
        seed: 507,
        fadeTop: true,
        densityMult: 1.0,
      });
      this.drawZone(lctx, getPoly(landmarks, ZONES.cheekRight, w, h), z.cheek * 0.82, {
        ...common,
        lengthPx: lengthPx * 0.85,
        dirAngle: Math.PI * 0.58 + roll,
        seed: 508,
        fadeTop: true,
        densityMult: 1.0,
      });
    }

    // 6. Sideburns
    if (z.sideburn > 0) {
      this.drawZone(lctx, getPoly(landmarks, ZONES.sideburnLeft, w, h), z.sideburn, {
        ...common,
        lengthPx: lengthPx * 0.9,
        dirAngle: Math.PI * 0.48 + roll,
        seed: 609,
        densityMult: 1.1,
      });
      this.drawZone(lctx, getPoly(landmarks, ZONES.sideburnRight, w, h), z.sideburn, {
        ...common,
        lengthPx: lengthPx * 0.9,
        dirAngle: Math.PI * 0.52 + roll,
        seed: 610,
        densityMult: 1.1,
      });
    }

    // Protect lips cleanly
    const lipPoly = getPoly(landmarks, ZONES.lipsOuter, w, h);
    lctx.save();
    lctx.globalCompositeOperation = 'destination-out';
    lctx.filter = `blur(${Math.max(1.6, faceW * 0.011)}px)`;
    lctx.beginPath();
    lctx.moveTo(lipPoly[0][0], lipPoly[0][1]);
    for (let i = 1; i < lipPoly.length; i++) lctx.lineTo(lipPoly[i][0], lipPoly[i][1]);
    lctx.closePath();
    lctx.fillStyle = 'rgba(0,0,0,1)';
    lctx.fill();
    lctx.restore();

    // Composite onto main stage cleanly without crushing shadows to dead black
    ctx.save();
    ctx.globalAlpha = 0.84;
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(this.layerCanvas, 0, 0);
    ctx.restore();
  }
}
