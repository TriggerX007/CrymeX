const CACHE_NAME = 'crimeaware-pwa-v1';
const urlsToCache = [
  '/',
  '/manifest.json',
  '/static/css/dark-theme.css',
  '/static/css/login.css',
  '/static/css/public_login.css',
  '/static/css/government_login.css',
  '/static/js/login.js',
  '/static/js/public_login.js',
  '/static/js/government_login.js',
];

// Install Event - Create cache
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        return cache.addAll(urlsToCache);
      })
  );
  self.skipWaiting();
});

// Activate Event - Clear old caches
self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch Event - Serve cached content, otherwise fetch from network
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Cache hit - return response
        if (response) {
          return response;
        }

        return fetch(event.request).then(
          function(response) {
            // Check if we received a valid response
            if(!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }

            // Clone the response if we were to cache dynamic content (not caching API requests currently)
            return response;
          }
        ).catch(function(error) {
            console.log('Network request failed, returning offline page (if any exist).', error);
        });
      })
  );
});
