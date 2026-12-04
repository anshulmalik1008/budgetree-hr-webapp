// Engage service worker. Always loads the latest version from the network and keeps
// only a small offline page, so new releases show up without clearing the cache.
const CACHE = 'engage-v3';
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['/icon-192.png']).catch(() => {}))); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.mode !== 'navigate') return; // scripts, styles and data always come straight from the network
  e.respondWith(fetch(e.request, { cache: 'no-store' }).catch(() => new Response('<!doctype html><meta name=viewport content="width=device-width"><body style="font-family:sans-serif;padding:40px;text-align:center"><h2>You are offline</h2><p>Connect to the internet and try again.</p></body>', { headers: { 'content-type': 'text/html' } })));
});
