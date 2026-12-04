// Minimal offline cache for the installable employee app.
const CACHE = 'budgetree-hr-v1';
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['/app', '/icon-192.png', '/icon-512.png']).catch(() => {}))); });
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).pathname.startsWith('/api')) return;
  e.respondWith(fetch(r).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(r, copy)).catch(() => {}); return res; }).catch(() => caches.match(r).then((m) => m || caches.match('/app'))));
});
