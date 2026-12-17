// EP.13 One-Liner Myth custom 2.1 CRT overlay panels (data-driven: p.html is a string or (local)=>string)
(function (g) {
  const R = (g.CRT_COMPONENTS = g.CRT_COMPONENTS || {});

  R.ep13Panels = ({ stage, scene }) => {
    const list = scene.ep13Panels || [];
    if (!list.length) return null;
    const layer = document.createElement('div');
    layer.className = 'ep12-layer'.replace('ep12', 'ep13');
    const els = list.map((p) => {
      const el = document.createElement('div');
      el.className = p.cls || 'ep13-panel';
      el.style.position = 'absolute';
      el.style.display = 'none';
      el.style.boxSizing = 'border-box';
      for (const k of ['left', 'top', 'right', 'bottom', 'width', 'height']) if (p[k] != null) el.style[k] = p[k] + 'px';
      layer.appendChild(el);
      return { p, el, lastKey: null };
    });
    stage.appendChild(layer);
    return (t) => {
      for (const item of els) {
        const { p, el } = item;
        const on = t >= p.t && t < p.t + p.d;
        el.style.display = on ? 'block' : 'none';
        if (!on) continue;
        const html = typeof p.html === 'function' ? p.html(t - p.t) : p.html;
        if (item.lastKey !== html) {
          item.lastKey = html;
          el.innerHTML = html;
        }
      }
    };
  };
})(window);
