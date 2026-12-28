/* Files under /assets/ have a hash in their name and never change: cache first.
   Pages: network first, so a new release shows up; the last copy when offline. */
const CACHE = 'bingoring-v1';
const ANY = { ignoreVary: true }; // our files are the same for everyone, whatever the host's Vary header says

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.add('/')).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('message', (event) => {
  event.waitUntil(
    caches.open(CACHE).then(async (cache) => {
      const wanted = new Set(event.data.cache);
      await Promise.all([...wanted].map(async (url) => (await cache.match(url, ANY)) || cache.add(url)));
      // Drop scripts and styles of older releases. Fonts stay: a page only reports the pieces it used.
      for (const request of await cache.keys()) {
        if (/\/assets\/.*\.(js|css)$/.test(request.url) && !wanted.has(request.url)) await cache.delete(request);
      }
    }),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.open(CACHE).then(async (cache) => {
        const hit = await cache.match(request, ANY);
        if (hit) return hit;
        const response = await fetch(request);
        if (response.ok) event.waitUntil(cache.put(request, response.clone()));
        return response;
      }),
    );
  } else if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          if (response.ok) event.waitUntil(caches.open(CACHE).then((cache) => cache.put('/', copy)));
          return response;
        })
        .catch(() => caches.match('/', ANY)),
    );
  }
});
