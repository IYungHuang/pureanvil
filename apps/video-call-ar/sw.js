/* PureAnvil AR Video Call — offline app shell + on-device AI model cache */
const CACHE = 'pureanvil-video-call-ar-v16';
const SHELL = [
  './', './index.html', './styles.css?v=16', './manifest.webmanifest', './assets/icon.svg',
  './vendor/peerjs.min.js', './vendor/three/three.module.min.js', './vendor/three/RoomEnvironment.js',
  './js/app.js?v=16', './js/tracker.js?v=16', './js/tracker-core.js?v=16', './js/tracker-worker.js?v=16', './js/motion.js?v=16', './js/effects.js?v=16', './js/call.js?v=16', './js/games.js?v=16', './js/line.js?v=16', './js/boxing.js?v=16', './js/sprites.js?v=16', './js/props3d.js?v=16', './js/fur.js?v=16', './vendor/mediapipe/hand_landmarker.task',
  './vendor/mediapipe/vision_bundle.mjs', './vendor/mediapipe/face_landmarker.task',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('pureanvil-video-call-ar-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // signaling & WebRTC untouched
  e.respondWith(
    caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
      if (res.ok && (url.pathname.includes('/vendor/') || url.pathname.includes('/js/'))) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match('./index.html'))),
  );
});
