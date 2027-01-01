const CACHE = 'pvs-v32';
const FILES = ['./', 'index.html', 'app.js', 'engine.js', 'gemini.js', 'sarvam.js', 'script.js', 'cast.js', 'board.js', 'visuals.js', 'leaves.js', 'anim.js', 'images.js', 'sample.js', 'speakers.js', 'mp4fix.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))); });
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
// Network first so updates arrive; cache only for this app's own files.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request)));
});
