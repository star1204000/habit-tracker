const CACHE = 'habit-tracker-v2';
const URLS = [
  '/',
  'index.html',
  'style.css',
  'app.js',
  'quotes.js',
  'manifest.json',
  'icons/icon-192.png',
  'icons/icon-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  // Stale-while-revalidate: return cached version immediately, then update cache
  e.respondWith(
    caches.open(CACHE).then(cache => {
      return cache.match(e.request).then(cached => {
        const fetchPromise = fetch(e.request).then(response => {
          // Only cache valid responses
          if (response && response.ok) {
            cache.put(e.request, response.clone());
          }
          return response;
        }).catch(() => cached);
        // Return cached immediately if available, otherwise wait for network
        return cached || fetchPromise;
      });
    })
  );
});
