const CACHE_NAME = 'pureanvil-hair-studio-v17';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css?v=17',
  './manifest.webmanifest',
  './assets/icon.svg',
  './js/hair-presets.js?v=17',
  './js/face-analyzer.js?v=17',
  './js/hair-engine.js?v=17',
  './js/beard-engine.js?v=17',
  './js/card-exporter.js?v=17',
  './js/app.js?v=17',
  './assets/demos/demo-male.jpg',
  './assets/demos/demo-female.jpg',
  './vendor/mediapipe/hair_segmenter.tflite',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((c) =>
      Promise.all(
        CORE_ASSETS.map((u) =>
          fetch(new Request(u, { cache: 'reload' })).then((res) => {
            if (res && res.ok) return c.put(u, res);
          }).catch(() => {})
        )
      )
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== CACHE_NAME && k.startsWith('pureanvil-hair-studio-'))
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;

  if (url.pathname.includes('/vendor/') || url.pathname.includes('/assets/')) {
    e.respondWith(
      caches.match(e.request, { ignoreSearch: false }).then(
        (hit) =>
          hit ||
          fetch(e.request).then((res) => {
            if (res && res.status === 200 && res.type === 'basic') {
              const clone = res.clone();
              caches.open(CACHE_NAME).then((c) => c.put(e.request, clone));
            }
            return res;
          })
      )
    );
    return;
  }

  e.respondWith(
    fetch(e.request, { cache: 'no-cache' })
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(e.request, clone));
        }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
