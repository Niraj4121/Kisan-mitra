/**
 * KisanMitra Service Worker
 * - Precaches the full site shell for offline-first loading.
 * - Caches live API responses (Open-Meteo + India Post) with network-first fallback.
 * - Stores the latest structured 7-day advisory snapshot in Cache Storage.
 */

const SHELL_CACHE = 'kisanmitra-shell-v7';
const ADVISORY_CACHE = 'kisanmitra-advisory-v1';
const ADVISORY_SNAPSHOT_URL = './__cached_advisory__.json';

const SHELL_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.json',
  './assets/bg.jpg',
  './assets/farm.png',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/icon-maskable.png'
];

const API_HOSTS = new Set([
  'api.open-meteo.com',
  'geocoding-api.open-meteo.com',
  'api.postalpincode.in'
]);

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  const validCaches = new Set([SHELL_CACHE, ADVISORY_CACHE]);
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => !validCaches.has(key))
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'CACHE_ADVISORY' && event.data.payload) {
    const jsonBody = JSON.stringify(event.data.payload);
    const response = new Response(jsonBody, {
      headers: {
        'Content-Type': 'application/json',
        'X-KisanMitra-Cached': 'true'
      }
    });
    event.waitUntil(
      caches
        .open(ADVISORY_CACHE)
        .then((cache) => cache.put(ADVISORY_SNAPSHOT_URL, response))
    );
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Serve the structured 7-day advisory snapshot from Cache Storage when requested
  if (url.pathname.endsWith('/__cached_advisory__.json')) {
    event.respondWith(
      caches.open(ADVISORY_CACHE).then(async (cache) => {
        const match = await cache.match(ADVISORY_SNAPSHOT_URL);
        if (match) return match;
        return new Response('null', {
          status: 404,
          headers: { 'Content-Type': 'application/json' }
        });
      })
    );
    return;
  }

  // Network-first with cache fallback for live weather, geocoding, and pin-code APIs
  if (API_HOSTS.has(url.hostname)) {
    event.respondWith(
      caches.open(ADVISORY_CACHE).then(async (cache) => {
        try {
          const networkResponse = await fetch(request);
          if (networkResponse && networkResponse.ok) {
            cache.put(request, networkResponse.clone());
          }
          return networkResponse;
        } catch (_err) {
          const cached = await cache.match(request);
          if (cached) return cached;
          return new Response(
            JSON.stringify({ error: 'Offline and no cached API response available' }),
            {
              status: 503,
              headers: { 'Content-Type': 'application/json' }
            }
          );
        }
      })
    );
    return;
  }

  // Navigation requests: serve cached shell when offline
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          const copy = res.clone();
          caches.open(SHELL_CACHE).then((cache) => cache.put('./index.html', copy));
          return res;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Same-origin static assets & Google Fonts: cache-first with background refresh
  if (
    url.origin === self.location.origin ||
    url.hostname === 'fonts.googleapis.com' ||
    url.hostname === 'fonts.gstatic.com'
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const networkFetch = fetch(request)
          .then((response) => {
            if (response && response.ok) {
              const targetCache = SHELL_CACHE;
              const clone = response.clone();
              caches.open(targetCache).then((cache) => cache.put(request, clone));
            }
            return response;
          })
          .catch(() => cached);

        return cached || networkFetch;
      })
    );
  }
});
