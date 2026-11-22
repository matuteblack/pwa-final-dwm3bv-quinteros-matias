// Service Worker para la PWA de Reciper
const CACHE_NAME = 'reciper-v1';
const RUNTIME_CACHE = 'reciper-runtime-v1';
const API_CACHE = 'reciper-api-v1';

// Recursos estáticos necesarios antes de que se renderice la primera página.
const PRECACHE_URLS = [
    '/',
    '/index.html',
    '/vite.svg',
    '/manifest.json',
    '/img/bifedechorizo.jpg',
    '/img/pizzanapoletana.jpg',
    '/img/polloalcurry.jpg',
];

async function getAppShellAssets() {
    const response = await fetch('/index.html', { cache: 'no-store' });
    const html = await response.text();
    const matches = html.matchAll(/(?:src|href)=["']([^"']+)["']/g);

    return Array.from(matches, (match) => new URL(match[1], self.location.origin).pathname).filter(
        (path) => path.startsWith('/assets/') || path.startsWith('/src/'),
    );
}

// Evento de instalación: precachear recursos esenciales
self.addEventListener('install', (event) => {
    console.log('[SW] Installing Service Worker...');

    event.waitUntil(
        caches
            .open(CACHE_NAME)
            .then(async (cache) => {
                console.log('[SW] Precaching core assets');
                await cache.addAll(PRECACHE_URLS);
                return cache.addAll(await getAppShellAssets());
            })
            .then(() => {
                console.log('[SW] Forcing active state');
                self.skipWaiting();
            }),
    );
});

// Evento de activación: limpiar cachés antiguas
self.addEventListener('activate', (event) => {
    console.log('[SW] Activating Service Worker...');

    event.waitUntil(
        caches
            .keys()
            .then((cacheNames) => {
                return Promise.all(
                    cacheNames
                        .filter(
                            (name) =>
                                name !== CACHE_NAME && name !== RUNTIME_CACHE && name !== API_CACHE,
                        )
                        .map((name) => {
                            console.log('[SW] Deleting old cache:', name);
                            return caches.delete(name);
                        }),
                );
            })
            .then(() => {
                console.log('[SW] Claiming clients');
                return self.clients.claim();
            }),
    );
});

// Evento fetch: implementar estrategia de caché
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // Omitir solicitudes de otro origen
    if (url.origin !== location.origin) {
        return;
    }

    // No interceptar módulos ni conexiones internas de Vite durante el desarrollo.
    if (
        url.pathname.startsWith('/src/') ||
        url.pathname.startsWith('/@') ||
        url.pathname.startsWith('/node_modules/.vite/')
    ) {
        return;
    }

    // Estrategia para llamadas a la API: primero red, luego caché
    if (url.pathname.startsWith('/server/api/')) {
        event.respondWith(
            fetch(request)
                .then((response) => {
                    // Guardar en caché las respuestas exitosas
                    if (request.method === 'GET' && response && response.status === 200) {
                        const clonedResponse = response.clone();
                        caches.open(API_CACHE).then((cache) => {
                            cache.put(request, clonedResponse);
                        });
                    }
                    return response;
                })
                .catch(() => {
                    // Usar la respuesta en caché si falla la red
                    return caches.match(request).then((cachedResponse) => {
                        return (
                            cachedResponse ||
                            new Response(
                                JSON.stringify({ error: 'Offline - no cached data available' }),
                                { status: 503, headers: { 'Content-Type': 'application/json' } },
                            )
                        );
                    });
                }),
        );
        return;
    }

    // Estrategia para recursos estáticos (CSS, JS, imágenes): primero caché
    if (
        url.pathname.match(/\.(js|css|svg|png|jpg|jpeg|gif|webp|woff|woff2|ttf|eot)$/) ||
        request.method === 'GET'
    ) {
        event.respondWith(
            caches.match(request).then((cachedResponse) => {
                if (cachedResponse) {
                    console.log('[SW] Serving from cache:', url.pathname);
                    return cachedResponse;
                }

                return fetch(request)
                    .then((response) => {
                        // No guardar en caché respuestas sin éxito
                        if (!response || response.status !== 200 || response.type === 'error') {
                            return response;
                        }

                        // Guardar en caché las respuestas exitosas
                        const clonedResponse = response.clone();
                        caches.open(RUNTIME_CACHE).then((cache) => {
                            cache.put(request, clonedResponse);
                        });

                        return response;
                    })
                    .catch(() => {
                        // Respaldo para navegación sin conexión
                        if (request.mode === 'navigate') {
                            return caches.match('/index.html');
                        }
                        return new Response('Offline - resource not available', {
                            status: 503,
                            statusText: 'Service Unavailable',
                            headers: new Headers({ 'Content-Type': 'text/plain' }),
                        });
                    });
            }),
        );
        return;
    }

    // Predeterminado: primero red para otras solicitudes
    event.respondWith(
        fetch(request)
            .then((response) => {
                // Guardar en caché respuestas GET exitosas
                if (request.method === 'GET' && response && response.status === 200) {
                    const clonedResponse = response.clone();
                    caches.open(RUNTIME_CACHE).then((cache) => {
                        cache.put(request, clonedResponse);
                    });
                }
                return response;
            })
            .catch(() => {
                // Usar caché como respaldo sin conexión
                return caches.match(request).then((cachedResponse) => {
                    return (
                        cachedResponse ||
                        new Response('Offline', {
                            status: 503,
                            statusText: 'Service Unavailable',
                        })
                    );
                });
            }),
    );
});

// Evento de mensaje: gestionar mensajes de clientes
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        console.log('[SW] Skipping waiting and activating');
        self.skipWaiting();
    }
});
