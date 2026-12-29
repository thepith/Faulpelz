// Offline-Betrieb: erst Netz, sonst Zwischenspeicher
const NAME = 'faulpelz-1';
const DATEIEN = ['./', 'index.html', 'style.css?v=1', 'app.js?v=1', 'logik.js?v=1', 'faultier.js?v=1', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(DATEIEN)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(n => n.startsWith('faulpelz-') && n !== NAME).map(n => caches.delete(n))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(NAME).then(c => c.put(e.request, k))); }
    return r;
  }).catch(() => caches.open(NAME).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || Response.error())));
});
