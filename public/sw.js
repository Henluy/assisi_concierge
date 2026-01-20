const CACHE_VERSION = 'v2';
const STATIC_CACHE = `assisi-static-${CACHE_VERSION}`;
const DYNAMIC_CACHE = `assisi-dynamic-${CACHE_VERSION}`;
const MAP_CACHE = `assisi-maps-${CACHE_VERSION}`;

// Core app shell - always cache first
const STATIC_ASSETS = [
    '/',
    '/offline',
    '/manifest.json',
    '/brand_logo.png',
    '/favicon.ico'
];

// Map tiles domain for special caching
const MAP_TILE_DOMAINS = [
    'tile.openstreetmap.org',
    'tiles.stadiamaps.com',
    'api.mapbox.com'
];

// API routes to cache with network-first strategy
const CACHEABLE_API_ROUTES = [
    '/api/places',
    '/api/knowledge'
];

// Install: Pre-cache static assets
self.addEventListener('install', (event) => {
    console.log('[SW] Installing Service Worker v2...');
    event.waitUntil(
        caches.open(STATIC_CACHE)
            .then((cache) => {
                console.log('[SW] Pre-caching static assets');
                return cache.addAll(STATIC_ASSETS);
            })
            .then(() => self.skipWaiting())
    );
});

// Activate: Clean up old caches
self.addEventListener('activate', (event) => {
    console.log('[SW] Activating Service Worker...');
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== STATIC_CACHE &&
                        cacheName !== DYNAMIC_CACHE &&
                        cacheName !== MAP_CACHE) {
                        console.log('[SW] Deleting old cache:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});

// Fetch: Smart caching strategies
self.addEventListener('fetch', (event) => {
    const url = new URL(event.request.url);

    // Strategy 1: Map tiles - Cache First (long TTL)
    if (MAP_TILE_DOMAINS.some(domain => url.hostname.includes(domain))) {
        event.respondWith(cacheFirstWithExpiry(event.request, MAP_CACHE, 7 * 24 * 60 * 60 * 1000)); // 7 days
        return;
    }

    // Strategy 2: API routes - Network First with cache fallback
    if (CACHEABLE_API_ROUTES.some(route => url.pathname.startsWith(route))) {
        event.respondWith(networkFirstWithCache(event.request, DYNAMIC_CACHE));
        return;
    }

    // Strategy 3: Static assets - Cache First
    if (STATIC_ASSETS.includes(url.pathname) ||
        url.pathname.endsWith('.js') ||
        url.pathname.endsWith('.css') ||
        url.pathname.endsWith('.png') ||
        url.pathname.endsWith('.jpg') ||
        url.pathname.endsWith('.svg')) {
        event.respondWith(cacheFirst(event.request, STATIC_CACHE));
        return;
    }

    // Strategy 4: Navigation - Network First with offline fallback
    if (event.request.mode === 'navigate') {
        event.respondWith(
            fetch(event.request)
                .catch(() => caches.match('/offline'))
        );
        return;
    }

    // Default: Network only
    event.respondWith(fetch(event.request));
});

// === CACHING STRATEGIES ===

// Cache First: Check cache, fallback to network
async function cacheFirst(request, cacheName) {
    const cached = await caches.match(request);
    if (cached) return cached;

    try {
        const response = await fetch(request);
        if (response.ok) {
            const cache = await caches.open(cacheName);
            cache.put(request, response.clone());
        }
        return response;
    } catch (error) {
        return new Response('Offline', { status: 503 });
    }
}

// Network First: Try network, fallback to cache
async function networkFirstWithCache(request, cacheName) {
    try {
        const response = await fetch(request);
        if (response.ok) {
            const cache = await caches.open(cacheName);
            cache.put(request, response.clone());
        }
        return response;
    } catch (error) {
        const cached = await caches.match(request);
        return cached || new Response(JSON.stringify({ error: 'Offline' }), {
            status: 503,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}

// Cache First with expiry check
async function cacheFirstWithExpiry(request, cacheName, maxAge) {
    const cache = await caches.open(cacheName);
    const cached = await cache.match(request);

    if (cached) {
        const dateHeader = cached.headers.get('date');
        if (dateHeader) {
            const cachedTime = new Date(dateHeader).getTime();
            if (Date.now() - cachedTime < maxAge) {
                return cached;
            }
        } else {
            // No date header, return cached anyway
            return cached;
        }
    }

    // Fetch fresh
    try {
        const response = await fetch(request);
        if (response.ok) {
            cache.put(request, response.clone());
        }
        return response;
    } catch (error) {
        return cached || new Response('Map tile unavailable', { status: 503 });
    }
}

// Message handler for manual cache operations
self.addEventListener('message', (event) => {
    if (event.data === 'SKIP_WAITING') {
        self.skipWaiting();
    }

    if (event.data === 'CLEAR_CACHE') {
        caches.keys().then(names => {
            names.forEach(name => caches.delete(name));
        });
    }
});
