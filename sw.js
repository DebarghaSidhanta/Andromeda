const STATIC_CACHE = 'andromeda-static-v7';
const API_CACHE = 'andromeda-open-meteo-v1';

const STATIC_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/styles.css',
  './js/astronomy.js',
  './js/cities.js',
  './js/catalog.js',
  './js/weather.js',
  './js/altitudeChart.js',
  './js/skymap.js',
  './js/app.js',
  './js/sw-register.js',
  './assets/andromeda-logo.jpg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then(async cache => {
        const results = await Promise.allSettled(
          STATIC_ASSETS.map(async assetUrl => {
            const response = await fetch(new Request(assetUrl, { cache: 'reload' }));
            if (!response.ok) {
              throw new Error(`HTTP ${response.status} ${response.statusText}`);
            }
            await cache.put(assetUrl, response);
            return assetUrl;
          })
        );
        results.forEach((res, idx) => {
          if (res.status === 'rejected') {
            console.warn(`[SW] Failed to precache ${STATIC_ASSETS[idx]}:`, res.reason);
          }
        });
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys =>
        Promise.all(
          keys
            .filter(key => key !== STATIC_CACHE && key !== API_CACHE)
            .map(key => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

function isOpenMeteoRequest(url) {
  return url.hostname === 'open-meteo.com' || url.hostname.endsWith('.open-meteo.com');
}

async function networkFirstWithCacheFallback(request) {
  const cache = await caches.open(API_CACHE);
  const cacheKey = request.url;
  try {
    const networkResponse = await fetch(request);
    if (networkResponse && networkResponse.ok) {
      await cache.put(cacheKey, networkResponse.clone());
      return networkResponse;
    }
    const cachedOnBadStatus = await cache.match(cacheKey);
    return cachedOnBadStatus || networkResponse;
  } catch (_) {
    const cachedResponse = await cache.match(cacheKey);
    if (cachedResponse) {
      return cachedResponse;
    }
    return new Response(
      JSON.stringify({
        error: true,
        reason: 'Offline and no cached Open-Meteo response available'
      }),
      {
        status: 503,
        statusText: 'Service Unavailable',
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}

async function networkFirstPage(request) {
  const cache = await caches.open(STATIC_CACHE);
  try {
    const networkResponse = await fetch(new Request(request.url, { cache: 'no-cache' }));
    if (networkResponse && networkResponse.ok && networkResponse.type === 'basic') {
      await cache.put('./index.html', networkResponse.clone());
      return networkResponse;
    }
  } catch (_) {}
  const cachedPage = (await cache.match(request)) || (await cache.match('./index.html'));
  return cachedPage || new Response('Offline', {
    status: 503,
    statusText: 'Service Unavailable'
  });
}

async function cacheFirstStatic(request) {
  const cachedResponse = await caches.match(request);
  if (cachedResponse) {
    return cachedResponse;
  }

  try {
    const networkResponse = await fetch(request);
    if (networkResponse && networkResponse.ok && networkResponse.type === 'basic') {
      const cache = await caches.open(STATIC_CACHE);
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch (_) {
    if (request.mode === 'navigate') {
      const indexFallback = await caches.match('./index.html');
      if (indexFallback) {
        return indexFallback;
      }
    }
    return new Response('Offline', {
      status: 503,
      statusText: 'Service Unavailable'
    });
  }
}

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);

  if (isOpenMeteoRequest(url)) {
    event.respondWith(networkFirstWithCacheFallback(event.request));
    return;
  }

  if (url.origin === self.location.origin) {
    if (event.request.mode === 'navigate') {
      event.respondWith(networkFirstPage(event.request));
      return;
    }
    event.respondWith(cacheFirstStatic(event.request));
  }
});
