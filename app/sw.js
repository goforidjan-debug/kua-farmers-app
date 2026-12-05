/* Kua Farmers App — service worker.
   Offline-first: the app shell (HTML, CSS, JS, manifest, logo, icons,
   QR library) is cached on first load, so the app opens and works fully
   offline after that. All farm data lives on the device (localStorage),
   so records, stock and the cash book never need a connection.
   Cache-first with background refresh: serve from cache, then fetch the
   network copy and update the cache for next time. */
var CACHE = 'kua-farmers-app-v22';
var SHELL = [
  './',
  './index.html',
  './privacy.html',
  './terms.html',
  './manifest.webmanifest',
  './assets/app.css',
  './assets/app.js',
  './vendor/qrcode-generator.min.js',
  './vendor/jsqr.min.js',
  './assets/kua-farmers-app-logo.png',
  './assets/kua-farmers-app-logo-icon.png',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/icon-maskable-512.png',
  './assets/apple-touch-icon.png',
  './assets/loading-farmer.jpg'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) { return cache.addAll(SHELL); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;
  var url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return; /* same-origin only */
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then(function (cached) {
      var network = fetch(event.request).then(function (response) {
        if (response && response.ok) {
          var copy = response.clone();
          caches.open(CACHE).then(function (cache) { cache.put(event.request, copy); });
        }
        return response;
      }).catch(function () { return cached; });
      return cached || network;
    })
  );
});
