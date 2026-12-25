const SHELL_CACHE = 'cat-weather-shell-v1';
const RUNTIME_3D_CACHE = 'cat-weather-3d-v1';
const SHELL_ASSETS = [
  '/',
  '/index.html',
  '/manifest.webmanifest?v=2',
  '/icons/icon-192.png?v=2',
  '/icons/icon-512.png?v=2',
  '/icons/apple-touch-icon.png?v=2',
  /* __VITE_PRECACHE_ASSETS__ */
];
const OPTIONAL_3D_ASSETS = [
  /* __VITE_OPTIONAL_3D_ASSETS__ */
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) =>
        Promise.all(
          SHELL_ASSETS.map(async (assetUrl) => {
            // Bypass long-lived HTTP cache for unhashed mutable assets (e.g. /data/cn-regions.json, /index.html).
            const req = assetUrl.startsWith('/assets/')
              ? assetUrl
              : new Request(assetUrl, { cache: 'reload' });
            const res = await fetch(req);
            if (!res.ok) throw new Error(`Precache failed: ${assetUrl} (${res.status})`);
            await cache.put(assetUrl, res);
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
      .then(async (keys) => {
        await Promise.all(
          keys
            .filter((key) => key.startsWith('cat-weather-shell-') && key !== SHELL_CACHE)
            .map((key) => caches.delete(key)),
        );
        // Prune obsolete hashed 3D chunks from prior deployments while keeping active optional assets.
        if (OPTIONAL_3D_ASSETS.length > 0 && keys.includes(RUNTIME_3D_CACHE)) {
          const runtimeCache = await caches.open(RUNTIME_3D_CACHE);
          const entries = await runtimeCache.keys();
          await Promise.all(
            entries
              .filter((req) => !OPTIONAL_3D_ASSETS.includes(new URL(req.url).pathname))
              .map((req) => runtimeCache.delete(req)),
          );
        }
      })
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Never intercept cross-origin API calls or same-origin /api/ functions;
  // weather & air-quality caching is handled explicitly in application storage with TTL rules.
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) {
    return;
  }

  // Instant atomic shell launch from SHELL_CACHE (falls back to network on first uncached visit);
  // new deploys roll out atomically via the next SW install + activate lifecycle.
  if (request.mode === 'navigate') {
    event.respondWith(
      caches.match('/index.html', { cacheName: SHELL_CACHE }).then((hit) => hit || fetch(request)),
    );
    return;
  }

  if (/^\/assets\/(three|pet3d)-[\w-]+\.(js|css)$/.test(url.pathname)) {
    event.respondWith(loadOptionalAsset(request));
  } else if (SHELL_ASSETS.includes(url.pathname + url.search)) {
    event.respondWith(caches.match(request, { cacheName: SHELL_CACHE }).then((hit) => hit || fetch(request)));
  }
});

async function loadOptionalAsset(request) {
  const cache = await caches.open(RUNTIME_3D_CACHE).catch(() => null);
  const hit = await cache?.match(request).catch(() => null);
  if (hit) return hit;
  const response = await fetch(request);
  // A static host may return the SPA HTML for a missing chunk.
  if (cache && response.ok && !response.headers.get('content-type')?.includes('text/html')) {
    await cache.put(request, response.clone()).catch(() => {});
  }
  return response;
}
