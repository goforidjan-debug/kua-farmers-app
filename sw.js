/* Kua Farmers App — root service-worker KILL-SWITCH.
   The app used to live at the repo root with a service worker scoped
   to "/". Returning visitors' browsers may still have that worker
   installed and keep serving the cached old app at "/" instead of
   this website. This minimal worker does nothing but remove itself:
   install takes over immediately, activate unregisters the
   registration. It caches nothing and intercepts no requests.
   The app's own worker now lives at /app/sw.js, scoped to /app/. */
self.addEventListener('install', function (event) {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    self.registration.unregister().then(function () { return self.clients.claim(); })
  );
});
