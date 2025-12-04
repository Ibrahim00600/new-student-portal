/**
 * Custom Service Worker for Cosmopolitan Student Portal
 * Implements comprehensive caching strategies and offline support
 */

// Cache version names
const CACHE_VERSION = 'v1';
const STATIC_CACHE = `static-assets-${CACHE_VERSION}`;
const API_CACHE = `api-cache-${CACHE_VERSION}`;
const IMAGES_CACHE = `images-cache-${CACHE_VERSION}`;

// Cache time limits
const API_CACHE_TIME = 240000; // 4 minutes in milliseconds

// Critical assets to pre-cache during installation
const CRITICAL_ASSETS = [
  '/',
  '/offline',
  '/dashboard',
  '/logo.png',
  '/logo192.png',
  '/logo512.png',
  '/manifest.json'
];

// All cache names for cleanup
const CACHE_NAMES = [STATIC_CACHE, API_CACHE, IMAGES_CACHE];

/**
 * Service Worker Installation Event
 * Pre-caches critical assets for offline functionality
 */
self.addEventListener('install', (event) => {
  console.log('[Service Worker] Installing...');

  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then((cache) => {
        console.log('[Service Worker] Pre-caching critical assets');
        return cache.addAll(CRITICAL_ASSETS);
      })
      .then(() => {
        console.log('[Service Worker] Installation complete');
        return self.skipWaiting();
      })
      .catch((error) => {
        console.error('[Service Worker] Installation failed:', error);
      })
  );
});

/**
 * Service Worker Activation Event
 * Cleans up old caches and takes control of clients
 */
self.addEventListener('activate', (event) => {
  console.log('[Service Worker] Activating...');

  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (!CACHE_NAMES.includes(cacheName)) {
              console.log('[Service Worker] Deleting old cache:', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => {
        console.log('[Service Worker] Activation complete');
        return self.clients.claim();
      })
      .catch((error) => {
        console.error('[Service Worker] Activation failed:', error);
      })
  );
});

/**
 * Service Worker Fetch Event
 * Implements different caching strategies based on request type
 */
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip chrome extensions and non-http(s) requests
  if (!url.protocol.startsWith('http')) {
    return;
  }

  // Strategy 1: Cache-First for Static Assets
  if (isStaticAsset(url)) {
    event.respondWith(cacheFirst(request, STATIC_CACHE));
    return;
  }

  // Strategy 2: Network-First with Fallback for API Calls
  if (isApiRequest(url)) {
    event.respondWith(networkFirstWithFallback(request, API_CACHE));
    return;
  }

  // Strategy 3: Stale-While-Revalidate for Images
  if (isImageRequest(url)) {
    event.respondWith(staleWhileRevalidate(request, IMAGES_CACHE));
    return;
  }

  // Default: Network-First for everything else
  event.respondWith(networkFirstWithFallback(request, STATIC_CACHE));
});

/**
 * Background Sync Event
 * Handles failed API requests when connection is restored
 */
self.addEventListener('sync', (event) => {
  console.log('[Service Worker] Background sync triggered:', event.tag);

  if (event.tag === 'sync-api-requests') {
    event.waitUntil(
      syncFailedRequests()
        .then(() => {
          console.log('[Service Worker] Background sync complete');
        })
        .catch((error) => {
          console.error('[Service Worker] Background sync failed:', error);
        })
    );
  }
});

/**
 * Push Notification Event
 * Handles incoming push notifications
 */
self.addEventListener('push', (event) => {
  console.log('[Service Worker] Push notification received');

  let notificationData = {
    title: 'Cosmopolitan Student Portal',
    body: 'You have a new notification',
    icon: '/logo192.png',
    badge: '/logo.png',
    tag: 'notification'
  };

  if (event.data) {
    try {
      notificationData = {
        ...notificationData,
        ...event.data.json()
      };
    } catch (error) {
      console.error('[Service Worker] Error parsing push data:', error);
      notificationData.body = event.data.text();
    }
  }

  event.waitUntil(
    self.registration.showNotification(notificationData.title, {
      body: notificationData.body,
      icon: notificationData.icon,
      badge: notificationData.badge,
      tag: notificationData.tag,
      requireInteraction: false,
      vibrate: [200, 100, 200]
    })
  );
});

/**
 * Notification Click Event
 * Handles notification click actions
 */
self.addEventListener('notificationclick', (event) => {
  console.log('[Service Worker] Notification clicked:', event.notification.tag);

  event.notification.close();

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        // Focus existing window if available
        for (const client of clientList) {
          if (client.url === '/' && 'focus' in client) {
            return client.focus();
          }
        }
        // Open new window if none exists
        if (self.clients.openWindow) {
          return self.clients.openWindow('/dashboard');
        }
      })
  );
});

/**
 * Message Event
 * Handles messages from the client
 */
self.addEventListener('message', (event) => {
  console.log('[Service Worker] Message received:', event.data);

  if (event.data && event.data.type === 'SKIP_WAITING') {
    console.log('[Service Worker] Skipping waiting...');
    self.skipWaiting();
  }

  if (event.data && event.data.type === 'CLEAR_CACHE') {
    event.waitUntil(
      Promise.all(
        CACHE_NAMES.map((cacheName) => caches.delete(cacheName))
      ).then(() => {
        console.log('[Service Worker] All caches cleared');
        event.ports[0].postMessage({ success: true });
      })
    );
  }
});

// ==================== CACHING STRATEGIES ====================

/**
 * Cache-First Strategy
 * Returns cached response if available, otherwise fetches from network
 * Best for: Static assets that rarely change
 */
async function cacheFirst(request, cacheName) {
  try {
    const cachedResponse = await caches.match(request);

    if (cachedResponse) {
      console.log('[Cache-First] Serving from cache:', request.url);
      return cachedResponse;
    }

    console.log('[Cache-First] Fetching from network:', request.url);
    const networkResponse = await fetch(request);

    if (networkResponse && networkResponse.status === 200) {
      const cache = await caches.open(cacheName);
      cache.put(request, networkResponse.clone());
    }

    return networkResponse;
  } catch (error) {
    console.error('[Cache-First] Error:', error);
    return await caches.match(request) || await caches.match('/offline');
  }
}

/**
 * Network-First with Fallback Strategy
 * Tries network first, falls back to cache if network fails
 * Best for: API calls and dynamic content
 */
async function networkFirstWithFallback(request, cacheName) {
  try {
    console.log('[Network-First] Fetching from network:', request.url);
    const networkResponse = await fetch(request);

    if (networkResponse && networkResponse.status === 200) {
      const cache = await caches.open(cacheName);
      cache.put(request, networkResponse.clone());

      // Store timestamp for API cache
      if (cacheName === API_CACHE) {
        const clonedResponse = networkResponse.clone();
        const responseWithTimestamp = new Response(clonedResponse.body, {
          status: clonedResponse.status,
          statusText: clonedResponse.statusText,
          headers: {
            ...Object.fromEntries(clonedResponse.headers.entries()),
            'sw-cache-timestamp': Date.now().toString()
          }
        });
        cache.put(request, responseWithTimestamp);
      }
    }

    return networkResponse;
  } catch (error) {
    console.warn('[Network-First] Network failed, trying cache:', error.message);

    const cachedResponse = await caches.match(request);

    if (cachedResponse) {
      // Check if API cache is stale
      if (cacheName === API_CACHE) {
        const cacheTimestamp = cachedResponse.headers.get('sw-cache-timestamp');
        if (cacheTimestamp) {
          const age = Date.now() - parseInt(cacheTimestamp);
          if (age > API_CACHE_TIME) {
            console.log('[Network-First] Cached API response is stale');
          }
        }
      }
      console.log('[Network-First] Serving from cache:', request.url);
      return cachedResponse;
    }

    // Return offline page for navigation requests
    if (request.mode === 'navigate') {
      return await caches.match('/offline');
    }

    throw error;
  }
}

/**
 * Stale-While-Revalidate Strategy
 * Returns cached response immediately while updating cache in background
 * Best for: Images and resources where freshness is less critical
 */
async function staleWhileRevalidate(request, cacheName) {
  const cachedResponse = await caches.match(request);

  const fetchPromise = fetch(request)
    .then((networkResponse) => {
      if (networkResponse && networkResponse.status === 200) {
        const cache = caches.open(cacheName);
        cache.then((c) => c.put(request, networkResponse.clone()));
      }
      return networkResponse;
    })
    .catch((error) => {
      console.warn('[Stale-While-Revalidate] Network error:', error.message);
    });

  if (cachedResponse) {
    console.log('[Stale-While-Revalidate] Serving from cache:', request.url);
    return cachedResponse;
  }

  return fetchPromise;
}

// ==================== HELPER FUNCTIONS ====================

/**
 * Check if request is for a static asset
 */
function isStaticAsset(url) {
  const pathname = url.pathname;
  return (
    pathname.startsWith('/_next/static/') ||
    pathname.startsWith('/fonts/') ||
    pathname.endsWith('.css') ||
    pathname.endsWith('.js') ||
    pathname.endsWith('.woff') ||
    pathname.endsWith('.woff2') ||
    pathname.endsWith('.ttf') ||
    pathname.endsWith('.otf')
  );
}

/**
 * Check if request is for an API endpoint
 */
function isApiRequest(url) {
  return url.pathname.startsWith('/api/');
}

/**
 * Check if request is for an image
 */
function isImageRequest(url) {
  const pathname = url.pathname;
  return (
    pathname.endsWith('.jpg') ||
    pathname.endsWith('.jpeg') ||
    pathname.endsWith('.png') ||
    pathname.endsWith('.gif') ||
    pathname.endsWith('.webp') ||
    pathname.endsWith('.svg') ||
    pathname.endsWith('.avif') ||
    pathname.startsWith('/images/')
  );
}

/**
 * Sync failed API requests (placeholder for background sync)
 */
async function syncFailedRequests() {
  // This would typically:
  // 1. Retrieve failed requests from IndexedDB
  // 2. Retry each request
  // 3. Clear successful requests from storage
  // For now, just log
  console.log('[Service Worker] Syncing failed requests...');
  return Promise.resolve();
}

console.log('[Service Worker] Loaded successfully');
