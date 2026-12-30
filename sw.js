// Le document contient aussi le moteur, la police et les illustrations.
// Incrémenter la version à chaque modification des ressources précachées.
const prefix = 'crypte:' + self.registration.scope + ':';
const version = prefix + '11';
const url = path => new URL(path, self.registration.scope).href;
const page = url('index.html');
const files = [
  page, url('manifest.webmanifest'), url('icons/apple-touch-icon.png'),
  url('icons/192.png'), url('icons/512.png'), url('icons/maskable.png')
];
const precache = cache => cache.addAll(files.map(file => new Request(file, {cache: 'reload'})));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(version);
    await precache(cache);
    await self.skipWaiting();
  })());
});

// Une éviction partielle du cache ne doit pas laisser un faux voyant vert.
self.addEventListener('message', event => {
  if (event.data !== 'offline-check' || !event.ports[0]) return;
  event.waitUntil((async () => {
    try {
      const cache = await caches.open(version);
      const available = new Set((await cache.keys()).map(request => request.url));
      if (files.some(file => !available.has(file))) await precache(cache);
      event.ports[0].postMessage(true);
    } catch {
      event.ports[0].postMessage(false);
    }
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith(prefix) && k !== version).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const target = new URL(event.request.url);
  target.search = '';
  const key = target.href === self.registration.scope ? page : target.href;
  if (!files.includes(key)) return;
  event.respondWith((async () => {
    const cache = await caches.open(version);
    return await cache.match(key) || fetch(event.request);
  })());
});
