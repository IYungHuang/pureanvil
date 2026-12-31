/* Classic worker (MediaPipe's loader needs importScripts): runs inference off the render thread. */
const q = self.location.search;
let core;

self.onmessage = async ({ data: m }) => {
  try {
    if (m.type === 'face-init') {
      const [mp, { Core }] = await Promise.all([import('../vendor/mediapipe/vision_bundle.mjs'), import('./tracker-core.js' + q)]);
      core = new Core(mp, new URL('../vendor/mediapipe/', self.location.href).href);
      await core.initFace(m.prefer);
      self.postMessage({ id: m.id, delegate: core.delegate });
    } else if (m.type === 'hand-init') {
      await core.initHand(m.prefer);
      self.postMessage({ id: m.id, delegate: core.delegate });
    } else if (m.type === 'frame') {
      const t0 = performance.now();
      const res = { id: m.id };
      const move = [];
      if (m.hand) { res.hands = core.detectHands(m.img, m.t, m.img.width / m.img.height); move.push(res.hands.buffer); }
      res.burst = core.detectMotion(m.img, m.t, m.motion);
      if (m.face) { res.face = core.detectFace(m.img, m.t); if (res.face) move.push(res.face.buffer); }
      res.ms = performance.now() - t0;
      if (m.keep) { res.img = m.img; move.push(m.img); } else m.img.close();
      self.postMessage(res, move);
    }
  } catch (e) {
    m.img?.close?.();
    self.postMessage({ id: m.id, error: String(e?.message || e) });
  }
};
