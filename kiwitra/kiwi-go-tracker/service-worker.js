/* App shell offline: dopo la prima visita l'app (font e three.js inclusi) funziona senza rete. */
const CACHE_NAME = 'kiwi-tracker-shell-v3';
const APP_SHELL = [
  './', './index.html', './styles.css', './app.js', './three-scene.js', './palette.js',
  './manifest.json', './vendor/three.module.min.js',
  './fonts/bricolage-grotesque-latin-wght-normal.woff2', './fonts/instrument-sans-latin-wght-normal.woff2',
  './icons/icon.svg', './icons/sprite.svg', './icons/logo-mark.png', './icons/icon-192.png', './icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.match(request).then((cached) => cached || fetch(request).then((response) => {
      if (response && response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
      }
      return response;
    }).catch(() => caches.match('./index.html')))
  );
});
