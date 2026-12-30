const CACHE = 'sky-bounce-offline-v4
 ';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('sky-bounce-offline-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', event => {
 if(event.request.method !== 'GET') return;
 const u = new URL(event.request.url);
 if(u.origin !== self.location.origin || !u.pathname.startsWith(new URL(self.registration.scope).pathname)) return;
 event.respondWith(caches.match(event.request).then(r => r || fetch(event.request).then(response => {
  if(response.ok) {const copy=response.clone(); caches.open(CACHE).then(c=>c.put(event.request,copy));}
  return response;
 }).catch(() => event.request.mode === 'navigate' ? caches.match('./index.html') : Response.error())));
});
