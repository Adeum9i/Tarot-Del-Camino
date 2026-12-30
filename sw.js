importScripts('cards/art.js?v=17');
const CACHE = 'camino-arcana-journey-36';
const ASSETS = [
  './index.html',
  './cities.json?v=1',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon.svg',
  './cards/landscapes.webp',
  './cards/art.js?v=17',
  './camino.css?v=25',
  './music.js?v=2',
  './audio/match.mp3',
  './audio/puzzle.mp3',
  './audio/path.mp3',
  './audio/quiz.mp3',
  './audio/sequence.mp3',
  './audio/moonpath.mp3',
  './vendor/astronomy.browser.min.js',
  './sky.js?v=6',
  './minerals.js?v=2',
  './media/minerals-0.webp',
  './media/minerals-1.webp',
  './media/minerals-2.webp',
  ...[3,4,5,6,7].map(i=>'./media/minerals-'+i+'.webp'),
  './journey.js?v=4',
  './academy.js?v=3',
  './camino.js?v=33',
  './games/tarot.js?v=3',
  './guidance.js?v=23',
  './guidance.css?v=22',
  './daily.js?v=23',
  './daily.css?v=25',
  './pisces.js?v=20',
  './zodiac.js?v=21',
  './elements.js?v=25',
  './progress.js?v=28',
  './games/core.js?v=22',
  './games/stages.js?v=22',
  './games/crystal.js?v=21',
  './games/quests.js?v=20',
  './games/endless.js?v=2',
  './games/waves.js?v=19',
  './games/lantern.svg',
  './meanings.js?v=27',
  './games.html',
  './games/path.js?v=3',
  './media/card-back.webp',
  ...['mist', 'gold', 'fire', 'water', 'dark'].map((name) => './media/' + name + '.webp'),
  ...Array.from({ length: 30 }, (_, i) => './media/crystal-' + i + '.webp'),
  './media/jewels.webp',
  './media/landscape.webp',
  './media/amethyst.webp',
  './el-camino.webp',
  './realms.webp',
  './games/style.css?v=23',
  './games/fonts/cormorant-garamond.woff2',
  './games/fonts/dm-sans.woff2',
  './games/deck.js?v=4',
  ...['wands','cups','swords','pentacles'].map(suit => './cards/' + suit + '.webp'),
  './games/puzzle.js?v=3',
  ...['treasures', 'encounters'].map(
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
// Phones often request a few bytes at a time. Save the complete short clip
// once so later range requests still play without a connection.
async function recordedClip(cache, req) {
  let clip = await cache.match(req.url);
  if (!clip) {
    try {
      clip = await fetch(req.url);
    } catch {
      return new Response(null, { status: 503 });
    }
    if (clip.status !== 200) return clip;
    try {
      await cache.put(req.url, clip.clone());
    } catch {
      // A full cache must not prevent listening online.
    }
  }
  const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range') || '');
  if (!range) return clip;
  const data = await clip.blob();
  const start = Number(range[1]);
  const end = range[2] ? Math.min(Number(range[2]), data.size - 1) : data.size - 1;
  if (start > end) {
    return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + data.size } });
  }
  return new Response(data.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': 'audio/mpeg',
      'Accept-Ranges': 'bytes',
      'Content-Range': `bytes ${start}-${end}/${data.size}`,
      'Content-Length': String(end - start + 1),
    },
  });
}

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
      if (req.url.startsWith(self.registration.scope + 'audio/') && req.url.endsWith('.mp3')) {
        return recordedClip(cache, req);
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
