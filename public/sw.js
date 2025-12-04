// ⚡ ULTRA-FAST SERVICE WORKER - Lightning Speed Optimization ⚡
const CACHE_NAME = 'ultra-fast-v4';
const STATIC_CACHE = 'static-v4';
const DYNAMIC_CACHE = 'dynamic-v4';

// Critical resources to cache immediately
const CRITICAL_RESOURCES = [
  '/',
  '/login',
  '/dashboard',
  '/api/dashboard/data',
  '/api/dashboard/stats',
  '/api/assessment/summary',
  '/api/attendance/overview',
  '/_next/static/css/app/layout.css',
];

// Install event - cache critical resources
self.addEventListener('install', (event) => {
  event.waitUntil(
    Promise.all([
      caches.open(STATIC_CACHE).then(cache => 
        cache.addAll(CRITICAL_RESOURCES)
      ),
      self.skipWaiting()
    ])
  );
});

// Activate event - clean old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    Promise.all([
      caches.keys().then(cacheNames =>
        Promise.all(
          cacheNames
            .filter(name => name !== STATIC_CACHE && name !== DYNAMIC_CACHE)
            .map(name => caches.delete(name))
        )
      ),
      self.clients.claim()
    ])
  );
});

// Fetch event - ultra-fast caching strategy
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // API requests - network first with fast fallback
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      Promise.race([
        // Race between network and 1 second timeout
        fetch(request).then(response => {
          if (response.ok) {
            const responseClone = response.clone();
            caches.open(DYNAMIC_CACHE).then(cache => 
              cache.put(request, responseClone)
            );
          }
          return response;
        }),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Network timeout')), 1000)
        )
      ]).catch(() =>
        // Fallback to cache
        caches.match(request).then(cached => 
          cached || new Response(JSON.stringify({ 
            success: false, 
            error: 'Network unavailable' 
          }), {
            headers: { 'Content-Type': 'application/json' }
          })
        )
      )
    );
    return;
  }

  // Static assets - cache first
  if (url.pathname.startsWith('/_next/static/') || 
      url.pathname.startsWith('/images/')) {
    event.respondWith(
      caches.match(request).then(cached => {
        if (cached) return cached;
        
        return fetch(request).then(response => {
          if (response.ok) {
            const responseClone = response.clone();
            caches.open(STATIC_CACHE).then(cache => 
              cache.put(request, responseClone)
            );
          }
          return response;
        });
      })
    );
    return;
  }

  // HTML pages - network first with cache fallback
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (response.ok) {
            const responseClone = response.clone();
            caches.open(DYNAMIC_CACHE).then(cache => 
              cache.put(request, responseClone)
            );
          }
          return response;
        })
        .catch(() => 
          caches.match(request).then(cached => 
            cached || caches.match('/')
          )
        )
    );
  }
});