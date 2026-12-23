const CACHE_NAME = 'clean-matgo-v1';

const CARD_IDS = [
  ...Array.from({ length: 12 }, (_, m) =>
    [1, 2, 3, 4].map((i) => `${m + 1}-${i}`)
  ).flat(),
  'bonus-1',
  'bonus-2',
  'back',
];

const RELATIVE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.svg',
  './icons/icon-512.svg',
  ...CARD_IDS.map((id) => `./assets/cards/${id}.svg`),
];

const PRECACHE_URLS = RELATIVE_ASSETS.map(
  (rel) => new URL(rel, self.registration.scope).href
);

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) {
        fetch(request)
          .then((response) => {
            if (response && response.status === 200) {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
          })
          .catch(() => {});
        return cached;
      }

      return fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => {
          if (request.mode === 'navigate') {
            return caches.match(new URL('./index.html', self.registration.scope).href);
          }
          return new Response('', { status: 503, statusText: 'Offline' });
        });
    })
  );
});
