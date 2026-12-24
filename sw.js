importScripts('cards/art.js?v=15');
const CACHE = 'camino-arcana-guidance-22a';
const ASSETS = [
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon.svg',
  './cards/art.js?v=15',
  './camino.css?v=22',
  './camino.js?v=22',
  './guidance.js?v=22',
  './guidance.css?v=22',
  './daily.js?v=20',
  './daily.css?v=21',
  './pisces.js?v=20',
  './zodiac.js?v=21',
  './progress.js?v=20',
  './games/core.js?v=18',
  './games/stages.js?v=21',
  './games/crystal.js?v=19',
  './games/quests.js?v=19',
  './games/waves.js?v=19',
  './games/lantern.svg',
  './meanings.js',
  './games.html',
  './media/card-back.webp',
  ...['mist', 'gold', 'fire', 'water', 'dark'].map((name) => './media/' + name + '.webp'),
  ...Array.from({ length: 30 }, (_, i) => './media/crystal-' + i + '.webp'),
  './media/jewels.webp',
  './media/landscape.webp',
  './media/amethyst.webp',
  './el-camino.webp',
  './realms.webp',
  './games/style.css?v=21',
  './games/fonts/cormorant-garamond.woff2',
  './games/fonts/dm-sans.woff2',
  ...['deck', 'tarot', 'treasures', 'path', 'puzzle', 'encounters'].map(
    (name) => './games/' + name + '.js?v=2',
  ),
  ...Array.from({ length: 22 }, (_, i) => './' + art(i)),
];
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) =>
        // The opening page may have just loaded these versioned resources.
        // Reuse those responses and refresh the unversioned entry points.
        cache.addAll(
          ASSETS.map((path) => {
            const reusable = path.includes('?v=') || path.startsWith('./media/');
            return new Request(path, { cache: reusable ? 'default' : 'reload' });
          }),
        ),
      )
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
