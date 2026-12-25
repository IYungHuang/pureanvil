const CACHE_NAME = 'pureanvil-face-sculpt-v10';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.webmanifest',
  './assets/icon.svg',
  './js/sculpt-presets.js',
  './js/webgl-warper.js',
  './js/optical-sculpt-pass.js',
  './js/sculpt-pipeline.js',
  './js/aesthetic-guides.js',
  './js/scan-guide.js',
  './js/gnm-3d-engine.js',
  './js/consult-card-exporter.js',
  './js/app.js',
  './assets/gnm-head-v4.json',
  './assets/gnm-head-v4.bin',
  '../makeup-ar/assets/demo-bareface.jpg',
  '../makeup-ar/assets/demo-landmarks.json',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(CORE_ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME && k.startsWith('pureanvil-face-sculpt-')).map((k) => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;

  if (url.pathname.includes('/vendor/') || url.pathname.includes('/assets/')) {
    e.respondWith(
      caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(e.request, clone));
        }
        return res;
      }))
    );
    return;
  }

  e.respondWith(
    fetch(e.request).then((res) => {
      if (res && res.status === 200 && res.type === 'basic') {
        const clone = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(e.request, clone));
      }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
