// Offline use: keeps a copy of the app's files (pages, styles, scripts, icons) in the browser,
// so the app opens and works without a network. Client data is not concerned: it already lives,
// encrypted, in the browser; the online copy (/api/…) is never cached here.
//
// Strategy: network first (always the latest version when online), the saved copy when offline.
// Only complete answers (200) are saved, so the access-code page is never kept.

const CACHE = 'reflexo-v1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) if (name !== CACHE) await caches.delete(name);
    await self.clients.claim();
  })());
});

// The page sends the list of files it already loaded (before this worker was in charge), so they are
// copied too: the app is complete offline from the first visit.
self.addEventListener('message', event => {
  const urls = (event.data?.files || []).filter(u => {
    try { const url = new URL(u, self.location); return url.origin === self.location.origin && !url.pathname.startsWith('/api/') && !url.pathname.startsWith('/__'); }
    catch (e) { return false; }
  });
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(['/', ...urls].map(async u => {
      try {
        const response = await fetch(u, { cache: 'no-cache' });
        if (response.status === 200 && response.type === 'basic') await cache.put(u, response);
      } catch (e) { /* offline right now: copied on a later visit */ }
    }));
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/') || url.pathname.startsWith('/__')) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request);
      if (response.status === 200 && response.type === 'basic') {
        // Pages are kept under one key, so any address of the app opens offline.
        await cache.put(request.mode === 'navigate' ? '/' : request, response.clone());
      }
      return response;
    } catch (e) {
      const saved = await cache.match(request.mode === 'navigate' ? '/' : request, { ignoreSearch: true });
      if (saved) return saved;
      throw e;
    }
  })());
});
