const CACHE = 'camino-arcana-realms-13';
const ASSETS = [
  './index.html',
  './camino.css?v=9',
  './camino.js?v=11',
  './meanings.js',
  './games.html',
  './jewels.png',
  './landscape.png',
  './amethyst.png',
  './el-camino.webp',
  './realms.webp',
  './games/style.css?v=1',
  './games/fonts/cormorant-garamond.woff2',
  './games/fonts/dm-sans.woff2',
  ...['deck', 'core', 'tarot', 'treasures', 'crystal', 'path', 'stages'].map(
    (name) => './games/' + name + '.js?v=1',
  ),
  ...Array.from(
    { length: 22 },
    (_, i) => './cards/' + ({ 2: 'high-priestess', 17: 'star', 19: 'sun' }[i] ?? i) + '.webp',
  ),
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
