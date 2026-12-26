/* Subtitle chunking + timing for EP.04 nanocodec (aligned to whisper chartimes + real pauses). */
(function () {
  const BREAKS = [];
  window.alignedSubs = function (seg, opts = {}) {
    const spoken = (window.SPOKEN || {})[seg.id];
    if (spoken) seg = { ...seg, text: spoken };
    seg = { ...seg, text: seg.text.replace(/[『』]/g, '') };
    const maxLen = opts.maxLen ?? 22, stepLen = opts.stepLen ?? 20;
    const parts = seg.text.split(/(?<=[，。；：！？、])|——/).map((s) => ({ p: s.replace(/[，。；：、]$/, '').trim(), weak: /、$/.test(s) })).filter((x) => x.p);
    const chunks = [];
    parts.forEach(({ p, weak }) => {
      const pieces = [];
      const manual = (opts.breaks || []).concat(BREAKS).find((b) => b.replace(/\|/g, '') === p);
      if (manual) pieces.push(...manual.split('|').map((s) => s.trim()));
      else if (p.length <= maxLen) pieces.push(p);
      else {
        const n = Math.ceil(p.length / stepLen);
        const step = Math.ceil(p.length / n);
        let i = 0;
        while (i < p.length) {
          let j = Math.min(p.length, i + step);
          while (j < p.length && j > i + 4 && /[A-Za-z0-9.\-]/.test(p[j - 1]) && /[A-Za-z0-9.\-]/.test(p[j])) j--;
          if (j <= i + 4) j = Math.min(p.length, i + step);
          pieces.push(p.slice(i, j).trim()); i = j;
        }
      }
      pieces.forEach((text, k) => chunks.push({ text, phraseEnd: k === pieces.length - 1, weak }));
    });

    const total = chunks.reduce((a, c) => a + c.text.length, 0);
    const span = seg.endSec - seg.startSec;
    const ct = (window.CHARTIMES || {})[seg.id];
    const PUNCT = /[，。；：！？、『』《》「」（）()\s—…,.!?;:"'-]/;
    if (ct && ct.length) {
      const starts = [];
      let k = 0;
      chunks.forEach((c) => {
        const n = [...c.text].filter((ch) => !PUNCT.test(ch)).length;
        starts.push(ct[Math.min(k, ct.length - 1)]);
        k += n;
      });
      const pz = (((window.PAUSES || {})[seg.id] || {}).pauses || []).filter(([a, b]) => b - a >= 0.12);
      let used = -1;
      chunks.forEach((c, i) => {
        if (!i || !chunks[i - 1].phraseEnd) return;
        let best = -1, bestD = 0.7;
        pz.forEach(([, e], j) => { if (j > used && Math.abs(e - starts[i]) < bestD) { bestD = Math.abs(e - starts[i]); best = j; } });
        if (best >= 0) { starts[i] = pz[best][1] + 0.08; used = best; }
      });
      for (let i = 1; i < starts.length; i++) starts[i] = Math.max(starts[i], starts[i - 1] + 0.3);
      return chunks.map((c, i) => {
        const a = Math.max(0, starts[i] - 0.08);
        const b = i + 1 < chunks.length ? Math.max(a + 0.3, starts[i + 1] - 0.08) : Math.min(span, Math.max(a + 0.8, ct[ct.length - 1] + 0.6));
        return { t: seg.startSec + a, d: Math.min(b, span) - a - 0.04, html: c.text };
      });
    }

    let acc = 0;
    return chunks.map((c) => {
      const a = (acc / total) * span;
      acc += c.text.length;
      const b = (acc / total) * span;
      return { t: seg.startSec + a, d: Math.max(0.3, b - a - 0.04), html: c.text };
    });
  };
})();

