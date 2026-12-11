/* Subtitle chunking + timing for EP.09 scenes.
   Splits a voice line into readable chunks, then times them against the real
   pauses in the clip (window.PAUSES from pauses.json, built by gen_pauses.mjs):
   each phrase boundary (，。；：！？、 or ——) is anchored to the nearest real
   pause, and chunks between anchors are spread by character count. Without
   pauses it falls back to pure character share. */
(function () {
  window.alignedSubs = function (seg, opts = {}) {
    const spoken = (window.SPOKEN || {})[seg.id];
    if (spoken) seg = { ...seg, text: spoken };
    const maxLen = opts.maxLen ?? 22, stepLen = opts.stepLen ?? 20;
    const parts = seg.text.split(/(?<=[，。；：！？、])|——/).map((s) => ({ p: s.replace(/[，。；：、]$/, '').trim(), weak: /、$/.test(s) })).filter((x) => x.p);
    const chunks = []; // { text, phraseEnd, weak }
    parts.forEach(({ p, weak }) => {
      const pieces = [];
      if (p.length <= maxLen) pieces.push(p);
      else {
        const n = Math.ceil(p.length / stepLen);
        const step = Math.ceil(p.length / n);
        let i = 0;
        while (i < p.length) {
          let j = Math.min(p.length, i + step);
          // never cut inside a Latin word / number
          while (j < p.length && j > i + 4 && /[A-Za-z0-9.\-]/.test(p[j - 1]) && /[A-Za-z0-9.\-]/.test(p[j])) j--;
          if (j <= i + 4) j = Math.min(p.length, i + step);
          pieces.push(p.slice(i, j).trim()); i = j;
        }
      }
      pieces.forEach((text, k) => chunks.push({ text, phraseEnd: k === pieces.length - 1, weak }));
    });

    const total = chunks.reduce((a, c) => a + c.text.length, 0);
    const span = seg.endSec - seg.startSec;
    const ends = [];
    let acc = 0;
    chunks.forEach((c) => { acc += c.text.length; ends.push(acc); });

    // 0) best case: per-character times from whisper (chartimes.json)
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
      // whisper times run a little loose: snap phrase starts to a real pause
      // (pause end) when one sits within 1.2s, in order, never reusing a pause
      const pz = (((window.PAUSES || {})[seg.id] || {}).pauses || []).filter(([a, b]) => b - a >= 0.12);
      let used = -1;
      chunks.forEach((c, i) => {
        if (!i || !chunks[i - 1].phraseEnd) return;
        let best = -1, bestD = 1.2;
        pz.forEach(([, e], j) => { if (j > used && Math.abs(e - starts[i]) < bestD) { bestD = Math.abs(e - starts[i]); best = j; } });
        if (best >= 0) { starts[i] = pz[best][1] + 0.08; used = best; }
      });
      for (let i = 1; i < starts.length; i++) starts[i] = Math.max(starts[i], starts[i - 1] + 0.3);
      return chunks.map((c, i) => {
        const a = Math.max(0, starts[i] - 0.08);
        // last chunk: hold ~0.6s past its last character, not through any trailing ad-lib
        const b = i + 1 < chunks.length ? Math.max(a + 0.3, starts[i + 1] - 0.08) : Math.min(span, Math.max(a + 0.8, ct[ct.length - 1] + 0.6));
        return { t: seg.startSec + a, d: Math.min(b, span) - a - 0.04, html: c.text };
      });
    }

    // 1) speech-rate map: character index -> clip time via loudness peaks
    //    (~one per syllable), so slow/fast stretches and silences are respected.
    const info = (window.PAUSES || {})[seg.id] || {};
    const syl = (info.syl || []).filter((t) => t < span);
    const est = (c) => {
      if (c <= 0) return 0;
      if (c >= total) return span;
      if (syl.length < 4) return (span * c) / total;
      // boundary sits between syllable k-1 and k
      const k = (c * syl.length) / total;
      const lo = Math.floor(k), f = k - lo;
      const a = lo === 0 ? 0 : (syl[lo - 1] + syl[Math.min(lo, syl.length - 1)]) / 2;
      const b = (syl[Math.min(lo, syl.length - 1)] + syl[Math.min(lo + 1, syl.length - 1)]) / 2;
      return a + (b - a) * f;
    };

    // 2) snap phrase boundaries to real pauses with an order-preserving DP:
    //    skipping a pause costs more the longer it is; leaving a boundary
    //    unanchored is cheap for '、' (often spoken without a break).
    const pz = (info.pauses || []).filter(([a, b]) => b - a >= 0.12);
    const bs = [];
    chunks.forEach((c, i) => { if (c.phraseEnd && i < chunks.length - 1) bs.push({ c: ends[i], e: est(ends[i]), weak: c.weak }); });
    const B = bs.length, P = pz.length, INF = 1e9;
    const dp = Array.from({ length: B + 1 }, () => new Array(P + 1).fill(INF));
    const how = Array.from({ length: B + 1 }, () => new Array(P + 1).fill(0));
    dp[0][0] = 0;
    for (let b = 0; b <= B; b++) for (let p = 0; p <= P; p++) {
      const cur = dp[b][p];
      if (cur >= INF) continue;
      if (b < B) { const v = cur + (bs[b].weak ? 0.15 : 0.6); if (v < dp[b + 1][p]) { dp[b + 1][p] = v; how[b + 1][p] = 1; } }
      if (p < P) { const v = cur + 6 * (pz[p][1] - pz[p][0]); if (v < dp[b][p + 1]) { dp[b][p + 1] = v; how[b][p + 1] = 2; } }
      if (b < B && p < P) {
        const d = Math.abs(bs[b].e - (pz[p][0] + pz[p][1]) / 2);
        if (d < 3.0) { const v = cur + d * 0.6; if (v < dp[b + 1][p + 1]) { dp[b + 1][p + 1] = v; how[b + 1][p + 1] = 3; } }
      }
    }
    const anchors = [];
    for (let b = B, p = P; b > 0 || p > 0;) {
      const h = how[b][p];
      if (h === 3) { anchors.push([bs[b - 1].c, pz[p - 1][1] - est(bs[b - 1].c)]); b--; p--; }
      else if (h === 2) p--;
      else b--;
    }
    anchors.reverse();
    anchors.unshift([0, 0]);
    anchors.push([total, 0]);
    // 3) time = rate map + correction interpolated between anchored pauses
    const at = (c) => {
      for (let k = 1; k < anchors.length; k++) {
        const [c0, d0] = anchors[k - 1], [c1, d1] = anchors[k];
        if (c <= c1) return Math.min(span, Math.max(0, est(c) + (c1 === c0 ? d1 : d0 + ((d1 - d0) * (c - c0)) / (c1 - c0))));
      }
      return span;
    };
    let prev = 0;
    return chunks.map((c, i) => {
      const a = Math.max(prev, at(i ? ends[i - 1] : 0)), b = Math.max(a + 0.3, at(ends[i]));
      prev = b;
      return { t: seg.startSec + a, d: Math.min(b, span) - a - 0.04, html: c.text };
    });
  };
})();
