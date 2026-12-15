// Venture Craft offline support. The whole game is one HTML file, so caching it is enough:
// fetch the newest version when online, fall back to the saved copy when offline.
const CACHE = 'venture-craft-v1';
const FILES = ['./', './index.html', './manifest.webmanifest', './favicon.svg', './favicon-32.png', './favicon-16.png', './apple-touch-icon.png', './icon-192.png', './icon-512.png', './icon-maskable.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html'))),
  );
});
