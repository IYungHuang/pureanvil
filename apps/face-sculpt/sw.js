const CACHE_NAME = 'pureanvil-face-sculpt-v16';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css?v=16',
  './manifest.webmanifest',
  './assets/icon.svg',
  './js/sculpt-presets.js?v=16',
  './js/proportion-analyzer.js?v=16',
  './js/webgl-warper.js?v=16',
  './js/optical-sculpt-pass.js?v=16',
  './js/sculpt-pipeline.js?v=16',
  './js/aesthetic-guides.js?v=16',
  './js/scan-guide.js?v=16',
  './js/gnm-3d-engine.js?v=16',
  './js/consult-card-exporter.js?v=16',
  './js/app.js?v=16',
  './assets/gnm-head-v4.json?v=16',
  './assets/gnm-head-v4.bin?v=16',
  '../makeup-ar/assets/demo-bareface.jpg',
  '../makeup-ar/assets/demo-landmarks.json',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((c) =>
      Promise.all(
        CORE_ASSETS.map((u) =>
          fetch(new Request(u, { cache: 'reload' })).then((res) => {
            if (res && res.ok) return c.put(u, res);
          })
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
          .filter((k) => k !== CACHE_NAME && k.startsWith('pureanvil-face-sculpt-'))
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
