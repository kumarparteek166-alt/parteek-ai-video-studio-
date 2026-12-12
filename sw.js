const CACHE = 'pvs-v7';
const FILES = ['./', 'index.html', 'app.js', 'engine.js', 'gemini.js', 'script.js', 'rampal-base.webp', 'rampal-head.webp', 'rampal-hand.webp', 'lohan-base.webp', 'lohan-head.webp', 'lohan-hand.webp', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))); });
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
// Network first so updates arrive; cache only for this app's own files.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request)));
});
