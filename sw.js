importScripts('cards/art.js?v=15');
const CACHE = 'camino-arcana-saves-16';
const ASSETS = [
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon.svg',
  './cards/art.js?v=15',
  './camino.css?v=16',
  './camino.js?v=16',
  './progress.js?v=16',
  './games/core.js?v=16',
  './meanings.js',
  './games.html',
  './jewels.png',
  './landscape.png',
  './amethyst.png',
  './el-camino.webp',
  './realms.webp',
  './games/style.css?v=2',
  './games/fonts/cormorant-garamond.woff2',
  './games/fonts/dm-sans.woff2',
  ...['deck', 'tarot', 'treasures', 'crystal', 'path', 'stages', 'puzzle', 'quests', 'encounters'].map(
    (name) => './games/' + name + '.js?v=2',
  ),
  ...Array.from({ length: 22 }, (_, i) => './' + art(i)),
];
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(ASSETS.map((path) => new Request(path, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k.startsWith('camino-arcana-') && k !== CACHE).map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      if (req.mode === 'navigate') {
        try {
          const page = await fetch(req, { cache: 'no-store' });
          if (page.ok) return page;
        } catch {}
        return (
          (await cache.match(
            new URL(req.url).pathname.endsWith('/games.html') ? './games.html' : './index.html',
          )) || Response.error()
        );
      }
      const hit = await cache.match(req);
      if (hit) return hit;
      const response = await fetch(req);
      if (response.status === 200) {
        try {
          await cache.put(req, response.clone());
        } catch {}
      }
      return response;
    })(),
  );
});
