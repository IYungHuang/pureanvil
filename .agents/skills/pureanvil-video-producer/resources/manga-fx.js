// PureAnvil reusable Manga FX SVG generator (zero dependencies, deterministic seed)
(function (g) {
  function rng(seed = 42) {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function svgEl(tag, attrs = {}) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    return el;
  }

  /**
   * 集中線 (Shūchūsen): irregular tapered wedges radiating from (cx, cy).
   */
  function concentrationLines(container, opts = {}) {
    const {
      width = 1920,
      height = 1080,
      cx = width * 0.5,
      cy = height * 0.5,
      count = 72,
      innerMin = 140,
      innerMax = 340,
      outerRadius = Math.hypot(width, height),
      color = '#000',
      opacity = 0.85,
      maxWidthDeg = 2.4,
      minWidthDeg = 0.45,
      seed = 1801,
    } = opts;

    const r = rng(seed);
    const svg = svgEl('svg', {
      viewBox: `0 0 ${width} ${height}`,
      width: '100%',
      height: '100%',
      preserveAspectRatio: 'none',
    });
    svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';

    for (let i = 0; i < count; i++) {
      const baseAngle = (i / count) * Math.PI * 2;
      const jitter = (r() - 0.5) * (Math.PI * 2 / count) * 0.9;
      const a = baseAngle + jitter;
      const halfSpread = ((minWidthDeg + r() * (maxWidthDeg - minWidthDeg)) * Math.PI) / 180 * 0.5;
      const ri = innerMin + Math.pow(r(), 1.35) * (innerMax - innerMin);
      const ro = outerRadius + r() * 120;

      const x0 = cx + Math.cos(a) * ri;
      const y0 = cy + Math.sin(a) * ri;
      const x1 = cx + Math.cos(a - halfSpread) * ro;
      const y1 = cy + Math.sin(a - halfSpread) * ro;
      const x2 = cx + Math.cos(a + halfSpread) * ro;
      const y2 = cy + Math.sin(a + halfSpread) * ro;

      const poly = svgEl('polygon', {
        points: `${x0.toFixed(1)},${y0.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`,
        fill: color,
        'fill-opacity': (opacity * (0.55 + r() * 0.45)).toFixed(2),
      });
      svg.appendChild(poly);
    }
    container.appendChild(svg);
    return svg;
  }

  /**
   * 45° 漫畫網點 (Halftone Screentone) with radial/edge fade mask.
   */
  function halftoneLayer(container, opts = {}) {
    const {
      width = 1920,
      height = 1080,
      color = '#000',
      opacity = 0.38,
      spacing = 16,
      dotRadius = 4.6,
      fadeCx = width * 0.5,
      fadeCy = height * 0.5,
      fadeInnerR = 180,
      fadeOuterR = Math.max(width, height) * 0.65,
      id = 'ht-' + Math.floor(Math.random() * 1e6),
    } = opts;

    const svg = svgEl('svg', {
      viewBox: `0 0 ${width} ${height}`,
      width: '100%',
      height: '100%',
      preserveAspectRatio: 'none',
    });
    svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';

    const defs = svgEl('defs');
    const pattern = svgEl('pattern', {
      id: `${id}-pat`,
      width: spacing,
      height: spacing,
      patternUnits: 'userSpaceOnUse',
      patternTransform: 'rotate(45)',
    });
    pattern.appendChild(svgEl('circle', {
      cx: spacing / 2,
      cy: spacing / 2,
      r: dotRadius,
      fill: color,
    }));
    defs.appendChild(pattern);

    const grad = svgEl('radialGradient', {
      id: `${id}-grad`,
      gradientUnits: 'userSpaceOnUse',
      cx: fadeCx,
      cy: fadeCy,
      r: fadeOuterR,
    });
    grad.appendChild(svgEl('stop', { offset: '0%', 'stop-color': '#000' }));
    grad.appendChild(svgEl('stop', { offset: `${Math.min(80, Math.round((fadeInnerR / fadeOuterR) * 100))}%`, 'stop-color': '#000' }));
    grad.appendChild(svgEl('stop', { offset: '100%', 'stop-color': '#fff' }));
    defs.appendChild(grad);

    const mask = svgEl('mask', { id: `${id}-mask` });
    mask.appendChild(svgEl('rect', { width, height, fill: `url(#${id}-grad)` }));
    defs.appendChild(mask);

    svg.appendChild(defs);
    svg.appendChild(svgEl('rect', {
      width,
      height,
      fill: `url(#${id}-pat)`,
      opacity,
      mask: `url(#${id}-mask)`,
    }));
    container.appendChild(svg);
    return svg;
  }

  /**
   * 鋸齒驚呼框 (Spiky Manga Burst / ウニフラッシュ).
   */
  function spikyBubble(container, opts = {}) {
    const {
      width = 460,
      height = 170,
      spikes = 20,
      fill = '#fffdf5',
      stroke = '#111',
      strokeWidth = 8,
      shadowColor = '#111',
      shadowOffset = 10,
      seed = 4201,
    } = opts;

    const r = rng(seed);
    const svg = svgEl('svg', {
      viewBox: `0 0 ${width + shadowOffset + strokeWidth} ${height + shadowOffset + strokeWidth}`,
      width: '100%',
      height: '100%',
    });
    svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible;';

    const cx = width / 2 + strokeWidth * 0.5;
    const cy = height / 2 + strokeWidth * 0.5;
    const pts = [];
    const total = spikes * 2;
    for (let i = 0; i < total; i++) {
      const a = (i / total) * Math.PI * 2;
      const isOuter = i % 2 === 0;
      const scale = isOuter ? (0.9 + r() * 0.12) : (0.76 + r() * 0.08);
      const x = cx + Math.cos(a) * (width * 0.5) * scale;
      const y = cy + Math.sin(a) * (height * 0.5) * scale;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    const points = pts.join(' ');
    svg.appendChild(svgEl('polygon', {
      points,
      fill: shadowColor,
      transform: `translate(${shadowOffset}, ${shadowOffset})`,
    }));
    svg.appendChild(svgEl('polygon', {
      points,
      fill,
      stroke,
      'stroke-width': strokeWidth,
      'stroke-linejoin': 'miter',
    }));
    container.appendChild(svg);
    return svg;
  }

  g.MangaFX = { concentrationLines, halftoneLayer, spikyBubble };
})(window);
