// AICTE IDEA Labs - Service Worker
// Version 1.0.3 - Root domain deployment cache refresh

const CACHE_NAME = 'aicte-labs-v4';
const RUNTIME_CACHE = 'aicte-runtime-v4';
const API_CACHE = 'aicte-api-v4';

// Assets to cache on install
const STATIC_ASSETS = [
    './',
    'index.html',
    'offline.html',
    'site.webmanifest'
];

// Install event - cache static assets individually to handle potential 403 errors on the server
self.addEventListener('install', (event) => {
    console.log('[Service Worker] Installing...');

    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('[Service Worker] Caching static assets individually');
                // Use Promise.allSettled to ensure failure of one asset (like manifest.json 403)
                // doesn't crash the whole service worker installation
                return Promise.allSettled(
                    STATIC_ASSETS.map(url => 
                        cache.add(url).catch(error => console.error(`Failed to cache ${url}:`, error))
                    )
                );
            })
            .then(() => self.skipWaiting())
    );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
    console.log('[Service Worker] Activating...');

    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames
                    .filter((cacheName) => {
                        return cacheName !== CACHE_NAME &&
                            cacheName !== RUNTIME_CACHE &&
                            cacheName !== API_CACHE;
                    })
                    .map((cacheName) => {
                        console.log('[Service Worker] Deleting old cache:', cacheName);
                        return caches.delete(cacheName);
                    })
            );
        }).then(() => self.clients.claim())
    );
});

// Fetch event - network first, then cache
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // Skip cross-origin requests
    if (url.origin !== location.origin) {
        return;
    }

    // Skip non-GET requests (like POST requests for database updates)
    if (request.method !== 'GET') {
        return;
    }

    // Skip service worker caching in development (Vite dev server ports)
    if (url.port === '5173' || url.port === '5174') {
        event.respondWith(
            fetch(request).catch(error => {
                console.error('[Service Worker] Dev fetch failed:', error);
                return new Response('Network error', { status: 480, statusText: 'Network Error' });
            })
        );
        return;
    }

    // API requests - Network first, cache fallback
    if (url.pathname.includes('/backend/api/')) {
        event.respondWith(networkFirstStrategy(request, API_CACHE));
        return;
    }

    // Static assets - Cache first, network fallback
    if (request.destination === 'style' ||
        request.destination === 'script' ||
        request.destination === 'image') {
        event.respondWith(cacheFirstStrategy(request, RUNTIME_CACHE));
        return;
    }

    // HTML pages - Network first, cache fallback
    if (request.destination === 'document') {
        event.respondWith(networkFirstStrategy(request, RUNTIME_CACHE));
        return;
    }

    // Default - network only
    event.respondWith(
        fetch(request).catch(error => {
            console.error('[Service Worker] Fetch failed:', error);
            return new Response('Network error', { status: 480, statusText: 'Network Error' });
        })
    );
});

// Cache First Strategy
async function cacheFirstStrategy(request, cacheName) {
    const cache = await caches.open(cacheName);
    const cached = await cache.match(request);

    if (cached) {
        console.log('[Service Worker] Serving from cache:', request.url);
        return cached;
    }

    try {
        const response = await fetch(request);
        if (response.ok && request.method === 'GET') {
            cache.put(request, response.clone());
        }
        return response;
    } catch (error) {
        console.error('[Service Worker] Fetch failed:', error);
        return new Response('Offline', { status: 503 });
    }
}

// Network First Strategy
async function networkFirstStrategy(request, cacheName) {
    const cache = await caches.open(cacheName);

    try {
        const response = await fetch(request);
        if (response.ok && request.method === 'GET') {
            cache.put(request, response.clone());
        }
        return response;
    } catch (error) {
        console.log('[Service Worker] Network failed, trying cache:', request.url);
        const cached = await cache.match(request);

        if (cached) {
            return cached;
        }

        // Return offline page for navigation requests
        if (request.destination === 'document') {
            return caches.match('offline.html');
        }

        return new Response('Offline', { status: 503 });
    }
}

// Background Sync for failed requests
self.addEventListener('sync', (event) => {
    if (event.tag === 'sync-data') {
        event.waitUntil(syncData());
    }
});

async function syncData() {
    console.log('[Service Worker] Syncing data...');
    // Implement your sync logic here
}

// Push Notifications (optional)
self.addEventListener('push', (event) => {
    const data = event.data ? event.data.json() : {};
    const title = data.title || 'AICTE IDEA Labs';
    const options = {
        body: data.body || 'You have a new notification',
        icon: 'icons/icon-192x192.png',
        badge: 'icons/icon-72x72.png',
        vibrate: [200, 100, 200],
        data: data.url || './',
        actions: [
            { action: 'open', title: 'Open' },
            { action: 'close', title: 'Close' }
        ]
    };

    event.waitUntil(
        self.registration.showNotification(title, options)
    );
});

// Notification click handler
self.addEventListener('notificationclick', (event) => {
    event.notification.close();

    if (event.action === 'open') {
        const urlToOpen = event.notification.data || './';
        event.waitUntil(
            clients.openWindow(urlToOpen)
        );
    }
});

console.log('[Service Worker] Loaded successfully');
